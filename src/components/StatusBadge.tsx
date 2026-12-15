"use client";

import { MembershipStatus, ReminderChannel } from "@/lib/types";

export function StatusBadge({ status }: { status: MembershipStatus }) {
  const styles: Record<MembershipStatus, string> = {
    Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    "Expiring Soon": "bg-amber-50 text-amber-700 ring-amber-600/25",
    Expired: "bg-rose-50 text-rose-700 ring-rose-600/20",
    Paused: "bg-slate-100 text-slate-600 ring-slate-500/20",
  };

  const dots: Record<MembershipStatus, string> = {
    Active: "bg-emerald-500",
    "Expiring Soon": "bg-amber-500",
    Expired: "bg-rose-500",
    Paused: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  );
}

export function ChannelBadge({ channel }: { channel: ReminderChannel }) {
  const styles: Record<ReminderChannel, string> = {
    WhatsApp: "bg-emerald-50 text-emerald-700 border-emerald-200",
    SMS: "bg-sky-50 text-sky-700 border-sky-200",
    Email: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "In-App": "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${styles[channel]}`}
    >
      {channel}
    </span>
  );
}
