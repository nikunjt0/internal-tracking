"use client";

import { dueBucket } from "@/lib/dates";
import { sortTasksForColumn } from "@/lib/queries/tasks";
import type { DueBucket, Task } from "@/lib/types";
import { TaskCard } from "./TaskCard";

export function TaskColumn({
  title,
  tasks,
  compact,
  onFocus,
}: {
  title: string;
  tasks: Task[];
  compact?: boolean;
  onFocus?: () => void;
}) {
  const sorted = sortTasksForColumn(tasks);
  const counts: Record<DueBucket, number> = { red: 0, yellow: 0, green: 0 };
  for (const t of tasks) counts[dueBucket(t.dueDate)]++;

  return (
    <div
      className={`flex flex-col rounded-xl border border-zinc-200 bg-zinc-50 ${
        compact ? "min-w-0 flex-1 basis-0" : "w-full"
      }`}
    >
      <button
        onClick={onFocus}
        disabled={!onFocus}
        className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 text-left transition enabled:hover:bg-zinc-100"
      >
        <span className="truncate text-sm font-semibold text-zinc-900">
          {title}
        </span>
        <div className="flex shrink-0 items-center gap-1 text-[10px] font-medium">
          {counts.red > 0 && (
            <span className="rounded-full bg-red-500 px-2 py-0.5 text-white">
              {counts.red}
            </span>
          )}
          {counts.yellow > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-white">
              {counts.yellow}
            </span>
          )}
          {counts.green > 0 && (
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-white">
              {counts.green}
            </span>
          )}
        </div>
      </button>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
        {sorted.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-400">No tasks</p>
        ) : (
          sorted.map((t) => <TaskCard key={t.id} task={t} compact={compact} />)
        )}
      </div>
    </div>
  );
}
