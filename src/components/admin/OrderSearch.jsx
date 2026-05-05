import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import ReceiptViewer from "@/components/admin/ReceiptViewer";
import { formatPrice } from "@/utils/formatPrice";

export default function OrderSearch() {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  async function searchOrder(event) {
    event.preventDefault();
    setError("");
    setOrder(null);

    const { data, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("order_number", query.trim().toUpperCase())
      .single();

    if (orderError) {
      setError(orderError.message);
    } else {
      setOrder(data);
    }
  }

  return (
    <section className="admin-panel">
      <h1>Order Management</h1>
      <form className="admin-search" onSubmit={searchOrder}>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Order number"
        />
        <button className="primary-button" type="submit">
          Search
        </button>
      </form>
      {error ? <p className="form-error">{error}</p> : null}

      {order ? (
        <article className="order-detail">
          <h2>{order.order_number}</h2>
          <p>{order.customer_name}</p>
          <p>{order.phone}</p>
          <p>{order.address}</p>
          <p>{order.delivery_option}</p>
          <div className="summary-items">
            {(order.cart || []).map((item) => (
              <div className="summary-item" key={item.productId}>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.category}</span>
                  <span>
                    {item.quantity} x {formatPrice(item.price)}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <span>Total</span>
            <strong>{formatPrice(order.total_price)}</strong>
          </div>
          <ReceiptViewer url={order.receipt_url} />
        </article>
      ) : null}
    </section>
  );
}
