import bcrypt from "bcryptjs";
import { Organization, toOrganizationResponse } from "../models/organization.model.js";
import { uploadImage } from "../services/upload.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { clearAuthCookie, setAuthCookie } from "../utils/cookies.js";
import { signAuthToken } from "../utils/token.js";

const sendOrganization = (req, res, statusCode, message, organization) => {
  setAuthCookie(res, signAuthToken(organization._id.toString()), req.get("origin"));
  res.status(statusCode).json({
    success: true,
    message,
    data: toOrganizationResponse(organization),
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, description } = req.validated.body;
  const existing = await Organization.findOne({ email });

  if (existing) {
    throw new ApiError(409, "An organization with this email already exists");
  }

  let logo;

  if (req.file) {
    logo = await uploadImage(
      req.file.buffer,
      "organizations",
      req.file.mimetype
    );
  }

  const organization = await Organization.create({
    name,
    email,
    phone,
    description,
    passwordHash: await bcrypt.hash(password, 10),
    logo,
  });

  sendOrganization(req, res, 201, "Account created", organization);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const organization = await Organization.findOne({ email }).select(
    "+passwordHash"
  );
  const passwordMatches = organization
    ? await bcrypt.compare(password, organization.passwordHash)
    : false;

  if (!organization || !passwordMatches) {
    throw new ApiError(401, "Email or password is incorrect");
  }

  if (organization.active === false) {
    throw new ApiError(403, "This organization has been deactivated");
  }

  sendOrganization(req, res, 200, "Logged in", organization);
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res, req.get("origin"));
  res.status(200).json({
    success: true,
    message: "Logged out",
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Account loaded",
    data: toOrganizationResponse(req.organization),
  });
});
