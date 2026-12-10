import { z } from "zod";

const id = z.string().trim().min(1).max(80);
const text = (max) => z.string().trim().max(max);
const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value === "" || /^https?:\/\//.test(value),
    "Use an uploaded image"
  );

const hero = z.object({
  id,
  type: z.literal("hero"),
  heading: text(140),
  subtitle: text(400),
  imageUrl,
});

const about = z.object({
  id,
  type: z.literal("about"),
  heading: text(140),
  description: text(2000),
  highlights: z.array(text(80)).max(8),
});

const schedule = z.object({
  id,
  type: z.literal("schedule"),
  heading: text(140),
  items: z
    .array(
      z.object({
        id,
        time: text(40),
        title: text(140),
        description: text(400),
      })
    )
    .max(20),
});

const speakers = z.object({
  id,
  type: z.literal("speakers"),
  heading: text(140),
  people: z
    .array(
      z.object({
        id,
        name: text(80),
        role: text(80),
        bio: text(400),
        imageUrl,
      })
    )
    .max(20),
});

const sponsors = z.object({
  id,
  type: z.literal("sponsors"),
  heading: text(140),
  sponsors: z
    .array(
      z.object({
        id,
        name: text(80),
        website: z
          .string()
          .trim()
          .max(200)
          .refine(
            (value) => value === "" || /^https?:\/\/\S+$/.test(value),
            "Website must start with http:// or https://"
          ),
        imageUrl,
      })
    )
    .max(20),
});

const venue = z.object({
  id,
  type: z.literal("venue"),
  heading: text(140),
  location: text(200),
  address: text(300),
  directions: text(500),
});

const faqs = z.object({
  id,
  type: z.literal("faqs"),
  heading: text(140),
  items: z
    .array(
      z.object({
        id,
        question: text(200),
        answer: text(800),
      })
    )
    .max(20),
});

const contact = z.object({
  id,
  type: z.literal("contact"),
  heading: text(140),
  name: text(120),
  email: z
    .string()
    .trim()
    .max(160)
    .refine((value) => value === "" || z.email().safeParse(value).success, "Enter a valid email"),
  phone: text(20),
});

export const landingPageSchema = z.object({
  body: z.object({
    template: z.enum(["classic", "poster"]),
    theme: z.object({
      primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Choose a primary color"),
      backgroundColor: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/, "Choose a background color"),
      textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Choose a text color"),
      fontFamily: z.enum(["Inter", "Georgia", "Trebuchet MS", "Palatino"]),
    }),
    sections: z
      .array(
        z.discriminatedUnion("type", [
          hero,
          about,
          schedule,
          speakers,
          sponsors,
          venue,
          faqs,
          contact,
        ])
      )
      .max(20),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});
