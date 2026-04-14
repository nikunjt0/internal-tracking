"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import { AvatarCircle } from "./AvatarCircle";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useOrgMembers } from "@/hooks/useOrgMembers";
import { removeMember, updateGoalCategories } from "@/lib/queries/org";

type Tab = "team" | "categories";

export function OrgSettingsDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Organization Settings" wide>
      {open && <Inner onClose={onClose} />}
    </Modal>
  );
}

function Inner({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("team");
  return (
    <div>
      <div className="mb-4 flex gap-1 rounded-full border border-zinc-200 bg-white p-1">
        <TabButton active={tab === "team"} onClick={() => setTab("team")}>
          Team
        </TabButton>
        <TabButton
          active={tab === "categories"}
          onClick={() => setTab("categories")}
        >
          Goal Categories
        </TabButton>
      </div>

      {tab === "team" ? <TeamTab /> : <CategoriesTab onDone={onClose} />}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
        active ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100"
      }`}
    >
      {children}
    </button>
  );
}

function TeamTab() {
  const { org, userDoc } = useAuth();
  const members = useOrgMembers(org?.id);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function kick(uid: string, name: string) {
    if (!confirm(`Remove ${name} from the organization?`)) return;
    setBusyUid(uid);
    setError(null);
    try {
      await removeMember(uid);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyUid(null);
    }
  }

  return (
    <div>
      <p className="mb-3 text-sm text-zinc-600">
        {members.length} member{members.length === 1 ? "" : "s"} in {org?.name}.
      </p>
      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m.uid}
            className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3"
          >
            <AvatarCircle name={m.displayName} color={m.colorHex} />
            <div className="flex-1">
              <div className="text-sm font-medium text-zinc-900">
                {m.displayName}
              </div>
              <div className="text-xs text-zinc-500">
                {m.email}
                {m.role === "owner" && (
                  <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase text-zinc-700">
                    Owner
                  </span>
                )}
              </div>
            </div>
            {userDoc?.role === "owner" && m.role !== "owner" && (
              <button
                onClick={() => kick(m.uid, m.displayName)}
                disabled={busyUid === m.uid}
                className="rounded-full border border-red-300 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                {busyUid === m.uid ? "Removing…" : "Remove"}
              </button>
            )}
          </div>
        ))}
      </div>
      {error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function CategoriesTab({ onDone }: { onDone: () => void }) {
  const { org, userDoc } = useAuth();
  const [cats, setCats] = useState<string[]>([...(org?.goalCategories ?? [])]);
  const [newCat, setNewCat] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOwner = userDoc?.role === "owner";

  function add() {
    const c = newCat.trim();
    if (!c) return;
    if (cats.includes(c)) {
      setError(`"${c}" already exists.`);
      return;
    }
    setCats((prev) => [...prev, c]);
    setNewCat("");
    setError(null);
  }

  function rename(i: number, value: string) {
    setCats((prev) => prev.map((c, idx) => (idx === i ? value : c)));
  }

  function remove(i: number) {
    setCats((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function save() {
    if (!org) return;
    const clean = cats.map((c) => c.trim()).filter(Boolean);
    if (clean.length === 0) {
      setError("Keep at least one category.");
      return;
    }
    if (new Set(clean).size !== clean.length) {
      setError("Categories must be unique.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateGoalCategories(org.id, clean);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  if (!isOwner) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-zinc-600">Only the owner can edit these.</p>
        <ul className="list-disc pl-5 text-sm text-zinc-800">
          {cats.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-zinc-600">
        Categories become columns on the To-Do board. Renaming one doesn&apos;t
        rewrite existing notes/tasks.
      </p>
      <div className="space-y-2">
        {cats.map((c, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={c}
              onChange={(e) => rename(i, e.target.value)}
              className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 hover:bg-zinc-100"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="New category"
          className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={add}
          className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-100"
        >
          Add
        </button>
      </div>

      {error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-400"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
