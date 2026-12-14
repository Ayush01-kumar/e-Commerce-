"use client";
import { useStore, useData, money } from "../../components/store";
type Order = {
  id: string;
  createdAt: string;
  status: string;
  totalAmount: number;
  shippingAddress: string;
  items: {
    id: string;
    title: string;
    quantity: number;
    unitPrice: number;
    selectedColor: string;
  }[];
};
export default function Orders() {
  const { user, ready } = useStore();
  const { data, error } = useData<Order[]>(user ? "/orders" : "");
  return (
    <section className="wrap">
      <h1>Your orders</h1>
      {ready && !user ? (
        <a href="/login?next=orders">Sign in to view orders</a>
      ) : !data ? (
        error || "Loading…"
      ) : !data.length ? (
        "No orders yet."
      ) : (
        data.map((o) => (
          <article className="bg-white p-6 my-4" key={o.id}>
            <strong>
              {o.status} · {money(o.totalAmount)}
            </strong>
            <p>
              #{o.id} · {new Date(o.createdAt).toLocaleDateString("en-IN")}
            </p>
            {o.items.map((x) => (
              <p key={x.id}>
                {x.quantity} × {x.title} · {x.selectedColor} ·{" "}
                {money(x.unitPrice)} each
              </p>
            ))}
            <p>Deliver to {o.shippingAddress}</p>
          </article>
        ))
      )}
    </section>
  );
}
