import mongoose from "mongoose";
import { resolveLandingPage } from "../utils/landingPage.js";
import { resolveRegistration } from "../utils/registrationDefaults.js";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  { _id: false }
);

const ticketSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    sold: { type: Number, default: 0 },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    mode: { type: String, enum: ["online", "offline"], required: true },
    venue: { type: String, required: true, trim: true },
    organizerName: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true },
    contactPhone: { type: String, required: true, trim: true },
    banner: { type: imageSchema, default: () => ({}) },
    logo: { type: imageSchema, default: () => ({}) },
    status: {
      type: String,
      enum: ["draft", "published", "cancelled"],
      default: "draft",
    },
    landingPage: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    registrationForm: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    tickets: { type: [ticketSchema], default: undefined },
    registrationOpens: { type: String, default: null },
    registrationCloses: { type: String, default: null },
    registrationLimit: { type: Number, default: null },
    registrationCount: { type: Number, default: 0 },
    registrationsClosed: { type: Boolean, default: false },
    takenDown: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Event = mongoose.model("Event", eventSchema);

export const toEventSummary = (event) => ({
  id: event._id,
  name: event.name,
  slug: event.slug,
  description: event.description,
  category: event.category,
  date: event.date,
  startTime: event.startTime,
  endTime: event.endTime,
  mode: event.mode,
  venue: event.venue,
  organizerName: event.organizerName,
  contactEmail: event.contactEmail,
  contactPhone: event.contactPhone,
  bannerUrl: event.banner?.url ?? null,
  logoUrl: event.logo?.url ?? null,
  status: event.status,
  registrationsClosed: Boolean(event.registrationsClosed),
  takenDown: Boolean(event.takenDown),
  createdAt: event.createdAt,
  updatedAt: event.updatedAt,
});

export const toEventResponse = (event) => ({
  ...toEventSummary(event),
  landingPage: resolveLandingPage(event),
  ...resolveRegistration(event),
});
