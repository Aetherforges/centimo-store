import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminPageShell({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
      if (!data.session) window.location.href = "/admin";
    });
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/admin";
  }

  if (loading || !session) {
    return <main className="admin-auth"><p className="muted">Loading...</p></main>;
  }

  return (
    <main className="admin-layout">
      <AdminSidebar onLogout={logout} />
      <div className="admin-content">{children}</div>
    </main>
  );
}
