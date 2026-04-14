"use client";

import { Modal } from "@/components/Modal";
import { useAuth } from "@/lib/auth/AuthProvider";
import { deleteNote, updateNote } from "@/lib/queries/notes";
import { NoteForm, type NoteFormValues } from "./NoteForm";
import type { Note } from "@/lib/types";

export function EditNoteDialog({
  open,
  onClose,
  note,
}: {
  open: boolean;
  onClose: () => void;
  note: Note | null;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Edit Note" wide>
      {open && note && <EditNoteInner note={note} onClose={onClose} />}
    </Modal>
  );
}

function EditNoteInner({ note, onClose }: { note: Note; onClose: () => void }) {
  const { org } = useAuth();

  async function handle(values: NoteFormValues) {
    if (!org) return;
    await updateNote(org.id, note.id, values);
    onClose();
  }

  async function onDelete() {
    if (!org) return;
    if (!confirm("Delete this note? This cannot be undone.")) return;
    await deleteNote(org.id, note.id);
    onClose();
  }

  return (
    <NoteForm
      initial={note}
      submitLabel="Save Changes"
      onSubmit={handle}
      onCancel={onClose}
      extraActions={
        <button
          type="button"
          onClick={onDelete}
          className="text-sm text-red-600 hover:underline"
        >
          Delete note
        </button>
      }
    />
  );
}
