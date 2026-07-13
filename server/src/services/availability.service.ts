import { models } from "../dynamicModels";

/* eslint-disable @typescript-eslint/no-explicit-any */

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Every business gets sensible defaults (Mon–Fri, 9–6, 30 min) until
// the owner customizes them in onboarding.
export async function getOrCreateAvailability(businessId: string): Promise<any> {
  const [availability] = await models.availabilities.findOrCreate({
    where: { business_id: businessId },
    defaults: { business_id: businessId },
  });
  return availability;
}

/**
 * Generates bookable slot times from the business's configured
 * availability, skipping anything already booked. This is what a real
 * calendar provider (Google etc.) will replace/augment later — the
 * shape of the output stays the same.
 */
export function generateSlots(
  availability: any,
  taken: Set<string>,
  { maxSlots = 24, daysAhead = 14 } = {}
): { slot_time: string }[] {
  const [startH, startM] = String(availability.day_start).split(":").map(Number);
  const [endH, endM] = String(availability.day_end).split(":").map(Number);
  const step = Number(availability.slot_minutes) || 30;
  const workDays: string[] = availability.work_days ?? [];

  const slots: { slot_time: string }[] = [];

  for (let d = 1; d <= daysAhead && slots.length < maxSlots; d++) {
    const day = new Date();
    day.setDate(day.getDate() + d);
    if (!workDays.includes(DAY_NAMES[day.getDay()])) continue;

    const cursor = new Date(day);
    cursor.setHours(startH, startM, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(endH, endM, 0, 0);

    while (cursor < dayEnd && slots.length < maxSlots) {
      const iso = cursor.toISOString();
      if (!taken.has(iso)) slots.push({ slot_time: iso });
      cursor.setMinutes(cursor.getMinutes() + step);
    }
  }

  return slots;
}
