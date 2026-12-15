"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Clock, Search } from "lucide-react";
import { useStore, useData, Product, Photo, money } from "./store";

export default function ProductSearch() {
  const { categories, user } = useStore();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [query, type] = useState("");
  const [category, select] = useState("");
  const [open, show] = useState(false);
  const [active, highlight] = useState(-1);
  const [history, remember] = useState<string[]>([]);
  const [pending, setPending] = useState("");
  const key = "ayush.search." + (user?.email || "guest");
  const term = query.trim();
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      remember(
        Array.isArray(saved)
          ? saved.filter((v) => typeof v === "string").slice(0, 5)
          : [],
      );
    } catch {
      remember([]);
    }
  }, [key]);
  function save(values: string[]) {
    remember(values);
    try {
      localStorage.setItem(key, JSON.stringify(values));
    } catch {
      /* Keep history in memory when storage is disabled. */
    }
  }
  const path =
    open && term
      ? "/products?" +
        new URLSearchParams({ search: term, category, limit: "5" })
      : "";
  useEffect(() => {
    const timer = setTimeout(() => setPending(path), 220);
    return () => clearTimeout(timer);
  }, [path]);
  const { data, error } = useData<{ items: Product[] }>(
    path === pending ? path : "",
  );
  const options: (Product | string)[] = term ? data?.items || [] : history;
  const expanded = open && Boolean(term || history.length);
  function close() {
    show(false);
    highlight(-1);
  }
  function choose(option?: Product | string) {
    const value = typeof option === "string" ? option : term;
    if (value)
      save(
        [
          value,
          ...history.filter((v) => v.toLowerCase() !== value.toLowerCase()),
        ].slice(0, 5),
      );
    close();
    input.current?.blur();
    type(value);
    router.push(
      option && typeof option !== "string"
        ? "/products/" + encodeURIComponent(option.slug)
        : "/products?" + new URLSearchParams({ category, search: value }),
    );
  }
  return (
    <div
      className="searchBox"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          close();
          input.current?.blur();
        }
      }}
    >
      <form
        role="search"
        action="/products"
        onSubmit={(e) => {
          e.preventDefault();
          choose(options[active]);
        }}
      >
        <select
          aria-label="Category"
          name="category"
          value={category}
          onChange={(e) => {
            select(e.target.value);
            highlight(-1);
            input.current?.focus();
          }}
        >
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.slug === "beauty"
                ? "Beauty"
                : c.slug === "toys"
                  ? "Toys"
                  : c.name}
            </option>
          ))}
        </select>
        <input
          ref={input}
          role="combobox"
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? "matches" : undefined}
          aria-activedescendant={
            expanded && options[active] ? "match-" + active : undefined
          }
          autoComplete="off"
          name="search"
          maxLength={100}
          placeholder="Search products"
          value={query}
          onFocus={() => show(true)}
          onChange={(e) => {
            type(e.target.value);
            highlight(-1);
            show(true);
          }}
          onKeyDown={(e) => {
            if (!["ArrowUp", "ArrowDown"].includes(e.key) || !options.length)
              return;
            e.preventDefault();
            const next =
              e.key === "ArrowDown"
                ? (active + 1) % options.length
                : active <= 0
                  ? options.length - 1
                  : active - 1;
            highlight(next);
            document
              .getElementById("match-" + next)
              ?.scrollIntoView({ block: "nearest" });
          }}
        />
        <button aria-label="Search">
          <Search />
        </button>
      </form>
      {expanded && (
        <div className="matches">
          <div className="flex justify-between items-center px-4 py-3 text-sm">
            {term ? "Product matches" : "Recent searches"}
            {!term && (
              <button
                type="button"
                className="text-teal-800"
                onClick={() => {
                  save([]);
                  close();
                }}
              >
                Clear history
              </button>
            )}
          </div>
          <ul role="listbox" id="matches" aria-label="Search suggestions">
            {options.map((o, i) => (
              <li
                key={typeof o === "string" ? o : o.id}
                id={"match-" + i}
                role="option"
                aria-selected={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
              >
                {typeof o === "string" ? (
                  <>
                    <Clock size={18} />
                    {o}
                  </>
                ) : (
                  <>
                    <Photo src={o.imageUrl} alt="" />
                    <span>{o.title}</span>
                    <strong className="ml-auto">{money(o.price)}</strong>
                  </>
                )}
              </li>
            ))}
          </ul>
          {!options.length && (
            <p role="status" className="px-4 pb-4 font-normal">
              {error
                ? "Suggestions unavailable"
                : data
                  ? "No matches. Try another product or category."
                  : "Searching…"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
