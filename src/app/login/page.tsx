"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  KeyRound,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { MembershipPlan } from "@/lib/types";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "signup" ? "signup" : "signin";
  const initialPlan = searchParams.get("plan") || "";
  const initialRole = searchParams.get("role") || "";

  const [tab, setTab] = useState<"signin" | "signup">(initialTab);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);

  // Sign-in state
  const [email, setEmail] = useState(
    initialRole === "admin" ? "admin@ironpulse.fit" : ""
  );
  const [password, setPassword] = useState(
    initialRole === "admin" ? "demo123" : ""
  );

  // Sign-up state
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [fitnessGoal, setFitnessGoal] = useState("Strength & Fat Loss");
  const [planId, setPlanId] = useState(initialPlan);
  const [paymentMethod, setPaymentMethod] = useState<
    "Card" | "UPI" | "Cash" | "Bank Transfer"
  >("Card");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/plans")
      .then((res) => res.json())
      .then((data: { plans?: MembershipPlan[] }) => {
        const active = (data.plans || []).filter((p) => p.isActive);
        setPlans(active);
        if (!planId && active.length > 0) {
          setPlanId(active[1]?.id || active[0].id);
        }
      })
      .catch(() => {});
  }, [planId]);

  async function submitLogin(loginEmail: string, loginPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: "admin" | "member" };
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push(data.user.role === "admin" ? "/admin" : "/member");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  async function handleSignInSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitLogin(email, password);
  }

  async function handleSignUpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email: signupEmail,
          password: signupPassword,
          phone,
          gender,
          fitnessGoal,
          planId,
          paymentMethod,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to register account.");
        setLoading(false);
        return;
      }
      router.push("/member");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
      setLoading(false);
    }
  }

  const demoAccounts = [
    {
      label: "Gym Admin Console",
      sub: "Full members, plans & reminders",
      badge: "Admin",
      badgeColor: "bg-emerald-100 text-emerald-800",
      email: "admin@ironpulse.fit",
      pass: "demo123",
    },
    {
      label: "Aarav Mehta (Expiring Soon)",
      sub: "3 days left • Renewal alert active",
      badge: "3d Left",
      badgeColor: "bg-amber-100 text-amber-800",
      email: "aarav@demo.fit",
      pass: "member123",
    },
    {
      label: "Sophia Carter (Active Pro)",
      sub: "Pro Transformation • Coach assigned",
      badge: "Active",
      badgeColor: "bg-sky-100 text-sky-800",
      email: "sophia@demo.fit",
      pass: "member123",
    },
    {
      label: "Liam Brooks (Expired)",
      sub: "4 days overdue • 1-click renew",
      badge: "Expired",
      badgeColor: "bg-rose-100 text-rose-800",
      email: "liam@demo.fit",
      pass: "member123",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
              <Dumbbell className="h-5 w-5" />
            </div>
            <span className="font-heading text-lg font-bold tracking-tight">
              IronPulse GymOS
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-slate-300 hover:text-white"
          >
            ← Back to Home &amp; Plans
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left Form Panel */}
          <div className="rounded-2xl border border-slate-800 bg-white p-6 text-slate-900 shadow-2xl sm:p-8 lg:col-span-7">
            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setError("");
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                  tab === "signin"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <KeyRound className="h-4 w-4" />
                Account Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("signup");
                  setError("");
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                  tab === "signup"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserPlus className="h-4 w-4" />
                New Member Sign Up
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            {tab === "signin" ? (
              <form onSubmit={handleSignInSubmit} className="mt-6 space-y-4">
                <div>
                  <h1 className="font-heading text-2xl font-bold text-slate-900">
                    Welcome back
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Sign in with your Member Account or Admin credentials.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Sign In to Portal"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} className="mt-6 space-y-4">
                <div>
                  <h1 className="font-heading text-2xl font-bold text-slate-900">
                    Create Member Account
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Select your membership plan and get instant access to your member
                    portal.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Patel"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Create a password"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) =>
                        setGender(e.target.value as "Male" | "Female" | "Other")
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Primary Fitness Goal
                    </label>
                    <input
                      type="text"
                      value={fitnessGoal}
                      onChange={(e) => setFitnessGoal(e.target.value)}
                      placeholder="Strength, Fat Loss, Mobility..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Membership Plan
                    </label>
                    <select
                      required
                      value={planId}
                      onChange={(e) => setPlanId(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ${p.price} / {p.billingLabel} ({p.durationDays}d)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as "Card" | "UPI" | "Cash" | "Bank Transfer"
                        )
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                    >
                      <option value="Card">Card</option>
                      <option value="UPI">UPI</option>
                      <option value="Cash">Cash (Front Desk)</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {loading ? "Creating Account..." : "Activate Membership & Open Portal"}
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right Quick Demo Switcher */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                1-Click Demo Access
              </div>
              <h2 className="mt-4 font-heading text-xl font-bold text-white">
                Instant Demo Accounts
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Click any persona below to test Admin management or different Member
                subscription states right away.
              </p>

              <div className="mt-6 space-y-3">
                {demoAccounts.map((acct) => (
                  <button
                    key={acct.email}
                    type="button"
                    disabled={loading}
                    onClick={() => submitLogin(acct.email, acct.pass)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-left transition hover:border-emerald-500/60 hover:bg-slate-900 disabled:opacity-60"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {acct.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{acct.sub}</p>
                      <p className="mt-1 font-mono text-[11px] text-slate-500">
                        {acct.email} / {acct.pass}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${acct.badgeColor}`}
                    >
                      {acct.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
              <div className="flex items-center gap-2 font-semibold text-slate-200">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Demo Tip for Client Presentation
              </div>
              <p className="mt-1.5 leading-relaxed">
                Start in the <strong className="text-white">Admin Console</strong> to
                show total member counts, full member plan details, and send a renewal
                reminder to <strong className="text-white">Aarav Mehta</strong> — then
                sign in as Aarav to show the live alert in his Member Portal!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
          Loading login portal...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
