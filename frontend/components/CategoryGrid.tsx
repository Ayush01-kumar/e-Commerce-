"use client";

import Link from "next/link";
import { ArrowRight, Box, Rotate3D } from "lucide-react";
import type { PointerEvent } from "react";
import { useStore, Photo } from "./store";
import styles from "./CategoryGrid.module.css";

function tilt(event: PointerEvent<HTMLAnchorElement>) {
  if (
    event.pointerType !== "mouse" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  // Measure the stationary link so the moving surface doesn't affect the angle.
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  card.style.setProperty("--turn", (x - 0.5) * 14 + "deg");
  card.style.setProperty("--lift", (0.5 - y) * 12 + "deg");
  card.style.setProperty("--light", x * 100 + "% " + y * 100 + "%");
}

export default function CategoryGrid() {
  const { categories, error } = useStore();
  return (
    <section
      aria-label="Shop by category"
      className="categories grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
    >
      {!categories.length && !error && (
        <div className="sr-only" role="status">
          Loading categories…
        </div>
      )}
      {!categories.length &&
        !error &&
        Array.from({ length: 8 }, (_, i) => (
          <div key={i} aria-hidden="true" className={styles.placeholder} />
        ))}
      {categories.map((c) => {
        const Icon = c.badgeText === "Interactive Model" ? Rotate3D : Box;
        return (
          <Link
            className={styles.card}
            key={c.slug}
            href={"/products?category=" + encodeURIComponent(c.slug)}
            onPointerMove={tilt}
          >
            <div className={styles.surface}>
              <h2>{c.name}</h2>
              <div className={styles.frame}>
                <Photo src={c.imageUrl} alt="" />
                <span className={styles.badge}>
                  <Icon aria-hidden size={15} /> {c.badgeText}
                </span>
              </div>
              <div className={styles.more}>
                See more <ArrowRight aria-hidden size={18} />
              </div>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
