import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  LayoutDashboard,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getSessionUser } from "@/lib/auth";
import { computeMembershipStatus, readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();
  const db = readDb();
  const activePlans = db.plans.filter((p) => p.isActive);
  const totalMembers = db.members.length;
  const activeMembers = db.members.filter(
    (m) => computeMembershipStatus(m, db.settings.expiringThresholdDays) === "Active"
  ).length;
  const expiringMembers = db.members.filter(
    (m) =>
      computeMembershipStatus(m, db.settings.expiringThresholdDays) === "Expiring Soon"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar user={user} variant="dark" />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(132,204,22,0.12),transparent_45%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Live Interactive Demo • Customizable to Your Gym&apos;s Plans
              </div>
              <h1 className="mt-6 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Smart Gym Membership &amp;{" "}
                <span className="text-emerald-400">Renewal Automation</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Track every member, manage full subscription and plan details, give
                members their own account login, and send automated subscription
                expiry reminders before memberships lapse.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/login?role=admin"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Launch Admin Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
                >
                  <UserCheck className="h-4 w-4 text-emerald-400" />
                  Member Account Login
                </Link>
                <Link
                  href="/login?tab=signup"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:text-white"
                >
                  Join as New Member →
                </Link>
              </div>
            </div>

            {/* Live System Snapshot Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Dumbbell className="h-5 w-5 text-emerald-400" />
                    <span className="text-sm font-semibold text-white">
                      Live Gym Snapshot
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                    Real-Time DB
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                    <p className="text-xs text-slate-400">Total Members</p>
                    <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-white">
                      {totalMembers}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                    <p className="text-xs text-slate-400">Active</p>
                    <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-emerald-400">
                      {activeMembers}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                    <p className="text-xs text-slate-400">Expiring Soon</p>
                    <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-amber-400">
                      {expiringMembers}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <div className="flex items-start gap-3">
                    <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                        Automated Renewal Alert Preview
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-200">
                        &ldquo;Hi Aarav, your Strength &amp; Conditioning subscription
                        expires in 3 day(s). Renew now from your member portal to keep
                        uninterrupted gym access.&rdquo;
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
                  <span>{activePlans.length} Active Plans Configured</span>
                  <Link
                    href="/login"
                    className="font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    Try 1-Click Demo Login →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Platform Architecture
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-slate-900">
            Everything needed to run memberships &amp; renewals
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Built as a ready-to-demo foundation that adapts cleanly to your exact
            membership tiers, pricing, and branch workflows.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-slate-900">
              Member Count &amp; Full Profiles
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Track total, active, expiring, and expired members. View complete
              details: plan tier, dates, trainer, payments, and check-ins.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <BellRing className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-slate-900">
              Expiry &amp; Renewal Reminders
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Set automated rules (7-day, 3-day, expiry day, overdue) or schedule
              custom renewal reminders via WhatsApp, SMS, Email, and In-App.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-slate-900">
              Member User Accounts
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every member gets a personal login account to check their plan
              benefits, remaining days, renewal notices, invoices, and instant renew.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-slate-900">
              Client-Customizable Plans
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Includes 4 baseline packages for the demo, plus an Admin Plan Builder
              to add or customize plans according to client requirements.
            </p>
          </div>
        </div>
      </section>

      {/* Membership Plans Section */}
      <section id="plans" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Baseline Membership Tiers
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-slate-900">
                Choose a Plan &amp; Enroll Online
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Admins can customize, add, or re-price any plan live from the Admin
                Console&apos;s Plan Builder.
              </p>
            </div>
            <Link
              href="/login?role=admin"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              <ClipboardList className="h-4 w-4" />
              Customize Plans in Admin →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {activePlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl border p-6 shadow-sm transition hover:shadow-md ${
                  plan.badge === "Most Popular"
                    ? "border-emerald-500 ring-1 ring-emerald-500"
                    : "border-slate-200"
                }`}
              >
                {plan.badge && (
                  <span className="mb-3 inline-flex w-fit rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    {plan.badge}
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {plan.category}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {plan.durationDays} days
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-xl font-bold text-slate-900">
                  {plan.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-heading text-3xl font-extrabold tabular-nums text-slate-900">
                    ${plan.price}
                  </span>
                  <span className="text-sm text-slate-500">/ {plan.billingLabel}</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{plan.description}</p>

                <ul className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/login?tab=signup&plan=${plan.id}`}
                  className={`mt-6 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    plan.badge === "Most Popular"
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  Select {plan.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Quick-Start Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 py-12 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="font-heading text-base font-bold text-white">
              {db.settings.gymName} — Interactive Client Demo
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Admin Demo: <code className="text-emerald-400">admin@ironpulse.fit</code>{" "}
              / <code className="text-emerald-400">demo123</code> • Member Demo:{" "}
              <code className="text-emerald-400">aarav@demo.fit</code> /{" "}
              <code className="text-emerald-400">member123</code>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login?role=admin"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Open Admin Console
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Open Member Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
