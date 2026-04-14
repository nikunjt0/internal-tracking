"use client";

import { useEffect, useMemo, useState } from "react";
import { subscribeMonthNotes } from "@/lib/queries/notes";
import type { Note } from "@/lib/types";
import { formatHM, monthGrid, monthLabel, todayKey, toLocalDateKey } from "@/lib/dates";

interface DayAuthor {
  uid: string;
  name: string;
  color: string;
  minutes: number;
}

export function CalendarGrid({
  orgId,
  onDayClick,
  onAddNote,
  onYearMonthChange,
}: {
  orgId: string;
  onDayClick: (dateKey: string, notes: Note[]) => void;
  onAddNote: (dateKey: string) => void;
  onYearMonthChange?: (year: number, month: number) => void;
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    onYearMonthChange?.(year, month);
  }, [year, month, onYearMonthChange]);

  useEffect(() => {
    const unsub = subscribeMonthNotes(orgId, year, month, setNotes);
    return unsub;
  }, [orgId, year, month]);

  const byDay = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const n of notes) {
      const arr = map.get(n.date) ?? [];
      arr.push(n);
      map.set(n.date, arr);
    }
    return map;
  }, [notes]);

  const grid = useMemo(() => monthGrid(year, month), [year, month]);
  const today = todayKey();

  function prev() {
    const d = new Date(year, month - 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }
  function next() {
    const d = new Date(year, month + 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }
  function goToday() {
    const d = new Date();
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={prev}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-300 hover:bg-zinc-100"
          >
            ‹
          </button>
          <button
            onClick={next}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-300 hover:bg-zinc-100"
          >
            ›
          </button>
          <button
            onClick={goToday}
            className="ml-2 rounded-full border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-100"
          >
            Today
          </button>
          <h2 className="ml-4 text-lg font-semibold text-zinc-900">
            {monthLabel(year, month)}
          </h2>
        </div>
        <button
          onClick={() => onAddNote(todayKey())}
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          + Add Note
        </button>
      </div>

      <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-zinc-200 bg-white">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div
            key={d}
            className="border-b border-zinc-200 bg-zinc-50 px-2 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-500"
          >
            {d}
          </div>
        ))}
        {grid.flat().map((d, i) => {
          const key = toLocalDateKey(d);
          const inMonth = d.getMonth() === month;
          const isToday = key === today;
          const dayNotes = byDay.get(key) ?? [];
          const authors = aggregateAuthors(dayNotes);

          return (
            <button
              key={i}
              onClick={() => onDayClick(key, dayNotes)}
              className={[
                "group relative flex min-h-[110px] flex-col items-stretch gap-1 border-b border-r border-zinc-200 p-2 text-left transition",
                i % 7 === 6 ? "border-r-0" : "",
                inMonth ? "bg-white" : "bg-zinc-50 text-zinc-400",
                "hover:bg-zinc-50",
                isToday ? "ring-2 ring-inset ring-zinc-900" : "",
              ].join(" ")}
            >
              <div
                className={`text-xs font-medium ${
                  isToday ? "text-zinc-900" : inMonth ? "text-zinc-700" : "text-zinc-400"
                }`}
              >
                {d.getDate()}
              </div>
              <div className="flex flex-col gap-0.5">
                {authors.map((a) => (
                  <div
                    key={a.uid}
                    className="truncate text-[11px] font-medium"
                    style={{ color: a.color }}
                    title={`${a.name}: ${formatHM(a.minutes)}`}
                  >
                    {a.name}: {formatHM(a.minutes)}
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function aggregateAuthors(notes: Note[]): DayAuthor[] {
  const by = new Map<string, DayAuthor>();
  for (const n of notes) {
    const existing = by.get(n.authorUid);
    if (existing) {
      existing.minutes += n.timeSpentMinutes;
    } else {
      by.set(n.authorUid, {
        uid: n.authorUid,
        name: n.authorName,
        color: n.authorColor,
        minutes: n.timeSpentMinutes,
      });
    }
  }
  return [...by.values()].sort((a, b) => b.minutes - a.minutes);
}
