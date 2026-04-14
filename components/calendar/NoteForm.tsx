"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useOrgMembers } from "@/hooks/useOrgMembers";
import { todayKey } from "@/lib/dates";
import type { NextStep, Note } from "@/lib/types";

export interface NoteFormValues {
  date: string;
  whatIDid: string;
  goalCategory: string;
  timeSpentMinutes: number;
  nextSteps: NextStep[];
}

export function NoteForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  extraActions,
}: {
  initial?: Note | null;
  submitLabel: string;
  onSubmit: (values: NoteFormValues) => Promise<void>;
  onCancel: () => void;
  extraActions?: React.ReactNode;
}) {
  const { org } = useAuth();
  const members = useOrgMembers(org?.id);

  const [date, setDate] = useState(initial?.date ?? todayKey());
  const [whatIDid, setWhatIDid] = useState(initial?.whatIDid ?? "");
  const [goalCategory, setGoalCategory] = useState(
    () => initial?.goalCategory ?? org?.goalCategories[0] ?? "",
  );
  const initialMinutes = initial?.timeSpentMinutes ?? 0;
  const [hoursStr, setHoursStr] = useState(String(Math.floor(initialMinutes / 60)));
  const [minutesStr, setMinutesStr] = useState(String(initialMinutes % 60));
  const [steps, setSteps] = useState<NextStep[]>(
    initial?.nextSteps?.map((s) => ({ ...s })) ?? [],
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function addStep() {
    setSteps((s) => [
      ...s,
      {
        text: "",
        assignedUid: "",
        assignedName: "",
        goalCategory: goalCategory,
        done: false,
      },
    ]);
  }
  function updateStep(i: number, patch: Partial<NextStep>) {
    setSteps((s) => s.map((st, idx) => (idx === i ? { ...st, ...patch } : st)));
  }
  function removeStep(i: number) {
    setSteps((s) => s.filter((_, idx) => idx !== i));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const h = parseInt(hoursStr, 10) || 0;
    const m = parseInt(minutesStr, 10) || 0;
    const totalMinutes = h * 60 + m;
    if (!whatIDid.trim()) {
      setError("Please describe what you did.");
      return;
    }
    if (!goalCategory) {
      setError("Please select a goal category.");
      return;
    }
    if (totalMinutes <= 0) {
      setError("Please enter time spent.");
      return;
    }
    const cleanSteps = steps
      .filter((s) => s.text.trim())
      .map<NextStep>((s) => ({
        text: s.text.trim(),
        assignedUid: s.assignedUid,
        assignedName: s.assignedName,
        goalCategory: s.goalCategory || goalCategory,
        done: s.done ?? false,
      }));
    setSubmitting(true);
    try {
      await onSubmit({
        date,
        whatIDid: whatIDid.trim(),
        goalCategory,
        timeSpentMinutes: totalMinutes,
        nextSteps: cleanSteps,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-sm font-medium text-zinc-800">Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={fullInput}
            required
          />
        </label>
        <label className="block">
          <span className="block text-sm font-medium text-zinc-800">
            Goal Category
          </span>
          <select
            value={goalCategory}
            onChange={(e) => setGoalCategory(e.target.value)}
            className={fullInput}
            required
          >
            {org?.goalCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="block text-sm font-medium text-zinc-800">
          What did you do?
        </span>
        <textarea
          value={whatIDid}
          onChange={(e) => setWhatIDid(e.target.value)}
          rows={4}
          className={fullInput}
          required
        />
      </label>

      <div>
        <span className="block text-sm font-medium text-zinc-800">
          Time Spent
        </span>
        <div className="mt-1 flex items-center gap-1.5">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={hoursStr}
            onChange={(e) => setHoursStr(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            className={numInput}
          />
          <span className="text-sm text-zinc-600">h</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={59}
            value={minutesStr}
            onChange={(e) => setMinutesStr(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            className={numInput}
          />
          <span className="text-sm text-zinc-600">m</span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="block text-sm font-medium text-zinc-800">
            Next Steps
          </span>
          <button
            type="button"
            onClick={addStep}
            className="text-sm text-zinc-900 hover:underline"
          >
            + Add step
          </button>
        </div>
        <p className="text-xs text-zinc-500">
          Each step becomes a task on the To-Do board.
        </p>
        <div className="mt-2 space-y-2">
          {steps.map((step, i) => (
            <div
              key={i}
              className="grid grid-cols-1 gap-2 rounded-md border border-zinc-200 bg-zinc-50 p-2 sm:grid-cols-[1fr_8rem_8rem_auto]"
            >
              <input
                value={step.text}
                onChange={(e) => updateStep(i, { text: e.target.value })}
                placeholder="What needs to happen next?"
                className={fullInput}
              />
              <select
                value={step.goalCategory || goalCategory}
                onChange={(e) => updateStep(i, { goalCategory: e.target.value })}
                className={fullInput}
                title="Goal Category"
              >
                {org?.goalCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={step.assignedUid}
                onChange={(e) => {
                  const uid = e.target.value;
                  const m = members.find((mm) => mm.uid === uid);
                  updateStep(i, {
                    assignedUid: uid,
                    assignedName: m?.displayName ?? "",
                  });
                }}
                className={fullInput}
              >
                <option value="">Assign…</option>
                {members.map((m) => (
                  <option key={m.uid} value={m.uid}>
                    {m.displayName}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeStep(i)}
                className="self-center justify-self-end text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <div>{extraActions}</div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {submitting ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

const fullInput =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900";

const numInput =
  "w-16 rounded-md border border-zinc-300 bg-white px-2 py-2 text-center text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900";
