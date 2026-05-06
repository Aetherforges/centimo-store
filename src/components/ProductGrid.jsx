import ProductCard from "@/components/ProductCard";

export default function ProductGrid({ products, categories, loading, error }) {
  if (loading) {
    return <p className="muted">Loading products...</p>;
  }

  if (error) {
    return <p className="form-error">{error}</p>;
  }

  if (!products.length) {
    return <p className="muted">No products available.</p>;
  }

  return (
    <section className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          category={categories.find((item) => item.name === product.category)}
        />
      ))}
    </section>
  );
}
