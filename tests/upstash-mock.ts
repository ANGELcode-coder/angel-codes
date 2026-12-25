import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { AddressInfo } from "node:net";

type StoredValue = {
  value: string;
  expiresAt?: number;
};

type RedisCommand = unknown[];

export type UpstashMockServer = {
  url: string;
  token: string;
  close: () => Promise<void>;
  get: (key: string) => string | null;
  keys: () => string[];
};

function readBody(request: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    request.on("end", () => {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    request.on("error", reject);
  });
}

function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

function parseTimestamps(raw: string | null, windowStart: number): number[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(",")
    .map((token) => Number(token))
    .filter((timestamp) => Number.isFinite(timestamp) && timestamp > windowStart);
}

export async function startUpstashMockServer(
  token = "test-upstash-token"
): Promise<UpstashMockServer> {
  const store = new Map<string, StoredValue>();

  const readValue = (key: string, now = Date.now()): string | null => {
    const entry = store.get(key);
    if (!entry) {
      return null;
    }
    if (entry.expiresAt !== undefined && entry.expiresAt <= now) {
      store.delete(key);
      return null;
    }
    return entry.value;
  };

  const runCommand = (command: RedisCommand): unknown => {
    const name = String(command[0] ?? "").toUpperCase();

    if (name === "PING") {
      return "PONG";
    }

    if (name === "GET") {
      return readValue(String(command[1]));
    }

    if (name === "SET") {
      const key = String(command[1]);
      const value = String(command[2]);
      const pxIndex = command.findIndex(
        (part) => String(part).toUpperCase() === "PX"
      );
      const expiresAt =
        pxIndex >= 0 ? Date.now() + Number(command[pxIndex + 1]) : undefined;
      store.set(key, { value, expiresAt });
      return "OK";
    }

    if (name === "DEL") {
      let removed = 0;
      for (const key of command.slice(1)) {
        if (store.delete(String(key))) {
          removed += 1;
        }
      }
      return removed;
    }

    if (name === "FLUSHDB") {
      store.clear();
      return "OK";
    }

    if (name === "SCAN") {
      const matchIndex = command.findIndex(
        (part) => String(part).toUpperCase() === "MATCH"
      );
      const pattern =
        matchIndex >= 0 ? String(command[matchIndex + 1] ?? "*") : "*";
      const prefix = pattern.endsWith("*") ? pattern.slice(0, -1) : pattern;
      const keys = [...store.keys()].filter((key) => {
        readValue(key);
        return store.has(key) && (pattern === "*" || key.startsWith(prefix));
      });
      return ["0", keys];
    }

    if (name === "EVAL") {
      const script = String(command[1] ?? "");
      if (!script.includes("contact-rate-limit-v1")) {
        throw new Error("Unsupported EVAL script");
      }
      const key = String(command[3]);
      const now = Number(command[4]);
      const windowMs = Number(command[5]);
      const maxRequests = Number(command[6]);
      const windowStart = now - windowMs;
      const recent = parseTimestamps(readValue(key, now), windowStart);

      if (recent.length >= maxRequests) {
        if (recent.length > 0) {
          const newest = recent[recent.length - 1] ?? now;
          const ttl = Math.max(1, Math.floor(windowMs - (now - newest)));
          store.set(key, {
            value: recent.join(","),
            expiresAt: Date.now() + ttl,
          });
        } else {
          store.delete(key);
        }
        return 1;
      }

      recent.push(now);
      store.set(key, {
        value: recent.join(","),
        expiresAt: Date.now() + windowMs,
      });
      return 0;
    }

    throw new Error(`Unsupported Redis command: ${name}`);
  };

  const server = createServer(async (request, response) => {
    try {
      if (request.method !== "POST") {
        sendJson(response, 405, { error: "Method not allowed" });
        return;
      }

      const auth = request.headers.authorization ?? "";
      if (auth !== `Bearer ${token}`) {
        sendJson(response, 401, { error: "Unauthorized" });
        return;
      }

      const raw = await readBody(request);
      const payload: unknown = raw ? JSON.parse(raw) : null;
      const pathname = request.url ?? "/";

      if (pathname.endsWith("/pipeline")) {
        if (!Array.isArray(payload)) {
          sendJson(response, 400, { error: "Pipeline body must be an array" });
          return;
        }
        const results = payload.map((command) => {
          try {
            return { result: runCommand(command as RedisCommand) };
          } catch (error) {
            return {
              error: error instanceof Error ? error.message : "Command failed",
            };
          }
        });
        sendJson(response, 200, results);
        return;
      }

      if (!Array.isArray(payload)) {
        sendJson(response, 400, { error: "Command body must be an array" });
        return;
      }

      sendJson(response, 200, { result: runCommand(payload) });
    } catch (error) {
      sendJson(response, 500, {
        error: error instanceof Error ? error.message : "Mock server error",
      });
    }
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  const address = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${address.port}`,
    token,
    get(key: string) {
      return readValue(key);
    },
    keys() {
      return [...store.keys()].filter((key) => {
        readValue(key);
        return store.has(key);
      });
    },
    close() {
      return new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      });
    },
  };
}
