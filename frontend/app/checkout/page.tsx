"use client";
import { useStore, Item, api, money } from "../../components/store";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Checkout() {
  const { user, cart, setCart, ready } = useStore();
  const [busy, lock] = useState(false),
    [msg, say] = useState("");
  const router = useRouter();
  if (!ready) return <p>Loading…</p>;
  const direct = new URLSearchParams(location.search).has("buy");
  const buy: Item | null = direct
    ? JSON.parse(sessionStorage.buy || "null")
    : null;
  const lines = direct ? (buy ? [buy] : []) : cart;
  if (!user)
    return (
      <a href={direct ? "/login?next=buy" : "/login?next=checkout"}>
        Sign in to checkout
      </a>
    );
  if (!lines.length) return <a href="/products">Continue shopping</a>;
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        lock(true);
        try {
          await api("/orders", "POST", {
            shippingAddress: new FormData(e.currentTarget).get("address"),
            buyNow: buy
              ? {
                  productId: buy.productId,
                  quantity: 1,
                  selectedColor: buy.selectedColor,
                }
              : undefined,
          });
          if (!direct) setCart([]);
          sessionStorage.removeItem("buy");
          router.replace("/orders");
        } catch (e) {
          say((e as Error).message);
          lock(false);
        }
      }}
    >
      <h1>Checkout</h1>
      {lines.map((x) => (
        <p key={x.id}>
          {x.quantity} × {x.product.title} · {x.selectedColor}
        </p>
      ))}
      <strong>
        Cash on delivery ·{" "}
        {money(lines.reduce((s, x) => s + x.quantity * x.product.price, 0))}
      </strong>
      <label>
        Shipping address in India
        <textarea
          name="address"
          required
          minLength={12}
          maxLength={500}
          placeholder="Name, street, city, state and PIN"
          defaultValue={localStorage.place ? " " + localStorage.place : ""}
        />
      </label>
      <button disabled={busy} className="gold">
        Place order
      </button>
      <p role="alert">{msg}</p>
    </form>
  );
}
