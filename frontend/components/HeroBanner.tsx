"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ChevronRight, ChevronLeft, Box } from "lucide-react";
import { useData, Product, Photo } from "./store";
function Preview({ slug }: { slug: string }) {
  const { data: p } = useData<Product>("/products/" + slug);
  const [i, set] = useState(0);
  if (!p) return null;
  return (
    <div className="glass" style={{ borderBottomColor: p.colors[i].hex }}>
      <Link href={"/products/" + slug}>
        <div style={{ filter: "hue-rotate(" + i * 85 + "deg)" }}>
          <Photo src={p.imageUrl} alt="" />
        </div>
        <strong>
          <small>
            <Box size={14} /> 3D View
          </small>
          {p.title}
        </strong>
      </Link>
      <div className="mini">
        {p.colors.map((c, j) => (
          <button
            aria-label={c.name}
            aria-pressed={j === i}
            key={j}
            onClick={() => set(j)}
            style={{ background: c.hex }}
          />
        ))}
      </div>
    </div>
  );
}
export default function HeroBanner() {
  const { data, error } = useData<string[][]>("/banners");
  const [i, set] = useState(0),
    [pause, stop] = useState(false);
  useEffect(() => {
    if (!pause && data) {
      const t = setTimeout(() => set((i + 1) % data.length), 5000);
      return () => clearTimeout(t);
    }
  }, [pause, i, data]);
  if (!data)
    return <section className="hero">{error || "Loading offers…"}</section>;
  const [title, sub, cat, cta, ...slugs] = data[i];
  return (
    <section
      className={"hero slide" + i}
      onMouseEnter={() => stop(true)}
      onMouseLeave={() => stop(false)}
      onFocus={() => stop(true)}
      onBlur={() => stop(false)}
    >
      <div className="visual" key={i}>
        <Photo
          src={
            "https://images.unsplash.com/photo-" +
            [
              "1539109136881-3be0616acf4b",
              "1505740420928-5e560c06d30e",
              "1600210492486-724fe5c67fb0",
              "1511499767150-a48a237f0083",
            ][i] +
            "?w=1400&q=88&fit=crop"
          }
          alt=""
        />
      </div>
      <div className="copy">
        <span>
          SPECIAL OFFER • SLIDE {i + 1} OF {data.length}
        </span>
        <h1>
          {i ? (
            title
          ) : (
            <>
              <em>Ayush</em>
              {title.slice(6)}
            </>
          )}
        </h1>
        <p>{sub}</p>
        <Link href={"/products?category=" + cat}>{cta}</Link>
      </div>
      <div className="floating">
        {slugs.map((s) => (
          <Preview key={s} slug={s} />
        ))}
      </div>
      <button
        className="prev"
        aria-label="Previous slide"
        onClick={() => set((i + 3) % 4)}
      >
        <ChevronLeft />
      </button>
      <button
        className="next"
        aria-label="Next slide"
        onClick={() => set((i + 1) % 4)}
      >
        <ChevronRight />
      </button>
      <div className="dots">
        {data.map((_, j) => (
          <button
            aria-label={"Slide " + (j + 1)}
            aria-pressed={i === j}
            key={j}
            onClick={() => set(j)}
          />
        ))}
      </div>
    </section>
  );
}
