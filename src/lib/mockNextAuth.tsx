"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type SessionUser = {
  email: string;
};

type Session = {
  user: SessionUser;
} | null;

type Status = "loading" | "authenticated" | "unauthenticated";

type ContextValue = {
  session: Session;
  status: Status;
  setSession: (session: Session) => void;
};

const STORAGE_KEY = "qualia.session.v1";

const SessionContext = createContext<ContextValue | null>(null);

function readSession(): Session {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.user?.email === "string") {
      return { user: { email: parsed.user.email } };
    }
  } catch (error) {
    console.error("Failed to parse stored session", error);
  }
  return null;
}

function writeSession(session: Session) {
  if (typeof window === "undefined") return;
  try {
    if (session) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    console.error("Failed to persist session", error);
  }
}

let managerRef: { setSession: (session: Session) => void } | null = null;

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<Session>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const existing = readSession();
    if (existing) {
      setSessionState(existing);
      setStatus("authenticated");
    } else {
      setSessionState(null);
      setStatus("unauthenticated");
    }
  }, []);

  const setSession = useCallback((next: Session) => {
    setSessionState(next);
    setStatus(next ? "authenticated" : "unauthenticated");
    writeSession(next);
  }, []);

  const value = useMemo<ContextValue>(
    () => ({ session, status, setSession }),
    [session, status, setSession]
  );

  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    managerRef = { setSession: valueRef.current.setSession };
    return () => {
      managerRef = null;
    };
  }, [valueRef]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): { data: Session; status: Status } {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    return { data: null, status: "loading" };
  }
  return { data: ctx.session, status: ctx.status };
}

type SignInOptions = {
  email?: string;
  password?: string;
  redirect?: boolean;
  callbackUrl?: string;
  from?: string;
};

type SignInResponse = {
  ok: boolean;
  error: string | null;
  status: number;
  url: string | null;
};

export async function signIn(
  _provider?: string,
  options: SignInOptions = {}
): Promise<SignInResponse> {
  const email = options.email?.toString() ?? "";
  const password = options.password?.toString() ?? "";
  if (email !== "demo@example.com" || password !== "demo") {
    return { ok: false, error: "Invalid credentials", status: 401, url: null };
  }
  managerRef?.setSession({ user: { email } });
  const redirectTo = options.callbackUrl ?? options.from ?? "/dashboard";
  if (options.redirect) {
    window.location.href = redirectTo;
  }
  return { ok: true, error: null, status: 200, url: redirectTo };
}

type SignOutOptions = {
  callbackUrl?: string;
};

export async function signOut(options: SignOutOptions = {}) {
  managerRef?.setSession(null);
  const redirectTo = options.callbackUrl ?? "/";
  if (redirectTo) {
    window.location.href = redirectTo;
  }
}

