"use client";

import { useMemo, useState } from "react";
import { Modal } from "./Modal";
import { regenerateInviteToken } from "@/lib/queries/org";

export function InviteDialog({
  open,
  onClose,
  orgId,
  inviteToken,
}: {
  open: boolean;
  onClose: () => void;
  orgId: string;
  inviteToken: string;
}) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const link = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/signup/${orgId}?token=${inviteToken}`;
  }, [orgId, inviteToken]);

  async function onCopy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function onRegenerate() {
    if (!confirm("Regenerate the invite link? Old links will stop working.")) return;
    setBusy(true);
    try {
      await regenerateInviteToken(orgId);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Invite team members">
      <p className="text-sm text-zinc-600">
        Share this link with anyone you want to invite. They can sign up with
        email or Google.
      </p>
      <div className="mt-4 flex gap-2">
        <input
          value={link}
          readOnly
          className="flex-1 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm"
          onFocus={(e) => e.currentTarget.select()}
        />
        <button
          onClick={onCopy}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          onClick={onRegenerate}
          disabled={busy}
          className="text-sm text-red-600 hover:underline disabled:opacity-50"
        >
          Regenerate link
        </button>
      </div>
    </Modal>
  );
}
