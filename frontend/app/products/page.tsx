"use client";
import {
  useData,
  Product,
  money,
  Photo,
  useStore,
} from "../../components/store";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
function Results() {
  const q = useSearchParams(),
    router = useRouter();
  const { categories } = useStore();
  const { data, error } = useData<{
    items: Product[];
    total: number;
    page: number;
    limit: number;
  }>("/products?" + q);
  function update(key: string, value: string) {
    const params = new URLSearchParams(q.toString());
    params.delete("page");
    if (value) params.set(key, value);
    else params.delete(key);
    router.push("/products?" + params);
  }
  return (
    <section className="wrap">
      <div className="flex flex-wrap justify-between gap-4">
        <h2>
          {categories.find((c) => c.slug === q.get("category"))?.name ||
            "Today's Deals"}{" "}
          {q.get("search") && "· " + q.get("search")}
        </h2>
        <select
          aria-label="Sort"
          value={q.get("sort") || "deals"}
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="deals">Best offers</option>
          <option value="price_asc">Price low to high</option>
          <option value="price_desc">Price high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>
      <div className="flex items-center flex-wrap gap-5 my-4 bg-white p-4">
        <select
          aria-label="Price range"
          value={q.get("maxPrice") || ""}
          onChange={(e) => update("maxPrice", e.target.value)}
        >
          <option value="">All prices</option>
          {[500, 1000, 2000, 5000, 10000].map((n) => (
            <option key={n} value={n}>
              Up to {money(n)}
            </option>
          ))}
        </select>
        {Object.entries({ inStock: "In stock", model: "360° preview" }).map(
          ([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={q.get(key) === "1"}
                onChange={(e) => update(key, e.target.checked ? "1" : "")}
              />{" "}
              {label}
            </label>
          ),
        )}
        <button
          className="text-teal-800"
          onClick={() => {
            const params = new URLSearchParams(q.toString());
            for (const k of ["page", "maxPrice", "inStock", "model"])
              params.delete(k);
            router.push("/products?" + params);
          }}
        >
          Clear filters
        </button>
        {data && <strong className="ml-auto">{data.total} results</strong>}
      </div>
      {!data ? (
        error || "Loading…"
      ) : (
        <>
          {!data.items.length && "No products found."}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 my-6">
            {data.items.map((p) => (
              <Link className="tile" key={p.id} href={"/products/" + p.slug}>
                <Photo src={p.imageUrl} alt={p.title} />
                <h2>{p.title}</h2>
                <div className="mb-2">
                  {p.stock
                    ? p.model3dType === "photo"
                      ? "Tilt preview"
                      : "360° preview"
                    : "Out of stock"}
                </div>
                ★ {p.rating} ({p.reviewCount})
                <p className="text-black text-xl">
                  {money(p.price)}{" "}
                  <small className="text-red-700">−{p.discountPercent}%</small>
                </p>
              </Link>
            ))}
          </div>
          {data.page > 1 && (
            <button
              className="gold"
              onClick={() => update("page", String(data.page - 1))}
            >
              Previous
            </button>
          )}{" "}
          {data.page * data.limit < data.total && (
            <button
              className="gold"
              onClick={() => update("page", String(data.page + 1))}
            >
              Next
            </button>
          )}
        </>
      )}
    </section>
  );
}
export default function Products() {
  return (
    <Suspense>
      <Results />
    </Suspense>
  );
}
