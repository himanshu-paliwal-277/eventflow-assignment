import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Admin } from "../models/admin.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAdmin = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.adminToken;

  if (!token) {
    throw new ApiError(401, "Please log in");
  }

  let payload;

  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Please log in again");
  }

  if (!payload.adminId) {
    throw new ApiError(401, "Please log in again");
  }

  const admin = await Admin.findById(payload.adminId);

  if (!admin) {
    throw new ApiError(401, "Please log in again");
  }

  req.admin = admin;
  next();
});
