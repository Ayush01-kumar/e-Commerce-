"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useStore, useData, Product, money } from "../../../components/store";
const Viewer = dynamic(() => import("../../../components/ProductViewer3D"), {
  ssr: false,
});
export default function Detail() {
  const { slug } = useParams();
  const { data: p, error } = useData<Product>("/products/" + slug);
  const { change, user, ready } = useStore();
  const [i, set] = useState(0),
    [busy, lock] = useState(false),
    [msg, say] = useState("");
  const router = useRouter();
  useEffect(() => {
    if (!p) return;
    const name = new URLSearchParams(window.location.search).get("finish");
    set(
      Math.max(
        0,
        p.colors.findIndex((color) => color.name === name),
      ),
    );
  }, [p]);
  if (!p)
    return <section className="wrap">{error || "Loading product…"}</section>;
  const c = p.colors[i];
  const item = {
    product: p,
    id: p.id + c.name,
    productId: p.id,
    quantity: 1,
    selectedColor: c.name,
  };
  return (
    <section className="wrap grid md:grid-cols-2 gap-8 bg-white">
      <Viewer p={p} color={c.hex} />
      <div className="space-y-5">
        <Link href="/">Home</Link> ›{" "}
        <Link href={"/products?category=" + p.category.slug}>
          {p.category.name}
        </Link>{" "}
        › {p.title}
        <h1>{p.title}</h1>
        <p>
          ★ {p.rating} · {p.reviewCount} ratings
        </p>
        <hr />
        <p className="text-3xl">
          <span className="text-red-700">−{p.discountPercent}%</span>{" "}
          {money(p.price)}{" "}
          <small className="text-base">
            MRP <s>{money(p.mrp)}</s>
          </small>
        </p>
        <p>{p.description}</p>
        <p>Finish · {c.name}</p>
        {p.colors.map((x, j) => (
          <button
            className="swatch"
            key={x.name}
            aria-label={x.name}
            aria-pressed={j === i}
            style={{ background: x.hex }}
            onClick={() => set(j)}
          />
        ))}
        <p className="text-green-800">
          {p.stock ? "In Stock" : "Out of Stock"}
        </p>
        <button
          className="gold"
          disabled={!ready || busy || !p.stock}
          onClick={async () => {
            lock(true);
            try {
              await change(item);
              router.push("/cart");
            } catch (e) {
              say((e as Error).message);
              lock(false);
            }
          }}
        >
          Add to Cart
        </button>{" "}
        <button
          className="gold orange"
          disabled={!ready || busy || !p.stock}
          onClick={() => {
            sessionStorage.buy = JSON.stringify(item);
            router.push(user ? "/checkout?buy=1" : "/login?next=buy");
          }}
        >
          Buy Now
        </button>
        <p role="alert">{msg}</p>
      </div>
    </section>
  );
}
