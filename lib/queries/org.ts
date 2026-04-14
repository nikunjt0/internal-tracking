import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ownerColor } from "@/lib/colors";
import type { Org, UserDoc } from "@/lib/types";

function randomToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export async function createOrganization(params: {
  name: string;
  goalCategories: string[];
  ownerUid: string;
  ownerEmail: string;
  ownerDisplayName: string;
}): Promise<{ orgId: string }> {
  const base = slugify(params.name) || "org";
  const orgId = `${base}-${randomToken().slice(0, 8)}`;

  const inviteToken = randomToken();
  const batch = writeBatch(db);
  const orgRef = doc(db, "organizations", orgId);
  const userRef = doc(db, "users", params.ownerUid);

  batch.set(orgRef, {
    name: params.name,
    ownerUid: params.ownerUid,
    goalCategories: params.goalCategories,
    inviteToken,
    createdAt: serverTimestamp(),
  });
  batch.set(userRef, {
    orgId,
    role: "owner",
    displayName: params.ownerDisplayName,
    email: params.ownerEmail,
    colorHex: ownerColor(),
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  return { orgId };
}

export async function loadOrg(orgId: string): Promise<Org | null> {
  const snap = await getDoc(doc(db, "organizations", orgId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    id: snap.id,
    name: data.name,
    ownerUid: data.ownerUid,
    goalCategories: data.goalCategories ?? [],
    inviteToken: data.inviteToken,
    createdAt: data.createdAt ?? null,
  };
}

export async function joinOrganization(params: {
  orgId: string;
  token: string;
  uid: string;
  email: string;
  displayName: string;
  colorHex: string;
}): Promise<void> {
  const userRef = doc(db, "users", params.uid);
  await setDoc(userRef, {
    orgId: params.orgId,
    role: "member",
    displayName: params.displayName,
    email: params.email,
    colorHex: params.colorHex,
    joinToken: params.token,
    createdAt: serverTimestamp(),
  });
  await updateDoc(userRef, { joinToken: null });
}

export async function removeMember(uid: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid));
}

export async function updateGoalCategories(
  orgId: string,
  categories: string[],
): Promise<void> {
  await updateDoc(doc(db, "organizations", orgId), { goalCategories: categories });
}

export async function regenerateInviteToken(orgId: string): Promise<string> {
  const token = randomToken();
  await updateDoc(doc(db, "organizations", orgId), { inviteToken: token });
  return token;
}

export function loadUserDoc(uid: string): Promise<UserDoc | null> {
  return getDoc(doc(db, "users", uid)).then((snap) => {
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: snap.id,
      orgId: data.orgId,
      role: data.role,
      displayName: data.displayName,
      email: data.email,
      colorHex: data.colorHex,
      createdAt: data.createdAt ?? null,
    };
  });
}
