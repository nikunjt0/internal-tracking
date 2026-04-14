"use client";

import { useMemo } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { sortTasksForColumn } from "@/lib/queries/tasks";
import type { Task } from "@/lib/types";
import { TaskCard } from "./TaskCard";

export function MyTasksView({ tasks }: { tasks: Task[] }) {
  const { userDoc } = useAuth();

  const mine = useMemo(() => {
    if (!userDoc) return [];
    return sortTasksForColumn(tasks.filter((t) => t.assignedUid === userDoc.uid));
  }, [tasks, userDoc]);

  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold text-zinc-900">My Tasks</h2>
      <p className="mb-4 text-sm text-zinc-500">
        {mine.length} open task{mine.length === 1 ? "" : "s"} assigned to you,
        ordered by urgency.
      </p>
      {mine.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
          Nothing assigned to you right now. 🎉
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {mine.map((t) => (
            <TaskCard key={t.id} task={t} />
          ))}
        </div>
      )}
    </div>
  );
}
