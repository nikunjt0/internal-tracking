"use client";

import { useState } from "react";
import { AvatarCircle } from "@/components/AvatarCircle";
import { dueBucket } from "@/lib/dates";
import { markTaskDone, reopenTask } from "@/lib/queries/tasks";
import { useOrgMembers } from "@/hooks/useOrgMembers";
import { useAuth } from "@/lib/auth/AuthProvider";
import type { Task } from "@/lib/types";
import { EditTaskDialog } from "./EditTaskDialog";

const BUCKET_STYLES = {
  red: "border-l-red-500 bg-red-50",
  yellow: "border-l-amber-500 bg-amber-50",
  green: "border-l-emerald-500 bg-white",
} as const;

const BUCKET_LABEL = {
  red: "Overdue",
  yellow: "Due soon",
  green: "On track",
} as const;

export function TaskCard({
  task,
  archived,
  compact,
}: {
  task: Task;
  archived?: boolean;
  compact?: boolean;
}) {
  const { org } = useAuth();
  const members = useOrgMembers(org?.id);
  const [editing, setEditing] = useState(false);
  const assignee = members.find((m) => m.uid === task.assignedUid);
  const bucket = dueBucket(task.dueDate);

  async function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    if (!org) return;
    if (archived) await reopenTask(org.id, task.id);
    else await markTaskDone(org.id, task.id);
  }

  return (
    <>
      <div
        onClick={() => setEditing(true)}
        className={`cursor-pointer rounded-lg border border-zinc-200 border-l-4 p-3 shadow-sm transition hover:border-zinc-300 ${
          archived ? "bg-white opacity-80" : BUCKET_STYLES[bucket]
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div
            className={`min-w-0 flex-1 break-words font-medium text-zinc-900 ${
              compact ? "text-xs leading-tight" : "text-sm"
            }`}
          >
            {task.title}
          </div>
          {!archived && !compact && (
            <span className="shrink-0 rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-600">
              {BUCKET_LABEL[bucket]}
            </span>
          )}
        </div>
        {task.description && !compact && (
          <p className="mt-1 text-xs text-zinc-600">{task.description}</p>
        )}
        <div className={`flex items-center justify-between gap-2 ${compact ? "mt-1.5" : "mt-2"}`}>
          <div className="flex items-center gap-1.5">
            {assignee ? (
              <>
                <AvatarCircle
                  name={assignee.displayName}
                  color={assignee.colorHex}
                  size={compact ? 16 : 20}
                />
                {!compact && (
                  <span className="text-xs text-zinc-700">
                    {assignee.displayName}
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs text-zinc-500">{task.assignedName}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {task.dueDate && (
              <span className={compact ? "text-[10px] text-zinc-600" : "text-xs text-zinc-600"}>
                {task.dueDate}
              </span>
            )}
            <button
              onClick={toggle}
              className={`rounded-full border border-zinc-300 bg-white font-medium text-zinc-800 hover:bg-zinc-100 ${
                compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"
              }`}
            >
              {archived ? "Reopen" : "Done"}
            </button>
          </div>
        </div>
      </div>

      <EditTaskDialog
        open={editing}
        onClose={() => setEditing(false)}
        task={task}
      />
    </>
  );
}
