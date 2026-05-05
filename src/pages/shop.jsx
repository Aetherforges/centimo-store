import { supabase } from "@/lib/supabaseClient";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";

export default function Shop() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    if (!router.isReady) return;

    const category = router.query.category;
    setSelectedCategory(typeof category === "string" ? category : "All");
  }, [router.isReady, router.query.category]);

  useEffect(() => {
    async function loadCategories() {
      const { data } = await supabase
        .from("categories")
        .select("id,name,min_small_qty,min_wholesale_qty,min_bulk_qty")
        .order("name", { ascending: true });

      setCategories(data || []);
    }

    loadCategories();
  }, []);

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      setError("");

      let query = supabase
        .from("products")
        .select("id,name,category,image_url,price_small,price_wholesale,price_bulk,stock")
        .order("name", { ascending: true });

      if (selectedCategory !== "All") {
        query = query.eq("category", selectedCategory);
      }

      const { data, error: productsError } = await query;

      if (productsError) {
        setError(productsError.message);
      } else {
        setProducts(
          (data || []).map((product) => ({
            ...product,
            price: Number(product.price_small || 0),
            price_small: Number(product.price_small || 0),
            price_wholesale: Number(product.price_wholesale || product.price_small || 0),
            price_bulk: Number(product.price_bulk || product.price_wholesale || product.price_small || 0),
          }))
        );
      }

      setLoading(false);
    }

    loadProducts();
  }, [selectedCategory]);

  const title = useMemo(() => {
    if (selectedCategory === "All") return "1000+ Resellers Nationwide";
    return selectedCategory;
  }, [selectedCategory]);

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <section className="shop-header">
          <h1>{title}</h1>
        </section>

        {loading ? <p className="muted">Loading products...</p> : null}
        {error ? <p className="form-error">{error}</p> : null}
        {!loading && products.length === 0 ? (
          <p className="muted">No products available.</p>
        ) : null}

        <section className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categories.find((item) => item.name === product.category)}
            />
          ))}
        </section>
      </main>
    </>
  );
}
