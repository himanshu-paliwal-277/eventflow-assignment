import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    description: { type: String, default: "", trim: true },
    logo: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Organization = mongoose.model("Organization", organizationSchema);

export const toOrganizationResponse = (organization) => ({
  id: organization._id,
  name: organization.name,
  email: organization.email,
  phone: organization.phone,
  description: organization.description ?? "",
  logoUrl: organization.logo?.url ?? null,
  active: organization.active !== false,
  createdAt: organization.createdAt,
});
