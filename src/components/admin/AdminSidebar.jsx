import Link from "next/link";

export default function AdminSidebar({ onLogout }) {
  return (
    <aside className="admin-sidebar">
      <Link href="/admin">Dashboard</Link>
      <Link href="/admin/products">Products</Link>
      <Link href="/admin/orders">Orders</Link>
      <Link href="/admin/settings">Settings</Link>
      <button type="button" onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}
