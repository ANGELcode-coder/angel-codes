import {
  consumeRateLimit,
  resetPersistentRateLimitStore,
} from "./rateLimitStore";

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  subject: 200,
  message: 5000,
} as const;

export const CONTACT_RATE_LIMIT = {
  windowMs: 10 * 60 * 1000,
  maxRequests: 5,
} as const;

const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export type ContactFields = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactValidationResult =
  | { ok: true; data: ContactFields; honeypotFilled: boolean }
  | { ok: false; error: string };

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function asTrimmedString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  return value.trim();
}

function isHoneypotFilled(value: unknown): boolean {
  if (typeof value !== "string") {
    return false;
  }
  return value.trim().length > 0;
}

export function isValidEmail(email: string): boolean {
  if (email.length === 0 || email.length > CONTACT_LIMITS.email) {
    return false;
  }
  if (email.includes("..") || email.startsWith(".") || email.includes(" ")) {
    return false;
  }
  return EMAIL_PATTERN.test(email);
}

export function isHoneypotTriggered(body: unknown): boolean {
  if (!body || typeof body !== "object") {
    return false;
  }
  const payload = body as Record<string, unknown>;
  return (
    isHoneypotFilled(payload.contactRef) ||
    isHoneypotFilled(payload.website) ||
    isHoneypotFilled(payload.company)
  );
}

export function validateContactPayload(body: unknown): ContactValidationResult {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body" };
  }

  const payload = body as Record<string, unknown>;
  const honeypotFilled = isHoneypotTriggered(payload);

  const name = asTrimmedString(payload.name);
  const email = asTrimmedString(payload.email);
  const subject = asTrimmedString(payload.subject);
  const message = asTrimmedString(payload.message);

  if (!name || !email || !subject || !message) {
    return { ok: false, error: "All fields are required" };
  }

  if (name.length > CONTACT_LIMITS.name) {
    return { ok: false, error: "Name is too long" };
  }
  if (email.length > CONTACT_LIMITS.email) {
    return { ok: false, error: "Email is too long" };
  }
  if (subject.length > CONTACT_LIMITS.subject) {
    return { ok: false, error: "Subject is too long" };
  }
  if (message.length > CONTACT_LIMITS.message) {
    return { ok: false, error: "Message is too long" };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: "Please enter a valid email address" };
  }

  return {
    ok: true,
    honeypotFilled,
    data: {
      name,
      email,
      subject: stripHeaderBreaks(subject),
      message,
    },
  };
}

function firstForwardedIp(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const first = value.split(",")[0]?.trim();
  return first || null;
}

export function getClientIp(request: Request): string {
  const vercelForwarded = firstForwardedIp(
    request.headers.get("x-vercel-forwarded-for")
  );
  if (vercelForwarded) {
    return vercelForwarded;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  const forwarded = firstForwardedIp(request.headers.get("x-forwarded-for"));
  if (forwarded) {
    return forwarded;
  }

  return "unknown";
}

export async function isRateLimited(
  ip: string,
  now = Date.now()
): Promise<boolean> {
  return consumeRateLimit({
    ip,
    now,
    windowMs: CONTACT_RATE_LIMIT.windowMs,
    maxRequests: CONTACT_RATE_LIMIT.maxRequests,
  });
}

export async function resetRateLimitStore(): Promise<void> {
  await resetPersistentRateLimitStore();
}

export function buildContactEmailHtml(fields: ContactFields): string {
  const name = escapeHtml(fields.name);
  const email = escapeHtml(fields.email);
  const subject = escapeHtml(fields.subject);
  const message = escapeHtml(fields.message);

  return `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4F46E5;">New Portfolio Contact Message</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 12px; font-weight: bold; color: #374151; border-bottom: 1px solid #e5e7eb;">Name</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 12px; font-weight: bold; color: #374151; border-bottom: 1px solid #e5e7eb;">Email</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 8px 12px; font-weight: bold; color: #374151; border-bottom: 1px solid #e5e7eb;">Subject</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${subject}</td>
            </tr>
          </table>
          <div style="margin-top: 16px; padding: 16px; background: #f9fafb; border-radius: 8px;">
            <h3 style="color: #374151; margin: 0 0 8px;">Message:</h3>
            <p style="color: #4b5563; line-height: 1.6; white-space: pre-wrap;">${message}</p>
          </div>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          <p style="color: #9ca3af; font-size: 12px;">Sent from your portfolio contact form</p>
        </div>
      `;
}
