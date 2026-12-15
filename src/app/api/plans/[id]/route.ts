import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { PlanCategory } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const body = (await request.json()) as Partial<{
      name: string;
      category: PlanCategory;
      price: number;
      durationDays: number;
      billingLabel: string;
      description: string;
      features: string[];
      badge: string;
      isActive: boolean;
    }>;

    const db = readDb();
    const idx = db.plans.findIndex((p) => p.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    const plan = { ...db.plans[idx] };
    if (typeof body.name === "string" && body.name.trim()) plan.name = body.name.trim();
    if (body.category) plan.category = body.category;
    if (typeof body.price === "number" && body.price >= 0) plan.price = body.price;
    if (typeof body.durationDays === "number" && body.durationDays > 0) {
      plan.durationDays = body.durationDays;
    }
    if (typeof body.billingLabel === "string" && body.billingLabel.trim()) {
      plan.billingLabel = body.billingLabel.trim();
    }
    if (typeof body.description === "string") plan.description = body.description.trim();
    if (Array.isArray(body.features)) {
      plan.features = body.features.map((f) => f.trim()).filter(Boolean);
    }
    if (typeof body.badge === "string") plan.badge = body.badge.trim() || undefined;
    if (typeof body.isActive === "boolean") plan.isActive = body.isActive;

    db.plans[idx] = plan;
    writeDb(db);

    return NextResponse.json({ plan });
  } catch {
    return NextResponse.json({ error: "Unable to update plan." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const db = readDb();
  const inUse = db.members.some((m) => m.planId === id);
  if (inUse) {
    return NextResponse.json(
      { error: "This plan has enrolled members. Archive/disable it instead of deleting." },
      { status: 409 }
    );
  }

  db.plans = db.plans.filter((p) => p.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
