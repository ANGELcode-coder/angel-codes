import { NextResponse } from "next/server";
import {
  buildContactEmailHtml,
  getClientIp,
  isHoneypotTriggered,
  isRateLimited,
  stripHeaderBreaks,
  validateContactPayload,
} from "@/lib/contact";
import {
  createGmailTransporter,
  getContactMailConfig,
  getSafeMailErrorDiagnostics,
} from "@/lib/mailer";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    let limited = false;
    try {
      limited = await isRateLimited(ip);
    } catch (error) {
      console.warn(
        "Contact rate limiter failed unexpectedly; allowing the request to continue.",
        error
      );
    }
    if (limited) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    if (isHoneypotTriggered(body)) {
      return NextResponse.json({ success: true });
    }

    const validation = validateContactPayload(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { name, email, subject, message } = validation.data;
    const safeReplyTo = stripHeaderBreaks(email);
    const safeSubject = stripHeaderBreaks(subject);
    const safeFromName = stripHeaderBreaks(name).replace(/["\\]/g, "");

    const mailConfig = getContactMailConfig();
    if (!mailConfig.ok) {
      console.error(
        `Contact form mail is not configured. Missing environment variable(s): ${mailConfig.missing.join(", ")}.`
      );
      return NextResponse.json(
        {
          error:
            "Contact form is temporarily unavailable. Please email me directly.",
        },
        { status: 503 }
      );
    }

    try {
      const transporter = createGmailTransporter(mailConfig.config);
      await transporter.sendMail({
        from: `"${safeFromName}" <${mailConfig.config.user}>`,
        replyTo: safeReplyTo,
        to: mailConfig.config.to,
        subject: `Portfolio Contact: ${safeSubject}`,
        html: buildContactEmailHtml({ name, email, subject, message }),
      });
    } catch (error) {
      console.error(
        "Contact form mail send failed.",
        getSafeMailErrorDiagnostics(error)
      );
      return NextResponse.json(
        { error: "Failed to send message. Please try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(
      "Contact form error:",
      getSafeMailErrorDiagnostics(error)
    );
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}
