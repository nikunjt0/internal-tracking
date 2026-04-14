"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { subscribeTasks } from "@/lib/queries/tasks";
import type { Task } from "@/lib/types";
import { TaskCard } from "./TaskCard";

export function ArchivedTasksView() {
  const { org } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!org) return;
    const unsub = subscribeTasks(org.id, "done", setTasks);
    return unsub;
  }, [org]);

  const sorted = [...tasks].sort((a, b) => {
    const at = a.archivedAt?.toMillis?.() ?? 0;
    const bt = b.archivedAt?.toMillis?.() ?? 0;
    return bt - at;
  });

  if (!org) return null;

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {sorted.length === 0 ? (
        <p className="col-span-full py-8 text-center text-sm text-zinc-500">
          No archived tasks yet.
        </p>
      ) : (
        sorted.map((t) => <TaskCard key={t.id} task={t} archived />)
      )}
    </div>
  );
}
