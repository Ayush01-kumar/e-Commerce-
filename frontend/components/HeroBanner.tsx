"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Box,
  Pause,
  Play,
  ArrowRight,
} from "lucide-react";
import { useData, Product, Photo } from "./store";

const photos: Record<string, string> = {
  clothes: "1539109136881-3be0616acf4b",
  electronics: "1505740420928-5e560c06d30e",
  furniture: "1600210492486-724fe5c67fb0",
  glasses: "1511499767150-a48a237f0083",
};
type Slide = [
  title: string,
  subtitle: string,
  category: string,
  cta: string,
  ...products: string[],
];

function Preview({ slug }: { slug: string }) {
  const { data: p } = useData<Product>("/products/" + slug);
  const [i, set] = useState(0);
  if (!p) return null;
  const finish = p.colors[i];
  return (
    <div
      className="glass"
      style={{ borderBottomColor: finish.hex }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget,
          r = el.getBoundingClientRect();
        el.style.setProperty(
          "--yaw",
          ((e.clientX - r.left) / r.width - 0.5) * 26 + "deg",
        );
        el.style.setProperty(
          "--pitch",
          (0.5 - (e.clientY - r.top) / r.height) * 20 + "deg",
        );
      }}
    >
      <Link
        href={
          "/products/" + slug + "?finish=" + encodeURIComponent(finish.name)
        }
      >
        <div style={{ background: finish.hex }}>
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
            aria-label={p.title + " in " + c.name}
            title={c.name}
            aria-pressed={j === i}
            key={c.name}
            onClick={() => set(j)}
            style={{ background: c.hex }}
          />
        ))}
      </div>
    </div>
  );
}

export default function HeroBanner() {
  const { data, error } = useData<Slide[]>("/banners");
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const start = useRef<[number, number] | null>(null);
  const count = data?.length || 0;
  const running = count > 1 && !hover && !focus && !paused && !hidden;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setPaused(media.matches);
    const visibility = () => setHidden(document.hidden);
    motion();
    visibility();
    media.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((n) => (n + 1) % count), 5000);
    return () => clearTimeout(timer);
  }, [running, index, count]);
  if (!data?.length)
    return (
      <section className="hero grid place-items-center">
        {error
          ? "Offers unavailable"
          : data
            ? "No current offers"
            : "Loading offers…"}
      </section>
    );
  const i = index % count;
  const [title, sub, cat, cta, ...slugs] = data[i];
  function move(delta: number) {
    setIndex((n) => (n + delta + count) % count);
  }
  return (
    <section
      aria-label="Special offers"
      aria-roledescription="carousel"
      className={"hero slide" + i}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => setFocus(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
          if (
            e.target instanceof Element &&
            e.target.closest(".copy,.floating")
          )
            e.currentTarget.querySelector<HTMLButtonElement>(".next")?.focus();
        }
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
      }}
      onTouchCancel={() => (start.current = null)}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const [x, y] = start.current;
        start.current = null;
        const t = e.changedTouches[0],
          dx = t.clientX - x;
        if (Math.abs(dx) > Math.max(48, Math.abs(t.clientY - y) * 1.5))
          move(dx < 0 ? 1 : -1);
      }}
    >
      <div className="visual" key={cat}>
        <Photo
          src={
            "https://images.unsplash.com/photo-" +
            photos[cat] +
            "?w=1600&q=88&fit=crop"
          }
          alt=""
        />
      </div>
      <div aria-live={running ? "off" : "polite"} aria-atomic="true">
        <div className="copy" key={title}>
          <span>
            SPECIAL OFFER • SLIDE {i + 1} OF {count}
          </span>
          <h1>
            {title.startsWith("Ayush ") ? (
              <>
                <em>Ayush</em>
                {title.slice(6)}
              </>
            ) : (
              title
            )}
          </h1>
          <p>{sub}</p>
          <Link href={"/products?category=" + cat}>
            {cta} <ArrowRight size={18} />
          </Link>
        </div>
      </div>
      <div className="floating">
        {slugs.map((s) => (
          <Preview key={s} slug={s} />
        ))}
      </div>
      <button
        className="prev"
        aria-label="Previous slide"
        onClick={() => move(-1)}
      >
        <ChevronLeft />
      </button>
      <button className="next" aria-label="Next slide" onClick={() => move(1)}>
        <ChevronRight />
      </button>
      <div className="dots">
        {data.map(([name], j) => (
          <button
            key={name}
            aria-label={"Slide " + (j + 1) + ": " + name}
            aria-pressed={i === j}
            onClick={() => setIndex(j)}
          />
        ))}
        <button
          className="playback"
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          onClick={() => {
            setPaused(!paused);
            setFocus(false);
          }}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </section>
  );
}
