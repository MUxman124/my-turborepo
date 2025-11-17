"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  SafeUser,
  AuthContextType,
} from "@/types/types";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import authService from "@/lib/authService";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [users, setUsers] = useState<SafeUser[] | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Initialize from authService on mount
  useEffect(() => {
    const storedToken = authService.getAccessToken();
    const storedUser = authService.getCurrentUser();

    setToken(storedToken);
    setUser(storedUser as SafeUser | null);
  }, []);

  const handleAuthError = useCallback(() => {
    Cookies.remove("token");
    setToken(null);
    setUser(null);
    setUsers(null);
  }, []);

  const getUser = useCallback(async () => {
    try {
      if (!token) {
        throw new Error("No token available");
      }

      const response = await fetch(`${API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Failed to fetch current user:", response.status, data.message);

        // Only clear auth on 401 for /users/me endpoint (this is the critical one)
        if (response.status === 401) {
          console.log("Token invalid or expired, clearing auth...");
          handleAuthError();
        }
        throw new Error(data.message || "Failed to fetch user");
      }

      return data;
    } catch (error) {
      console.error("Failed to fetch user:", error);
      // Only clear auth if it's not just "no token"
      if (error instanceof Error && error.message !== "No token available") {
        handleAuthError();
      }
      throw error;
    }
  }, [token, API_URL, handleAuthError]);

  // Initialize user data when token is available
  useEffect(() => {
    async function initializeAuth() {
      if (!token) {
        setLoading(false);
        setIsInitialized(true);
        return;
      }

      try {
        setLoading(true);
        const userData = await getUser();
        setUser(userData);
      } catch (error) {
        console.error("Failed to initialize auth:", error);
        // Don't redirect here, let components handle it
      } finally {
        setLoading(false);
        setIsInitialized(true);
      }
    }

    initializeAuth();
  }, [token, getUser]);

  // Fetch users list when user is authenticated and is admin
  useEffect(() => {
    async function fetchUsers() {
      try {
        if (!token || !user || user.role !== 'admin') return;
        
        // Don't fetch if we already have users
        if (users && users.length > 0) return;

        const response = await fetch(`${API_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) {
          // DON'T clear auth on 401 for users list - it might be a permission issue
          // Only log the error
          console.error("Failed to fetch users list:", response.status, data.message);
          return;
        }

        setUsers(data?.data || []);
      } catch (error) {
        console.error("Failed to fetch users:", error);
        // Don't clear auth on error - just log it
      }
    }

    fetchUsers();
  }, [token, user?.role, API_URL]); // Removed 'user' and 'users' from deps to prevent refetch loops

  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      try {
        setLoading(true);

        // Use our simple auth service
        const data = await authService.login(email, password);

        // Set user state (cast to SafeUser since password is not included in response)
        setUser(data.user as SafeUser);
        setToken(data.accessToken);

        // Navigate to dashboard (use replace to avoid back-button loop)
        router.replace("/admin/dashboard");
      } catch (error) {
        console.error("Login error:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  const register = useCallback(
    async (
      fullName: string,
      email: string,
      username: string,
      password: string,
    ): Promise<void> => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/users/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fullName,
            email,
            password,
            jobTitle: "Developer",
            phone: "0000000000",
            address: "Default Address"
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          const msg = data?.message || "Registration failed";
          throw new Error(msg);
        }

        // After successful registration, perform automatic login to obtain tokens
        await login(email, password);
      } catch (error) {
        console.error("Registration error:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [API_URL, login],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear local state
      setUser(null);
      setUsers(null);
      setToken(null);
      // Use replace to avoid back button issues
      router.replace("/login");
    }
  }, [router]);

  const refreshUser = useCallback(async () => {
    if (!token) return;

    try {
      const userData = await getUser();
      setUser(userData);
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  }, [token, getUser]);

  const updateUser = useCallback((updatedData: Partial<SafeUser>) => {
    setUser(prev => prev ? { ...prev, ...updatedData } : null);
  }, []);

  const isAuthenticated = Boolean(user) && Boolean(token);

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        setUsers,
        token,
        loading,
        isAuthenticated,
        isInitialized,
        login,
        register,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
