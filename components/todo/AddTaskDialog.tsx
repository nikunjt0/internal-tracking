"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useOrgMembers } from "@/hooks/useOrgMembers";
import { createTask } from "@/lib/queries/tasks";

export function AddTaskDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Add Task">
      {open && <AddTaskForm onClose={onClose} />}
    </Modal>
  );
}

function AddTaskForm({ onClose }: { onClose: () => void }) {
  const { userDoc, org } = useAuth();
  const members = useOrgMembers(org?.id);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goalCategory, setGoalCategory] = useState(
    () => org?.goalCategories[0] ?? "",
  );
  const [dueDate, setDueDate] = useState("");
  const [assignedUid, setAssignedUid] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!org || !userDoc) return;
    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }
    if (!goalCategory) {
      setError("Please select a goal category.");
      return;
    }
    if (!assignedUid) {
      setError("Please assign this task to someone.");
      return;
    }
    setSubmitting(true);
    try {
      const assignee = members.find((m) => m.uid === assignedUid);
      await createTask({
        orgId: org.id,
        title: title.trim(),
        description: description.trim(),
        goalCategory,
        dueDate: dueDate || null,
        assignedUid,
        assignedName: assignee?.displayName ?? "",
        createdByUid: userDoc.uid,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <span className="block text-sm font-medium text-zinc-800">
            What do you need to remember?
          </span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputCls}
            required
          />
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-zinc-800">
            Description (optional)
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={inputCls}
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-sm font-medium text-zinc-800">
              Goal Category
            </span>
            <select
              value={goalCategory}
              onChange={(e) => setGoalCategory(e.target.value)}
              className={inputCls}
              required
            >
              {org?.goalCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-zinc-800">
              Due date (optional)
            </span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputCls}
            />
          </label>
        </div>

        <label className="block">
          <span className="block text-sm font-medium text-zinc-800">
            Assigned Name
          </span>
          <select
            value={assignedUid}
            onChange={(e) => setAssignedUid(e.target.value)}
            className={inputCls}
            required
          >
            <option value="">Select a person…</option>
            {members.map((m) => (
              <option key={m.uid} value={m.uid}>
                {m.displayName}
              </option>
            ))}
          </select>
        </label>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {submitting ? "Saving…" : "Save Task"}
          </button>
        </div>
      </form>
    </>
  );
}

const inputCls =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900";
