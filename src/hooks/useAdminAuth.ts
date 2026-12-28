import { adminLogout as apiLogout } from "@/lib/admin-api";
import { useAdminAuthStore } from "@/store/adminAuth";

export function useAdminAuth() {
  const { admin, isLoading, isAuthenticated, setAdmin, initialize } =
    useAdminAuthStore();

  const logout = async () => {
    try {
      const result = await apiLogout();
      if (!result.success) throw new Error("Sign out failed");
    } catch {
      window.alert("Unable to sign out. Please try again.");
      return;
    }
    setAdmin(null);
    window.location.replace("/admin?panel=music");
  };

  return { admin, isLoading, isAuthenticated, setAdmin, initialize, logout };
}
