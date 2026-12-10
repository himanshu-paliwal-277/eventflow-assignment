import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Organization } from "../models/organization.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    throw new ApiError(401, "Please log in");
  }

  let payload;

  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Please log in again");
  }

  const organization = await Organization.findById(payload.organizationId);

  if (!organization) {
    throw new ApiError(401, "Please log in again");
  }

  if (organization.active === false) {
    throw new ApiError(401, "This organization has been deactivated");
  }

  req.organization = organization;
  next();
});
