import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { Admin } from "../models/admin.model.js";

const demoEmail = "admin@eventflow.local";
const demoPassword = "adminpass1";

export const ensureAdmin = async () => {
  const configured = Boolean(env.ADMIN_EMAIL && env.ADMIN_PASSWORD);
  const email = configured
    ? env.ADMIN_EMAIL
    : env.NODE_ENV === "development"
      ? demoEmail
      : "";
  const password = configured
    ? env.ADMIN_PASSWORD
    : env.NODE_ENV === "development"
      ? demoPassword
      : "";

  if (!email || !password) {
    console.log("Admin: not configured");
    return;
  }

  await Admin.findOneAndUpdate(
    { email },
    {
      email,
      name: "Platform admin",
      passwordHash: await bcrypt.hash(password, 10),
    },
    { upsert: true }
  );

  console.log(`Admin: ready (${email})`);
};
