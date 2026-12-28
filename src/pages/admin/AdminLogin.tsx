import { useEffect } from "react";

export function AdminLoginPage() {
  useEffect(() => { window.location.replace("/admin?panel=music"); }, []);
  return null;
}
