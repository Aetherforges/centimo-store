import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useHydrated } from "@/lib/useHydrated";
import { useCartStore } from "@/store/cartStore";

export default function Navbar() {
  const router = useRouter();
  const hydrated = useHydrated();
  const itemCount = useCartStore((state) => state.getItemCount());
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function closeDropdown(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", closeDropdown);
    return () => document.removeEventListener("mousedown", closeDropdown);
  }, []);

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

  function goToCategory(category) {
    setIsOpen(false);
    router.push(`/shop?category=${encodeURIComponent(category)}`);
  }

  return (
    <header className="navbar">
      <Link href="/shop" className="nav-logo">
        <img src="/logo/centimo.png" alt="Centimo" />
      </Link>

      <nav className="nav-links">
        <Link href="/shop">Shop</Link>
        <div className={isOpen ? "nav-dropdown open" : "nav-dropdown"} ref={dropdownRef}>
          <button type="button" onClick={() => setIsOpen((current) => !current)}>
            Categories
          </button>
          <div className="nav-dropdown-menu">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => goToCategory(category.name)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
        <Link href="/admin">Admin</Link>
      </nav>

      <Link href="/checkout" className="cart-link" aria-label="Cart">
        <span className="cart-icon">Cart</span>
        <span className="cart-count">{hydrated ? itemCount : 0}</span>
      </Link>
    </header>
  );
}
