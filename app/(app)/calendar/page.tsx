"use client";

import { useState } from "react";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { AddNoteDialog } from "@/components/calendar/AddNoteDialog";
import { DayDetailDialog } from "@/components/calendar/DayDetailDialog";
import { useAuth } from "@/lib/auth/AuthProvider";
import type { Note } from "@/lib/types";

export default function CalendarPage() {
  const { org } = useAuth();
  const [addOpen, setAddOpen] = useState(false);
  const [addDate, setAddDate] = useState<string | undefined>();
  const [dayOpen, setDayOpen] = useState(false);
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [dayNotes, setDayNotes] = useState<Note[]>([]);

  if (!org) return null;

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-6">
      <CalendarGrid
        orgId={org.id}
        onAddNote={(key) => {
          setAddDate(key);
          setAddOpen(true);
        }}
        onDayClick={(key, notes) => {
          setDayKey(key);
          setDayNotes(notes);
          setDayOpen(true);
        }}
      />

      <AddNoteDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        defaultDate={addDate}
      />

      <DayDetailDialog
        open={dayOpen}
        onClose={() => setDayOpen(false)}
        dateKey={dayKey}
        notes={dayNotes}
        onAddNote={(key) => {
          setDayOpen(false);
          setAddDate(key);
          setAddOpen(true);
        }}
      />
    </div>
  );
}
