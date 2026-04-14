"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase/client";
import { joinOrganization, loadOrg } from "@/lib/queries/org";
import { pickColorForNewMember } from "@/lib/colors";
import type { Org } from "@/lib/types";

export default function InviteSignupClient({
  orgId,
  token,
}: {
  orgId: string;
  token: string;
}) {
  const router = useRouter();
  const [org, setOrg] = useState<Org | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const o = await loadOrg(orgId);
        if (!o) {
          setLoadErr("This organization does not exist.");
          return;
        }
        if (!token || o.inviteToken !== token) {
          setLoadErr("Invalid or expired invite link. Ask your admin for a new one.");
          return;
        }
        setOrg(o);
      } catch (err) {
        setLoadErr(err instanceof Error ? err.message : String(err));
      }
    })();
  }, [orgId, token]);

  async function countExistingMembers(): Promise<number> {
    const snap = await getDocs(
      query(collection(db, "users"), where("orgId", "==", orgId)),
    );
    return snap.size;
  }

  async function finishJoin(params: {
    uid: string;
    email: string;
    displayName: string;
  }) {
    const count = await countExistingMembers();
    await joinOrganization({
      orgId,
      token,
      uid: params.uid,
      email: params.email,
      displayName: params.displayName,
      colorHex: pickColorForNewMember(count),
    });
    router.replace("/calendar");
  }

  async function onEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!org) return;
    setError(null);
    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      try {
        await finishJoin({
          uid: cred.user.uid,
          email,
          displayName: name.trim() || email,
        });
      } catch (err) {
        await signOut(auth);
        throw err;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  async function onGoogle() {
    if (!org) return;
    setError(null);
    setSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      try {
        await finishJoin({
          uid: cred.user.uid,
          email: cred.user.email ?? "",
          displayName:
            cred.user.displayName ?? cred.user.email ?? "Unnamed",
        });
      } catch (err) {
        await signOut(auth);
        throw err;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  if (loadErr) {
    return (
      <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-zinc-900">Can&apos;t join</h1>
          <p className="mt-2 text-sm text-zinc-600">{loadErr}</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full border border-zinc-300 px-4 py-2 text-sm text-zinc-800 hover:bg-zinc-100"
          >
            Go home
          </Link>
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-12">
        <p className="text-sm text-zinc-500">Loading invite…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Join {org.name}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Sign up to join this organization.
        </p>

        <form onSubmit={onEmail} className="mt-6 space-y-4">
          <label className="block">
            <span className="block text-sm font-medium text-zinc-800">Your name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              required
            />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-zinc-800">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              required
            />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-zinc-800">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              required
            />
          </label>

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-400"
          >
            {submitting ? "Joining…" : "Join with email"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-2 text-xs uppercase tracking-wide text-zinc-400">
          <div className="h-px flex-1 bg-zinc-200" />
          or
          <div className="h-px flex-1 bg-zinc-200" />
        </div>

        <button
          onClick={onGoogle}
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-60"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
