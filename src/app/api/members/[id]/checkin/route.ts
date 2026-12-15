import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { enrichMember, readDb, writeDb } from "@/lib/db";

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
    const body = (await request.json().catch(() => ({}))) as { zone?: string };
    const db = readDb();
    const index = db.members.findIndex((m) => m.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const now = new Date();
    const timestamp = `${now.toISOString().split("T")[0]} ${now
      .toTimeString()
      .slice(0, 5)}`;

    db.members[index].checkIns.unshift({
      id: `chk-${Date.now()}`,
      timestamp,
      zone: body.zone?.trim() || "Main Gym Floor",
    });
    writeDb(db);

    return NextResponse.json({ member: enrichMember(db, db.members[index]) });
  } catch {
    return NextResponse.json({ error: "Check-in failed." }, { status: 500 });
  }
}
