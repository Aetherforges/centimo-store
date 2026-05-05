import { useState } from "react";
import AdminPageShell from "@/components/admin/AdminPageShell";
import { supabase } from "@/lib/supabaseClient";

export default function AdminSettings() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function updatePassword(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!password || password !== confirmPassword) {
      setError("Passwords must match.");
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError(updateError.message);
    } else {
      setPassword("");
      setConfirmPassword("");
      setMessage("Password updated.");
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/admin";
  }

  return (
    <AdminPageShell>
      <section className="admin-panel">
        <h1>Admin Settings</h1>
        <form className="admin-form" onSubmit={updatePassword}>
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
          {error ? <p className="form-error">{error}</p> : null}
          {message ? <p className="muted">{message}</p> : null}
          <button className="primary-button" type="submit">
            Change Password
          </button>
          <button className="secondary-button" type="button" onClick={logout}>
            Logout
          </button>
        </form>
      </section>
    </AdminPageShell>
  );
}
