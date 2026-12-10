import { env } from "../config/env.js";
import { isMailConfigured, mailer } from "../config/mail.js";
import { ApiError } from "../utils/ApiError.js";

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const escaped = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return escaped[character];
  });

export const deliverRegistrationEmail = async ({
  to,
  eventName,
  code,
  ticketName,
  when,
  venue,
}) => {
  const subject = `You're registered for ${eventName}`;
  const text = [
    `You're registered for ${eventName}.`,
    `Registration ID: ${code}`,
    `Ticket: ${ticketName}`,
    `When: ${when}`,
    `Where: ${venue}`,
  ].join("\n");

  if (!isMailConfigured || !mailer) {
    console.log(`[email skipped] To ${to}\n${text}`);
    return false;
  }

  try {
    await sendMail({
      to,
      subject,
      text,
      html: `<p>You're registered for <strong>${escapeHtml(eventName)}</strong>.</p>
<p>Registration ID: <strong>${escapeHtml(code)}</strong></p>
<p>Ticket: ${escapeHtml(ticketName)}</p>
<p>When: ${escapeHtml(when)}</p>
<p>Where: ${escapeHtml(venue)}</p>`,
    });
    return true;
  } catch (error) {
    console.error("Registration email failed:", error.message);
    return false;
  }
};

export const sendMail = async ({ to, subject, html, text }) => {
  if (!isMailConfigured || !mailer) {
    throw new ApiError(500, "Email is not configured");
  }

  return mailer.sendMail({
    from: env.EMAIL_FROM || env.SMTP_USER,
    to,
    subject,
    html,
    text,
  });
};
