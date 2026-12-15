import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  addDaysISO,
  enrichMember,
  generateInvoiceNumber,
  readDb,
  writeDb,
} from "@/lib/db";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  const { id } = await context.params;

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "admin" && user.memberId !== id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      planId?: string;
      method?: "Card" | "UPI" | "Cash" | "Bank Transfer";
    };

    const db = readDb();
    const index = db.members.findIndex((m) => m.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const member = db.members[index];
    const targetPlanId = body.planId || member.planId;
    const plan = db.plans.find((p) => p.id === targetPlanId);
    if (!plan) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    const now = new Date();
    const todayISO = addDaysISO(now, 0);
    const currentExpiry = new Date(`${member.expiryDate}T00:00:00`);
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const baseForExtension =
      currentExpiry.getTime() > todayMidnight.getTime() ? currentExpiry : todayMidnight;

    const newExpiryDate = addDaysISO(baseForExtension, plan.durationDays);

    member.planId = plan.id;
    member.paused = false;
    if (currentExpiry.getTime() <= todayMidnight.getTime()) {
      member.startDate = todayISO;
    }
    member.expiryDate = newExpiryDate;

    member.payments.unshift({
      id: `pay-${Date.now()}`,
      invoiceNumber: generateInvoiceNumber(),
      date: todayISO,
      amount: plan.price,
      planId: plan.id,
      planName: plan.name,
      method: body.method || "Card",
      status: "Paid",
    });

    db.reminders = db.reminders.map((rem) =>
      rem.memberId === member.id ? { ...rem, status: "Acknowledged" } : rem
    );

    db.members[index] = member;
    writeDb(db);

    return NextResponse.json({
      member: enrichMember(db, member),
      message: `Membership renewed on ${plan.name} until ${newExpiryDate}.`,
    });
  } catch {
    return NextResponse.json({ error: "Renewal failed." }, { status: 500 });
  }
}
