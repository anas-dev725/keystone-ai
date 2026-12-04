import type { Session, User } from "@supabase/supabase-js";

export const DEMO_CREDENTIALS = {
  email: "demo@propelai.local",
  password: "demo1234",
  fullName: "Demo Agent",
} as const;

const DEMO_STORAGE_KEY = "propel_demo_session";
export const DEMO_AUTH_EVENT = "propel-demo-auth-change";

interface StoredDemoAuth {
  email: string;
  fullName: string;
  signedOut?: boolean;
}

function buildDemoUserAndSession(email: string, fullName: string): { user: User; session: Session } {
  const now = new Date().toISOString();
  const user: User = {
    id: "00000000-0000-0000-0000-000000000001",
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: { full_name: fullName },
    aud: "authenticated",
    created_at: now,
    email,
    role: "authenticated",
  };

  const session: Session = {
    access_token: "demo-access-token",
    refresh_token: "demo-refresh-token",
    expires_in: 86400,
    token_type: "bearer",
    user,
  };

  return { user, session };
}

export function getDemoAuthState(): { user: User | null; session: Session | null; justSignedOut: boolean } {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return { user: null, session: null, justSignedOut: false };
    const parsed = JSON.parse(raw) as StoredDemoAuth;
    if (parsed.signedOut) {
      return { user: null, session: null, justSignedOut: true };
    }
    if (!parsed.email) return { user: null, session: null, justSignedOut: false };
    const { user, session } = buildDemoUserAndSession(parsed.email, parsed.fullName || DEMO_CREDENTIALS.fullName);
    return { user, session, justSignedOut: false };
  } catch {
    return { user: null, session: null, justSignedOut: false };
  }
}

export function signInDemo(email: string, fullName: string = DEMO_CREDENTIALS.fullName): void {
  const payload: StoredDemoAuth = { email, fullName, signedOut: false };
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
}

export function signOutDemo(): void {
  const payload: StoredDemoAuth = { email: "", fullName: "", signedOut: true };
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
}
