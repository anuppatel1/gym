"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { EnrichedMember, MembershipPlan, PlanCategory } from "@/lib/types";

interface EnrollMemberModalProps {
  plans: MembershipPlan[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function EnrollMemberModal({
  plans,
  onClose,
  onSuccess,
}: EnrollMemberModalProps) {
  const activePlans = plans.filter((p) => p.isActive);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("member123");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [dateOfBirth, setDateOfBirth] = useState("1995-06-15");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [address, setAddress] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("Strength & Conditioning");
  const [assignedTrainer, setAssignedTrainer] = useState("Coach Marcus Vance");
  const [planId, setPlanId] = useState(activePlans[1]?.id || activePlans[0]?.id || "");
  const [paymentMethod, setPaymentMethod] = useState<
    "Card" | "UPI" | "Cash" | "Bank Transfer"
  >("Card");
  const [autoRenew, setAutoRenew] = useState(true);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          phone,
          gender,
          dateOfBirth,
          emergencyContact,
          address,
          fitnessGoal,
          assignedTrainer,
          planId,
          paymentMethod,
          autoRenew,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to enroll member.");
        setSubmitting(false);
        return;
      }
      onSuccess(`Enrolled ${fullName} and activated their member login account!`);
      onClose();
    } catch {
      setError("Network error while enrolling member.");
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-slate-900">
              Enroll New Gym Member
            </h3>
            <p className="text-xs text-slate-500">
              Creates both the gym membership subscription and the member&apos;s login
              account.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-semibold text-slate-700">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Patel"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">
                Email (Account Login) *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@example.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Portal Password</label>
              <input
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Gender</label>
              <select
                value={gender}
                onChange={(e) =>
                  setGender(e.target.value as "Male" | "Female" | "Other")
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700">Date of Birth</label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Membership Plan *</label>
              <select
                required
                value={planId}
                onChange={(e) => setPlanId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                {activePlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ${p.price} ({p.durationDays} days)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as "Card" | "UPI" | "Cash" | "Bank Transfer"
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option value="Card">Card</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700">Assigned Trainer</label>
              <select
                value={assignedTrainer}
                onChange={(e) => setAssignedTrainer(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option value="Coach Marcus Vance">Coach Marcus Vance</option>
                <option value="Coach Elena Rostova">Coach Elena Rostova</option>
                <option value="Self-Guided">Self-Guided</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700">Fitness Goal</label>
              <input
                value={fitnessGoal}
                onChange={(e) => setFitnessGoal(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Emergency Contact</label>
              <input
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Name & Phone"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Address</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street & Apt"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Medical notes, preferred workout time, or onboarding remarks..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={autoRenew}
              onChange={(e) => setAutoRenew(e.target.checked)}
              className="rounded border-slate-300"
            />
            Enable auto-renewal preference
          </label>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? "Enrolling..." : "Enroll Member & Create Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PlanEditorModalProps {
  plan?: MembershipPlan | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function PlanEditorModal({
  plan,
  onClose,
  onSuccess,
}: PlanEditorModalProps) {
  const isEditing = Boolean(plan);
  const [name, setName] = useState(plan?.name || "");
  const [category, setCategory] = useState<PlanCategory>(plan?.category || "Custom");
  const [price, setPrice] = useState(plan ? String(plan.price) : "79");
  const [durationDays, setDurationDays] = useState(
    plan ? String(plan.durationDays) : "60"
  );
  const [billingLabel, setBillingLabel] = useState(plan?.billingLabel || "2 Months");
  const [badge, setBadge] = useState(plan?.badge || "");
  const [description, setDescription] = useState(plan?.description || "");
  const [featuresText, setFeaturesText] = useState(
    plan?.features.join("\n") ||
      "Full gym floor access\nLocker & shower access\nMember portal & renewal reminders"
  );
  const [isActive, setIsActive] = useState(plan ? plan.isActive : true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const features = featuresText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      const res = await fetch(
        isEditing && plan ? `/api/plans/${plan.id}` : "/api/plans",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            category,
            price: Number(price),
            durationDays: Number(durationDays),
            billingLabel,
            badge,
            description,
            features,
            isActive,
          }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to save plan.");
        setSubmitting(false);
        return;
      }
      onSuccess(
        isEditing ? `Updated plan "${name}".` : `Created new client plan "${name}".`
      );
      onClose();
    } catch {
      setError("Network error while saving plan.");
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="font-heading text-lg font-bold text-slate-900">
            {isEditing ? `Customize Plan: ${plan?.name}` : "Add Custom Client Plan"}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700">Plan Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Couple Transformation Pack"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PlanCategory)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option value="Basic">Basic</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="VIP">VIP</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700">Highlight Badge</label>
              <input
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Most Popular"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-slate-700">Price (USD) *</label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Duration (Days) *</label>
              <input
                type="number"
                min={1}
                required
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700">Billing Label *</label>
              <input
                required
                value={billingLabel}
                onChange={(e) => setBillingLabel(e.target.value)}
                placeholder="Monthly"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700">
              Plan Features (one per line)
            </label>
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-[11px]"
            />
          </div>

          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-slate-300"
            />
            Visible for new member sign-ups
          </label>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? "Saving..." : isEditing ? "Save Plan" : "Create Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AdminRenewModalProps {
  member: EnrichedMember | null;
  plans: MembershipPlan[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function AdminRenewModal({
  member,
  plans,
  onClose,
  onSuccess,
}: AdminRenewModalProps) {
  const [planId, setPlanId] = useState(member?.planId || plans[0]?.id || "");
  const [method, setMethod] = useState<"Card" | "UPI" | "Cash" | "Bank Transfer">(
    "Card"
  );
  const [submitting, setSubmitting] = useState(false);

  if (!member) return null;

  async function handleRenew(e: React.FormEvent) {
    e.preventDefault();
    if (!member) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/members/${member.id}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, method }),
      });
      const data = (await res.json()) as { message?: string };
      if (res.ok) {
        onSuccess(data.message || `Renewed ${member.fullName}!`);
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Renew Membership: {member.fullName}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleRenew} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700">
              Choose Renewal / Upgrade Plan
            </label>
            <select
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
            >
              {plans
                .filter((p) => p.isActive)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ${p.price} (+{p.durationDays} days)
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-700">Payment Method</label>
            <select
              value={method}
              onChange={(e) =>
                setMethod(
                  e.target.value as "Card" | "UPI" | "Cash" | "Bank Transfer"
                )
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
            >
              <option value="Card">Card</option>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? "Processing..." : "Confirm & Extend"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
