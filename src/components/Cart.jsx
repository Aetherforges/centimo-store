import Link from "next/link";
import OrderSummary from "@/components/OrderSummary";

export default function Cart() {
  return (
    <div className="cart-page-panel">
      <OrderSummary />
      <Link href="/checkout" className="primary-button">
        Checkout
      </Link>
    </div>
  );
}
