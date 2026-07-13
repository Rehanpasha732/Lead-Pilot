import { Op } from "sequelize";
import { models } from "../dynamicModels";
import { provider } from "../config/ai";

/**
 * AI usage limits.
 *
 * Two caps guard the account:
 *  - a daily cap, so one busy day (or a loop) can't burn a month's quota
 *  - a monthly cap, which is what the customer's plan actually sells
 *
 * When a cap is hit the lead is still captured and a safe draft is still
 * created — we just stop calling the AI. A lead is never lost to a limit.
 */

const MONTHLY_BY_PLAN: Record<string, number> = {
  starter: 100,
  growth: 500,
  scale: 2000,
};

const dailyLimit = () => Number(process.env.AI_DAILY_LIMIT || 25);

const monthlyLimit = (plan?: string) =>
  Number(
    process.env.AI_MONTHLY_LIMIT ||
      MONTHLY_BY_PLAN[plan || "growth"] ||
      MONTHLY_BY_PLAN.growth
  );

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const startOfMonth = () => {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

const countSince = (businessId: string, since: Date) =>
  models.ai_usage.count({
    where: { business_id: businessId, created_at: { [Op.gte]: since } },
  });

export interface UsageSummary {
  day: { used: number; limit: number };
  month: { used: number; limit: number };
  allowed: boolean;
  reason?: string;
}

export async function getUsage(
  businessId: string,
  plan?: string
): Promise<UsageSummary> {
  const [today, month] = await Promise.all([
    countSince(businessId, startOfToday()),
    countSince(businessId, startOfMonth()),
  ]);

  const dLimit = dailyLimit();
  const mLimit = monthlyLimit(plan);

  let reason: string | undefined;
  if (month >= mLimit) {
    reason = `You've used all ${mLimit} AI replies in your plan this month.`;
  } else if (today >= dLimit) {
    reason = `You've hit today's limit of ${dLimit} AI replies. It resets tomorrow.`;
  }

  return {
    day: { used: today, limit: dLimit },
    month: { used: month, limit: mLimit },
    allowed: !reason,
    reason,
  };
}

export async function recordAiCall(
  businessId: string,
  kind: "reply" | "regenerate" = "reply"
): Promise<void> {
  await models.ai_usage.create({
    business_id: businessId,
    provider,
    model: process.env.AI_MODEL || null,
    kind,
  });
}
