import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  addDaysISO,
  calculateDaysRemaining,
  enrichMember,
  readDb,
  renderReminderMessage,
  writeDb,
} from "@/lib/db";
import { ReminderChannel, ReminderLog } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = readDb();
  const dueQueue = db.members
    .map((m) => enrichMember(db, m))
    .filter((m) => m.status === "Expiring Soon" || m.status === "Expired")
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  return NextResponse.json({
    rules: db.reminderRules,
    reminders: db.reminders,
    dueQueue,
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      action?: "send_single" | "schedule_custom" | "run_rules_sweep";
      memberId?: string;
      channel?: ReminderChannel;
      scheduledFor?: string;
      message?: string;
    };

    const db = readDb();
    const now = new Date();
    const todayISO = addDaysISO(now, 0);
    const nowTime = `${todayISO} ${now.toTimeString().slice(0, 5)}`;

    if (body.action === "run_rules_sweep") {
      const enabledRules = db.reminderRules.filter((r) => r.enabled);
      let createdCount = 0;

      for (const member of db.members) {
        if (member.paused) continue;
        const daysLeft = calculateDaysRemaining(member.expiryDate);
        const planName =
          db.plans.find((p) => p.id === member.planId)?.name ?? "Gym Membership";

        for (const rule of enabledRules) {
          // Rule triggers when member is within the rule's window (e.g. daysOffset=-7 triggers if daysLeft <= 7)
          const matchesWindow =
            rule.daysOffset < 0
              ? daysLeft <= Math.abs(rule.daysOffset) && daysLeft >= 0
              : rule.daysOffset === 0
                ? daysLeft === 0
                : daysLeft <= -rule.daysOffset;

          if (!matchesWindow) continue;

          const alreadySentToday = db.reminders.some(
            (r) =>
              r.memberId === member.id &&
              r.scheduledFor === todayISO &&
              r.channel === rule.channel
          );
          if (alreadySentToday) continue;

          const rendered = renderReminderMessage(
            rule.messageTemplate,
            member,
            planName,
            daysLeft
          );

          db.reminders.unshift({
            id: `rem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            memberId: member.id,
            memberName: member.fullName,
            memberCode: member.memberCode,
            planName,
            channel: rule.channel,
            type: "Automated Rule",
            scheduledFor: todayISO,
            sentAt: nowTime,
            status: "Sent",
            message: rendered,
          });
          createdCount += 1;
        }
      }

      writeDb(db);
      return NextResponse.json({
        createdCount,
        reminders: db.reminders,
        message:
          createdCount > 0
            ? `Dispatched ${createdCount} automated renewal reminder(s).`
            : "All eligible expiring/expired members were already notified today.",
      });
    }

    const member = db.members.find((m) => m.id === body.memberId);
    if (!member) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const planName =
      db.plans.find((p) => p.id === member.planId)?.name ?? "Gym Membership";
    const daysLeft = calculateDaysRemaining(member.expiryDate);
    const channel: ReminderChannel = body.channel || "WhatsApp";
    const defaultTemplate =
      daysLeft < 0
        ? "Hi {name}, your {plan} subscription expired {daysLeft}. Please renew your membership to resume full gym access."
        : "Hi {name}, friendly reminder that your {plan} subscription expires {daysLeft} ({expiryDate}). Renew now to stay active!";

    const message = renderReminderMessage(
      body.message?.trim() || defaultTemplate,
      member,
      planName,
      daysLeft
    );

    const isScheduledFuture =
      body.action === "schedule_custom" &&
      body.scheduledFor &&
      body.scheduledFor > todayISO;

    const newLog: ReminderLog = {
      id: `rem-${Date.now()}`,
      memberId: member.id,
      memberName: member.fullName,
      memberCode: member.memberCode,
      planName,
      channel,
      type: body.action === "schedule_custom" ? "Custom Scheduled" : "Manual Instant",
      scheduledFor: body.scheduledFor || todayISO,
      sentAt: isScheduledFuture ? undefined : nowTime,
      status: isScheduledFuture ? "Scheduled" : "Sent",
      message,
    };

    db.reminders.unshift(newLog);
    writeDb(db);

    return NextResponse.json({ reminder: newLog, reminders: db.reminders }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to process reminder." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      ruleId?: string;
      enabled?: boolean;
      channel?: ReminderChannel;
      messageTemplate?: string;
      reminderId?: string;
      status?: "Scheduled" | "Sent" | "Acknowledged";
    };

    const db = readDb();

    if (body.reminderId) {
      const idx = db.reminders.findIndex((r) => r.id === body.reminderId);
      if (idx === -1) {
        return NextResponse.json({ error: "Reminder not found." }, { status: 404 });
      }
      if (user.role !== "admin" && db.reminders[idx].memberId !== user.memberId) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      if (body.status) {
        db.reminders[idx].status = body.status;
        if (body.status === "Sent" && !db.reminders[idx].sentAt) {
          const now = new Date();
          db.reminders[idx].sentAt = `${addDaysISO(now, 0)} ${now
            .toTimeString()
            .slice(0, 5)}`;
        }
      }
      writeDb(db);
      return NextResponse.json({ reminder: db.reminders[idx] });
    }

    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    if (body.ruleId) {
      const idx = db.reminderRules.findIndex((r) => r.id === body.ruleId);
      if (idx === -1) {
        return NextResponse.json({ error: "Rule not found." }, { status: 404 });
      }
      if (typeof body.enabled === "boolean") db.reminderRules[idx].enabled = body.enabled;
      if (body.channel) db.reminderRules[idx].channel = body.channel;
      if (typeof body.messageTemplate === "string" && body.messageTemplate.trim()) {
        db.reminderRules[idx].messageTemplate = body.messageTemplate.trim();
      }
      writeDb(db);
      return NextResponse.json({ rule: db.reminderRules[idx] });
    }

    return NextResponse.json({ error: "No valid update target provided." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Unable to update reminder." }, { status: 500 });
  }
}
