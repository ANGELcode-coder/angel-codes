import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
  buildContactEmailHtml,
  getClientIp,
  isHoneypotTriggered,
  isRateLimited,
  stripHeaderBreaks,
  validateContactPayload,
} from "@/lib/contact";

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

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"${safeFromName}" <${process.env.GMAIL_USER}>`,
      replyTo: safeReplyTo,
      to: process.env.CONTACT_EMAIL || "ngohangelzee@gmail.com",
      subject: `Portfolio Contact: ${safeSubject}`,
      html: buildContactEmailHtml({ name, email, subject, message }),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}
