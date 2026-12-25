import { createHash } from "node:crypto";
import { mkdir, open, readFile, rename, unlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export const CONTACT_RATE_LIMIT_KEY_PREFIX = "contact:rl:";
export const REDIS_REST_TIMEOUT_MS = 2500;

const LOCK_STALE_MS = 10_000;
const LOCK_RETRY_MS = 15;
const LOCK_TIMEOUT_MS = 1_000;

export type RateLimitConsumeInput = {
  ip: string;
  now: number;
  windowMs: number;
  maxRequests: number;
};

export type RateLimitStore = {
  consume(input: RateLimitConsumeInput): Promise<boolean>;
  reset(): Promise<void>;
};

type FileStoreData = Record<string, number[]>;

type RedisRestConfig = {
  url: string;
  token: string;
};

const RATE_LIMIT_LUA = `
-- contact-rate-limit-v1
local key = KEYS[1]
local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local maxRequests = tonumber(ARGV[3])
local windowStart = now - windowMs
local raw = redis.call('GET', key)
local recent = {}
if raw then
  for token in string.gmatch(raw, '[^,]+') do
    local ts = tonumber(token)
    if ts and ts > windowStart then
      recent[#recent + 1] = ts
    end
  end
end
if #recent >= maxRequests then
  if #recent > 0 then
    local newest = recent[#recent]
    local ttl = windowMs - (now - newest)
    if ttl < 1 then
      ttl = 1
    end
    redis.call('SET', key, table.concat(recent, ','), 'PX', math.floor(ttl))
  else
    redis.call('DEL', key)
  end
  return 1
end
recent[#recent + 1] = now
redis.call('SET', key, table.concat(recent, ','), 'PX', math.floor(windowMs))
return 0
`.trim();

const memoryHits = new Map<string, number[]>();
const warnedPartialPairs = new Set<string>();

let fileMutex: Promise<void> = Promise.resolve();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function withFileMutex<T>(fn: () => Promise<T>): Promise<T> {
  const run = fileMutex.then(fn, fn);
  fileMutex = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export function hashRateLimitKey(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function getDefaultRateLimitStorePath(): string {
  return path.join(os.tmpdir(), "angel-codes-contact-rate-limit.json");
}

export function getRateLimitStorePath(): string {
  const configured = process.env.CONTACT_RATE_LIMIT_STORE_PATH?.trim();
  if (!configured) {
    return getDefaultRateLimitStorePath();
  }
  if (path.isAbsolute(configured)) {
    return configured;
  }
  return path.join(/* turbopackIgnore: true */ process.cwd(), configured);
}

function isCompleteRedisPair(
  url: string | undefined,
  token: string | undefined
): boolean {
  return Boolean(url && token);
}

function warnPartialRedisPair(
  label: string,
  url: string | undefined,
  token: string | undefined,
  otherPairComplete: boolean
): void {
  if (Boolean(url) === Boolean(token)) {
    return;
  }

  const message = url
    ? `${label} URL is set without a token`
    : `${label} token is set without a URL`;
  if (warnedPartialPairs.has(message)) {
    return;
  }
  warnedPartialPairs.add(message);
  const nextStep = otherPairComplete
    ? "The other Redis REST pair is fully configured and will be used."
    : "Falling back to the disk store until both values are configured.";
  console.warn(`Contact rate limiter: ${message}. ${nextStep}`);
}

export function getRedisRestConfig(): RedisRestConfig | null {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  const kvUrl = process.env.KV_REST_API_URL?.trim();
  const kvToken = process.env.KV_REST_API_TOKEN?.trim();
  const upstashComplete = isCompleteRedisPair(upstashUrl, upstashToken);
  const kvComplete = isCompleteRedisPair(kvUrl, kvToken);

  warnPartialRedisPair("Upstash Redis REST", upstashUrl, upstashToken, kvComplete);
  if (upstashComplete) {
    return { url: upstashUrl as string, token: upstashToken as string };
  }

  warnPartialRedisPair("Vercel KV REST", kvUrl, kvToken, upstashComplete);
  if (kvComplete) {
    return { url: kvUrl as string, token: kvToken as string };
  }

  return null;
}

function pruneTimestamps(
  timestamps: number[],
  now: number,
  windowMs: number
): number[] {
  const windowStart = now - windowMs;
  return timestamps.filter(
    (timestamp) => typeof timestamp === "number" && timestamp > windowStart
  );
}

function pruneFileStore(
  data: FileStoreData,
  now: number,
  windowMs: number
): FileStoreData {
  const next: FileStoreData = {};

  for (const [ip, timestamps] of Object.entries(data)) {
    if (!Array.isArray(timestamps)) {
      continue;
    }
    const recent = pruneTimestamps(timestamps, now, windowMs);
    if (recent.length > 0) {
      next[ip] = recent;
    }
  }

  return next;
}

function consumeMemoryRateLimit({
  ip,
  now,
  windowMs,
  maxRequests,
}: RateLimitConsumeInput): boolean {
  for (const [key, timestamps] of memoryHits.entries()) {
    const recent = pruneTimestamps(timestamps, now, windowMs);
    if (recent.length === 0) {
      memoryHits.delete(key);
    } else {
      memoryHits.set(key, recent);
    }
  }

  const recent = memoryHits.get(ip) ?? [];
  if (recent.length >= maxRequests) {
    memoryHits.set(ip, recent);
    return true;
  }

  recent.push(now);
  memoryHits.set(ip, recent);
  return false;
}

async function quarantineCorruptStore(filePath: string): Promise<void> {
  const quarantinePath = `${filePath}.corrupt.${Date.now()}`;
  try {
    await rename(filePath, quarantinePath);
  } catch {
    try {
      await writeFile(filePath, "{}\n", "utf8");
    } catch {
      // The caller will fall back to memory if the store stays unwritable.
    }
  }
}

async function readFileStore(filePath: string): Promise<FileStoreData> {
  try {
    const raw = await readFile(filePath, "utf8");
    if (!raw.trim()) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      console.warn(
        `Contact rate limiter: store file ${filePath} is invalid. Quarantining it and starting from an empty store.`
      );
      await quarantineCorruptStore(filePath);
      return {};
    }
    return parsed as FileStoreData;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return {};
    }
    if (error instanceof SyntaxError) {
      console.warn(
        `Contact rate limiter: store file ${filePath} contains corrupt JSON. Quarantining it and starting from an empty store.`
      );
      await quarantineCorruptStore(filePath);
      return {};
    }
    throw error;
  }
}

async function writeFileStore(filePath: string, data: FileStoreData): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(data)}\n`, "utf8");
  await rename(tempPath, filePath);
}

async function withStoreFileLock<T>(
  filePath: string,
  fn: () => Promise<T>
): Promise<T> {
  const lockPath = `${filePath}.lock`;
  await mkdir(path.dirname(filePath), { recursive: true });
  const started = Date.now();

  while (true) {
    try {
      const handle = await open(lockPath, "wx");
      try {
        await handle.writeFile(String(Date.now()));
        return await fn();
      } finally {
        await handle.close();
        await unlink(lockPath).catch(() => undefined);
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") {
        throw error;
      }

      try {
        const handle = await open(lockPath, "r");
        try {
          const stats = await handle.stat();
          if (Date.now() - stats.mtimeMs > LOCK_STALE_MS) {
            await unlink(lockPath).catch(() => undefined);
            continue;
          }
        } finally {
          await handle.close();
        }
      } catch {
        // The lock disappeared between the failed create and this check.
      }

      if (Date.now() - started > LOCK_TIMEOUT_MS) {
        throw new Error("Timed out waiting for the rate limit store lock");
      }
      await sleep(LOCK_RETRY_MS);
    }
  }
}

export function createFileRateLimitStore(
  filePath = getRateLimitStorePath()
): RateLimitStore {
  return {
    async consume({ ip, now, windowMs, maxRequests }) {
      return withFileMutex(() =>
        withStoreFileLock(filePath, async () => {
          const pruned = pruneFileStore(
            await readFileStore(filePath),
            now,
            windowMs
          );
          const recent = pruned[ip] ?? [];

          if (recent.length >= maxRequests) {
            pruned[ip] = recent;
            await writeFileStore(filePath, pruned);
            return true;
          }

          recent.push(now);
          pruned[ip] = recent;
          await writeFileStore(filePath, pruned);
          return false;
        })
      );
    },
    async reset() {
      await withFileMutex(() =>
        withStoreFileLock(filePath, async () => {
          await writeFileStore(filePath, {});
        })
      );
    },
  };
}

function redisKey(ip: string): string {
  return `${CONTACT_RATE_LIMIT_KEY_PREFIX}${ip}`;
}

function normalizeRedisUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

async function redisRestRequest(
  config: RedisRestConfig,
  pathname: string,
  body: unknown
): Promise<unknown> {
  const response = await fetch(`${normalizeRedisUrl(config.url)}${pathname}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REDIS_REST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Redis REST request failed with status ${response.status}`);
  }

  return response.json();
}

function readRedisResult(payload: unknown): unknown {
  if (!payload || typeof payload !== "object") {
    throw new Error("Redis REST response was invalid");
  }
  const record = payload as { result?: unknown; error?: string };
  if (record.error) {
    throw new Error(record.error);
  }
  return record.result;
}

export async function redisRestCommand(
  config: RedisRestConfig,
  command: unknown[]
): Promise<unknown> {
  const payload = await redisRestRequest(config, "", command);
  return readRedisResult(payload);
}

export async function redisRestPipeline(
  config: RedisRestConfig,
  commands: unknown[][]
): Promise<unknown[]> {
  const payload = await redisRestRequest(config, "/pipeline", commands);
  if (!Array.isArray(payload)) {
    throw new Error("Redis REST pipeline response was invalid");
  }
  return payload.map((entry) => readRedisResult(entry));
}

export function createRedisRestRateLimitStore(
  config: RedisRestConfig
): RateLimitStore {
  return {
    async consume({ ip, now, windowMs, maxRequests }) {
      const result = await redisRestCommand(config, [
        "EVAL",
        RATE_LIMIT_LUA,
        1,
        redisKey(ip),
        String(now),
        String(windowMs),
        String(maxRequests),
      ]);
      return Number(result) === 1;
    },
    async reset() {
      let cursor = "0";
      do {
        const scanResult = await redisRestCommand(config, [
          "SCAN",
          cursor,
          "MATCH",
          `${CONTACT_RATE_LIMIT_KEY_PREFIX}*`,
          "COUNT",
          "100",
        ]);
        if (!Array.isArray(scanResult) || scanResult.length < 2) {
          throw new Error("Redis REST SCAN response was invalid");
        }
        cursor = String(scanResult[0] ?? "0");
        const keys = Array.isArray(scanResult[1])
          ? scanResult[1].map((key) => String(key))
          : [];
        if (keys.length > 0) {
          await redisRestPipeline(
            config,
            keys.map((key) => ["DEL", key])
          );
        }
      } while (cursor !== "0");
    },
  };
}

export function createRateLimitStore(): RateLimitStore {
  const redisConfig = getRedisRestConfig();
  if (redisConfig) {
    return createRedisRestRateLimitStore(redisConfig);
  }
  return createFileRateLimitStore();
}

function withHashedKey(input: RateLimitConsumeInput): RateLimitConsumeInput {
  return {
    ...input,
    ip: hashRateLimitKey(input.ip),
  };
}

export async function consumeRateLimit(
  input: RateLimitConsumeInput
): Promise<boolean> {
  const hashedInput = withHashedKey(input);
  try {
    return await createRateLimitStore().consume(hashedInput);
  } catch (error) {
    console.warn(
      "Contact rate limiter store failed; falling back to the in-memory limiter.",
      error
    );
    return consumeMemoryRateLimit(hashedInput);
  }
}

export async function resetPersistentRateLimitStore(): Promise<void> {
  memoryHits.clear();
  try {
    await createRateLimitStore().reset();
  } catch (error) {
    console.warn(
      "Contact rate limiter store reset failed; cleared the in-memory limiter only.",
      error
    );
  }
}

export function resetMemoryRateLimitStore(): void {
  memoryHits.clear();
}
