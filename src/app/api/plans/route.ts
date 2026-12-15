import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { addDaysISO, readDb, writeDb } from "@/lib/db";
import { MembershipPlan, PlanCategory } from "@/lib/types";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ plans: db.plans });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      category?: PlanCategory;
      price?: number;
      durationDays?: number;
      billingLabel?: string;
      description?: string;
      features?: string[];
      badge?: string;
    };

    const name = (body.name || "").trim();
    const price = Number(body.price);
    const durationDays = Number(body.durationDays);

    if (!name || Number.isNaN(price) || price < 0 || Number.isNaN(durationDays) || durationDays <= 0) {
      return NextResponse.json(
        { error: "Valid plan name, price, and duration in days are required." },
        { status: 400 }
      );
    }

    const db = readDb();
    const newPlan: MembershipPlan = {
      id: `plan-${Date.now()}`,
      name,
      category: body.category || "Custom",
      price,
      currency: "USD",
      durationDays,
      billingLabel: body.billingLabel?.trim() || `${durationDays} Days`,
      description:
        body.description?.trim() || "Custom client-configured gym membership package.",
      features:
        Array.isArray(body.features) && body.features.length > 0
          ? body.features.map((f) => f.trim()).filter(Boolean)
          : ["Full Gym Floor Access", "Member Portal Account"],
      badge: body.badge?.trim() || undefined,
      isActive: true,
      createdAt: addDaysISO(new Date(), 0),
    };

    db.plans.push(newPlan);
    writeDb(db);

    return NextResponse.json({ plan: newPlan }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create plan." }, { status: 500 });
  }
}
