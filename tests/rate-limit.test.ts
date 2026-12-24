import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmod, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { POST } from "../src/app/api/contact/route";
import {
  CONTACT_RATE_LIMIT,
  getClientIp,
  isHoneypotTriggered,
  isRateLimited,
  resetRateLimitStore,
} from "../src/lib/contact";
import {
  CONTACT_RATE_LIMIT_KEY_PREFIX,
  hashRateLimitKey,
} from "../src/lib/rateLimitStore";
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
    assert.equal(stored[hashRateLimitKey(staleIp)], undefined);
    assert.deepEqual(stored[hashRateLimitKey(ip)], [afterWindow]);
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
      mock.get(`${CONTACT_RATE_LIMIT_KEY_PREFIX}${hashRateLimitKey(ip)}`)?.split(",").length,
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
    assert.equal(
      mock.get(`${CONTACT_RATE_LIMIT_KEY_PREFIX}${hashRateLimitKey(ip)}`),
      String(afterWindow)
    );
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

describe("rate limiter degradation and contact hardening", () => {
  const originalEnv = snapshotEnv();

  after(() => {
    restoreEnv(originalEnv);
  });

  test("prefers x-vercel-forwarded-for, then x-real-ip, then x-forwarded-for", () => {
    const vercelRequest = new Request("http://localhost/api/contact", {
      headers: {
        "x-vercel-forwarded-for": "198.51.100.80, 10.0.0.1",
        "x-real-ip": "198.51.100.81",
        "x-forwarded-for": "198.51.100.82",
      },
    });
    assert.equal(getClientIp(vercelRequest), "198.51.100.80");

    const realIpRequest = new Request("http://localhost/api/contact", {
      headers: {
        "x-real-ip": "198.51.100.81",
        "x-forwarded-for": "198.51.100.82",
      },
    });
    assert.equal(getClientIp(realIpRequest), "198.51.100.81");
  });

  test("treats contactRef as the honeypot field", () => {
    assert.equal(isHoneypotTriggered({ contactRef: "bot-filled" }), true);
    assert.equal(isHoneypotTriggered({ contactRef: "" }), false);
  });

  test("falls back to in-memory limiting when the disk store is read-only", async () => {
    const storeDir = await mkdtemp(path.join(os.tmpdir(), "contact-rate-limit-ro-"));
    const storePath = path.join(storeDir, "store.json");
    clearRedisEnv();
    process.env.CONTACT_RATE_LIMIT_STORE_PATH = storePath;
    await resetRateLimitStore();
    await chmod(storeDir, 0o555);

    try {
      const ip = "198.51.100.90";
      const statuses: number[] = [];
      for (let index = 0; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
        const response = await postContact(ip);
        statuses.push(response.status);
      }
      assert.deepEqual(statuses, [400, 400, 400, 400, 400]);
      const limited = await postContact(ip);
      assert.equal(limited.status, 429);
    } finally {
      await chmod(storeDir, 0o755);
      await rm(storeDir, { recursive: true, force: true });
    }
  });

  test("quarantines a corrupt JSON store without returning 500", async () => {
    const storeDir = await mkdtemp(path.join(os.tmpdir(), "contact-rate-limit-corrupt-"));
    const storePath = path.join(storeDir, "store.json");
    clearRedisEnv();
    process.env.CONTACT_RATE_LIMIT_STORE_PATH = storePath;
    await writeFile(storePath, "{not-json", "utf8");

    try {
      const response = await postContact("198.51.100.91");
      assert.equal(response.status, 400);
      const stored = JSON.parse(await readFile(storePath, "utf8")) as Record<
        string,
        number[]
      >;
      assert.equal(typeof stored, "object");
      const files = await readdir(storeDir);
      assert.equal(
        files.some((file) => file.startsWith("store.json.corrupt.")),
        true
      );
    } finally {
      await rm(storeDir, { recursive: true, force: true });
    }
  });

  test("falls back to in-memory limiting when Redis returns 401", async () => {
    const server = createServer((_request, response) => {
      response.writeHead(401, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Unauthorized" }));
    });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const address = server.address();
    assert.ok(address && typeof address === "object");

    process.env.UPSTASH_REDIS_REST_URL = `http://127.0.0.1:${address.port}`;
    process.env.UPSTASH_REDIS_REST_TOKEN = "bad-token";
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    await resetRateLimitStore();

    try {
      const ip = "203.0.113.90";
      const statuses: number[] = [];
      for (let index = 0; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
        const response = await postContact(ip);
        statuses.push(response.status);
      }
      assert.deepEqual(statuses, [400, 400, 400, 400, 400]);
      const limited = await postContact(ip);
      assert.equal(limited.status, 429);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      });
    }
  });

  test("falls back to in-memory limiting when Redis times out", { timeout: 30000 }, async () => {
    const server = createServer((_request, response) => {
      setTimeout(() => {
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ result: 0 }));
      }, 4000);
    });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const address = server.address();
    assert.ok(address && typeof address === "object");

    process.env.UPSTASH_REDIS_REST_URL = `http://127.0.0.1:${address.port}`;
    process.env.UPSTASH_REDIS_REST_TOKEN = "timeout-token";
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    await resetRateLimitStore();

    try {
      const ip = "203.0.113.91";
      const first = await postContact(ip);
      assert.equal(first.status, 400);
      const statuses = [first.status];
      for (let index = 1; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
        statuses.push((await postContact(ip)).status);
      }
      assert.deepEqual(statuses, [400, 400, 400, 400, 400]);
      const limited = await postContact(ip);
      assert.equal(limited.status, 429);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      });
    }
  });
});
