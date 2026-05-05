import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import OrderSummary from "@/components/OrderSummary";
import UploadReceiptModal from "@/components/UploadReceiptModal";
import { supabase } from "@/lib/supabaseClient";
import { generateOrderId } from "@/lib/generateOrderId";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/utils/formatPrice";
import { isFilled } from "@/utils/validation";
import { getLineTotal, getPriceTier, getUnitPrice } from "@/lib/pricing";

const deliveryOptions = ["Lalamove", "JNT", "LBC"];

export default function Checkout() {
  const items = useCartStore((state) => state.items);
  const replaceItems = useCartStore((state) => state.replaceItems);
  const clearCart = useCartStore((state) => state.clearCart);
  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    address: "",
    deliveryOption: "Lalamove",
  });
  const [receiptUrl, setReceiptUrl] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [draftOrderNumber, setDraftOrderNumber] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadQr() {
      const { data } = await supabase
        .from("gcash_qr")
        .select("image_url")
        .eq("active", true)
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle();

      setQrUrl(data?.image_url || "");
    }

    async function loadCategories() {
      const { data } = await supabase
        .from("categories")
        .select("id,name,min_small_qty,min_wholesale_qty,min_bulk_qty")
        .order("name", { ascending: true });

      setCategories(data || []);
    }

    loadQr();
    loadCategories();
  }, []);

  const canCopy = Boolean(receiptUrl);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function buildSummary(number = draftOrderNumber) {
    const itemLines = items
      .map(
        (item) =>
          `${item.name} (${getPriceTier(
            categories.find((category) => category.name === item.category),
            item.quantity
          )}) x ${item.quantity} - ${formatPrice(
            getLineTotal(item, categories.find((category) => category.name === item.category))
          )}`
      )
      .join("\n");

    return [
      `Order Number: ${number}`,
      `Full Name: ${form.fullName}`,
      `Phone Number: ${form.phoneNumber}`,
      `Address: ${form.address}`,
      `Delivery Option: ${form.deliveryOption}`,
      "Items:",
      itemLines,
      `Total: ${formatPrice(getCartTotal(items, categories))}`,
      `Receipt: ${receiptUrl}`,
    ].join("\n");
  }

  async function copySummary() {
    if (!canCopy) return;
    const number = draftOrderNumber || generateOrderId();
    setDraftOrderNumber(number);
    await navigator.clipboard.writeText(buildSummary(number));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function submitOrder(event) {
    event.preventDefault();
    setError("");

    if (!items.length) {
      setError("Cart is empty.");
      return;
    }

    if (!isFilled(form.fullName) || !isFilled(form.phoneNumber) || !isFilled(form.address)) {
      setError("Complete all customer fields.");
      return;
    }

    if (!receiptUrl) {
      setError("Receipt upload is required.");
      return;
    }

    const number = draftOrderNumber || generateOrderId();
    setDraftOrderNumber(number);
    setSubmitting(true);
    const liveOrder = await buildLiveOrderItems(items, categories);

    if (liveOrder.error) {
      setSubmitting(false);
      setError(liveOrder.error);
      return;
    }

    replaceItems(liveOrder.items);

    const { error: orderError } = await supabase.from("orders").insert({
      order_number: number,
      customer_name: form.fullName,
      phone: form.phoneNumber,
      address: form.address,
      delivery_option: form.deliveryOption,
      cart: liveOrder.items,
      receipt_url: receiptUrl,
      total_price: liveOrder.total,
      status: "pending",
    });

    if (orderError) {
      setSubmitting(false);
      setError(orderError.message);
      return;
    }

    const stockError = await updateProductStock(liveOrder.stockUpdates);
    setSubmitting(false);

    if (stockError) {
      setError(stockError);
      return;
    }

    setOrderNumber(number);
    clearCart();
  }

  if (orderNumber) {
    return (
      <>
        <Navbar />
        <main className="page-shell narrow-page">
          <section className="confirmation-panel">
            <p className="eyebrow">Order Confirmed</p>
            <h1>{orderNumber}</h1>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="page-shell checkout-grid">
        <form className="checkout-form" onSubmit={submitOrder}>
          <h1>Checkout</h1>
          <label>
            Full Name
            <input name="fullName" value={form.fullName} onChange={updateField} required />
          </label>
          <label>
            Phone Number
            <input name="phoneNumber" value={form.phoneNumber} onChange={updateField} required />
          </label>
          <label>
            Address
            <textarea name="address" value={form.address} onChange={updateField} required />
          </label>
          <label>
            Delivery Option
            <select name="deliveryOption" value={form.deliveryOption} onChange={updateField}>
              {deliveryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <span className="delivery-note">
              Kindly send your order summary on our GC or via DM for SF
            </span>
          </label>

          {qrUrl ? (
            <div className="qr-block">
              <img src={qrUrl} alt="GCash QR" />
            </div>
          ) : null}

          <UploadReceiptModal onUploaded={setReceiptUrl} />
          {!receiptUrl ? <p className="muted">Upload receipt first</p> : null}
          {error ? <p className="form-error">{error}</p> : null}

          <div className="checkout-actions">
            <button
              type="button"
              className="secondary-button"
              disabled={!canCopy}
              onClick={copySummary}
            >
              {copied ? "Copied" : "Copy Order Summary"}
            </button>
            <button
              type="submit"
              className="primary-button"
              disabled={submitting || !receiptUrl}
            >
              {submitting ? "Submitting..." : "Place Order"}
            </button>
          </div>
        </form>

        <OrderSummary categories={categories} />
      </main>
    </>
  );
}

async function buildLiveOrderItems(cartItems, categories) {
  const productIds = [...new Set(cartItems.map((item) => item.productId))];
  const { data: products, error } = await supabase
    .from("products")
    .select("id,name,category,image_url,price_small,price_wholesale,price_bulk,stock")
    .in("id", productIds);

  if (error) {
    return { error: error.message };
  }

  const productMap = new Map((products || []).map((product) => [product.id, product]));
  const quantityByProduct = cartItems.reduce((map, item) => {
    map.set(item.productId, (map.get(item.productId) || 0) + Number(item.quantity || 0));
    return map;
  }, new Map());

  for (const [productId, quantity] of quantityByProduct.entries()) {
    const product = productMap.get(productId);

    if (!product) {
      return { error: "A product in your cart is no longer available." };
    }

    if (Number(product.stock || 0) < quantity) {
      return { error: `${product.name} only has ${product.stock} available.` };
    }
  }

  const liveItems = cartItems.map((item) => {
    const product = productMap.get(item.productId);
    return {
      ...item,
      name: product.name,
      category: product.category,
      image_url: product.image_url,
      price: Number(product.price_small || 0),
      price_small: Number(product.price_small || 0),
      price_wholesale: Number(product.price_wholesale || product.price_small || 0),
      price_bulk: Number(product.price_bulk || product.price_wholesale || product.price_small || 0),
      stock: Number(product.stock || 0),
    };
  });

  const liveTotal = liveItems.reduce(
    (sum, item) =>
      sum +
      getUnitPrice(
        item,
        categories.find((category) => category.name === item.category)
      ) *
        Number(item.quantity || 0),
    0
  );

  const stockUpdates = [...quantityByProduct.entries()].map(([productId, quantity]) => {
    const product = productMap.get(productId);

    return {
      id: productId,
      previousStock: Number(product.stock || 0),
      nextStock: Number(product.stock || 0) - quantity,
    };
  });

  return { items: liveItems, total: liveTotal, stockUpdates };
}

async function updateProductStock(stockUpdates) {
  for (const update of stockUpdates) {
    const { data, error } = await supabase
      .from("products")
      .update({ stock: update.nextStock })
      .eq("id", update.id)
      .eq("stock", update.previousStock)
      .select("id")
      .maybeSingle();

    if (error) {
      return error.message;
    }

    if (!data) {
      return "Product stock changed during checkout. Please review your cart and try again.";
    }
  }

  return "";
}

function getCartTotal(items, categories) {
  return items.reduce(
    (sum, item) =>
      sum + getLineTotal(item, categories.find((category) => category.name === item.category)),
    0
  );
}
