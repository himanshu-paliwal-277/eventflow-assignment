import { Event, toEventResponse } from "../models/event.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const eventEnd = (event) => new Date(`${event.date}T${event.endTime}:00`);

export const getDashboard = asyncHandler(async (req, res) => {
  const events = await Event.find({
    organizationId: req.organization._id,
  }).sort({ date: 1, startTime: 1 });

  const now = new Date();
  const upcomingEvents = [];
  const pastEvents = [];

  for (const event of events) {
    if (eventEnd(event) < now) {
      pastEvents.push(event);
    } else {
      upcomingEvents.push(event);
    }
  }

  pastEvents.reverse();

  res.status(200).json({
    success: true,
    message: "Dashboard loaded",
    data: {
      totalEvents: events.length,
      activeEvents: upcomingEvents.filter((event) => event.status !== "cancelled")
        .length,
      totalRegistrations: 0,
      upcomingEvents: upcomingEvents.map(toEventResponse),
      pastEvents: pastEvents.map(toEventResponse),
      recentRegistrations: [],
    },
  });
});
