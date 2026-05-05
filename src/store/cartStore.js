import { create } from "zustand";

export const useCartStore = create((set, get) => ({
  items: [],

  addItem: (product) =>
    set((state) => ({
      items: upsertItem(state.items, product),
    })),

  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((item) => item.productId !== productId),
    })),

  setQuantity: (productId, quantity) =>
    set((state) => ({
      items: updateQuantity(state.items, productId, quantity),
    })),

  replaceItems: (items) => set({ items }),

  clearCart: () => set({ items: [] }),

  getItemCount: () =>
    get().items.reduce((count, item) => count + Number(item.quantity || 0), 0),

  getTotal: () =>
    get().items.reduce(
      (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
      0
    ),
}));

function upsertItem(items, product) {
  const existing = items.find((item) => item.productId === product.id);

  if (existing) {
    return items;
  }

  return [
    ...items,
    {
      productId: product.id,
      name: product.name,
      category: product.category,
      image_url: product.image_url,
      price: Number(product.price_small || product.price || 0),
      price_small: Number(product.price_small || product.price || 0),
      price_wholesale: Number(product.price_wholesale || product.price_small || product.price || 0),
      price_bulk: Number(product.price_bulk || product.price_wholesale || product.price_small || product.price || 0),
      stock: Number(product.stock || 0),
      quantity: 1,
    },
  ];
}

function updateQuantity(items, productId, quantity) {
  if (quantity === "" || Number(quantity || 0) <= 0) {
    return items.filter((item) => item.productId !== productId);
  }

  const requested = Math.max(1, Number(quantity));

  return items.map((item) =>
    item.productId === productId
      ? { ...item, quantity: Math.min(requested, Number(item.stock || requested)) }
      : item
  );
}
