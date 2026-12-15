import fs from "fs";
import path from "path";
import {
  EnrichedMember,
  GymDatabase,
  MemberRecord,
  MembershipPlan,
  MembershipStatus,
  ReminderLog,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "gym-db.json");

function addDaysISO(baseDate: Date, days: number): string {
  const copy = new Date(baseDate);
  copy.setDate(copy.getDate() + days);
  return copy.toISOString().split("T")[0];
}

export function calculateDaysRemaining(expiryDate: string): number {
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const exp = new Date(`${expiryDate}T00:00:00`);
  const diffMs = exp.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function computeMembershipStatus(
  member: Pick<MemberRecord, "expiryDate" | "paused">,
  thresholdDays = 7
): MembershipStatus {
  if (member.paused) return "Paused";
  const days = calculateDaysRemaining(member.expiryDate);
  if (days < 0) return "Expired";
  if (days <= thresholdDays) return "Expiring Soon";
  return "Active";
}

export function renderReminderMessage(
  template: string,
  member: { fullName: string; expiryDate: string },
  planName: string,
  daysRemaining: number
): string {
  const daysText =
    daysRemaining < 0
      ? `${Math.abs(daysRemaining)} day(s) ago`
      : daysRemaining === 0
        ? "today"
        : `in ${daysRemaining} day(s)`;

  return template
    .replaceAll("{name}", member.fullName.split(" ")[0])
    .replaceAll("{fullName}", member.fullName)
    .replaceAll("{plan}", planName)
    .replaceAll("{expiryDate}", member.expiryDate)
    .replaceAll("{daysLeft}", daysText);
}

export function createSeedDatabase(): GymDatabase {
  const now = new Date();

  const plans: MembershipPlan[] = [
    {
      id: "plan-basic",
      name: "Starter Monthly",
      category: "Basic",
      price: 39,
      currency: "USD",
      durationDays: 30,
      billingLabel: "Monthly",
      description:
        "Essential gym floor and cardio zone access designed for consistent everyday workouts.",
      features: [
        "Full gym floor & free weights access",
        "Cardio theater & functional turf",
        "Locker room & shower access",
        "1 baseline fitness orientation",
      ],
      isActive: true,
      createdAt: addDaysISO(now, -120),
    },
    {
      id: "plan-standard",
      name: "Strength & Conditioning",
      category: "Standard",
      price: 99,
      currency: "USD",
      durationDays: 90,
      billingLabel: "Quarterly",
      description:
        "Our most popular 3-month plan combining open gym access with unlimited group strength & HIIT classes.",
      features: [
        "Everything in Starter Monthly",
        "Unlimited HIIT, Mobility & Strength classes",
        "Custom workout split & macro guide",
        "Bi-weekly trainer progress check-in",
      ],
      badge: "Most Popular",
      isActive: true,
      createdAt: addDaysISO(now, -120),
    },
    {
      id: "plan-premium",
      name: "Pro Transformation",
      category: "Premium",
      price: 199,
      currency: "USD",
      durationDays: 180,
      billingLabel: "6 Months",
      description:
        "Dedicated 1-on-1 coaching, body composition analytics, and structured 6-month transformation milestones.",
      features: [
        "Everything in Strength & Conditioning",
        "2x/week Personal Trainer coaching sessions",
        "Monthly InBody composition scans",
        "Priority class booking & nutrition coaching",
      ],
      badge: "Best Results",
      isActive: true,
      createdAt: addDaysISO(now, -90),
    },
    {
      id: "plan-vip",
      name: "Annual VIP All-Access",
      category: "VIP",
      price: 349,
      currency: "USD",
      durationDays: 365,
      billingLabel: "Annual",
      description:
        "Complete 24/7 year-round membership with recovery lounge access, guest privileges, and freeze protection.",
      features: [
        "24/7 biometric keycard facility access",
        "Dedicated Personal Coach & monthly checkups",
        "Sauna, cold plunge & recovery lounge",
        "4 complimentary guest passes per month",
        "Up to 30 days membership freeze flexibility",
      ],
      badge: "All-Inclusive",
      isActive: true,
      createdAt: addDaysISO(now, -90),
    },
  ];

  const members: MemberRecord[] = [
    {
      id: "mem-101",
      memberCode: "IP-1001",
      fullName: "Aarav Mehta",
      email: "aarav@demo.fit",
      password: "member123",
      phone: "+1 (555) 234-8910",
      gender: "Male",
      dateOfBirth: "1996-04-18",
      emergencyContact: "Rohan Mehta (+1 555-882-1200)",
      address: "412 Oakridge Ave, Suite 3B",
      fitnessGoal: "Lean Muscle & Strength",
      assignedTrainer: "Coach Marcus Vance",
      planId: "plan-standard",
      startDate: addDaysISO(now, -87),
      expiryDate: addDaysISO(now, 3),
      joinedDate: addDaysISO(now, -210),
      autoRenew: false,
      paused: false,
      notes: "Prefers evening 6 PM strength block. Interested in upgrading to 6-month plan.",
      payments: [
        {
          id: "pay-1",
          invoiceNumber: "INV-2026-0812",
          date: addDaysISO(now, -87),
          amount: 99,
          planId: "plan-standard",
          planName: "Strength & Conditioning",
          method: "Card",
          status: "Paid",
        },
        {
          id: "pay-0",
          invoiceNumber: "INV-2026-0401",
          date: addDaysISO(now, -177),
          amount: 99,
          planId: "plan-standard",
          planName: "Strength & Conditioning",
          method: "UPI",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-1", timestamp: `${addDaysISO(now, -1)} 18:15`, zone: "Free Weights & Squat Racks" },
        { id: "chk-2", timestamp: `${addDaysISO(now, -3)} 18:05`, zone: "HIIT Studio B" },
        { id: "chk-3", timestamp: `${addDaysISO(now, -5)} 17:50`, zone: "Main Gym Floor" },
      ],
    },
    {
      id: "mem-102",
      memberCode: "IP-1002",
      fullName: "Sophia Carter",
      email: "sophia@demo.fit",
      password: "member123",
      phone: "+1 (555) 391-4421",
      gender: "Female",
      dateOfBirth: "1993-09-12",
      emergencyContact: "Daniel Carter (+1 555-391-0091)",
      address: "89 Maple Terrace",
      fitnessGoal: "Athletic Conditioning & Mobility",
      assignedTrainer: "Coach Elena Rostova",
      planId: "plan-premium",
      startDate: addDaysISO(now, -138),
      expiryDate: addDaysISO(now, 42),
      joinedDate: addDaysISO(now, -138),
      autoRenew: true,
      paused: false,
      notes: "Completed 2nd InBody scan with +2.1 kg lean mass gain.",
      payments: [
        {
          id: "pay-2",
          invoiceNumber: "INV-2026-0719",
          date: addDaysISO(now, -138),
          amount: 199,
          planId: "plan-premium",
          planName: "Pro Transformation",
          method: "Card",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-4", timestamp: `${addDaysISO(now, 0)} 07:30`, zone: "Personal Training Zone" },
        { id: "chk-5", timestamp: `${addDaysISO(now, -2)} 07:45`, zone: "Mobility & Turf Area" },
      ],
    },
    {
      id: "mem-103",
      memberCode: "IP-1003",
      fullName: "Liam Brooks",
      email: "liam@demo.fit",
      password: "member123",
      phone: "+1 (555) 619-3304",
      gender: "Male",
      dateOfBirth: "1990-11-29",
      emergencyContact: "Claire Brooks (+1 555-619-9981)",
      address: "210 Cedar Park Blvd",
      fitnessGoal: "Cardio Endurance & Weight Loss",
      assignedTrainer: "Self-Guided",
      planId: "plan-basic",
      startDate: addDaysISO(now, -34),
      expiryDate: addDaysISO(now, -4),
      joinedDate: addDaysISO(now, -94),
      autoRenew: false,
      paused: false,
      notes: "Subscription lapsed 4 days ago; awaiting renewal confirmation.",
      payments: [
        {
          id: "pay-3",
          invoiceNumber: "INV-2026-0915",
          date: addDaysISO(now, -34),
          amount: 39,
          planId: "plan-basic",
          planName: "Starter Monthly",
          method: "Cash",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-6", timestamp: `${addDaysISO(now, -6)} 19:10`, zone: "Cardio Theater" },
      ],
    },
    {
      id: "mem-104",
      memberCode: "IP-1004",
      fullName: "Priya Nair",
      email: "priya.nair@demo.fit",
      password: "member123",
      phone: "+1 (555) 742-1189",
      gender: "Female",
      dateOfBirth: "1995-02-07",
      emergencyContact: "Vikram Nair (+1 555-742-0011)",
      address: "17 Riverstone Court",
      fitnessGoal: "Core Strength & Posture",
      assignedTrainer: "Coach Elena Rostova",
      planId: "plan-vip",
      startDate: addDaysISO(now, -160),
      expiryDate: addDaysISO(now, 205),
      joinedDate: addDaysISO(now, -365),
      autoRenew: true,
      paused: false,
      notes: "Second consecutive annual VIP renewal. Uses sauna recovery regularly.",
      payments: [
        {
          id: "pay-4",
          invoiceNumber: "INV-2026-0520",
          date: addDaysISO(now, -160),
          amount: 349,
          planId: "plan-vip",
          planName: "Annual VIP All-Access",
          method: "Bank Transfer",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-7", timestamp: `${addDaysISO(now, -1)} 06:50`, zone: "VIP Recovery & Sauna" },
      ],
    },
    {
      id: "mem-105",
      memberCode: "IP-1005",
      fullName: "Noah Takahashi",
      email: "noah.t@demo.fit",
      password: "member123",
      phone: "+1 (555) 884-7720",
      gender: "Male",
      dateOfBirth: "1998-07-23",
      emergencyContact: "Kenji Takahashi (+1 555-884-1002)",
      address: "741 Summit Ridge Rd",
      fitnessGoal: "Powerlifting Total Increase",
      assignedTrainer: "Coach Marcus Vance",
      planId: "plan-standard",
      startDate: addDaysISO(now, -89),
      expiryDate: addDaysISO(now, 1),
      joinedDate: addDaysISO(now, -89),
      autoRenew: false,
      paused: false,
      notes: "Expires tomorrow! High priority renewal outreach.",
      payments: [
        {
          id: "pay-5",
          invoiceNumber: "INV-2026-0802",
          date: addDaysISO(now, -89),
          amount: 99,
          planId: "plan-standard",
          planName: "Strength & Conditioning",
          method: "Card",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-8", timestamp: `${addDaysISO(now, 0)} 16:40`, zone: "Olympic Lifting Platforms" },
      ],
    },
    {
      id: "mem-106",
      memberCode: "IP-1006",
      fullName: "Maya Lin",
      email: "maya.lin@demo.fit",
      password: "member123",
      phone: "+1 (555) 510-2948",
      gender: "Female",
      dateOfBirth: "1994-12-03",
      emergencyContact: "Grace Lin (+1 555-510-8833)",
      address: "305 Harbor View Apt 8A",
      fitnessGoal: "Marathon Cross-Training",
      assignedTrainer: "Coach Elena Rostova",
      planId: "plan-premium",
      startDate: addDaysISO(now, -174),
      expiryDate: addDaysISO(now, 6),
      joinedDate: addDaysISO(now, -174),
      autoRenew: false,
      paused: false,
      notes: "6 days left on Pro Transformation. Requested call before renewing.",
      payments: [
        {
          id: "pay-6",
          invoiceNumber: "INV-2026-0501",
          date: addDaysISO(now, -174),
          amount: 199,
          planId: "plan-premium",
          planName: "Pro Transformation",
          method: "Card",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-9", timestamp: `${addDaysISO(now, -2)} 08:15`, zone: "Cardio & Turf" },
      ],
    },
    {
      id: "mem-107",
      memberCode: "IP-1007",
      fullName: "Ethan Morales",
      email: "ethan.m@demo.fit",
      password: "member123",
      phone: "+1 (555) 427-6091",
      gender: "Male",
      dateOfBirth: "1988-05-14",
      emergencyContact: "Sofia Morales (+1 555-427-9004)",
      address: "98 Highland Drive",
      fitnessGoal: "General Fitness & Stress Relief",
      assignedTrainer: "Self-Guided",
      planId: "plan-basic",
      startDate: addDaysISO(now, -12),
      expiryDate: addDaysISO(now, 18),
      joinedDate: addDaysISO(now, -12),
      autoRenew: true,
      paused: false,
      notes: "New joiner this month. Enjoys morning treadmill + kettlebell circuits.",
      payments: [
        {
          id: "pay-7",
          invoiceNumber: "INV-2026-1004",
          date: addDaysISO(now, -12),
          amount: 39,
          planId: "plan-basic",
          planName: "Starter Monthly",
          method: "Card",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-10", timestamp: `${addDaysISO(now, -1)} 07:10`, zone: "Main Gym Floor" },
      ],
    },
    {
      id: "mem-108",
      memberCode: "IP-1008",
      fullName: "Zara Al-Mansoor",
      email: "zara@demo.fit",
      password: "member123",
      phone: "+1 (555) 903-1554",
      gender: "Female",
      dateOfBirth: "1997-08-30",
      emergencyContact: "Tariq Al-Mansoor (+1 555-903-7741)",
      address: "64 Beacon Hill Rd",
      fitnessGoal: "Body Recomposition",
      assignedTrainer: "Coach Marcus Vance",
      planId: "plan-vip",
      startDate: addDaysISO(now, -45),
      expiryDate: addDaysISO(now, 320),
      joinedDate: addDaysISO(now, -45),
      autoRenew: true,
      paused: false,
      notes: "VIP member; uses 2 guest passes per month.",
      payments: [
        {
          id: "pay-8",
          invoiceNumber: "INV-2026-0901",
          date: addDaysISO(now, -45),
          amount: 349,
          planId: "plan-vip",
          planName: "Annual VIP All-Access",
          method: "Card",
          status: "Paid",
        },
      ],
      checkIns: [
        { id: "chk-11", timestamp: `${addDaysISO(now, 0)} 11:20`, zone: "Strength Studio" },
      ],
    },
  ];

  const reminderRules = [
    {
      id: "rule-7d",
      name: "7-Day Early Renewal Heads-Up",
      daysOffset: -7,
      channel: "Email" as const,
      messageTemplate:
        "Hi {name}, your {plan} membership expires {daysLeft} ({expiryDate}). Renew early to keep uninterrupted gym access!",
      enabled: true,
    },
    {
      id: "rule-3d",
      name: "3-Day Urgent Renewal Alert",
      daysOffset: -3,
      channel: "WhatsApp" as const,
      messageTemplate:
        "Reminder: Hi {name}, your {plan} subscription ends {daysLeft} on {expiryDate}. Renew directly from your member portal or front desk.",
      enabled: true,
    },
    {
      id: "rule-0d",
      name: "Expiry Day Final Notice",
      daysOffset: 0,
      channel: "SMS" as const,
      messageTemplate:
        "Action needed: {name}, your {plan} plan expires {daysLeft}. Tap to renew now and avoid gate lockouts.",
      enabled: true,
    },
    {
      id: "rule-overdue",
      name: "Overdue Win-Back Follow-up (+3 Days)",
      daysOffset: 3,
      channel: "WhatsApp" as const,
      messageTemplate:
        "We miss you at IronPulse, {name}! Your {plan} plan expired {daysLeft}. Renew today with zero re-joining fee.",
      enabled: true,
    },
  ];

  const reminders: ReminderLog[] = [
    {
      id: "rem-1",
      memberId: "mem-101",
      memberName: "Aarav Mehta",
      memberCode: "IP-1001",
      planName: "Strength & Conditioning",
      channel: "WhatsApp",
      type: "Automated Rule",
      scheduledFor: addDaysISO(now, 0),
      sentAt: `${addDaysISO(now, 0)} 09:00`,
      status: "Sent",
      message: `Reminder: Hi Aarav, your Strength & Conditioning subscription ends in 3 day(s) on ${addDaysISO(now, 3)}. Renew directly from your member portal or front desk.`,
    },
    {
      id: "rem-2",
      memberId: "mem-105",
      memberName: "Noah Takahashi",
      memberCode: "IP-1005",
      planName: "Strength & Conditioning",
      channel: "SMS",
      type: "Automated Rule",
      scheduledFor: addDaysISO(now, 0),
      sentAt: `${addDaysISO(now, 0)} 09:15`,
      status: "Sent",
      message: `Reminder: Hi Noah, your Strength & Conditioning subscription ends in 1 day(s) on ${addDaysISO(now, 1)}. Renew now to keep your lifting sessions uninterrupted.`,
    },
    {
      id: "rem-3",
      memberId: "mem-103",
      memberName: "Liam Brooks",
      memberCode: "IP-1003",
      planName: "Starter Monthly",
      channel: "Email",
      type: "Automated Rule",
      scheduledFor: addDaysISO(now, -1),
      sentAt: `${addDaysISO(now, -1)} 10:00`,
      status: "Sent",
      message: `We miss you at IronPulse, Liam! Your Starter Monthly plan expired 4 day(s) ago. Renew today with zero re-joining fee.`,
    },
    {
      id: "rem-4",
      memberId: "mem-106",
      memberName: "Maya Lin",
      memberCode: "IP-1006",
      planName: "Pro Transformation",
      channel: "In-App",
      type: "Custom Scheduled",
      scheduledFor: addDaysISO(now, 1),
      status: "Scheduled",
      message: `Hi Maya, your Pro Transformation plan expires on ${addDaysISO(now, 6)}. Would you like Coach Elena to reserve your next 6-month block?`,
    },
  ];

  return {
    settings: {
      gymName: "IronPulse GymOS",
      tagline: "Smart Membership, Member Accounts & Automated Renewal Management",
      supportEmail: "concierge@ironpulse.fit",
      supportPhone: "+1 (555) 800-4960",
      address: "450 Athletic Way, Downtown Fitness District",
      expiringThresholdDays: 7,
    },
    plans,
    members,
    reminderRules,
    reminders,
  };
}

export function readDb(): GymDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw) as GymDatabase;
}

export function writeDb(db: GymDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

export function resetDb(): GymDatabase {
  const seed = createSeedDatabase();
  writeDb(seed);
  return seed;
}

export function enrichMember(db: GymDatabase, member: MemberRecord): EnrichedMember {
  const plan = db.plans.find((p) => p.id === member.planId) ?? null;
  const daysRemaining = calculateDaysRemaining(member.expiryDate);
  const status = computeMembershipStatus(member, db.settings.expiringThresholdDays);
  const totalPaid = member.payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const unreadReminders = db.reminders
    .filter((r) => r.memberId === member.id && r.status !== "Acknowledged")
    .sort((a, b) => (b.sentAt ?? b.scheduledFor).localeCompare(a.sentAt ?? a.scheduledFor));

  const { password: _removedPassword, ...safeMember } = member;
  void _removedPassword;

  return {
    ...safeMember,
    status,
    daysRemaining,
    plan,
    totalPaid,
    unreadReminders,
  };
}

export function generateNextMemberCode(members: MemberRecord[]): string {
  const maxNum = members.reduce((max, m) => {
    const match = /(\d+)$/.exec(m.memberCode);
    const num = match ? parseInt(match[1], 10) : 1000;
    return num > max ? num : max;
  }, 1000);
  return `IP-${maxNum + 1}`;
}

export function generateInvoiceNumber(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INV-${new Date().getFullYear()}-${rand}`;
}

export { addDaysISO };
