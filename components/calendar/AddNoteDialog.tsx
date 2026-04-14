"use client";

import { Modal } from "@/components/Modal";
import { useAuth } from "@/lib/auth/AuthProvider";
import { createNote } from "@/lib/queries/notes";
import { NoteForm, type NoteFormValues } from "./NoteForm";

export function AddNoteDialog({
  open,
  onClose,
  defaultDate,
}: {
  open: boolean;
  onClose: () => void;
  defaultDate?: string;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Add Note" wide>
      {open && <AddNoteInner defaultDate={defaultDate} onClose={onClose} />}
    </Modal>
  );
}

function AddNoteInner({
  defaultDate,
  onClose,
}: {
  defaultDate?: string;
  onClose: () => void;
}) {
  const { userDoc, org } = useAuth();

  async function handle(values: NoteFormValues) {
    if (!userDoc || !org) return;
    await createNote({
      orgId: org.id,
      authorUid: userDoc.uid,
      authorName: userDoc.displayName,
      authorColor: userDoc.colorHex,
      date: values.date,
      whatIDid: values.whatIDid,
      goalCategory: values.goalCategory,
      timeSpentMinutes: values.timeSpentMinutes,
      nextSteps: values.nextSteps,
    });
    onClose();
  }

  return (
    <NoteForm
      initial={
        defaultDate
          ? {
              id: "",
              authorUid: "",
              authorName: "",
              authorColor: "",
              date: defaultDate,
              whatIDid: "",
              goalCategory: "",
              timeSpentMinutes: 0,
              nextSteps: [],
              createdAt: null,
            }
          : null
      }
      submitLabel="Save Note"
      onSubmit={handle}
      onCancel={onClose}
    />
  );
}
