"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Edit3,
  LayoutDashboard,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ChannelBadge, StatusBadge } from "@/components/StatusBadge";
import {
  AdminRenewModal,
  EnrollMemberModal,
  PlanEditorModal,
} from "@/components/admin/AdminModals";
import { MemberProfileDrawer } from "@/components/admin/MemberProfileDrawer";
import {
  EnrichedMember,
  GymSettings,
  MembershipPlan,
  MembershipStatus,
  ReminderChannel,
  ReminderLog,
  ReminderRule,
  SessionUser,
} from "@/lib/types";

interface DashboardPayload {
  settings: GymSettings;
  counts: {
    totalMembers: number;
    active: number;
    expiringSoon: number;
    expired: number;
    paused: number;
  };
  totalRevenue: number;
  planDistribution: Array<{
    planId: string;
    planName: string;
    category: string;
    price: number;
    billingLabel: string;
    count: number;
    revenue: number;
  }>;
  dueQueue: EnrichedMember[];
  members: EnrichedMember[];
  plans: MembershipPlan[];
  reminderRules: ReminderRule[];
  reminders: ReminderLog[];
}

type AdminTab = "overview" | "members" | "reminders" | "plans";

export default function AdminDashboardPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [toast, setToast] = useState("");

  // Members filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | MembershipStatus>("All");
  const [planFilter, setPlanFilter] = useState("All");

  // Modals & Drawers
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [renewMember, setRenewMember] = useState<EnrichedMember | null>(null);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null | undefined>(
    undefined
  ); // undefined = closed, null = create new, plan = edit

  // Custom reminder form
  const [remMemberId, setRemMemberId] = useState("");
  const [remChannel, setRemChannel] = useState<ReminderChannel>("WhatsApp");
  const [remDate, setRemDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [remMessage, setRemMessage] = useState(
    "Hi {name}, your {plan} subscription expires {daysLeft} ({expiryDate}). Please renew to continue uninterrupted gym access."
  );
  const [sendingReminder, setSendingReminder] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = (await meRes.json()) as { user: SessionUser | null };
      setUser(meData.user);

      if (!meData.user || meData.user.role !== "admin") {
        setAuthError(true);
        setLoading(false);
        return;
      }

      setAuthError(false);
      const dashRes = await fetch("/api/dashboard");
      if (!dashRes.ok) {
        setAuthError(true);
        setLoading(false);
        return;
      }
      const dash = (await dashRes.json()) as DashboardPayload;
      setData(dash);
      setRemMemberId((prev) => prev || dash.dueQueue[0]?.id || dash.members[0]?.id || "");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await loadDashboard();
      }
    })();
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const selectedMember = useMemo(() => {
    if (!data || !selectedMemberId) return null;
    return data.members.find((m) => m.id === selectedMemberId) ?? null;
  }, [data, selectedMemberId]);

  const filteredMembers = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.members.filter((m) => {
      const matchesStatus = statusFilter === "All" || m.status === statusFilter;
      const matchesPlan = planFilter === "All" || m.planId === planFilter;
      const matchesQuery =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.memberCode.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q);
      return matchesStatus && matchesPlan && matchesQuery;
    });
  }, [data, searchQuery, statusFilter, planFilter]);

  async function handleSendSingleReminder(member: EnrichedMember) {
    const res = await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_single",
        memberId: member.id,
        channel: "WhatsApp",
      }),
    });
    if (res.ok) {
      await loadDashboard();
      showToast(`Renewal reminder sent to ${member.fullName} (WhatsApp + Portal).`);
    }
  }

  async function handleCustomReminderSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!remMemberId) return;
    setSendingReminder(true);
    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "schedule_custom",
          memberId: remMemberId,
          channel: remChannel,
          scheduledFor: remDate,
          message: remMessage,
        }),
      });
      if (res.ok) {
        await loadDashboard();
        showToast("Custom renewal reminder saved & logged!");
      }
    } finally {
      setSendingReminder(false);
    }
  }

  async function handleRunSweep() {
    const res = await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "run_rules_sweep" }),
    });
    const payload = (await res.json()) as { message?: string };
    await loadDashboard();
    showToast(payload.message || "Automated reminder sweep complete.");
  }

  async function handleToggleRule(rule: ReminderRule) {
    await fetch("/api/reminders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ruleId: rule.id, enabled: !rule.enabled }),
    });
    await loadDashboard();
  }

  async function handleTogglePause(member: EnrichedMember) {
    await fetch(`/api/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paused: !member.paused }),
    });
    await loadDashboard();
    showToast(
      member.paused
        ? `Resumed membership for ${member.fullName}.`
        : `Paused membership for ${member.fullName}.`
    );
  }

  async function handleDeleteMember(member: EnrichedMember) {
    const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
    if (res.ok) {
      setSelectedMemberId(null);
      await loadDashboard();
      showToast(`Removed ${member.fullName} from directory.`);
    }
  }

  async function handleResetDemo() {
    const res = await fetch("/api/demo/reset", { method: "POST" });
    if (res.ok) {
      setSelectedMemberId(null);
      await loadDashboard();
      showToast("Demo database reset to clean initial sample records.");
    }
  }

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} />
        <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-slate-500">
          Loading Admin Command Center...
        </div>
      </div>
    );
  }

  if (authError || !data) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} />
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
            <h1 className="mt-4 font-heading text-2xl font-bold text-slate-900">
              Admin Sign-In Required
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with the Admin demo account (<code className="font-mono">admin@ironpulse.fit</code>{" "}
              / <code className="font-mono">demo123</code>) to manage members,
              reminders, and customizable plans.
            </p>
            <Link
              href="/login?role=admin"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Go to Admin Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "members",
      label: `Members (${data.counts.totalMembers})`,
      icon: Users,
    },
    {
      id: "reminders",
      label: `Renewal Reminders (${data.dueQueue.length})`,
      icon: BellRing,
    },
    {
      id: "plans",
      label: `Plans Builder (${data.plans.length})`,
      icon: SlidersHorizontal,
    },
  ];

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
        {/* Header Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Gym Management Console
            </p>
            <h1 className="mt-1 font-heading text-3xl font-bold text-slate-900">
              {data.settings.gymName}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
            <button
              onClick={() => setShowEnrollModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <UserPlus className="h-4 w-4" />
              Enroll New Member
            </button>
          </div>
        </div>

        {/* KPI Cards Strip */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Total Gym Members
              </span>
              <Users className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-slate-900">
              {data.counts.totalMembers}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {data.counts.active} Active • {data.counts.paused} Paused
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Active Subscriptions
              </span>
              <UserCheck className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-emerald-600">
              {data.counts.active}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              In good standing (&gt; 7 days left)
            </p>
          </div>

          <button
            onClick={() => setActiveTab("reminders")}
            className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 text-left shadow-sm transition hover:border-amber-300"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800">
                Expiring Soon &amp; Expired
              </span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-amber-700">
              {data.counts.expiringSoon + data.counts.expired}
            </p>
            <p className="mt-1 text-xs text-amber-700">
              {data.counts.expiringSoon} expiring soon • {data.counts.expired} expired →
            </p>
          </button>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Collected Revenue
              </span>
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-slate-900">
              ${data.totalRevenue.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {data.plans.length} configured plans
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Urgent Renewal Queue */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-lg font-bold text-slate-900">
                    Subscriptions Needing Renewal Attention
                  </h2>
                  <p className="text-xs text-slate-500">
                    Members expiring within 7 days or already overdue.
                  </p>
                </div>
                <button
                  onClick={handleRunSweep}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Send className="h-3.5 w-3.5" />
                  Notify All Due
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {data.dueQueue.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => setSelectedMemberId(m.id)}
                          className="font-heading text-sm font-bold text-slate-900 hover:text-emerald-600 hover:underline"
                        >
                          {m.fullName}
                        </button>
                        <span className="font-mono text-[11px] text-slate-500">
                          {m.memberCode}
                        </span>
                        <StatusBadge status={m.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Plan: <strong>{m.plan?.name}</strong> • Expires{" "}
                        <span className="tabular-nums font-medium">{m.expiryDate}</span>{" "}
                        (
                        {m.daysRemaining < 0
                          ? `${Math.abs(m.daysRemaining)}d overdue`
                          : `${m.daysRemaining}d left`}
                        )
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        onClick={() => handleSendSingleReminder(m)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                      >
                        <BellRing className="h-3.5 w-3.5" />
                        Remind
                      </button>
                      <button
                        onClick={() => setRenewMember(m)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Renew
                      </button>
                    </div>
                  </div>
                ))}
                {data.dueQueue.length === 0 && (
                  <p className="rounded-xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-700">
                    All members are comfortably active right now!
                  </p>
                )}
              </div>
            </div>

            {/* Plan Enrollment Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-slate-900">
                  Members by Plan
                </h2>
                <button
                  onClick={() => setActiveTab("plans")}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  Edit Plans →
                </button>
              </div>
              <div className="mt-4 space-y-4">
                {data.planDistribution.map((item) => {
                  const pct =
                    data.counts.totalMembers > 0
                      ? Math.round((item.count / data.counts.totalMembers) * 100)
                      : 0;
                  return (
                    <div key={item.planId}>
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900">
                            {item.planName}
                          </span>
                          <span className="ml-1.5 text-slate-400">
                            (${item.price}/{item.billingLabel})
                          </span>
                        </div>
                        <span className="font-semibold tabular-nums text-slate-700">
                          {item.count} members ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-800">
                  Recent Reminder Activity
                </p>
                <div className="mt-2.5 space-y-2">
                  {data.reminders.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between text-xs text-slate-600"
                    >
                      <span className="truncate pr-2">
                        <strong className="text-slate-800">{r.memberName}</strong> •{" "}
                        {r.channel}
                      </span>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MEMBERS DIRECTORY */}
        {activeTab === "members" && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search member name, ID (IP-1001), email, phone..."
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "All" | MembershipStatus)
                  }
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Expiring Soon">Expiring Soon</option>
                  <option value="Expired">Expired</option>
                  <option value="Paused">Paused</option>
                </select>
                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                >
                  <option value="All">All Plans</option>
                  {data.plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-3 font-semibold">Member</th>
                    <th className="pb-3 font-semibold">Plan &amp; Category</th>
                    <th className="pb-3 font-semibold">Trainer / Goal</th>
                    <th className="pb-3 font-semibold">Expiry &amp; Days Left</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 pr-3">
                        <button
                          onClick={() => setSelectedMemberId(m.id)}
                          className="text-left font-bold text-slate-900 hover:text-emerald-600 hover:underline"
                        >
                          {m.fullName}
                        </button>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          <span className="font-mono">{m.memberCode}</span> • {m.email}
                        </div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold text-slate-900">
                          {m.plan?.name || "Custom"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          ${m.plan?.price ?? 0} / {m.plan?.billingLabel} •{" "}
                          {m.plan?.category}
                        </p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-medium text-slate-800">{m.assignedTrainer}</p>
                        <p className="text-[11px] text-slate-500">{m.fitnessGoal}</p>
                      </td>
                      <td className="py-3.5 pr-3 tabular-nums">
                        <p className="font-semibold text-slate-900">{m.expiryDate}</p>
                        <p
                          className={`text-[11px] font-medium ${
                            m.daysRemaining < 0
                              ? "text-rose-600"
                              : m.daysRemaining <= 7
                                ? "text-amber-600"
                                : "text-emerald-600"
                          }`}
                        >
                          {m.daysRemaining >= 0
                            ? `${m.daysRemaining} day(s) left`
                            : `${Math.abs(m.daysRemaining)} day(s) overdue`}
                        </p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge status={m.status} />
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => setSelectedMemberId(m.id)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Full Info
                          </button>
                          <button
                            onClick={() => setRenewMember(m)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                          >
                            Renew
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredMembers.length === 0 && (
                <p className="py-8 text-center text-xs text-slate-500">
                  No members match the current search or filters.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: RENEWAL REMINDERS ENGINE */}
        {activeTab === "reminders" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Automated Rules + Custom Reminder Form */}
            <div className="space-y-6 lg:col-span-5">
              {/* Set Custom Reminder */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-heading text-lg font-bold text-slate-900">
                  Set / Send Renewal Reminder
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Schedule or dispatch an immediate subscription renewal alert to any
                  member.
                </p>

                <form
                  onSubmit={handleCustomReminderSubmit}
                  className="mt-4 space-y-3.5 text-xs"
                >
                  <div>
                    <label className="font-semibold text-slate-700">Target Member</label>
                    <select
                      value={remMemberId}
                      onChange={(e) => setRemMemberId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      {data.members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName} ({m.status} • {m.expiryDate})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700">Channel</label>
                      <select
                        value={remChannel}
                        onChange={(e) =>
                          setRemChannel(e.target.value as ReminderChannel)
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                      >
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="SMS">SMS</option>
                        <option value="Email">Email</option>
                        <option value="In-App">In-App Portal Alert</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700">
                        Schedule Date
                      </label>
                      <input
                        type="date"
                        value={remDate}
                        onChange={(e) => setRemDate(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700">
                      Reminder Message
                    </label>
                    <textarea
                      rows={3}
                      value={remMessage}
                      onChange={(e) => setRemMessage(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Variables: <code>{"{name}"}</code>, <code>{"{plan}"}</code>,{" "}
                      <code>{"{expiryDate}"}</code>, <code>{"{daysLeft}"}</code>
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={sendingReminder}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                  >
                    <BellRing className="h-4 w-4" />
                    {sendingReminder
                      ? "Scheduling..."
                      : "Set & Deliver Renewal Reminder"}
                  </button>
                </form>
              </div>

              {/* Automated Rules */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-slate-900">
                    Automated Reminder Rules
                  </h3>
                  <button
                    onClick={handleRunSweep}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
                  >
                    Run Sweep Now
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {data.reminderRules.map((rule) => (
                    <div
                      key={rule.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{rule.name}</span>
                          <ChannelBadge channel={rule.channel} />
                        </div>
                        <button
                          onClick={() => handleToggleRule(rule)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            rule.enabled
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {rule.enabled ? "Enabled" : "Paused"}
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-600">
                        {rule.messageTemplate}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Due Queue + Full Reminder Dispatch Log */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-heading text-base font-bold text-slate-900">
                  Reminder Dispatch &amp; Schedule Log ({data.reminders.length})
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Every sent or scheduled reminder also appears inside the
                  member&apos;s personal login portal.
                </p>

                <div className="mt-4 space-y-3">
                  {data.reminders.map((rem) => (
                    <div
                      key={rem.id}
                      className="rounded-xl border border-slate-200 p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {rem.memberName}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {rem.memberCode}
                          </span>
                          <ChannelBadge channel={rem.channel} />
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {rem.type}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            rem.status === "Sent"
                              ? "bg-emerald-50 text-emerald-700"
                              : rem.status === "Acknowledged"
                                ? "bg-slate-100 text-slate-600"
                                : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {rem.status} • {rem.sentAt || `For ${rem.scheduledFor}`}
                        </span>
                      </div>
                      <p className="mt-2 text-slate-700">{rem.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CLIENT PLAN BUILDER */}
        {activeTab === "plans" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 font-heading text-base font-bold text-emerald-950">
                  <ClipboardList className="h-5 w-5 text-emerald-700" />
                  Client-Customizable Membership Plans
                </h2>
                <p className="mt-1 text-xs text-emerald-900">
                  These baseline plans are pre-loaded for the demo. Add custom plans,
                  adjust pricing, or tailor duration &amp; perks live based on the
                  client&apos;s exact requirements.
                </p>
              </div>
              <button
                onClick={() => setEditingPlan(null)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Add Custom Plan
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {data.plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm ${
                    plan.isActive ? "border-slate-200" : "border-slate-200 opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                      {plan.category}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        plan.isActive ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      {plan.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-lg font-bold text-slate-900">
                    {plan.name}
                  </h3>
                  <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums text-slate-900">
                    ${plan.price}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      / {plan.billingLabel} ({plan.durationDays}d)
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-slate-600">{plan.description}</p>
                  <ul className="mt-4 flex-1 space-y-1.5 border-t border-slate-100 pt-3">
                    {plan.features.map((f) => (
                      <li key={f} className="text-[11px] text-slate-600">
                        • {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setEditingPlan(plan)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Customize Plan
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modals & Drawers */}
      <MemberProfileDrawer
        member={selectedMember}
        reminders={data.reminders}
        onClose={() => setSelectedMemberId(null)}
        onOpenRenew={(m) => setRenewMember(m)}
        onSendReminder={handleSendSingleReminder}
        onTogglePause={handleTogglePause}
        onDelete={handleDeleteMember}
      />

      {showEnrollModal && (
        <EnrollMemberModal
          plans={data.plans}
          onClose={() => setShowEnrollModal(false)}
          onSuccess={(msg) => {
            showToast(msg);
            loadDashboard();
          }}
        />
      )}

      {renewMember && (
        <AdminRenewModal
          member={renewMember}
          plans={data.plans}
          onClose={() => setRenewMember(null)}
          onSuccess={(msg) => {
            showToast(msg);
            loadDashboard();
          }}
        />
      )}

      {editingPlan !== undefined && (
        <PlanEditorModal
          plan={editingPlan}
          onClose={() => setEditingPlan(undefined)}
          onSuccess={(msg) => {
            showToast(msg);
            loadDashboard();
          }}
        />
      )}
    </div>
  );
}
