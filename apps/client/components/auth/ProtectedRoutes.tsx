import React, { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { UserRole } from "@/types/types";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo = "/login"
}: ProtectedRouteProps) {
  const { user, loading, isInitialized, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isInitialized) return;

    // Not authenticated -> go to login (use replace to avoid back/forward loops)
    if (!isAuthenticated) {
      router.replace(redirectTo);
      return;
    }

    // Authenticated but role not allowed -> stay and show Access Denied UI (no redirect)
  }, [isInitialized, isAuthenticated, router, redirectTo]);

  // Show loading while initializing or loading user data
  if (!isInitialized || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  // No auth after init — render nothing (navigation will happen via useEffect)
  if (!isAuthenticated) {
    return null;
  }

  // User loaded but no access
  if (user && !allowedRoles.includes(user.role as UserRole)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
