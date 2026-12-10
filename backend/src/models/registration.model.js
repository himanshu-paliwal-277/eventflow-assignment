import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    fieldId: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, required: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    eventName: { type: String, required: true },
    eventSlug: { type: String, required: true },
    ticketCategoryId: { type: String, required: true },
    ticketName: { type: String, required: true },
    attendeeName: { type: String, required: true },
    attendeeEmail: { type: String, required: true, lowercase: true },
    attendeePhone: { type: String, default: "" },
    answers: { type: [answerSchema], default: [] },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Registration = mongoose.model("Registration", registrationSchema);
