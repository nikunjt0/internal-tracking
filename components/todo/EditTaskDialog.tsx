"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useOrgMembers } from "@/hooks/useOrgMembers";
import { deleteTask, updateTask } from "@/lib/queries/tasks";
import type { Task } from "@/lib/types";

export function EditTaskDialog({
  open,
  onClose,
  task,
}: {
  open: boolean;
  onClose: () => void;
  task: Task | null;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Edit Task">
      {open && task && <EditTaskInner task={task} onClose={onClose} />}
    </Modal>
  );
}

function EditTaskInner({ task, onClose }: { task: Task; onClose: () => void }) {
  const { org, userDoc } = useAuth();
  const members = useOrgMembers(org?.id);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [goalCategory, setGoalCategory] = useState(task.goalCategory);
  const [dueDate, setDueDate] = useState(task.dueDate ?? "");
  const [assignedUid, setAssignedUid] = useState(task.assignedUid);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canDelete =
    userDoc?.uid === task.createdByUid || userDoc?.role === "owner";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!org) return;
    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }
    if (!goalCategory) {
      setError("Please select a goal category.");
      return;
    }
    if (!assignedUid) {
      setError("Please assign this task.");
      return;
    }
    setSubmitting(true);
    try {
      const assignee = members.find((m) => m.uid === assignedUid);
      await updateTask(org.id, task.id, {
        title: title.trim(),
        description: description.trim(),
        goalCategory,
        dueDate: dueDate || null,
        assignedUid,
        assignedName: assignee?.displayName ?? task.assignedName,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  async function onDelete() {
    if (!org) return;
    if (!confirm("Delete this task? This cannot be undone.")) return;
    await deleteTask(org.id, task.id);
    onClose();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="block text-sm font-medium text-zinc-800">Title</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputCls}
          required
        />
      </label>

      <label className="block">
        <span className="block text-sm font-medium text-zinc-800">
          Description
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
            {!org?.goalCategories.includes(goalCategory) && goalCategory && (
              <option value={goalCategory}>{goalCategory}</option>
            )}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm font-medium text-zinc-800">
            Due date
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
          Assigned to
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

      <div className="flex items-center justify-between gap-2">
        {canDelete ? (
          <button
            type="button"
            onClick={onDelete}
            className="text-sm text-red-600 hover:underline"
          >
            Delete task
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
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
            {submitting ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </form>
  );
}

const inputCls =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900";
