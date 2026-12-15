import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { enrichMember, readDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = readDb();
  const enrichedMembers = db.members.map((m) => enrichMember(db, m));

  const counts = {
    totalMembers: enrichedMembers.length,
    active: enrichedMembers.filter((m) => m.status === "Active").length,
    expiringSoon: enrichedMembers.filter((m) => m.status === "Expiring Soon").length,
    expired: enrichedMembers.filter((m) => m.status === "Expired").length,
    paused: enrichedMembers.filter((m) => m.status === "Paused").length,
  };

  const totalRevenue = enrichedMembers.reduce((sum, m) => sum + m.totalPaid, 0);

  const planDistribution = db.plans.map((plan) => {
    const subscribers = enrichedMembers.filter((m) => m.planId === plan.id);
    return {
      planId: plan.id,
      planName: plan.name,
      category: plan.category,
      price: plan.price,
      billingLabel: plan.billingLabel,
      count: subscribers.length,
      revenue: subscribers.reduce((sum, m) => sum + m.totalPaid, 0),
    };
  });

  const dueQueue = enrichedMembers
    .filter((m) => m.status === "Expiring Soon" || m.status === "Expired")
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  return NextResponse.json({
    settings: db.settings,
    counts,
    totalRevenue,
    planDistribution,
    dueQueue,
    members: enrichedMembers,
    plans: db.plans,
    reminderRules: db.reminderRules,
    reminders: db.reminders,
  });
}
