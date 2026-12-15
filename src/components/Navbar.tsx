"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dumbbell, LogIn, LogOut, ShieldCheck, UserCircle2 } from "lucide-react";
import { SessionUser } from "@/lib/types";

interface NavbarProps {
  user?: SessionUser | null;
  variant?: "dark" | "light";
}

export function Navbar({ user, variant = "light" }: NavbarProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isDark = variant === "dark";

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md ${
        isDark
          ? "border-slate-800/80 bg-slate-950/90 text-white"
          : "border-slate-200 bg-white/90 text-slate-900"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/30">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <span className="font-heading text-lg font-bold tracking-tight">
              IronPulse
            </span>
            <span
              className={`ml-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                isDark
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              GymOS
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link
            href="/#plans"
            className={
              isDark
                ? "text-slate-300 transition hover:text-white"
                : "text-slate-600 transition hover:text-slate-950"
            }
          >
            Plans
          </Link>
          <Link
            href="/#features"
            className={
              isDark
                ? "text-slate-300 transition hover:text-white"
                : "text-slate-600 transition hover:text-slate-950"
            }
          >
            Capabilities
          </Link>
          <Link
            href="/member"
            className={
              isDark
                ? "text-slate-300 transition hover:text-white"
                : "text-slate-600 transition hover:text-slate-950"
            }
          >
            Member Portal
          </Link>
          <Link
            href="/admin"
            className={
              isDark
                ? "text-slate-300 transition hover:text-white"
                : "text-slate-600 transition hover:text-slate-950"
            }
          >
            Admin Console
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/admin" : "/member"}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isDark
                    ? "bg-slate-800 text-slate-100 hover:bg-slate-700"
                    : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                {user.role === "admin" ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                ) : (
                  <UserCircle2 className="h-4 w-4 text-emerald-600" />
                )}
                <span className="hidden sm:inline">{user.name}</span>
                <span className="sm:hidden">
                  {user.role === "admin" ? "Admin" : "Portal"}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  isDark
                    ? "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                    : "border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                  isDark
                    ? "border-slate-700 text-slate-200 hover:bg-slate-800"
                    : "border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Member Login
              </Link>
              <Link
                href="/login?role=admin"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Demo
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
