import { Response } from "express";
import { models } from "../dynamicModels";
import { AuthRequest } from "../interfaces";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import {
  getBusinessForUser,
  getOwnedLead,
  broadcastLeadChange,
} from "../services/lead.service";
import {
  getOrCreateAvailability,
  generateSlots,
} from "../services/availability.service";
import {
  isGoogleConnected,
  getBusyIntervals,
  createCalendarEvent,
  overlapsBusy,
} from "../services/googleCalendar.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Real slots: generated from the business's configured availability
// (working days, hours, meeting length), minus already-booked meetings,
// minus anything busy on the connected Google calendar.
export const getSlots = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const availability = await getOrCreateAvailability(business.id);

    const booked: any[] = await models.meetings.findAll({
      where: { status: "booked" },
      include: [
        {
          model: models.leads,
          where: { business_id: business.id },
          attributes: [],
          required: true,
        },
      ],
    });
    const taken = new Set(
      booked.map((m) => new Date(m.slot_time).toISOString())
    );

    let slots = generateSlots(availability, taken);

    if (isGoogleConnected(availability) && slots.length > 0) {
      const timeMin = new Date();
      const timeMax = new Date();
      timeMax.setDate(timeMax.getDate() + 15);
      const busy = await getBusyIntervals(availability, timeMin, timeMax);
      slots = slots.filter(
        (s) => !overlapsBusy(s.slot_time, availability.slot_minutes, busy)
      );
    }

    res.json(new ApiResponse(200, slots));
  }
);

export const bookMeeting = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { lead_id, slot_time } = req.body as {
      lead_id: string;
      slot_time: string;
    };

    const { business, lead } = await getOwnedLead(req.user!.id, lead_id);

    const meeting: any = await models.meetings.create({
      lead_id,
      slot_time: new Date(slot_time),
      status: "booked",
    });

    await lead.update({ status: "meeting_booked" });

    // Mirror the booking onto the owner's Google calendar when connected.
    const availability = await getOrCreateAvailability(business.id);
    if (isGoogleConnected(availability)) {
      const start = new Date(slot_time);
      const end = new Date(start);
      end.setMinutes(end.getMinutes() + (availability.slot_minutes || 30));
      const eventId = await createCalendarEvent(availability, {
        summary: `Meeting with ${lead.name} — ${business.name}`,
        description: `Booked via LeadPilot (lead from ${lead.channel}).`,
        start,
        end,
      });
      if (eventId) await meeting.update({ google_event_id: eventId });
    }

    await broadcastLeadChange(business.id, lead);

    res.status(201).json(new ApiResponse(201, meeting, "Meeting booked"));
  }
);
