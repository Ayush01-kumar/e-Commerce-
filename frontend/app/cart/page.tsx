"use client";
import { useStore, Photo, money, Item } from "../../components/store";
import Link from "next/link";
import { useState } from "react";
export default function Cart() {
  const { cart, change, user, ready } = useStore();
  const [busy, lock] = useState(false),
    [msg, say] = useState("");
  async function edit(x: Item, n: number) {
    lock(true);
    say("");
    try {
      await change(x, n);
    } catch (e) {
      say((e as Error).message);
    } finally {
      lock(false);
    }
  }
  return (
    <section className="wrap bg-white">
      <h1>Shopping Cart</h1>
      {!ready ? (
        "Loading…"
      ) : !cart.length ? (
        <Link href="/products">Your cart is empty. Explore products →</Link>
      ) : (
        <>
          {cart.map((x) => (
            <div key={x.id} className="row">
              <Photo src={x.product.imageUrl} alt="" />
              <Link href={"/products/" + x.product.slug}>
                {x.product.title} · {x.selectedColor}
              </Link>
              <button
                disabled={busy}
                aria-label="Decrease"
                onClick={() => edit(x, x.quantity - 1)}
              >
                −
              </button>
              {x.quantity}
              <button
                disabled={busy}
                aria-label="Increase"
                onClick={() => edit(x, x.quantity + 1)}
              >
                +
              </button>
              <button disabled={busy} onClick={() => edit(x, 0)}>
                Remove
              </button>
              <strong>{money(x.product.price * x.quantity)}</strong>
            </div>
          ))}
          <h2>
            Subtotal{" "}
            {money(cart.reduce((a, x) => a + x.product.price * x.quantity, 0))}
          </h2>
          {!busy && (
            <Link
              className="gold"
              href={user ? "/checkout" : "/login?next=checkout"}
            >
              Proceed to checkout
            </Link>
          )}
        </>
      )}
      <p role="alert">{msg}</p>
    </section>
  );
}
