import { Event } from "../models/event.model.js";

const slugify = (name) => {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug.slice(0, 60) || "event";
};

export const createUniqueSlug = async (name) => {
  const base = slugify(name);
  let slug = base;
  let suffix = 1;

  while (await Event.exists({ slug })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
};
