"use client";

import { AuthProvider, useAuth } from "@/lib/auth/AuthProvider";
import { NavBar } from "@/components/NavBar";
import type { ReactNode } from "react";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Shell>{children}</Shell>
    </AuthProvider>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { loading, firebaseUser, userDoc, org } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Loading…</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Redirecting to sign in…</p>
      </div>
    );
  }

  if (!userDoc || !org) {
    return (
      <div className="flex flex-1 items-center justify-center px-6">
        <div className="max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-base font-semibold text-zinc-900">
            No organization
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Your account isn&apos;t linked to any organization. Ask your admin for
            an invite link.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-50">
      <NavBar />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
