import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { uploadImage } from "@/lib/uploadImage";
import { isValidProduct } from "@/utils/validation";

const emptyProduct = {
  name: "",
  category: "",
  price_small: "",
  price_wholesale: "",
  price_bulk: "",
  stock: "",
  image_url: "",
};

export default function ProductManager() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  async function loadProducts() {
    const { data, error: productsError } = await supabase
      .from("products")
      .select("id,name,category,image_url,price_small,price_wholesale,price_bulk,stock")
      .order("name", { ascending: true });

    if (productsError) setError(productsError.message);
    else setProducts(data || []);
  }

  async function loadCategories() {
    const { data, error: categoriesError } = await supabase
      .from("categories")
      .select("id,name,min_small_qty,min_wholesale_qty,min_bulk_qty")
      .order("name", { ascending: true });

    if (categoriesError) setError(categoriesError.message);
    else {
      setCategories(data || []);
      setForm((current) => ({
        ...current,
        category: current.category || data?.[0]?.name || "",
      }));
    }
  }

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function uploadProductImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("Admin login is required before uploading product images.");
        return;
      }

      const url = await uploadImage("products", "uploads", file);
      setForm((current) => ({ ...current, image_url: url }));
    } catch (uploadError) {
      setError(uploadError.message);
    }
  }

  function editProduct(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price_small: product.price_small,
      price_wholesale: product.price_wholesale,
      price_bulk: product.price_bulk,
      stock: product.stock,
      image_url: product.image_url || "",
    });
  }

  async function saveProduct(event) {
    event.preventDefault();
    setError("");

    if (!isValidProduct(form)) {
      setError("Complete all required product fields.");
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setError("Admin login is required before saving products.");
      return;
    }

    setLoading(true);
    const payload = {
      name: form.name,
      category: form.category,
      image_url: form.image_url,
      price_small: Number(form.price_small),
      price_wholesale: Number(form.price_wholesale),
      price_bulk: Number(form.price_bulk),
      stock: Number(form.stock),
    };

    const result = editingId
      ? await supabase.from("products").update(payload).eq("id", editingId)
      : await supabase.from("products").insert(payload);

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    setForm(emptyProduct);
    setEditingId(null);
    loadProducts();
  }

  async function deleteProduct(id) {
    const { error: deleteError } = await supabase.from("products").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else loadProducts();
  }

  return (
    <section className="admin-panel">
      <h1>Product Management</h1>
      <form className="admin-form" onSubmit={saveProduct}>
        <input name="name" placeholder="Product name" value={form.name} onChange={updateField} />
        <select name="category" value={form.category} onChange={updateField} required>
          {categories.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        <label>
          Small Price
          <input
            name="price_small"
            type="number"
            min="0"
            step="0.01"
            value={form.price_small}
            onChange={updateField}
          />
        </label>
        <label>
          Wholesale Price
          <input
            name="price_wholesale"
            type="number"
            min="0"
            step="0.01"
            value={form.price_wholesale}
            onChange={updateField}
          />
        </label>
        <label>
          Bulk Price
          <input
            name="price_bulk"
            type="number"
            min="0"
            step="0.01"
            value={form.price_bulk}
            onChange={updateField}
          />
        </label>
        <input
          name="stock"
          type="number"
          min="0"
          placeholder="Quantity / Stock"
          value={form.stock}
          onChange={updateField}
        />
        <label className="upload-button">
          <input type="file" accept="image/*" onChange={uploadProductImage} />
          Upload Product Image
        </label>
        {form.image_url ? <img className="admin-thumb" src={form.image_url} alt="" /> : null}
        {error ? <p className="form-error">{error}</p> : null}
        <button className="primary-button" type="submit" disabled={loading}>
          {editingId ? "Update Product" : "Add Product"}
        </button>
      </form>

      <div className="admin-list">
        {products.map((product) => (
          <article className="admin-list-item" key={product.id}>
            {product.image_url ? <img src={product.image_url} alt={product.name} /> : null}
            <div>
              <strong>{product.name}</strong>
              <span>{product.category}</span>
              <span>Small: {product.price_small}</span>
              <span>Wholesale: {product.price_wholesale}</span>
              <span>Bulk: {product.price_bulk}</span>
              <span>Stock: {product.stock}</span>
            </div>
            <button type="button" onClick={() => editProduct(product)}>
              Edit
            </button>
            <button type="button" onClick={() => deleteProduct(product.id)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
