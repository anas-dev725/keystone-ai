import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

/** Requires the user to be logged in. Redirects to /signin if not. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return <Outlet />;
}

/** Redirects already-authenticated users away from /signin and /signup.
 *  If the user explicitly signed out, lets them stay on the auth page. */
export function GuestRoute() {
  const { user, loading, justSignedOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // After sign-out, don't auto-redirect — let the user log in again
  if (user && !justSignedOut) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

