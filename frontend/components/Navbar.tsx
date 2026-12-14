"use client";
import Link from "next/link";
import { Menu, MapPin, Search, ShoppingCart, X } from "lucide-react";
import { useStore } from "./store";
import { useState, useEffect } from "react";
export function Logo() {
  return (
    <Link className="logo" href="/">
      Ayush
      <svg viewBox="0 0 96 16">
        <path
          fill="#ff9900"
          d="M3 1Q42 19 84 4L78 2L94 1L88 14L87 7Q44 27 3 1"
        />
      </svg>
    </Link>
  );
}
export default function Navbar() {
  const { user, cart, categories } = useStore();
  const [panel, set] = useState("");
  const [place, loc] = useState("India");
  useEffect(() => {
    loc(localStorage.place || "India");
  }, []);
  return (
    <header onKeyDown={(e) => e.key === "Escape" && set("")}>
      <div className="bar">
        <Logo />
        <button onClick={() => set("Delivery location")}>
          <small>Deliver to</small>
          <MapPin size={16} />
          {place}
        </button>
        <form action="/products">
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
        <Link href={user ? "/account" : "/login"}>
          <small>Hello, {user?.name.split(" ")[0] || "sign in"}</small>Account &
          Lists
        </Link>
        <Link href="/orders">
          <small>Returns</small>& Orders
        </Link>
        <Link className="relative" href="/cart">
          <b>{cart.reduce((n, x) => n + x.quantity, 0)}</b>
          <ShoppingCart size={28} /> Cart
        </Link>
      </div>
      <nav>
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
