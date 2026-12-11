import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Event } from "../models/event.model.js";
import { Organization } from "../models/organization.model.js";
import { Registration } from "../models/registration.model.js";
import { Admin, toAdminResponse } from "../models/admin.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { clearAdminCookie, setAdminCookie } from "../utils/cookies.js";
import { signAdminToken } from "../utils/token.js";

const findByIdOr404 = async (model, id, message) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(404, message);
  }

  const document = await model.findById(id);

  if (!document) {
    throw new ApiError(404, message);
  }

  return document;
};

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const admin = await Admin.findOne({ email }).select("+passwordHash");
  const passwordMatches = admin ? await bcrypt.compare(password, admin.passwordHash) : false;

  if (!admin || !passwordMatches) {
    throw new ApiError(401, "Email or password is incorrect");
  }

  setAdminCookie(res, signAdminToken(admin._id.toString()), req.get("origin"));
  res.status(200).json({
    success: true,
    message: "Logged in",
    data: toAdminResponse(admin),
  });
});

export const adminLogout = asyncHandler(async (req, res) => {
  clearAdminCookie(res, req.get("origin"));
  res.status(200).json({
    success: true,
    message: "Logged out",
  });
});

export const adminMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Account loaded",
    data: toAdminResponse(req.admin),
  });
});

export const adminOverview = asyncHandler(async (req, res) => {
  const [organizations, events, registrationCount] = await Promise.all([
    Organization.find().sort({ createdAt: -1 }),
    Event.find().sort({ createdAt: -1 }).populate("organizationId", "name"),
    Registration.countDocuments(),
  ]);

  const eventCountByOrg = new Map();

  for (const event of events) {
    const organizationId = String(event.organizationId?._id ?? event.organizationId);
    eventCountByOrg.set(organizationId, (eventCountByOrg.get(organizationId) ?? 0) + 1);
  }

  res.status(200).json({
    success: true,
    message: "Platform overview loaded",
    data: {
      organizationCount: organizations.length,
      eventCount: events.length,
      registrationCount,
      organizations: organizations.map((organization) => ({
        id: organization._id,
        name: organization.name,
        email: organization.email,
        phone: organization.phone,
        active: organization.active !== false,
        eventCount: eventCountByOrg.get(String(organization._id)) ?? 0,
        createdAt: organization.createdAt,
      })),
      events: events.map((event) => ({
        id: event._id,
        name: event.name,
        slug: event.slug,
        organizationName: event.organizationId?.name ?? "Unknown organization",
        status: event.status,
        takenDown: Boolean(event.takenDown),
        registrationCount: event.registrationCount ?? 0,
        createdAt: event.createdAt,
      })),
    },
  });
});

export const setOrganizationActive = (active) =>
  asyncHandler(async (req, res) => {
    const organization = await findByIdOr404(
      Organization,
      req.params.id,
      "Organization not found"
    );
    organization.active = active;
    await organization.save();

    res.status(200).json({
      success: true,
      message: active ? "Organization activated" : "Organization deactivated",
      data: {
        id: organization._id,
        active: organization.active,
      },
    });
  });

export const setEventTakenDown = (takenDown) =>
  asyncHandler(async (req, res) => {
    const event = await findByIdOr404(Event, req.params.id, "Event not found");
    event.takenDown = takenDown;
    await event.save();

    res.status(200).json({
      success: true,
      message: takenDown ? "Event taken down" : "Event restored",
      data: {
        id: event._id,
        takenDown: Boolean(event.takenDown),
      },
    });
  });
