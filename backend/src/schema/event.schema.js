import { z } from "zod";

const categories = [
  "Conference",
  "Workshop",
  "Meetup",
  "Fest",
  "Webinar",
  "Hackathon",
  "Other",
];

const request = (body) =>
  z.object({
    body,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
  });

const eventBody = z
  .object({
    name: z.string().trim().min(2, "Event name is required").max(120),
    description: z
      .string()
      .trim()
      .min(10, "Description should be at least 10 characters")
      .max(2000),
    category: z.enum(categories, "Choose an event category"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Choose a start time"),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Choose an end time"),
    mode: z.enum(["online", "offline"], "Choose online or offline"),
    venue: z.string().trim().min(2, "Venue or meeting link is required").max(200),
    organizerName: z.string().trim().min(2, "Organizer name is required").max(120),
    contactEmail: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Enter a valid contact email")),
    contactPhone: z
      .string()
      .trim()
      .regex(/^[0-9+\-()\s]{8,20}$/, "Enter a valid contact phone"),
  })
  .superRefine((value, context) => {
    const [year, month, day] = value.date.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const isRealDate =
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day;

    if (!isRealDate) {
      context.addIssue({
        code: "custom",
        path: ["date"],
        message: "Choose a valid date",
      });
    }

    if (value.startTime >= value.endTime) {
      context.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "End time must be after the start time",
      });
    }
  });

export const eventSchema = request(eventBody);
export const eventCategories = categories;
