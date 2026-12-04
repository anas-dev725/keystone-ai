import { useEffect, useState } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { DEMO_AUTH_EVENT, getDemoAuthState } from "@/lib/demo-auth";

export function useAuth() {
  const initial = getDemoAuthState();
  const [user, setUser] = useState<User | null>(initial.user);
  const [session, setSession] = useState<Session | null>(initial.session);
  const [loading, setLoading] = useState(false);
  const [justSignedOut, setJustSignedOut] = useState(initial.justSignedOut);

  useEffect(() => {
    const syncAuth = () => {
      const state = getDemoAuthState();
      setUser(state.user);
      setSession(state.session);
      setJustSignedOut(state.justSignedOut);
      setLoading(false);
    };

    window.addEventListener(DEMO_AUTH_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(DEMO_AUTH_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  return { user, session, loading, justSignedOut };
}

