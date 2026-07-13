import { Op } from "sequelize";
import { models } from "../dynamicModels";
import { DashboardStats } from "../interfaces";
import ApiError from "../utils/ApiError";
import { emitLeadUpdate, emitStatsUpdate } from "../utils/socket";

// Sequelize instances are accessed as plain records in controllers,
// so service helpers intentionally return `any`.
/* eslint-disable @typescript-eslint/no-explicit-any */

// Every protected route is scoped through the requesting user's business.
export async function getBusinessForUser(
  userId: string,
  withFaqs = false
): Promise<any> {
  const business = await models.businesses.findOne({
    where: { user_id: userId },
    include: withFaqs ? [{ model: models.faqs }] : [],
  });
  if (!business) {
    throw ApiError.notFound(
      "No business found for this account — create one first via POST /api/businesses"
    );
  }
  return business;
}

export async function getStats(businessId: string): Promise<DashboardStats> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [leadsToday, replied, meetingsBooked, needsApproval] =
    await Promise.all([
      models.leads.count({
        where: {
          business_id: businessId,
          first_contact: { [Op.gte]: startOfDay },
        },
      }),
      models.leads.count({
        where: { business_id: businessId, status: "replied" },
      }),
      models.leads.count({
        where: { business_id: businessId, status: "meeting_booked" },
      }),
      models.leads.count({
        where: { business_id: businessId, status: "needs_approval" },
      }),
    ]);

  return {
    leads_today: leadsToday,
    replied,
    meetings_booked: meetingsBooked,
    needs_approval: needsApproval,
  };
}

// Push a lead change + refreshed stats to every connected dashboard.
export async function broadcastLeadChange(
  businessId: string,
  lead: unknown
): Promise<void> {
  emitLeadUpdate(businessId, lead);
  emitStatsUpdate(businessId, await getStats(businessId));
}

// Loads a lead and verifies it belongs to the user's business.
export async function getOwnedLead(
  userId: string,
  leadId: string
): Promise<{ business: any; lead: any }> {
  const business = await getBusinessForUser(userId);
  const lead = await models.leads.findOne({
    where: { id: leadId, business_id: business.id },
  });
  if (!lead) throw ApiError.notFound("Lead not found");
  return { business, lead };
}
