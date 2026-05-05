import AdminPageShell from "@/components/admin/AdminPageShell";
import CategoryManager from "@/components/admin/CategoryManager";
import ProductManager from "@/components/admin/ProductManager";

export default function AdminProducts() {
  return (
    <AdminPageShell>
      <CategoryManager />
      <ProductManager />
    </AdminPageShell>
  );
}
