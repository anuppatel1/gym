"use client";

import {
  BellRing,
  Calendar,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  Mail,
  PauseCircle,
  Phone,
  PlayCircle,
  RefreshCw,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import { ChannelBadge, StatusBadge } from "@/components/StatusBadge";
import { EnrichedMember, ReminderLog } from "@/lib/types";

interface MemberProfileDrawerProps {
  member: EnrichedMember | null;
  reminders: ReminderLog[];
  onClose: () => void;
  onOpenRenew: (member: EnrichedMember) => void;
  onSendReminder: (member: EnrichedMember) => void;
  onTogglePause: (member: EnrichedMember) => void;
  onDelete: (member: EnrichedMember) => void;
}

export function MemberProfileDrawer({
  member,
  reminders,
  onClose,
  onOpenRenew,
  onSendReminder,
  onTogglePause,
  onDelete,
}: MemberProfileDrawerProps) {
  if (!member) return null;

  const memberReminders = reminders.filter((r) => r.memberId === member.id);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 bg-slate-950 px-6 py-5 text-white">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                {member.memberCode}
              </span>
              <StatusBadge status={member.status} />
            </div>
            <h2 className="mt-2 font-heading text-2xl font-bold">{member.fullName}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {member.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {member.phone}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-3">
          <button
            onClick={() => onOpenRenew(member)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Renew / Switch Plan
          </button>
          <button
            onClick={() => onSendReminder(member)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            <BellRing className="h-3.5 w-3.5" />
            Send Renewal Reminder
          </button>
          <button
            onClick={() => onTogglePause(member)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {member.paused ? (
              <>
                <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                Resume
              </>
            ) : (
              <>
                <PauseCircle className="h-3.5 w-3.5 text-slate-500" />
                Pause
              </>
            )}
          </button>
          <button
            onClick={() => onDelete(member)}
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Plan & Subscription Block */}
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  Enrolled Plan Details
                </p>
                <h3 className="mt-1 font-heading text-xl font-bold text-slate-900">
                  {member.plan?.name || "Custom Plan"}{" "}
                  <span className="ml-1 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                    {member.plan?.category}
                  </span>
                </h3>
                <p className="mt-1 text-xs text-slate-600">{member.plan?.description}</p>
              </div>
              <div className="text-right">
                <span className="font-heading text-2xl font-extrabold tabular-nums text-slate-900">
                  ${member.plan?.price ?? 0}
                </span>
                <p className="text-xs text-slate-500">/ {member.plan?.billingLabel}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white p-3.5 ring-1 ring-slate-200/80 sm:grid-cols-4">
              <div>
                <p className="text-[11px] text-slate-400">Start Date</p>
                <p className="mt-0.5 text-xs font-bold tabular-nums text-slate-900">
                  {member.startDate}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Expiry Date</p>
                <p className="mt-0.5 text-xs font-bold tabular-nums text-slate-900">
                  {member.expiryDate}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Time Remaining</p>
                <p
                  className={`mt-0.5 text-xs font-bold tabular-nums ${
                    member.daysRemaining < 0
                      ? "text-rose-600"
                      : member.daysRemaining <= 7
                        ? "text-amber-600"
                        : "text-emerald-600"
                  }`}
                >
                  {member.daysRemaining >= 0
                    ? `${member.daysRemaining} day(s)`
                    : `${Math.abs(member.daysRemaining)}d overdue`}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Auto-Renew</p>
                <p className="mt-0.5 text-xs font-bold text-slate-900">
                  {member.autoRenew ? "Enabled" : "Manual"}
                </p>
              </div>
            </div>

            {member.plan?.features && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {member.plan.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-1.5 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Personal & Training Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
              <Shield className="h-4 w-4 text-emerald-600" />
              Full Member Information
            </h4>
            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-slate-400">Assigned Trainer</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {member.assignedTrainer}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-slate-400">Fitness Goal</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {member.fitnessGoal}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-slate-400">Gender &amp; DOB</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {member.gender} • {member.dateOfBirth}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-slate-400">Joined Date</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {member.joinedDate}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-slate-400">Emergency Contact</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {member.emergencyContact}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-slate-400">Address</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{member.address}</dd>
              </div>
            </dl>
            {member.notes && (
              <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                <strong className="text-slate-800">Staff Notes:</strong> {member.notes}
              </div>
            )}
          </section>

          {/* Payment History */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                Payment History
              </h4>
              <span className="text-xs font-bold text-slate-900">
                Total: ${member.totalPaid}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {member.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-slate-800">
                      {p.invoiceNumber}
                    </span>
                    <span className="ml-2 text-slate-600">{p.planName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums text-slate-500">{p.date}</span>
                    <span className="font-bold tabular-nums text-slate-900">
                      ${p.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Reminder History */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
              <Calendar className="h-4 w-4 text-amber-500" />
              Subscription Reminder Log ({memberReminders.length})
            </h4>
            <div className="mt-3 space-y-2">
              {memberReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ChannelBadge channel={rem.channel} />
                      <span className="font-semibold text-slate-700">{rem.type}</span>
                    </div>
                    <span className="text-slate-500">
                      {rem.status} • {rem.sentAt || rem.scheduledFor}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-700">{rem.message}</p>
                </div>
              ))}
              {memberReminders.length === 0 && (
                <p className="text-xs text-slate-400">
                  No reminders logged for this member yet.
                </p>
              )}
            </div>
          </section>

          {/* Check-in History */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
              <Dumbbell className="h-4 w-4 text-emerald-600" />
              Recent Gym Check-Ins ({member.checkIns.length})
            </h4>
            <div className="mt-3 space-y-2">
              {member.checkIns.map((chk) => (
                <div
                  key={chk.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-medium text-slate-800">{chk.zone}</span>
                  <span className="tabular-nums text-slate-500">{chk.timestamp}</span>
                </div>
              ))}
              {member.checkIns.length === 0 && (
                <p className="text-xs text-slate-400">No check-ins recorded yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
