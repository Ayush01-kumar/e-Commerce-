"use client";
import Link from "next/link";
import { Box } from "lucide-react";
import { useData, Product, Photo, money } from "./store";
export default function Showcase() {
  const { data } = useData<{ items: Product[] }>(
    "/products?model=1&inStock=1&sort=rating&limit=6",
  );
  if (!data?.items.length) return null;
  return (
    <section className="mx-auto w-[96%] bg-white p-6 mb-7">
      <div className="flex flex-wrap justify-between gap-2">
        <h2>Explore in 3D</h2>
        <Link
          className="text-teal-800"
          href="/products?model=1&inStock=1&sort=rating"
        >
          See all models →
        </Link>
      </div>
      <div className="flex overflow-x-auto gap-5 snap-x pb-3">
        {data.items.map((p) => (
          <Link
            key={p.id}
            href={"/products/" + p.slug}
            className="flex-1 min-w-[180px] snap-start group"
          >
            <div className="relative overflow-hidden rounded-lg mb-3 aspect-square [&_img]:h-full [&_img]:transition-transform group-hover:[&_img]:scale-105">
              <Photo src={p.imageUrl} alt={p.title} />
              <span className="absolute left-2 bottom-2 text-xs bg-white/90 rounded-full px-3 py-1">
                <Box size={14} /> 360°
              </span>
            </div>
            <strong>{p.title}</strong>
            <p>
              {money(p.price)}{" "}
              <s className="text-gray-500 text-sm">{money(p.mrp)}</s>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
