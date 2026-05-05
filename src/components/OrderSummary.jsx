import { useHydrated } from "@/lib/useHydrated";
import { useCartStore } from "@/store/cartStore";
import { getLineTotal, getPriceTier, getUnitPrice } from "@/lib/pricing";
import { formatPrice } from "@/utils/formatPrice";

export default function OrderSummary({ categories = [] }) {
  const hydrated = useHydrated();
  const storedItems = useCartStore((state) => state.items);
  const items = hydrated ? storedItems : [];
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const total = items.reduce(
    (sum, item) => sum + getLineTotal(item, getCategory(categories, item.category)),
    0
  );

  return (
    <section className="summary-panel">
      <h2>Cart Summary</h2>
      {items.length === 0 ? (
        <p className="muted">Your cart is empty.</p>
      ) : (
        <div className="summary-items">
          {items.map((item) => (
            <div className="summary-item" key={item.productId}>
              <div>
                <strong>{item.name}</strong>
                <span>{getPriceTier(getCategory(categories, item.category), item.quantity)}</span>
                <span>{formatPrice(getUnitPrice(item, getCategory(categories, item.category)))}</span>
              </div>
              <input
                className="quantity-input"
                value={item.quantity}
                onChange={(event) => setQuantity(item.productId, event.target.value)}
                inputMode="numeric"
                type="number"
                min="0"
              />
              <button
                type="button"
                className="text-button"
                onClick={() => removeItem(item.productId)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="summary-total">
        <span>Total</span>
        <strong>{formatPrice(total)}</strong>
      </div>
    </section>
  );
}

function getCategory(categories, name) {
  return categories.find((category) => category.name === name);
}
