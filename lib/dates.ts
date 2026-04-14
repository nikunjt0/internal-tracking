import type { DueBucket } from "./types";

export function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return toLocalDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function monthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const startWeekday = first.getDay();
  const gridStart = new Date(year, month, 1 - startWeekday);
  const weeks: Date[][] = [];
  for (let w = 0; w < 6; w++) {
    const row: Date[] = [];
    for (let d = 0; d < 7; d++) {
      const cell = new Date(gridStart);
      cell.setDate(gridStart.getDate() + w * 7 + d);
      row.push(cell);
    }
    weeks.push(row);
  }
  return weeks;
}

export function monthBounds(year: number, month: number): { startKey: string; endKey: string } {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);
  return { startKey: toLocalDateKey(start), endKey: toLocalDateKey(end) };
}

export function formatHM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
}

export function daysBetween(a: Date, b: Date): number {
  const ms = b.getTime() - a.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

export function dueBucket(dueDate: string | null): DueBucket {
  if (!dueDate) return "green";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseDateKey(dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = daysBetween(today, due);
  if (diff < 0) return "red";
  if (diff <= 3) return "yellow";
  return "green";
}
