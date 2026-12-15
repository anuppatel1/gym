import { NextResponse } from "next/server";
import { encodeSession, SESSION_COOKIE_NAME } from "@/lib/auth";
import {
  addDaysISO,
  generateInvoiceNumber,
  generateNextMemberCode,
  readDb,
  writeDb,
} from "@/lib/db";
import { MemberRecord, SessionUser } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      phone?: string;
      gender?: "Male" | "Female" | "Other";
      fitnessGoal?: string;
      planId?: string;
      paymentMethod?: "Card" | "UPI" | "Cash" | "Bank Transfer";
    };

    const fullName = (body.fullName || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const phone = (body.phone || "").trim();
    const planId = body.planId || "";

    if (!fullName || !email || !password || !planId) {
      return NextResponse.json(
        { error: "Full name, email, password, and plan selection are required." },
        { status: 400 }
      );
    }

    const db = readDb();
    if (
      email === "admin@ironpulse.fit" ||
      db.members.some((m) => m.email.toLowerCase() === email)
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const plan = db.plans.find((p) => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: "Selected plan not found." }, { status: 404 });
    }

    const now = new Date();
    const today = addDaysISO(now, 0);
    const expiryDate = addDaysISO(now, plan.durationDays);
    const memberId = `mem-${Date.now()}`;
    const memberCode = generateNextMemberCode(db.members);

    const newMember: MemberRecord = {
      id: memberId,
      memberCode,
      fullName,
      email,
      password,
      phone: phone || "+1 (555) 000-0000",
      gender: body.gender || "Other",
      dateOfBirth: "1995-01-01",
      emergencyContact: "On file",
      address: "Registered online",
      fitnessGoal: body.fitnessGoal?.trim() || "General Fitness & Conditioning",
      assignedTrainer: plan.category === "Premium" || plan.category === "VIP" ? "Coach Marcus Vance" : "Self-Guided",
      planId: plan.id,
      startDate: today,
      expiryDate,
      joinedDate: today,
      autoRenew: true,
      paused: false,
      notes: "Self-registered via IronPulse Member Portal.",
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

    const sessionUser: SessionUser = {
      id: newMember.id,
      role: "member",
      name: newMember.fullName,
      email: newMember.email,
      memberId: newMember.id,
    };

    const response = NextResponse.json({ user: sessionUser, memberCode }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, encodeSession(sessionUser), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to create member account." }, { status: 500 });
  }
}
