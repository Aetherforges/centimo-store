import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

const Navbar = dynamic(() => import("@/components/Navbar"));
const ProductCard = dynamic(() => import("@/components/ProductCard"));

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
        .select("*")
        .order("name", { ascending: true });

      if (selectedCategory !== "All") {
        query = query.eq("category", selectedCategory);
      }

      const { data, error } = await query;
      if (error) {
        setError(error.message);
      } else {
        setProducts(data || []);
      }

      setLoading(false);
    }

    loadProducts();
  }, [selectedCategory]);

  return (
    <div>
      <Navbar />
      <div className="product-list">
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p>Error: {error}</p>
        ) : (
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        )}
      </div>
    </div>
  );
}
