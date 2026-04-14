"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { UserDoc } from "@/lib/types";

export function useOrgMembers(orgId: string | undefined): UserDoc[] {
  const [members, setMembers] = useState<UserDoc[]>([]);

  useEffect(() => {
    if (!orgId) return;
    const q = query(collection(db, "users"), where("orgId", "==", orgId));
    const unsub = onSnapshot(q, (snap) => {
      const out: UserDoc[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          orgId: data.orgId,
          role: data.role,
          displayName: data.displayName,
          email: data.email,
          colorHex: data.colorHex,
          createdAt: data.createdAt ?? null,
        };
      });
      out.sort((a, b) => a.displayName.localeCompare(b.displayName));
      setMembers(out);
    });
    return unsub;
  }, [orgId]);

  return members;
}
