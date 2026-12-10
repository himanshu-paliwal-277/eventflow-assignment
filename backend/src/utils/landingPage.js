import crypto from "crypto";

const sectionId = () => crypto.randomUUID();

export const defaultTheme = {
  primaryColor: "#0f766e",
  backgroundColor: "#ffffff",
  textColor: "#0f172a",
  fontFamily: "Inter",
};

export const buildDefaultLandingPage = (event) => ({
  template: "classic",
  theme: { ...defaultTheme },
  sections: [
    {
      id: sectionId(),
      type: "hero",
      heading: event.name,
      subtitle: event.description,
      imageUrl: event.banner?.url ?? "",
    },
    {
      id: sectionId(),
      type: "about",
      heading: "About the event",
      description: event.description,
      highlights: [event.category, event.mode === "online" ? "Online" : "In person"],
    },
    {
      id: sectionId(),
      type: "schedule",
      heading: "Event schedule",
      items: [
        {
          id: sectionId(),
          time: `${event.startTime}–${event.endTime}`,
          title: event.name,
          description: event.venue,
        },
      ],
    },
    {
      id: sectionId(),
      type: "speakers",
      heading: "Speakers / guests",
      people: [],
    },
    {
      id: sectionId(),
      type: "sponsors",
      heading: "Sponsors",
      sponsors: [],
    },
    {
      id: sectionId(),
      type: "venue",
      heading: "Venue details",
      location: event.venue,
      address: event.venue,
      directions:
        event.mode === "online"
          ? "This event is online. Use the meeting link to join."
          : "",
    },
    {
      id: sectionId(),
      type: "faqs",
      heading: "FAQs",
      items: [],
    },
    {
      id: sectionId(),
      type: "contact",
      heading: "Contact information",
      name: event.organizerName,
      email: event.contactEmail,
      phone: event.contactPhone,
    },
  ],
});

export const resolveLandingPage = (event) => {
  const page = event.landingPage;

  if (page?.theme && Array.isArray(page.sections)) {
    return {
      ...page,
      template: page.template === "poster" ? "poster" : "classic",
    };
  }

  return buildDefaultLandingPage(event);
};
