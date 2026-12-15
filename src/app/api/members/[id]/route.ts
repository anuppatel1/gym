import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { enrichMember, readDb, writeDb } from "@/lib/db";

export async function GET(
  _request: Request,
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

  const db = readDb();
  const member = db.members.find((m) => m.id === id);
  if (!member) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  return NextResponse.json({ member: enrichMember(db, member) });
}

export async function PATCH(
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
    const body = (await request.json()) as Partial<{
      fullName: string;
      phone: string;
      emergencyContact: string;
      address: string;
      fitnessGoal: string;
      assignedTrainer: string;
      autoRenew: boolean;
      paused: boolean;
      notes: string;
      planId: string;
      expiryDate: string;
    }>;

    const db = readDb();
    const index = db.members.findIndex((m) => m.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const current = db.members[index];
    const updated = { ...current };

    if (typeof body.fullName === "string" && body.fullName.trim()) {
      updated.fullName = body.fullName.trim();
    }
    if (typeof body.phone === "string") updated.phone = body.phone.trim();
    if (typeof body.emergencyContact === "string") {
      updated.emergencyContact = body.emergencyContact.trim();
    }
    if (typeof body.address === "string") updated.address = body.address.trim();
    if (typeof body.fitnessGoal === "string") updated.fitnessGoal = body.fitnessGoal.trim();
    if (typeof body.autoRenew === "boolean") updated.autoRenew = body.autoRenew;

    if (user.role === "admin") {
      if (typeof body.assignedTrainer === "string") {
        updated.assignedTrainer = body.assignedTrainer.trim();
      }
      if (typeof body.paused === "boolean") updated.paused = body.paused;
      if (typeof body.notes === "string") updated.notes = body.notes;
      if (typeof body.planId === "string" && body.planId) updated.planId = body.planId;
      if (typeof body.expiryDate === "string" && body.expiryDate) {
        updated.expiryDate = body.expiryDate;
      }
    }

    db.members[index] = updated;
    writeDb(db);

    return NextResponse.json({ member: enrichMember(db, updated) });
  } catch {
    return NextResponse.json({ error: "Unable to update member." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  const { id } = await context.params;

  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = readDb();
  const nextMembers = db.members.filter((m) => m.id !== id);
  if (nextMembers.length === db.members.length) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  db.members = nextMembers;
  db.reminders = db.reminders.filter((r) => r.memberId !== id);
  writeDb(db);

  return NextResponse.json({ ok: true });
}
