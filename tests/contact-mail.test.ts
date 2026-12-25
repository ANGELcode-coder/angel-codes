import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { POST } from "../src/app/api/contact/route";
import { resetRateLimitStore } from "../src/lib/contact";
import {
  DEFAULT_CONTACT_EMAIL,
  GMAIL_CONNECTION_TIMEOUT_MS,
  GMAIL_GREETING_TIMEOUT_MS,
  GMAIL_SMTP_HOST,
  GMAIL_SMTP_PORT,
  GMAIL_SOCKET_TIMEOUT_MS,
  getContactMailConfig,
  getGmailTransportOptions,
  getSafeMailErrorDiagnostics,
  normalizeContactEmail,
  normalizeGmailAppPassword,
  normalizeGmailUser,
} from "../src/lib/mailer";

type MailEnvSnapshot = {
  GMAIL_USER?: string;
  GMAIL_APP_PASSWORD?: string;
  CONTACT_EMAIL?: string;
  CONTACT_RATE_LIMIT_STORE_PATH?: string;
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  KV_REST_API_URL?: string;
  KV_REST_API_TOKEN?: string;
};

function snapshotMailEnv(): MailEnvSnapshot {
  return {
    GMAIL_USER: process.env.GMAIL_USER,
    GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD,
    CONTACT_EMAIL: process.env.CONTACT_EMAIL,
    CONTACT_RATE_LIMIT_STORE_PATH: process.env.CONTACT_RATE_LIMIT_STORE_PATH,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    KV_REST_API_URL: process.env.KV_REST_API_URL,
    KV_REST_API_TOKEN: process.env.KV_REST_API_TOKEN,
  };
}

function restoreMailEnv(snapshot: MailEnvSnapshot): void {
  for (const [key, value] of Object.entries(snapshot)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

function clearMailEnv(): void {
  delete process.env.GMAIL_USER;
  delete process.env.GMAIL_APP_PASSWORD;
  delete process.env.CONTACT_EMAIL;
}

async function postValidContact(ip: string): Promise<Response> {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": ip,
      },
      body: JSON.stringify({
        name: "Mail Tester",
        email: "tester@example.com",
        subject: "SMTP check",
        message: "Please deliver this contact form message.",
      }),
    })
  );
}

function collectConsoleError(): {
  messages: string[];
  restore: () => void;
} {
  const messages: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    messages.push(
      args
        .map((value) =>
          typeof value === "string" ? value : JSON.stringify(value)
        )
        .join(" ")
    );
  };
  return {
    messages,
    restore: () => {
      console.error = original;
    },
  };
}

describe("contact mail env normalization", () => {
  test("trims GMAIL_USER and strips spaces from GMAIL_APP_PASSWORD", () => {
    assert.equal(normalizeGmailUser("  sender@gmail.com  "), "sender@gmail.com");
    assert.equal(
      normalizeGmailAppPassword("abcd efgh ijkl mnop"),
      "abcdefghijklmnop"
    );
    assert.equal(
      normalizeGmailAppPassword("  abcd\tefgh\nijkl mnop  "),
      "abcdefghijklmnop"
    );

    const result = getContactMailConfig({
      GMAIL_USER: "  sender@gmail.com  ",
      GMAIL_APP_PASSWORD: "abcd efgh ijkl mnop",
      CONTACT_EMAIL: "  inbox@example.com  ",
    });

    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.equal(result.config.user, "sender@gmail.com");
    assert.equal(result.config.pass, "abcdefghijklmnop");
    assert.equal(result.config.to, "inbox@example.com");
  });

  test("falls back CONTACT_EMAIL to GMAIL_USER, then the default address", () => {
    assert.equal(
      normalizeContactEmail("  ", "sender@gmail.com"),
      "sender@gmail.com"
    );
    assert.equal(normalizeContactEmail(undefined, ""), DEFAULT_CONTACT_EMAIL);

    const withUser = getContactMailConfig({
      GMAIL_USER: "sender@gmail.com",
      GMAIL_APP_PASSWORD: "abcdefghijklmnop",
    });
    assert.equal(withUser.ok, true);
    if (withUser.ok) {
      assert.equal(withUser.config.to, "sender@gmail.com");
    }
  });

  test("builds explicit Gmail SMTP transport options from normalized credentials", () => {
    const result = getContactMailConfig({
      GMAIL_USER: "  sender@gmail.com  ",
      GMAIL_APP_PASSWORD: "abcd efgh ijkl mnop",
    });
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }

    assert.deepEqual(getGmailTransportOptions(result.config), {
      host: GMAIL_SMTP_HOST,
      port: GMAIL_SMTP_PORT,
      secure: true,
      auth: {
        user: "sender@gmail.com",
        pass: "abcdefghijklmnop",
      },
      connectionTimeout: GMAIL_CONNECTION_TIMEOUT_MS,
      greetingTimeout: GMAIL_GREETING_TIMEOUT_MS,
      socketTimeout: GMAIL_SOCKET_TIMEOUT_MS,
    });
  });

  test("extracts safe SMTP diagnostics without credential fields", () => {
    const diagnostics = getSafeMailErrorDiagnostics({
      code: "EAUTH",
      responseCode: 535,
      command: "AUTH PLAIN",
      response: "535-5.7.8 Username and Password not accepted",
      message: "Invalid login",
      pass: "abcdefghijklmnop",
      auth: { user: "sender@gmail.com", pass: "abcdefghijklmnop" },
    });

    assert.deepEqual(diagnostics, {
      code: "EAUTH",
      responseCode: 535,
      command: "AUTH PLAIN",
      response: "535-5.7.8 Username and Password not accepted",
      message: "Invalid login",
    });
    assert.equal("pass" in diagnostics, false);
    assert.equal("auth" in diagnostics, false);
  });
});

describe("contact mail missing env handling", () => {
  const originalEnv = snapshotMailEnv();
  let storeDir = "";

  before(async () => {
    storeDir = await mkdtemp(path.join(os.tmpdir(), "contact-mail-"));
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    process.env.CONTACT_RATE_LIMIT_STORE_PATH = path.join(storeDir, "store.json");
    await resetRateLimitStore();
  });

  after(async () => {
    restoreMailEnv(originalEnv);
    await rm(storeDir, { recursive: true, force: true });
  });

  test("returns HTTP 503 when GMAIL_USER is missing without leaking secrets", async () => {
    await resetRateLimitStore();
    clearMailEnv();
    process.env.GMAIL_APP_PASSWORD = "secret app password 9999";

    const captured = collectConsoleError();
    const started = Date.now();
    try {
      const response = await postValidContact("198.51.100.201");
      const elapsedMs = Date.now() - started;
      const payload = (await response.json()) as { error?: string };

      assert.equal(response.status, 503);
      assert.deepEqual(payload, {
        error:
          "Contact form is temporarily unavailable. Please email me directly.",
      });
      assert.equal(JSON.stringify(payload).includes("secret"), false);
      assert.equal(
        captured.messages.some((message) => message.includes("GMAIL_USER")),
        true
      );
      assert.equal(
        captured.messages.some((message) =>
          message.includes("secret app password 9999")
        ),
        false
      );
      assert.equal(
        captured.messages.some((message) =>
          message.includes("secretapppassword9999")
        ),
        false
      );
      assert.ok(
        elapsedMs < 1000,
        `missing GMAIL_USER should fail before SMTP, took ${elapsedMs}ms`
      );
    } finally {
      captured.restore();
    }
  });

  test("returns HTTP 503 when GMAIL_APP_PASSWORD is missing without leaking secrets", async () => {
    await resetRateLimitStore();
    clearMailEnv();
    process.env.GMAIL_USER = "sender@gmail.com";

    const captured = collectConsoleError();
    const started = Date.now();
    try {
      const response = await postValidContact("198.51.100.202");
      const elapsedMs = Date.now() - started;
      const payload = (await response.json()) as { error?: string };

      assert.equal(response.status, 503);
      assert.deepEqual(payload, {
        error:
          "Contact form is temporarily unavailable. Please email me directly.",
      });
      assert.equal(
        captured.messages.some((message) =>
          message.includes("GMAIL_APP_PASSWORD")
        ),
        true
      );
      assert.equal(
        captured.messages.some((message) => message.includes("sender@gmail.com")),
        false
      );
      assert.ok(
        elapsedMs < 1000,
        `missing GMAIL_APP_PASSWORD should fail before SMTP, took ${elapsedMs}ms`
      );
    } finally {
      captured.restore();
    }
  });

  test("treats whitespace-only Gmail credentials as missing", async () => {
    await resetRateLimitStore();
    clearMailEnv();
    process.env.GMAIL_USER = "   ";
    process.env.GMAIL_APP_PASSWORD = "   \t  ";

    const result = getContactMailConfig();
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.deepEqual(result.missing, ["GMAIL_USER", "GMAIL_APP_PASSWORD"]);
    }

    const response = await postValidContact("198.51.100.203");
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      error: "Contact form is temporarily unavailable. Please email me directly.",
    });
  });
});
