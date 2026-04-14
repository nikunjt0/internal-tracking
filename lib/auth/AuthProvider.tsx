"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase/client";
import type { Org, UserDoc } from "@/lib/types";

interface AuthState {
  firebaseUser: FirebaseUser | null;
  userDoc: UserDoc | null;
  org: Org | null;
  loading: boolean;
}

const AuthContext = createContext<AuthState>({
  firebaseUser: null,
  userDoc: null,
  org: null,
  loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null);
  const [org, setOrg] = useState<Org | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userDocReady, setUserDocReady] = useState(false);
  const [orgReady, setOrgReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
      if (!u) {
        setUserDoc(null);
        setOrg(null);
        setUserDocReady(true);
        setOrgReady(true);
      } else {
        setUserDocReady(false);
        setOrgReady(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    const unsub = onSnapshot(
      doc(db, "users", firebaseUser.uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUserDoc({
            uid: snap.id,
            orgId: data.orgId,
            role: data.role,
            displayName: data.displayName,
            email: data.email,
            colorHex: data.colorHex,
            createdAt: data.createdAt ?? null,
          });
          if (!data.orgId) {
            setOrg(null);
            setOrgReady(true);
          }
        } else {
          setUserDoc(null);
          setOrg(null);
          setOrgReady(true);
        }
        setUserDocReady(true);
      },
      () => {
        setUserDoc(null);
        setOrg(null);
        setUserDocReady(true);
        setOrgReady(true);
      },
    );
    return unsub;
  }, [firebaseUser]);

  useEffect(() => {
    const orgId = userDoc?.orgId;
    if (!orgId) return;
    const unsub = onSnapshot(
      doc(db, "organizations", orgId),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setOrg({
            id: snap.id,
            name: data.name,
            ownerUid: data.ownerUid,
            goalCategories: data.goalCategories ?? [],
            inviteToken: data.inviteToken,
            createdAt: data.createdAt ?? null,
          });
        } else {
          setOrg(null);
        }
        setOrgReady(true);
      },
      () => {
        setOrg(null);
        setOrgReady(true);
      },
    );
    return unsub;
  }, [userDoc?.orgId]);

  const loading = !authReady || !userDocReady || (firebaseUser != null && !orgReady);

  useEffect(() => {
    if (!loading && !firebaseUser) {
      router.replace("/signin");
    }
  }, [loading, firebaseUser, router]);

  const value = useMemo<AuthState>(
    () => ({ firebaseUser, userDoc, org, loading }),
    [firebaseUser, userDoc, org, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
