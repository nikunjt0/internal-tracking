import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Task, TaskStatus } from "@/lib/types";
import { dueBucket } from "@/lib/dates";

export function subscribeTasks(
  orgId: string,
  status: TaskStatus,
  cb: (tasks: Task[]) => void,
): () => void {
  const q = query(
    collection(db, "organizations", orgId, "tasks"),
    where("status", "==", status),
  );
  return onSnapshot(q, (snap) => {
    const tasks: Task[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title ?? "",
        description: data.description ?? "",
        goalCategory: data.goalCategory ?? "",
        dueDate: data.dueDate ?? null,
        assignedUid: data.assignedUid ?? "",
        assignedName: data.assignedName ?? "",
        createdByUid: data.createdByUid ?? "",
        createdAt: data.createdAt ?? null,
        status: data.status,
        archivedAt: data.archivedAt ?? null,
        source: data.source ?? "manual",
        sourceNoteId: data.sourceNoteId ?? null,
      };
    });
    cb(tasks);
  });
}

export async function createTask(params: {
  orgId: string;
  title: string;
  description: string;
  goalCategory: string;
  dueDate: string | null;
  assignedUid: string;
  assignedName: string;
  createdByUid: string;
}): Promise<string> {
  const ref = await addDoc(collection(db, "organizations", params.orgId, "tasks"), {
    title: params.title,
    description: params.description,
    goalCategory: params.goalCategory,
    dueDate: params.dueDate,
    assignedUid: params.assignedUid,
    assignedName: params.assignedName,
    createdByUid: params.createdByUid,
    createdAt: serverTimestamp(),
    status: "open",
    archivedAt: null,
    source: "manual",
    sourceNoteId: null,
  });
  return ref.id;
}

export async function updateTask(
  orgId: string,
  taskId: string,
  updates: {
    title: string;
    description: string;
    goalCategory: string;
    dueDate: string | null;
    assignedUid: string;
    assignedName: string;
  },
): Promise<void> {
  await updateDoc(doc(db, "organizations", orgId, "tasks", taskId), updates);
}

export async function deleteTask(orgId: string, taskId: string): Promise<void> {
  await deleteDoc(doc(db, "organizations", orgId, "tasks", taskId));
}

export async function markTaskDone(orgId: string, taskId: string): Promise<void> {
  await updateDoc(doc(db, "organizations", orgId, "tasks", taskId), {
    status: "done",
    archivedAt: serverTimestamp(),
  });
}

export async function reopenTask(orgId: string, taskId: string): Promise<void> {
  await updateDoc(doc(db, "organizations", orgId, "tasks", taskId), {
    status: "open",
    archivedAt: null,
  });
}

const BUCKET_ORDER = { red: 0, yellow: 1, green: 2 } as const;

export function sortTasksForColumn(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const ba = BUCKET_ORDER[dueBucket(a.dueDate)];
    const bb = BUCKET_ORDER[dueBucket(b.dueDate)];
    if (ba !== bb) return ba - bb;
    const da = a.dueDate ?? "9999-12-31";
    const db_ = b.dueDate ?? "9999-12-31";
    if (da !== db_) return da < db_ ? -1 : 1;
    const ca = a.createdAt?.toMillis?.() ?? 0;
    const cb = b.createdAt?.toMillis?.() ?? 0;
    return ca - cb;
  });
}
