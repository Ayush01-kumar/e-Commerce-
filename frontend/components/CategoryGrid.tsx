"use client";
import Link from "next/link";
import { Box } from "lucide-react";
import { useStore, Photo } from "./store";
export default function CategoryGrid() {
  return (
    <section className="categories grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {useStore().categories.map((c) => (
        <Link
          className="tile"
          key={c.slug}
          href={"/products?category=" + c.slug}
        >
          <h2>{c.name}</h2>
          <div className="relative">
            <Photo src={c.imageUrl} alt={c.name} />
            <span>
              <Box size={15} /> {c.badgeText}
            </span>
          </div>
          See more
        </Link>
      ))}
    </section>
  );
}
