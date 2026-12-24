import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { POST } from "../src/app/api/contact/route";
import {
  CONTACT_RATE_LIMIT,
  isRateLimited,
  resetRateLimitStore,
} from "../src/lib/contact";
import { CONTACT_RATE_LIMIT_KEY_PREFIX } from "../src/lib/rateLimitStore";
import { startUpstashMockServer, type UpstashMockServer } from "./upstash-mock";

const testsDir = path.dirname(fileURLToPath(import.meta.url));
const workerPath = path.join(testsDir, "rate-limit-worker.ts");
const projectRoot = path.join(testsDir, "..");

type EnvSnapshot = {
  CONTACT_RATE_LIMIT_STORE_PATH?: string;
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  KV_REST_API_URL?: string;
  KV_REST_API_TOKEN?: string;
};

function snapshotEnv(): EnvSnapshot {
  return {
    CONTACT_RATE_LIMIT_STORE_PATH: process.env.CONTACT_RATE_LIMIT_STORE_PATH,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    KV_REST_API_URL: process.env.KV_REST_API_URL,
    KV_REST_API_TOKEN: process.env.KV_REST_API_TOKEN,
  };
}

function restoreEnv(snapshot: EnvSnapshot): void {
  for (const [key, value] of Object.entries(snapshot)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

function clearRedisEnv(): void {
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
}

function runWorker(
  env: Record<string, string>,
  ip: string,
  count: number,
  now?: number
): Promise<boolean[]> {
  return new Promise((resolve, reject) => {
    const args = [workerPath, ip, String(count)];
    if (now !== undefined) {
      args.push(String(now));
    }

    const child = spawn(process.execPath, ["--import", "tsx", ...args], {
      cwd: projectRoot,
      env: {
        ...process.env,
        ...env,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Worker exited with ${code}: ${stderr || stdout}`));
        return;
      }
      resolve(JSON.parse(stdout) as boolean[]);
    });
  });
}

async function hitLimit(ip: string, now: number): Promise<boolean[]> {
  const results: boolean[] = [];
  for (let index = 0; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
    results.push(await isRateLimited(ip, now));
  }
  return results;
}

async function postContact(ip: string): Promise<Response> {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": ip,
      },
      body: JSON.stringify({
        name: "Rate Limit Tester",
        email: "not-an-email",
        subject: "Window check",
        message: "This request should fail validation after the rate limit check.",
      }),
    })
  );
}

describe("file-backed contact rate limiter", () => {
  const originalEnv = snapshotEnv();
  let storeDir = "";
  let storePath = "";

  before(async () => {
    storeDir = await mkdtemp(path.join(os.tmpdir(), "contact-rate-limit-"));
    storePath = path.join(storeDir, "store.json");
    clearRedisEnv();
    process.env.CONTACT_RATE_LIMIT_STORE_PATH = storePath;
    await resetRateLimitStore();
  });

  after(async () => {
    restoreEnv(originalEnv);
    await rm(storeDir, { recursive: true, force: true });
  });

  test("allows 5 requests in the window and rate-limits the 6th", async () => {
    await resetRateLimitStore();
    const ip = "198.51.100.10";
    const now = 1_700_000_000_000;
    const allowed = await hitLimit(ip, now);

    assert.deepEqual(allowed, [false, false, false, false, false]);
    assert.equal(await isRateLimited(ip, now + 10), true);
  });

  test("returns HTTP 429 on the 6th contact request in the window", async () => {
    await resetRateLimitStore();
    const ip = "198.51.100.40";
    const statuses: number[] = [];

    for (let index = 0; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
      const response = await postContact(ip);
      statuses.push(response.status);
    }

    assert.deepEqual(statuses, [400, 400, 400, 400, 400]);
    const limited = await postContact(ip);
    assert.equal(limited.status, 429);
    assert.deepEqual(await limited.json(), {
      error: "Too many requests. Please try again later.",
    });
  });

  test("prunes expired timestamps and allows requests after the window", async () => {
    await resetRateLimitStore();
    const ip = "198.51.100.11";
    const staleIp = "198.51.100.12";
    const now = 1_700_000_100_000;

    await hitLimit(staleIp, now - CONTACT_RATE_LIMIT.windowMs - 5_000);
    await hitLimit(ip, now);
    assert.equal(await isRateLimited(ip, now + 20), true);

    const afterWindow = now + CONTACT_RATE_LIMIT.windowMs + 1;
    assert.equal(await isRateLimited(ip, afterWindow), false);

    const stored = JSON.parse(await readFile(storePath, "utf8")) as Record<
      string,
      number[]
    >;
    assert.equal(stored[staleIp], undefined);
    assert.deepEqual(stored[ip], [afterWindow]);
  });

  test("survives a real process restart against the same store file", async () => {
    await resetRateLimitStore();
    const ip = "198.51.100.13";
    const env = {
      CONTACT_RATE_LIMIT_STORE_PATH: storePath,
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      KV_REST_API_URL: "",
      KV_REST_API_TOKEN: "",
    };

    const firstProcess = await runWorker(env, ip, 5);
    assert.deepEqual(firstProcess, [false, false, false, false, false]);

    const secondProcess = await runWorker(env, ip, 1);
    assert.deepEqual(secondProcess, [true]);
  });
});

describe("Redis REST contact rate limiter", () => {
  const originalEnv = snapshotEnv();
  let mock: UpstashMockServer;

  before(async () => {
    mock = await startUpstashMockServer();
    process.env.UPSTASH_REDIS_REST_URL = mock.url;
    process.env.UPSTASH_REDIS_REST_TOKEN = mock.token;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    await resetRateLimitStore();
  });

  after(async () => {
    restoreEnv(originalEnv);
    await mock.close();
  });

  test("allows 5 requests and rate-limits the 6th through the REST adapter", async () => {
    await resetRateLimitStore();
    const ip = "203.0.113.20";
    const now = Date.now();
    const allowed = await hitLimit(ip, now);

    assert.deepEqual(allowed, [false, false, false, false, false]);
    assert.equal(await isRateLimited(ip, now + 10), true);
    assert.equal(
      mock.get(`${CONTACT_RATE_LIMIT_KEY_PREFIX}${ip}`)?.split(",").length,
      5
    );
  });

  test("prunes expired Redis timestamps after the window elapses", async () => {
    await resetRateLimitStore();
    const ip = "203.0.113.21";
    const now = Date.now();

    await hitLimit(ip, now);
    assert.equal(await isRateLimited(ip, now + 20), true);

    const afterWindow = now + CONTACT_RATE_LIMIT.windowMs + 1;
    assert.equal(await isRateLimited(ip, afterWindow), false);
    assert.equal(mock.get(`${CONTACT_RATE_LIMIT_KEY_PREFIX}${ip}`), String(afterWindow));
  });

  test("survives a client process restart against the same Redis REST server", async () => {
    await resetRateLimitStore();
    const ip = "203.0.113.22";
    const env = {
      UPSTASH_REDIS_REST_URL: mock.url,
      UPSTASH_REDIS_REST_TOKEN: mock.token,
      KV_REST_API_URL: "",
      KV_REST_API_TOKEN: "",
    };

    const firstProcess = await runWorker(env, ip, 5);
    assert.deepEqual(firstProcess, [false, false, false, false, false]);

    const secondProcess = await runWorker(env, ip, 1);
    assert.deepEqual(secondProcess, [true]);
  });

  test("accepts Vercel KV REST env vars", async () => {
    await resetRateLimitStore();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.KV_REST_API_URL = mock.url;
    process.env.KV_REST_API_TOKEN = mock.token;

    const ip = "203.0.113.23";
    const now = Date.now();
    const allowed = await hitLimit(ip, now);
    assert.deepEqual(allowed, [false, false, false, false, false]);
    assert.equal(await isRateLimited(ip, now + 10), true);

    process.env.UPSTASH_REDIS_REST_URL = mock.url;
    process.env.UPSTASH_REDIS_REST_TOKEN = mock.token;
  });
});
