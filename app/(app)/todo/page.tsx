"use client";

import { useEffect, useMemo, useState } from "react";
import { KanbanBoard } from "@/components/todo/KanbanBoard";
import { AddTaskDialog } from "@/components/todo/AddTaskDialog";
import { ArchivedTasksView } from "@/components/todo/ArchivedTasksView";
import { MyTasksView } from "@/components/todo/MyTasksView";
import { useAuth } from "@/lib/auth/AuthProvider";
import { subscribeTasks } from "@/lib/queries/tasks";
import { dueBucket } from "@/lib/dates";
import type { Task } from "@/lib/types";

type View =
  | { kind: "all" }
  | { kind: "mine" }
  | { kind: "focus"; category: string }
  | { kind: "archived" };

export default function TodoPage() {
  const { org, userDoc } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [view, setView] = useState<View>({ kind: "all" });
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    if (!org) return;
    const unsub = subscribeTasks(org.id, "open", setTasks);
    return unsub;
  }, [org]);

  const myCount = useMemo(() => {
    if (!userDoc) return 0;
    return tasks.filter((t) => t.assignedUid === userDoc.uid).length;
  }, [tasks, userDoc]);

  const overdueCount = useMemo(
    () => tasks.filter((t) => dueBucket(t.dueDate) === "red").length,
    [tasks],
  );

  if (!org) return null;

  const categoryCounts = new Map<string, number>();
  for (const t of tasks) {
    categoryCounts.set(
      t.goalCategory,
      (categoryCounts.get(t.goalCategory) ?? 0) + 1,
    );
  }

  return (
    <div className="flex flex-1">
      <aside className="w-56 shrink-0 border-r border-zinc-200 bg-white">
        <div className="sticky top-14 flex max-h-[calc(100vh-3.5rem)] flex-col overflow-y-auto px-3 py-4">
          <button
            onClick={() => setAddOpen(true)}
            className="mb-4 flex h-9 items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800"
          >
            + Add Task
          </button>

          <RailButton
            active={view.kind === "all"}
            onClick={() => setView({ kind: "all" })}
            badge={tasks.length}
          >
            All tasks
          </RailButton>
          <RailButton
            active={view.kind === "mine"}
            onClick={() => setView({ kind: "mine" })}
            badge={myCount}
            accent
          >
            My Tasks
          </RailButton>
          <RailButton
            active={view.kind === "archived"}
            onClick={() => setView({ kind: "archived" })}
          >
            Archived
          </RailButton>

          <div className="mt-5 mb-2 px-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            Categories
          </div>
          {org.goalCategories.map((cat) => (
            <RailButton
              key={cat}
              active={view.kind === "focus" && view.category === cat}
              onClick={() => setView({ kind: "focus", category: cat })}
              badge={categoryCounts.get(cat) ?? 0}
            >
              {cat}
            </RailButton>
          ))}

          {overdueCount > 0 && (
            <div className="mt-auto pt-4">
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <div className="font-semibold">{overdueCount} overdue</div>
                <div className="mt-1">Check each column for red-flagged tasks.</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      <section className="flex-1 px-6 py-6">
        {view.kind === "all" && (
          <>
            <h2 className="mb-4 text-xl font-semibold text-zinc-900">
              All columns
            </h2>
            <KanbanBoard
              tasks={tasks}
              focusedCategory={null}
              onFocusCategory={(cat) =>
                cat ? setView({ kind: "focus", category: cat }) : setView({ kind: "all" })
              }
            />
          </>
        )}
        {view.kind === "focus" && (
          <KanbanBoard
            tasks={tasks}
            focusedCategory={view.category}
            onFocusCategory={(cat) =>
              cat ? setView({ kind: "focus", category: cat }) : setView({ kind: "all" })
            }
          />
        )}
        {view.kind === "mine" && <MyTasksView tasks={tasks} />}
        {view.kind === "archived" && <ArchivedTasksView />}
      </section>

      <AddTaskDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}

function RailButton({
  active,
  onClick,
  badge,
  accent,
  children,
}: {
  active: boolean;
  onClick: () => void;
  badge?: number;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm transition ${
        active
          ? "bg-zinc-900 text-white"
          : accent
            ? "text-zinc-900 hover:bg-zinc-100"
            : "text-zinc-700 hover:bg-zinc-100"
      }`}
    >
      <span className={`truncate ${accent && !active ? "font-semibold" : ""}`}>
        {children}
      </span>
      {typeof badge === "number" && badge > 0 && (
        <span
          className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
            active ? "bg-white/20 text-white" : "bg-zinc-100 text-zinc-700"
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
