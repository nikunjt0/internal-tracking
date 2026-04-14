import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { NextStep, Note } from "@/lib/types";
import { monthBounds } from "@/lib/dates";

export function subscribeMonthNotes(
  orgId: string,
  year: number,
  month: number,
  cb: (notes: Note[]) => void,
): () => void {
  const { startKey, endKey } = monthBounds(year, month);
  const q = query(
    collection(db, "organizations", orgId, "notes"),
    where("date", ">=", startKey),
    where("date", "<=", endKey),
    orderBy("date"),
  );
  return onSnapshot(q, (snap) => {
    const notes: Note[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorUid: data.authorUid,
        authorName: data.authorName,
        authorColor: data.authorColor,
        date: data.date,
        whatIDid: data.whatIDid ?? "",
        goalCategory: data.goalCategory ?? "",
        timeSpentMinutes: data.timeSpentMinutes ?? 0,
        nextSteps: data.nextSteps ?? [],
        createdAt: data.createdAt ?? null,
      };
    });
    cb(notes);
  });
}

export async function createNote(params: {
  orgId: string;
  authorUid: string;
  authorName: string;
  authorColor: string;
  date: string;
  whatIDid: string;
  goalCategory: string;
  timeSpentMinutes: number;
  nextSteps: NextStep[];
}): Promise<string> {
  const batch = writeBatch(db);
  const noteRef = doc(collection(db, "organizations", params.orgId, "notes"));
  batch.set(noteRef, {
    authorUid: params.authorUid,
    authorName: params.authorName,
    authorColor: params.authorColor,
    date: params.date,
    whatIDid: params.whatIDid,
    goalCategory: params.goalCategory,
    timeSpentMinutes: params.timeSpentMinutes,
    nextSteps: params.nextSteps,
    createdAt: serverTimestamp(),
  });

  const cleanSteps = params.nextSteps.filter(
    (s) => s.text.trim().length > 0 && s.assignedUid,
  );
  for (const step of cleanSteps) {
    const taskRef = doc(collection(db, "organizations", params.orgId, "tasks"));
    batch.set(taskRef, {
      title: step.text,
      description: "",
      goalCategory: step.goalCategory || params.goalCategory,
      dueDate: null,
      assignedUid: step.assignedUid,
      assignedName: step.assignedName,
      createdByUid: params.authorUid,
      createdAt: serverTimestamp(),
      status: "open",
      archivedAt: null,
      source: "note",
      sourceNoteId: noteRef.id,
    });
  }

  await batch.commit();
  return noteRef.id;
}

export async function updateNote(
  orgId: string,
  noteId: string,
  updates: {
    whatIDid: string;
    goalCategory: string;
    timeSpentMinutes: number;
    date: string;
    nextSteps: NextStep[];
  },
): Promise<void> {
  await updateDoc(doc(db, "organizations", orgId, "notes", noteId), updates);
}

export async function deleteNote(orgId: string, noteId: string): Promise<void> {
  await deleteDoc(doc(db, "organizations", orgId, "notes", noteId));
}
