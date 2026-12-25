import nodemailer from "nodemailer";

export const GMAIL_SMTP_HOST = "smtp.gmail.com";
export const GMAIL_SMTP_PORT = 465;
export const GMAIL_CONNECTION_TIMEOUT_MS = 10_000;
export const GMAIL_GREETING_TIMEOUT_MS = 10_000;
export const GMAIL_SOCKET_TIMEOUT_MS = 15_000;
export const DEFAULT_CONTACT_EMAIL = "ngohangelzee@gmail.com";

export const CONTACT_MAIL_ENV_KEYS = ["GMAIL_USER", "GMAIL_APP_PASSWORD"] as const;

export type ContactMailEnvKey = (typeof CONTACT_MAIL_ENV_KEYS)[number];

export type ContactMailConfig = {
  user: string;
  pass: string;
  to: string;
};

export type ContactMailConfigResult =
  | { ok: true; config: ContactMailConfig }
  | { ok: false; missing: ContactMailEnvKey[] };

export type SafeMailErrorDiagnostics = {
  code?: unknown;
  responseCode?: unknown;
  command?: unknown;
  response?: unknown;
  message?: unknown;
};

export function normalizeGmailUser(value: string | undefined): string {
  return (value ?? "").trim();
}

export function normalizeGmailAppPassword(value: string | undefined): string {
  return (value ?? "").replace(/\s+/g, "");
}

export function normalizeContactEmail(
  contactEmail: string | undefined,
  gmailUser: string
): string {
  const trimmedContactEmail = (contactEmail ?? "").trim();
  if (trimmedContactEmail) {
    return trimmedContactEmail;
  }
  if (gmailUser) {
    return gmailUser;
  }
  return DEFAULT_CONTACT_EMAIL;
}

export function getContactMailConfig(
  env: Record<string, string | undefined> = process.env
): ContactMailConfigResult {
  const user = normalizeGmailUser(env.GMAIL_USER);
  const pass = normalizeGmailAppPassword(env.GMAIL_APP_PASSWORD);
  const missing: ContactMailEnvKey[] = [];

  if (!user) {
    missing.push("GMAIL_USER");
  }
  if (!pass) {
    missing.push("GMAIL_APP_PASSWORD");
  }

  if (missing.length > 0) {
    return { ok: false, missing };
  }

  return {
    ok: true,
    config: {
      user,
      pass,
      to: normalizeContactEmail(env.CONTACT_EMAIL, user),
    },
  };
}

export function getGmailTransportOptions(config: ContactMailConfig) {
  return {
    host: GMAIL_SMTP_HOST,
    port: GMAIL_SMTP_PORT,
    secure: true,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: GMAIL_CONNECTION_TIMEOUT_MS,
    greetingTimeout: GMAIL_GREETING_TIMEOUT_MS,
    socketTimeout: GMAIL_SOCKET_TIMEOUT_MS,
  };
}

export function createGmailTransporter(config: ContactMailConfig) {
  return nodemailer.createTransport(getGmailTransportOptions(config));
}

export function getSafeMailErrorDiagnostics(
  error: unknown
): SafeMailErrorDiagnostics {
  if (!error || typeof error !== "object") {
    return { message: error == null ? "Unknown mail error" : String(error) };
  }

  const mailError = error as Record<string, unknown>;
  return {
    code: mailError.code,
    responseCode: mailError.responseCode,
    command: mailError.command,
    response: mailError.response,
    message: mailError.message,
  };
}
