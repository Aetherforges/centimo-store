import { useEffect, useRef } from "react";
import { useHydrated } from "@/lib/useHydrated";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/utils/formatPrice";
import { getUnitPrice } from "@/lib/pricing";

export default function ProductCard({ product, category }) {
  const inputRef = useRef(null);
  const hydrated = useHydrated();
  const addItem = useCartStore((state) => state.addItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const storedCartItem = useCartStore((state) =>
    state.items.find((item) => item.productId === product.id)
  );
  const cartItem = hydrated ? storedCartItem : null;
  const inStock = Number(product.stock || 0) > 0;
  const displayPrice = cartItem ? getUnitPrice(cartItem, category) : Number(product.price_small || product.price || 0);

  useEffect(() => {
    if (cartItem && inputRef.current) {
      inputRef.current.focus();
    }
  }, [cartItem]);

  function handleAdd() {
    if (cartItem) {
      inputRef.current?.focus();
      return;
    }

    addItem(product);
  }

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            decoding="async"
          />
        ) : null}
      </div>
      <div className="product-info">
        <div>
          <p className="product-category">{product.category}</p>
          <h2>{product.name}</h2>
        </div>
        <div className="product-meta">
          <span>{formatPrice(displayPrice)}</span>
          <span>{inStock ? `${product.stock} in stock` : "Out of stock"}</span>
        </div>
        <div className="tier-guide">
          <span>Small: {formatTier(category?.min_small_qty, "pc")} / {formatPrice(product.price_small)}</span>
          <span>Wholesale: {formatTier(category?.min_wholesale_qty, "pcs")} / {formatPrice(product.price_wholesale)}</span>
          <span>Bulk: {formatTier(category?.min_bulk_qty, "pcs")} / {formatPrice(product.price_bulk)}</span>
        </div>
        {cartItem ? (
          <input
            ref={inputRef}
            className="quantity-input"
            type="number"
            inputMode="numeric"
            min="0"
            value={cartItem.quantity}
            onChange={(event) => setQuantity(product.id, event.target.value)}
          />
        ) : (
          <button
            type="button"
            className="primary-button"
            disabled={!inStock}
            onClick={handleAdd}
          >
            Add to Cart
          </button>
        )}
      </div>
    </article>
  );
}

function formatTier(value, unit) {
  const quantity = Number(value || 0);
  if (!quantity) return "Not set";
  return `${quantity}+ ${unit}`;
}
