import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  addDaysISO,
  enrichMember,
  generateInvoiceNumber,
  generateNextMemberCode,
  readDb,
  writeDb,
} from "@/lib/db";
import { MemberRecord } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const db = readDb();
  return NextResponse.json({
    members: db.members.map((m) => enrichMember(db, m)),
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      phone?: string;
      gender?: "Male" | "Female" | "Other";
      dateOfBirth?: string;
      emergencyContact?: string;
      address?: string;
      fitnessGoal?: string;
      assignedTrainer?: string;
      planId?: string;
      startDate?: string;
      autoRenew?: boolean;
      notes?: string;
      paymentMethod?: "Card" | "UPI" | "Cash" | "Bank Transfer";
    };

    const fullName = (body.fullName || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const planId = body.planId || "";

    if (!fullName || !email || !planId) {
      return NextResponse.json(
        { error: "Full name, email, and membership plan are required." },
        { status: 400 }
      );
    }

    const db = readDb();
    if (
      email === "admin@ironpulse.fit" ||
      db.members.some((m) => m.email.toLowerCase() === email)
    ) {
      return NextResponse.json(
        { error: "A member with this email already exists." },
        { status: 409 }
      );
    }

    const plan = db.plans.find((p) => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: "Selected plan not found." }, { status: 404 });
    }

    const startBase = body.startDate ? new Date(`${body.startDate}T00:00:00`) : new Date();
    const startDate = addDaysISO(startBase, 0);
    const expiryDate = addDaysISO(startBase, plan.durationDays);
    const today = addDaysISO(new Date(), 0);

    const newMember: MemberRecord = {
      id: `mem-${Date.now()}`,
      memberCode: generateNextMemberCode(db.members),
      fullName,
      email,
      password: body.password?.trim() || "member123",
      phone: body.phone?.trim() || "+1 (555) 000-0000",
      gender: body.gender || "Male",
      dateOfBirth: body.dateOfBirth || "1995-01-01",
      emergencyContact: body.emergencyContact?.trim() || "Not provided",
      address: body.address?.trim() || "Not provided",
      fitnessGoal: body.fitnessGoal?.trim() || "General Strength & Conditioning",
      assignedTrainer: body.assignedTrainer?.trim() || "Self-Guided",
      planId: plan.id,
      startDate,
      expiryDate,
      joinedDate: today,
      autoRenew: Boolean(body.autoRenew),
      paused: false,
      notes: body.notes?.trim() || "",
      payments: [
        {
          id: `pay-${Date.now()}`,
          invoiceNumber: generateInvoiceNumber(),
          date: today,
          amount: plan.price,
          planId: plan.id,
          planName: plan.name,
          method: body.paymentMethod || "Card",
          status: "Paid",
        },
      ],
      checkIns: [],
    };

    db.members.unshift(newMember);
    writeDb(db);

    return NextResponse.json(
      { member: enrichMember(db, newMember) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to enroll member." }, { status: 500 });
  }
}
