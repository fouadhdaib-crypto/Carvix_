import { useState } from "react";
import { LogOut } from "lucide-react";

import { signOut } from "../../api/Auth";
export default function LogoutButton({
  onLogout,
  loading = false,
  disabled = false,
  children = "Log out",
  ...props
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function logout() {
    setBusy(true);
    setFailed(false);

    try {
      await signOut();

      onLogout();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  let label = children;
  if (failed) label = "Retry logout";
  if (busy || loading) label = "Logging out...";
  return (
    <button
      {...props}
      type="button"
      onClick={logout}
      disabled={disabled || busy || loading}
      aria-busy={busy || loading}
    >
      <LogOut aria-hidden="true" />
      {label}
    </button>
  );
}
