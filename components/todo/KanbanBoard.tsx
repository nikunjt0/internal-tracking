"use client";

import { useMemo } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import type { Task } from "@/lib/types";
import { TaskColumn } from "./TaskColumn";

export function KanbanBoard({
  tasks,
  focusedCategory,
  onFocusCategory,
}: {
  tasks: Task[];
  focusedCategory: string | null;
  onFocusCategory: (cat: string | null) => void;
}) {
  const { org } = useAuth();

  const grouped = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      const arr = map.get(t.goalCategory) ?? [];
      arr.push(t);
      map.set(t.goalCategory, arr);
    }
    return map;
  }, [tasks]);

  if (!org) return null;

  const known = new Set(org.goalCategories);
  const columns = [
    ...org.goalCategories,
    ...[...grouped.keys()].filter((c) => !known.has(c)),
  ];

  if (focusedCategory) {
    const list = grouped.get(focusedCategory) ?? [];
    return (
      <div className="flex h-full flex-col">
        <div className="mb-3 flex items-center gap-3">
          <button
            onClick={() => onFocusCategory(null)}
            className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-800 hover:bg-zinc-100"
          >
            ← All columns
          </button>
          <h2 className="text-xl font-semibold text-zinc-900">
            {focusedCategory}
          </h2>
          <span className="text-sm text-zinc-500">
            {list.length} open task{list.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="flex justify-center">
          <div className="w-full max-w-2xl">
            <TaskColumn title={focusedCategory} tasks={list} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 pb-4">
      {columns.map((cat) => (
        <TaskColumn
          key={cat}
          title={cat || "Uncategorized"}
          tasks={grouped.get(cat) ?? []}
          compact
          onFocus={() => onFocusCategory(cat)}
        />
      ))}
    </div>
  );
}
