"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { useAuth } from "@/lib/auth/AuthProvider";
import { AvatarCircle } from "./AvatarCircle";
import { InviteDialog } from "./InviteDialog";
import { OrgSettingsDialog } from "./OrgSettingsDialog";

export function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { userDoc, org } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (!userDoc || !org) return null;

  const isOwner = userDoc.role === "owner";

  async function onSignOut() {
    await signOut(auth);
    router.replace("/signin");
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-6">
        <div className="flex items-center gap-6">
          <span className="text-sm font-semibold text-zinc-900">{org.name}</span>
          <nav className="flex items-center gap-1">
            <NavLink href="/calendar" active={pathname?.startsWith("/calendar")}>
              Calendar
            </NavLink>
            <NavLink href="/todo" active={pathname?.startsWith("/todo")}>
              To-Do
            </NavLink>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {isOwner && (
            <button
              onClick={() => setInviteOpen(true)}
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100"
            >
              Invite
            </button>
          )}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full px-1 py-1 hover:bg-zinc-100"
            >
              <AvatarCircle name={userDoc.displayName} color={userDoc.colorHex} />
            </button>
            {menuOpen && (
              <div
                className="absolute right-0 mt-2 w-56 rounded-md border border-zinc-200 bg-white py-1 shadow-lg"
                onMouseLeave={() => setMenuOpen(false)}
              >
                <div className="px-3 py-2 text-xs text-zinc-500">
                  <div className="font-medium text-zinc-900">
                    {userDoc.displayName}
                  </div>
                  <div className="truncate">{userDoc.email}</div>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-100"
                >
                  {isOwner ? "Team & Categories" : "View organization"}
                </button>
                <button
                  onClick={onSignOut}
                  className="block w-full px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-100"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      {isOwner && (
        <InviteDialog
          open={inviteOpen}
          onClose={() => setInviteOpen(false)}
          orgId={org.id}
          inviteToken={org.inviteToken}
        />
      )}
      <OrgSettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 text-sm font-medium ${
        active
          ? "bg-zinc-900 text-white"
          : "text-zinc-700 hover:bg-zinc-100"
      }`}
    >
      {children}
    </Link>
  );
}
