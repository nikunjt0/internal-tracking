"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { AvatarCircle } from "@/components/AvatarCircle";
import { formatHM, parseDateKey } from "@/lib/dates";
import { useAuth } from "@/lib/auth/AuthProvider";
import type { Note } from "@/lib/types";
import { EditNoteDialog } from "./EditNoteDialog";

export function DayDetailDialog({
  open,
  onClose,
  dateKey,
  notes,
  onAddNote,
}: {
  open: boolean;
  onClose: () => void;
  dateKey: string | null;
  notes: Note[];
  onAddNote: (dateKey: string) => void;
}) {
  const { userDoc } = useAuth();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editing, setEditing] = useState<Note | null>(null);

  if (!dateKey) return null;

  const pretty = parseDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const sorted = [...notes].sort((a, b) => b.timeSpentMinutes - a.timeSpentMinutes);

  return (
    <>
      <Modal open={open && !editing} onClose={onClose} title={pretty} wide>
        <div className="flex items-center justify-end gap-2 pb-3">
          <button
            onClick={() => onAddNote(dateKey)}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            + Add Note for this day
          </button>
        </div>

        {sorted.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500">
            No notes for this day yet.
          </p>
        ) : (
          <div className="space-y-3">
            {sorted.map((n) => {
              const isOpen = expanded === n.id;
              const canEdit = userDoc?.uid === n.authorUid;
              return (
                <div
                  key={n.id}
                  className="rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300"
                >
                  <div
                    className="flex cursor-pointer items-center gap-3"
                    onClick={() => setExpanded(isOpen ? null : n.id)}
                  >
                    <AvatarCircle name={n.authorName} color={n.authorColor} />
                    <div className="flex-1">
                      <div
                        className="text-sm font-semibold"
                        style={{ color: n.authorColor }}
                      >
                        {n.authorName}
                      </div>
                      <div className="text-xs text-zinc-500">
                        {formatHM(n.timeSpentMinutes)} · {n.goalCategory}
                      </div>
                    </div>
                    {canEdit && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditing(n);
                        }}
                        className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
                      >
                        Edit
                      </button>
                    )}
                    <span className="text-xs text-zinc-400">
                      {isOpen ? "Hide" : "View"}
                    </span>
                  </div>
                  {isOpen && (
                    <div className="mt-3 space-y-3 border-t border-zinc-100 pt-3">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                          What I did
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-800">
                          {n.whatIDid}
                        </p>
                      </div>
                      {n.nextSteps.length > 0 && (
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                            Next Steps
                          </div>
                          <ul className="mt-1 space-y-1 text-sm text-zinc-800">
                            {n.nextSteps.map((s, i) => (
                              <li
                                key={i}
                                className="flex items-center gap-2"
                              >
                                <span className="flex-1">{s.text}</span>
                                {s.goalCategory && (
                                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">
                                    {s.goalCategory}
                                  </span>
                                )}
                                {s.assignedName && (
                                  <span className="text-xs text-zinc-500">
                                    → {s.assignedName}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      <EditNoteDialog
        open={!!editing}
        note={editing}
        onClose={() => setEditing(null)}
      />
    </>
  );
}
