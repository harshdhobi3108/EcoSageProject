
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const MAX_MESSAGE_LENGTH = 5000;
const MAX_NAME_LENGTH = 100;

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}

export async function POST(request: NextRequest) {
  try {
    const smtpEmail = process.env.SMTP_EMAIL;
    const smtpPassword = process.env.SMTP_PASSWORD;

    if (!smtpEmail || !smtpPassword) {
      console.error("Contact email configuration is missing.");

      return NextResponse.json(
        { success: false, message: "Contact service is temporarily unavailable." },
        { status: 503 }
      );
    }

    const body = await request.json();

    // Honeypot field: genuine visitors should leave this empty.
    if (clean(body.website)) {
      return NextResponse.json({
        success: true,
        message: "Your message has been received.",
      });
    }

    const name = clean(body.name);
    const email = clean(body.email).toLowerCase();
    const subject = clean(body.subject);
    const orderId = clean(body.orderId);
    const message = clean(body.message);

    if (
      name.length < 2 ||
      name.length > MAX_NAME_LENGTH ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      !subject ||
      subject.length > 120 ||
      orderId.length > 100 ||
      message.length < 10 ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        { success: false, message: "Please check your details and try again." },
        { status: 400 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpEmail,
        pass: smtpPassword,
      },
    });

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeOrderId = escapeHtml(orderId || "Not provided");
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    await transporter.sendMail({
      from: {
        name: "EcoSage Website",
        address: smtpEmail,
      },
      to: smtpEmail,
      replyTo: {
        name,
        address: email,
      },
      subject: `[EcoSage Contact] ${subject}`,
      text: [
        "New customer enquiry from EcoSage",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        `Order ID: ${orderId || "Not provided"}`,
        "",
        "Message:",
        message,
      ].join("\n"),
      html: `
        <div style="font-family:Arial,sans-serif;color:#263a2d;max-width:640px;margin:auto;padding:24px;">
          <div style="background:#19382b;padding:24px;border-radius:12px;color:white;">
            <h1 style="margin:0;font-size:23px;">EcoSage</h1>
            <p style="margin:8px 0 0;color:#dce7d8;font-size:13px;">New customer enquiry</p>
          </div>

          <div style="padding:24px 4px;">
            <p><strong>Name:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            <p><strong>Subject:</strong> ${safeSubject}</p>
            <p><strong>Order reference:</strong> ${safeOrderId}</p>

            <div style="margin-top:24px;padding:20px;background:#f6f6f0;border-radius:10px;">
              <p style="margin-top:0;font-weight:bold;">Message</p>
              <p style="line-height:1.7;">${safeMessage}</p>
            </div>
          </div>

          <p style="font-size:12px;color:#888;border-top:1px solid #eee;padding-top:16px;">
            Reply directly to this email to respond to the customer.
          </p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: "Your message has been sent successfully.",
    });
  } catch (error) {
    console.error("Contact form submission failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We couldn't send your message right now. Please try again later.",
      },
      { status: 500 }
    );
  }
}
