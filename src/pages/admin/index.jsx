import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ProductManager from "@/components/admin/ProductManager";
import CategoryManager from "@/components/admin/CategoryManager";
import OrderSearch from "@/components/admin/OrderSearch";
import QRManager from "@/components/admin/QRManager";

export default function Admin() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  async function login(event) {
    event.preventDefault();
    setError("");
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) setError(loginError.message);
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  if (loading) {
    return <main className="admin-auth"><p className="muted">Loading...</p></main>;
  }

  if (!session) {
    return (
      <main className="admin-auth">
        <form className="auth-card" onSubmit={login}>
          <img src="/logo/centimo.png" alt="Centimo" />
          <h1>Admin Login</h1>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error ? <p className="form-error">{error}</p> : null}
          <button className="primary-button" type="submit">
            Login
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-layout">
      <AdminSidebar onLogout={logout} />
      <div className="admin-content">
        <CategoryManager />
        <ProductManager />
        <OrderSearch />
        <QRManager />
      </div>
    </main>
  );
}
