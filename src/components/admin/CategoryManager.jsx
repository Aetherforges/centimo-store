import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const emptyCategory = {
  name: "",
  min_small_qty: 1,
  min_wholesale_qty: 0,
  min_bulk_qty: 0,
};

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyCategory);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    const { data, error: categoryError } = await supabase
      .from("categories")
      .select("id,name,min_small_qty,min_wholesale_qty,min_bulk_qty")
      .order("name", { ascending: true });

    if (categoryError) setError(categoryError.message);
    else setCategories(data || []);
  }

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function editCategory(category) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      min_small_qty: category.min_small_qty,
      min_wholesale_qty: category.min_wholesale_qty,
      min_bulk_qty: category.min_bulk_qty,
    });
  }

  async function saveCategory(event) {
    event.preventDefault();
    setError("");

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setError("Admin login is required before saving categories.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      min_small_qty: Number(form.min_small_qty || 1),
      min_wholesale_qty: Number(form.min_wholesale_qty || 0),
      min_bulk_qty: Number(form.min_bulk_qty || 0),
    };

    const result = editingId
      ? await supabase.from("categories").update(payload).eq("id", editingId)
      : await supabase.from("categories").insert(payload);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    setForm(emptyCategory);
    setEditingId(null);
    loadCategories();
  }

  async function deleteCategory(id) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setError("Admin login is required before deleting categories.");
      return;
    }

    const { error: deleteError } = await supabase.from("categories").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else loadCategories();
  }

  return (
    <section className="admin-panel">
      <h1>Category Management</h1>
      <form className="admin-form" onSubmit={saveCategory}>
        <label>
          Category Name
          <input name="name" value={form.name} onChange={updateField} />
        </label>
        <label>
          Small Starts At
          <input
            name="min_small_qty"
            type="number"
            min="1"
            value={form.min_small_qty}
            onChange={updateField}
          />
        </label>
        <label>
          Wholesale Starts At
          <input
            name="min_wholesale_qty"
            type="number"
            min="0"
            value={form.min_wholesale_qty}
            onChange={updateField}
          />
        </label>
        <label>
          Bulk Starts At
          <input
            name="min_bulk_qty"
            type="number"
            min="0"
            value={form.min_bulk_qty}
            onChange={updateField}
          />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="primary-button" type="submit">
          {editingId ? "Update Category" : "Add Category"}
        </button>
      </form>

      <div className="admin-list">
        {categories.map((category) => (
          <article className="admin-list-item category-list-item" key={category.id}>
            <div>
              <strong>{category.name}</strong>
              <span>Small starts at {category.min_small_qty} pc</span>
              <span>Wholesale starts at {formatThreshold(category.min_wholesale_qty)}</span>
              <span>Bulk starts at {formatThreshold(category.min_bulk_qty)}</span>
            </div>
            <button type="button" onClick={() => editCategory(category)}>
              Edit
            </button>
            <button type="button" onClick={() => deleteCategory(category.id)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function formatThreshold(value) {
  const quantity = Number(value || 0);
  if (!quantity) return "Not set";
  return `${quantity} pcs`;
}
