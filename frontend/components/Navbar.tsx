"use client";
import Link from "next/link";
import {
  Package,
  UserRound,
  Menu,
  MapPin,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { useStore } from "./store";
import { useState, useEffect } from "react";
export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Ayush home">
      Ayush
      <svg aria-hidden="true" viewBox="0 0 100 19">
        <path
          fill="#ff9900"
          d="M4 2C27 14 59 16 86 5Q89 4 88 7C65 23 25 21 3 4Q1 1 4 2M78 3Q89 -1 97 2Q97 10 89 16Q87 17 88 14L92 5Q86 4 78 5Q76 5 78 3"
        />
      </svg>
    </Link>
  );
}
export default function Navbar() {
  const { user, cart, categories } = useStore();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const [panel, set] = useState("");
  const [place, loc] = useState("India");
  useEffect(() => {
    loc(localStorage.place || "India");
  }, []);
  return (
    <header onKeyDown={(e) => e.key === "Escape" && set("")}>
      <div className="bar">
        <Logo />
        <button className="delivery" onClick={() => set("Delivery location")}>
          <MapPin size={19} />
          <span>
            <small>Deliver to</small> {place}
          </span>
        </button>
        <form role="search" action="/products">
          <select aria-label="Category" name="category">
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {({ beauty: "Beauty", toys: "Toys" } as Record<string, string>)[
                  c.slug
                ] || c.name}
              </option>
            ))}
          </select>
          <input
            name="search"
            placeholder="Search products"
            aria-label="Search products"
          />
          <button aria-label="Search">
            <Search />
          </button>
        </form>
        <Link
          className="accountLink"
          aria-label={user ? "Account for " + user.name : "Sign in"}
          href={user ? "/account" : "/login"}
        >
          <UserRound size={23} />
          <span>
            <small>Hello, {user?.name.split(" ")[0] || "sign in"}</small>Account
            & Lists
          </span>
        </Link>
        <Link
          className="ordersLink"
          aria-label="Returns and orders"
          href="/orders"
        >
          <Package size={23} />
          <span>
            <small>Returns</small>& Orders
          </span>
        </Link>
        <Link
          className="cartLink"
          href="/cart"
          aria-label={"Cart, " + count + " items"}
        >
          <ShoppingCart size={28} />
          <b aria-live="polite">{count > 99 ? "99+" : count}</b>
          <span>Cart</span>
        </Link>
      </div>
      <nav aria-label="Shop">
        <button onClick={() => set("All categories")}>
          <Menu /> All
        </button>
        <Link href="/products">Today's Deals</Link>
        {["Customer Service", "Registry", "Gift Cards", "Sell"].map((x) => (
          <Link key={x} href={"/info?topic=" + encodeURIComponent(x)}>
            {x}
          </Link>
        ))}
        <Link
          className="ml-auto font-bold"
          href="/products?category=electronics"
        >
          Shop deals in Electronics
        </Link>
      </nav>
      {panel && (
        <div className="shade" onClick={() => set("")}>
          <aside onClick={(e) => e.stopPropagation()}>
            <button
              className="float-right"
              aria-label="Close"
              onClick={() => set("")}
            >
              <X />
            </button>
            <h2>{panel}</h2>
            {panel.startsWith("All") ? (
              categories.map((c) => (
                <Link
                  className="block py-3"
                  key={c.slug}
                  onClick={() => set("")}
                  href={"/products?category=" + c.slug}
                >
                  {c.name}
                </Link>
              ))
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loc(
                    (localStorage.place = String(
                      new FormData(e.currentTarget).get("pin"),
                    )),
                  );
                  set("");
                }}
              >
                <input
                  required
                  name="pin"
                  aria-label="Indian PIN code"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  placeholder="Indian PIN code"
                />
                <button className="gold">Apply</button>
              </form>
            )}
          </aside>
        </div>
      )}
    </header>
  );
}
