"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  Flame,
  LogIn,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ChannelBadge, StatusBadge } from "@/components/StatusBadge";
import { EnrichedMember, MembershipPlan, SessionUser } from "@/lib/types";

export default function MemberPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [member, setMember] = useState<EnrichedMember | null>(null);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Renewal modal state
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "Card" | "UPI" | "Cash" | "Bank Transfer"
  >("Card");
  const [renewing, setRenewing] = useState(false);

  // Profile edit state
  const [editingProfile, setEditingProfile] = useState(false);
  const [phone, setPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("");
  const [autoRenew, setAutoRenew] = useState(false);

  // Check-in zone
  const [checkInZone, setCheckInZone] = useState("Main Gym Floor");

  const loadAccount = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = (await res.json()) as {
        user: SessionUser | null;
        member: EnrichedMember | null;
        plans?: MembershipPlan[];
      };
      setUser(data.user);
      setMember(data.member);
      setPlans(data.plans || []);
      if (data.member) {
        setSelectedPlanId(data.member.planId);
        setPhone(data.member.phone);
        setEmergencyContact(data.member.emergencyContact);
        setFitnessGoal(data.member.fitnessGoal);
        setAutoRenew(data.member.autoRenew);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await loadAccount();
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAccount]);

  function showSuccessToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  }

  async function handleRenew(e: React.FormEvent) {
    e.preventDefault();
    if (!member) return;
    setRenewing(true);
    try {
      const res = await fetch(`/api/members/${member.id}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selectedPlanId, method: paymentMethod }),
      });
      const data = (await res.json()) as {
        member?: EnrichedMember;
        message?: string;
      };
      if (res.ok && data.member) {
        setMember(data.member);
        setShowRenewModal(false);
        showSuccessToast(data.message || "Membership renewed successfully!");
      }
    } finally {
      setRenewing(false);
    }
  }

  async function handleAcknowledgeReminder(reminderId: string) {
    await fetch("/api/reminders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reminderId, status: "Acknowledged" }),
    });
    await loadAccount();
    showSuccessToast("Reminder acknowledged.");
  }

  async function handleCheckIn() {
    if (!member) return;
    const res = await fetch(`/api/members/${member.id}/checkin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zone: checkInZone }),
    });
    const data = (await res.json()) as { member?: EnrichedMember };
    if (res.ok && data.member) {
      setMember(data.member);
      showSuccessToast(`Checked in to ${checkInZone}!`);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!member) return;
    const res = await fetch(`/api/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, emergencyContact, fitnessGoal, autoRenew }),
    });
    const data = (await res.json()) as { member?: EnrichedMember };
    if (res.ok && data.member) {
      setMember(data.member);
      setEditingProfile(false);
      showSuccessToast("Member profile updated.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} />
        <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-slate-500">
          Loading your member account...
        </div>
      </div>
    );
  }

  if (!user || user.role !== "member" || !member) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} />
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <User className="mx-auto h-10 w-10 text-emerald-600" />
            <h1 className="mt-4 font-heading text-2xl font-bold text-slate-900">
              Member Account Sign-In Required
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {user?.role === "admin"
                ? "You are currently signed in as Admin. Switch to a Member Demo account or open the Admin Console."
                : "Sign in with your member account to view your active plan, expiry countdown, renewal alerts, and invoices."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <LogIn className="h-4 w-4" />
                Go to Member Login
              </Link>
              {user?.role === "admin" && (
                <button
                  onClick={() => router.push("/admin")}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Open Admin Console
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalDays = member.plan?.durationDays || 30;
  const remainingClamped = Math.max(0, Math.min(totalDays, member.daysRemaining));
  const progressPercent = Math.round((remainingClamped / totalDays) * 100);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <Navbar user={user} />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Top Member Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-slate-200 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                {member.memberCode}
              </span>
              <StatusBadge status={member.status} />
            </div>
            <h1 className="mt-2 font-heading text-3xl font-bold text-slate-900">
              Welcome, {member.fullName}
            </h1>
            <p className="text-sm text-slate-600">
              Member since {member.joinedDate} • {member.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setShowRenewModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <RefreshCw className="h-4 w-4" />
              Renew / Switch Plan
            </button>
          </div>
        </div>

        {/* Expiry / Renewal Reminder Banner */}
        {(member.status === "Expiring Soon" || member.status === "Expired") && (
          <div
            className={`mt-6 flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
              member.status === "Expired"
                ? "border-rose-300 bg-rose-50 text-rose-950"
                : "border-amber-300 bg-amber-50 text-amber-950"
            }`}
          >
            <div className="flex items-start gap-3.5">
              <AlertTriangle
                className={`mt-0.5 h-6 w-6 shrink-0 ${
                  member.status === "Expired" ? "text-rose-600" : "text-amber-600"
                }`}
              />
              <div>
                <h2 className="font-heading text-base font-bold">
                  {member.status === "Expired"
                    ? `Your ${member.plan?.name || "Gym"} subscription expired ${Math.abs(
                        member.daysRemaining
                      )} day(s) ago`
                    : `Renewal Reminder: Your ${
                        member.plan?.name || "Gym"
                      } plan expires in ${member.daysRemaining} day(s)`}
                </h2>
                <p className="mt-1 text-sm opacity-90">
                  Expiry date: <strong>{member.expiryDate}</strong>. Renew your
                  membership now to keep uninterrupted facility and trainer access.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowRenewModal(true)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm ${
                member.status === "Expired"
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              Renew Membership Now
            </button>
          </div>
        )}

        {/* Unread Reminder Notifications from Gym Admin */}
        {member.unreadReminders.length > 0 && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-amber-500" />
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-700">
                Subscription Reminders ({member.unreadReminders.length})
              </h3>
            </div>
            <div className="mt-3 space-y-2.5">
              {member.unreadReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <ChannelBadge channel={rem.channel} />
                      <span className="text-xs text-slate-500">
                        {rem.sentAt || `Scheduled for ${rem.scheduledFor}`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-800">{rem.message}</p>
                  </div>
                  <button
                    onClick={() => handleAcknowledgeReminder(rem.id)}
                    className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Mark Read
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Grid: Plan Details + Profile + Check-in + Invoices */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Active Plan Full Details Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Current Membership Plan
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-slate-900">
                  {member.plan?.name || "Custom Plan"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {member.plan?.description}
                </p>
              </div>
              <div className="text-right">
                <span className="font-heading text-2xl font-extrabold tabular-nums text-slate-900">
                  ${member.plan?.price ?? 0}
                </span>
                <p className="text-xs text-slate-500">
                  / {member.plan?.billingLabel || "cycle"}
                </p>
              </div>
            </div>

            {/* Subscription Timeline */}
            <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <CalendarClock className="h-4 w-4 text-emerald-600" />
                  Subscription Period
                </span>
                <span className="tabular-nums text-slate-900">
                  {member.daysRemaining >= 0
                    ? `${member.daysRemaining} day(s) remaining`
                    : `Expired ${Math.abs(member.daysRemaining)} day(s) ago`}
                </span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${
                    member.status === "Expired"
                      ? "bg-rose-500"
                      : member.status === "Expiring Soon"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.max(4, progressPercent)}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">Start Date</span>
                  <p className="mt-0.5 font-semibold tabular-nums text-slate-800">
                    {member.startDate}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Expiry Date</span>
                  <p className="mt-0.5 font-semibold tabular-nums text-slate-800">
                    {member.expiryDate}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Auto-Renew</span>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {member.autoRenew ? "Enabled" : "Manual"}
                  </p>
                </div>
              </div>
            </div>

            {/* Plan Perks */}
            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Included Plan Perks &amp; Access ({member.plan?.category})
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {(member.plan?.features || []).map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Coaching & Goal Metadata */}
            <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Assigned Trainer</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {member.assignedTrainer}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Fitness Goal</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Flame className="h-4 w-4 text-amber-500" />
                  {member.fitnessGoal}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Profile + Check-ins */}
          <div className="space-y-6 lg:col-span-5">
            {/* Quick Gym Check-in */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-slate-900">
                  Quick Gym Check-In
                </h3>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {member.checkIns.length} Visits
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <select
                  value={checkInZone}
                  onChange={(e) => setCheckInZone(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="Main Gym Floor">Main Gym Floor</option>
                  <option value="Free Weights & Squat Racks">
                    Free Weights &amp; Squat Racks
                  </option>
                  <option value="HIIT Studio B">HIIT Studio B</option>
                  <option value="Cardio Theater">Cardio Theater</option>
                  <option value="VIP Recovery & Sauna">VIP Recovery &amp; Sauna</option>
                </select>
                <button
                  onClick={handleCheckIn}
                  disabled={member.status === "Expired" || member.status === "Paused"}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Dumbbell className="h-3.5 w-3.5" />
                  Check In
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {member.checkIns.slice(0, 3).map((chk) => (
                  <div
                    key={chk.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-slate-800">{chk.zone}</span>
                    <span className="tabular-nums text-slate-500">{chk.timestamp}</span>
                  </div>
                ))}
                {member.checkIns.length === 0 && (
                  <p className="text-xs text-slate-400">
                    No check-ins recorded yet. Log your first workout session above!
                  </p>
                )}
              </div>
            </div>

            {/* Member Profile Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-slate-900">
                  Account &amp; Contact Information
                </h3>
                <button
                  onClick={() => setEditingProfile(!editingProfile)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  {editingProfile ? "Cancel" : "Edit Details"}
                </button>
              </div>

              {editingProfile ? (
                <form onSubmit={handleSaveProfile} className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Phone
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Emergency Contact
                    </label>
                    <input
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Fitness Goal
                    </label>
                    <input
                      value={fitnessGoal}
                      onChange={(e) => setFitnessGoal(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={autoRenew}
                      onChange={(e) => setAutoRenew(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600"
                    />
                    Enable automatic renewal reminders &amp; auto-renew preference
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Save Changes
                  </button>
                </form>
              ) : (
                <dl className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="font-semibold text-slate-800">{member.phone}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Gender / DOB</dt>
                    <dd className="font-semibold text-slate-800">
                      {member.gender} • {member.dateOfBirth}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Emergency Contact</dt>
                    <dd className="text-right font-semibold text-slate-800">
                      {member.emergencyContact}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Address</dt>
                    <dd className="text-right font-semibold text-slate-800">
                      {member.address}
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        </div>

        {/* Billing & Invoice History */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-600" />
              <h3 className="font-heading text-base font-bold text-slate-900">
                Payment &amp; Plan History
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Total Invested: <strong className="text-slate-900">${member.totalPaid}</strong>
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 font-semibold">Invoice #</th>
                  <th className="pb-2.5 font-semibold">Date</th>
                  <th className="pb-2.5 font-semibold">Plan Purchased</th>
                  <th className="pb-2.5 font-semibold">Method</th>
                  <th className="pb-2.5 font-semibold">Amount</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {member.payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-3 font-mono font-semibold text-slate-800">
                      {pay.invoiceNumber}
                    </td>
                    <td className="py-3 tabular-nums text-slate-600">{pay.date}</td>
                    <td className="py-3 font-medium text-slate-900">{pay.planName}</td>
                    <td className="py-3 text-slate-600">{pay.method}</td>
                    <td className="py-3 font-bold tabular-nums text-slate-900">
                      ${pay.amount}
                    </td>
                    <td className="py-3">
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {pay.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Renew / Upgrade Modal */}
      {showRenewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-600" />
                <h3 className="font-heading text-lg font-bold text-slate-900">
                  Renew or Switch Membership Plan
                </h3>
              </div>
              <button
                onClick={() => setShowRenewModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleRenew} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Select Plan
                </label>
                <div className="mt-2 space-y-2">
                  {plans.map((p) => (
                    <label
                      key={p.id}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                        selectedPlanId === p.id
                          ? "border-emerald-500 bg-emerald-50/50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="plan"
                          value={p.id}
                          checked={selectedPlanId === p.id}
                          onChange={() => setSelectedPlanId(p.id)}
                          className="text-emerald-600"
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">
                            +{p.durationDays} days • {p.category}
                          </p>
                        </div>
                      </div>
                      <span className="font-heading text-base font-extrabold tabular-nums text-slate-900">
                        ${p.price}
                      </span>
                    </label>
                  ))}
                </div>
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
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="Card">Card</option>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash (Front Desk)</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRenewModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={renewing}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {renewing ? "Processing..." : "Confirm Renewal & Extend Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
