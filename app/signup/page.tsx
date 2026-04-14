"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { createOrganization } from "@/lib/queries/org";

export default function OrgSignupPage() {
  const router = useRouter();
  const [orgName, setOrgName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [categories, setCategories] = useState("Engineering, Design, Marketing");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cats = categories
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    if (!orgName.trim() || !ownerName.trim() || cats.length === 0) {
      setError("Please fill out all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: ownerName });
      await createOrganization({
        name: orgName.trim(),
        goalCategories: cats,
        ownerUid: cred.user.uid,
        ownerEmail: email,
        ownerDisplayName: ownerName.trim(),
      });
      router.replace("/calendar");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-12">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Create an organization
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          You&apos;ll be the owner. Team members can join through an invite link.
        </p>

        <div className="mt-6 space-y-4">
          <Field label="Organization name">
            <input
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className={inputCls}
              placeholder="Acme Inc."
              required
            />
          </Field>

          <Field label="Your name">
            <input
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className={inputCls}
              placeholder="Jane Doe"
              required
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              required
            />
          </Field>

          <Field label="Password">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              minLength={6}
              required
            />
          </Field>

          <Field
            label="Goal Categories"
            hint="Comma-separated. These become the To-Do board columns."
          >
            <input
              value={categories}
              onChange={(e) => setCategories(e.target.value)}
              className={inputCls}
              required
            />
          </Field>
        </div>

        {error && (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 flex h-11 w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          {submitting ? "Creating…" : "Create organization"}
        </button>

        <p className="mt-4 text-center text-sm text-zinc-500">
          Already have an account?{" "}
          <Link href="/signin" className="text-zinc-900 underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-zinc-800">{label}</span>
      {hint && <span className="block text-xs text-zinc-500">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}
