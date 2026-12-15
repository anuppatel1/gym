import { NextResponse } from "next/server";
import { computeMembershipStatus, readDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  const activePlans = db.plans.filter((p) => p.isActive);
  const activeMembersCount = db.members.filter(
    (m) => computeMembershipStatus(m, db.settings.expiringThresholdDays) !== "Expired"
  ).length;

  return NextResponse.json({
    settings: db.settings,
    plans: activePlans,
    stats: {
      totalMembers: db.members.length,
      activeMembers: activeMembersCount,
      plansCount: activePlans.length,
    },
  });
}
