export type UserRole = "admin" | "member";

export type PlanCategory = "Basic" | "Standard" | "Premium" | "VIP" | "Custom";

export type MembershipStatus = "Active" | "Expiring Soon" | "Expired" | "Paused";

export type ReminderChannel = "SMS" | "WhatsApp" | "Email" | "In-App";

export interface MembershipPlan {
  id: string;
  name: string;
  category: PlanCategory;
  price: number;
  currency: string;
  durationDays: number;
  billingLabel: string;
  description: string;
  features: string[];
  badge?: string;
  isActive: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  date: string;
  amount: number;
  planId: string;
  planName: string;
  method: "Card" | "UPI" | "Cash" | "Bank Transfer";
  status: "Paid" | "Pending";
}

export interface CheckInRecord {
  id: string;
  timestamp: string;
  zone: string;
}

export interface MemberRecord {
  id: string;
  memberCode: string;
  fullName: string;
  email: string;
  password: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  dateOfBirth: string;
  emergencyContact: string;
  address: string;
  fitnessGoal: string;
  assignedTrainer: string;
  planId: string;
  startDate: string;
  expiryDate: string;
  joinedDate: string;
  autoRenew: boolean;
  paused: boolean;
  notes: string;
  payments: PaymentRecord[];
  checkIns: CheckInRecord[];
}

export interface ReminderRule {
  id: string;
  name: string;
  daysOffset: number; // negative = before expiry (e.g. -7, -3, 0, +3)
  channel: ReminderChannel;
  messageTemplate: string;
  enabled: boolean;
}

export interface ReminderLog {
  id: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  planName: string;
  channel: ReminderChannel;
  type: "Automated Rule" | "Custom Scheduled" | "Manual Instant";
  scheduledFor: string;
  sentAt?: string;
  status: "Scheduled" | "Sent" | "Acknowledged";
  message: string;
}

export interface GymSettings {
  gymName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  expiringThresholdDays: number;
}

export interface GymDatabase {
  settings: GymSettings;
  plans: MembershipPlan[];
  members: MemberRecord[];
  reminderRules: ReminderRule[];
  reminders: ReminderLog[];
}

export interface EnrichedMember extends Omit<MemberRecord, "password"> {
  status: MembershipStatus;
  daysRemaining: number;
  plan: MembershipPlan | null;
  totalPaid: number;
  unreadReminders: ReminderLog[];
}

export interface SessionUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  memberId?: string;
}
