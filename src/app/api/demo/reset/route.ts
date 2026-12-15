import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { resetDb } from "@/lib/db";

export async function POST() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const db = resetDb();
  return NextResponse.json({
    ok: true,
    totalMembers: db.members.length,
    totalPlans: db.plans.length,
  });
}
