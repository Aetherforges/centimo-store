export function isFilled(value) {
  return String(value || "").trim().length > 0;
}

export function isValidProduct(product) {
  return (
    isFilled(product.name) &&
    isFilled(product.category) &&
    Number(product.price_small) >= 0 &&
    Number(product.price_wholesale) >= 0 &&
    Number(product.price_bulk) >= 0 &&
    Number(product.stock) >= 0
  );
}
