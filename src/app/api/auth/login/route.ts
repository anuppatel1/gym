import { NextResponse } from "next/server";
import { encodeSession, SESSION_COOKIE_NAME } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { SessionUser } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    let sessionUser: SessionUser | null = null;

    if (email === "admin@ironpulse.fit" && password === "demo123") {
      sessionUser = {
        id: "admin-1",
        role: "admin",
        name: "Gym Administrator",
        email: "admin@ironpulse.fit",
      };
    } else {
      const db = readDb();
      const member = db.members.find(
        (m) => m.email.toLowerCase() === email && m.password === password
      );
      if (member) {
        sessionUser = {
          id: member.id,
          role: "member",
          name: member.fullName,
          email: member.email,
          memberId: member.id,
        };
      }
    }

    if (!sessionUser) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ user: sessionUser });
    response.cookies.set(SESSION_COOKIE_NAME, encodeSession(sessionUser), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in." }, { status: 500 });
  }
}
