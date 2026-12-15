import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { enrichMember, readDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, member: null });
  }

  const db = readDb();
  if (user.role === "member" && user.memberId) {
    const member = db.members.find((m) => m.id === user.memberId);
    return NextResponse.json({
      user,
      member: member ? enrichMember(db, member) : null,
      plans: db.plans.filter((p) => p.isActive),
      settings: db.settings,
    });
  }

  return NextResponse.json({
    user,
    member: null,
    settings: db.settings,
  });
}
