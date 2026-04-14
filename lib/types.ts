import type { Timestamp } from "firebase/firestore";

export type Role = "owner" | "member";

export interface Org {
  id: string;
  name: string;
  ownerUid: string;
  goalCategories: string[];
  inviteToken: string;
  createdAt: Timestamp | null;
}

export interface UserDoc {
  uid: string;
  orgId: string;
  role: Role;
  displayName: string;
  email: string;
  colorHex: string;
  createdAt: Timestamp | null;
}

export interface NextStep {
  text: string;
  assignedUid: string;
  assignedName: string;
  goalCategory: string;
  done: boolean;
}

export interface Note {
  id: string;
  authorUid: string;
  authorName: string;
  authorColor: string;
  date: string;
  whatIDid: string;
  goalCategory: string;
  timeSpentMinutes: number;
  nextSteps: NextStep[];
  createdAt: Timestamp | null;
}

export type TaskSource = "manual" | "note";
export type TaskStatus = "open" | "done";
export type DueBucket = "red" | "yellow" | "green";

export interface Task {
  id: string;
  title: string;
  description: string;
  goalCategory: string;
  dueDate: string | null;
  assignedUid: string;
  assignedName: string;
  createdByUid: string;
  createdAt: Timestamp | null;
  status: TaskStatus;
  archivedAt: Timestamp | null;
  source: TaskSource;
  sourceNoteId: string | null;
}
