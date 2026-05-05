export function getPriceTier(category, quantity) {
  const count = Number(quantity || 0);
  const bulk = Number(category?.min_bulk_qty || 0);
  const wholesale = Number(category?.min_wholesale_qty || 0);

  if (bulk > 0 && count >= bulk) return "bulk";
  if (wholesale > 0 && count >= wholesale) return "wholesale";
  return "small";
}

export function getLineTotal(item, category) {
  return getUnitPrice(item, category) * Number(item.quantity || 0);
}

export function getUnitPrice(item, category) {
  const tier = getPriceTier(category, item.quantity);

  if (tier === "bulk") {
    return Number(item.price_bulk || item.price_wholesale || item.price_small || item.price || 0);
  }

  if (tier === "wholesale") {
    return Number(item.price_wholesale || item.price_small || item.price || 0);
  }

  return Number(item.price_small || item.price || 0);
}
