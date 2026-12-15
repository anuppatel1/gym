import crypto from "crypto";
import { cookies } from "next/headers";
import { SessionUser } from "./types";

const COOKIE_NAME = "ironpulse_session";
const SECRET = process.env.SESSION_SECRET || "ironpulse-demo-secret-key-2026";

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function encodeSession(user: SessionUser): string {
  const data = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  const sig = sign(data);
  return `${data}.${sig}`;
}

export function decodeSession(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = sign(data);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return decodeSession(token);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
