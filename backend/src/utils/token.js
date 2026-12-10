import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAuthToken = (organizationId) =>
  jwt.sign({ organizationId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });

export const signAdminToken = (adminId) =>
  jwt.sign({ adminId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
