import { env } from "../config/env.js";
import { isMailConfigured, mailer } from "../config/mail.js";
import { ApiError } from "../utils/ApiError.js";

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
