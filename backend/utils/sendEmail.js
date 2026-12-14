import nodemailer from "nodemailer";

const sendViaSendGrid = async ({ to, subject, text, html, from }) => {
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from },
      subject,
      content: [
        ...(text ? [{ type: "text/plain", value: text }] : []),
        ...(html ? [{ type: "text/html", value: html }] : []),
      ],
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const msg = data?.errors?.[0]?.message || `SendGrid API error (${res.status})`;
    throw new Error(msg);
  }

  return {
    skipped: false,
    messageId: res.headers.get("x-message-id") || "sendgrid",
  };
};

const sendViaResend = async ({ to, subject, text, html, from }) => {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Resend API error (${res.status})`);
  }

  return { skipped: false, messageId: data.id || "resend" };
};

const sendViaBrevo = async ({ to, subject, text, html, from }) => {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { email: from },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Brevo API error (${res.status})`);
  }

  return { skipped: false, messageId: data.messageId || "brevo" };
};

const buildTransport = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SERVICE } = process.env;

  if ((!SMTP_HOST && !SMTP_SERVICE) || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  const port = Number(SMTP_PORT || 587);

  return nodemailer.createTransport({
    ...(SMTP_SERVICE ? { service: SMTP_SERVICE } : { host: SMTP_HOST }),
    port,
    secure: port === 465,
    requireTLS: port === 587,
    family: 4,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, text, html }) => {
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

  if (process.env.SENDGRID_API_KEY && from) {
    return sendViaSendGrid({ to, subject, text, html, from });
  }

  if (process.env.RESEND_API_KEY) {
    return sendViaResend({
      to,
      subject,
      text,
      html,
      from: from || "onboarding@resend.dev",
    });
  }

  if (process.env.BREVO_API_KEY && from) {
    return sendViaBrevo({ to, subject, text, html, from });
  }

  const transporter = buildTransport();

  if (!transporter || !from) {
    console.warn("Email skipped: SMTP/email configuration is missing.");
    return {
      skipped: true,
      message: "SMTP configuration is missing.",
    };
  }

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });

    return {
      skipped: false,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("SMTP sendMail failed:", error?.code || "", error?.message);
    throw error;
  }
};

export default sendEmail;
