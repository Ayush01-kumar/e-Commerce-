"use client";
import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from "react";
export type Category = {
  name: string;
  slug: string;
  imageUrl: string;
  badgeText: string;
};
export type Product = Category & {
  id: string;
  title: string;
  description: string;
  category: Category;
  price: number;
  mrp: number;
  discountPercent: number;
  stock: number;
  rating: number;
  reviewCount: number;
  colors: { name: string; hex: string }[];
  model3dType: string;
};
export type Item = {
  id: string;
  product: Product;
  quantity: number;
  selectedColor: string;
  productId: string;
};
type User = { name: string; email: string };
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const token = sessionStorage.token;
  const r = await fetch(
    (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api") + path,
    {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    },
  );
  const data = await r.json();
  if (!r.ok) {
    if (r.status === 401 && token) {
      sessionStorage.removeItem("token");
      location.assign("/login");
    }
    throw Error(data.error || "Request failed");
  }
  return data;
}
export function useData<T>(path: string) {
  const [result, set] = useState<{ path: string; data?: T; error?: string }>();
  useEffect(() => {
    let active = true;
    if (path)
      api<T>(path)
        .then((data) => active && set({ path, data }))
        .catch((e) => active && set({ path, error: e.message }));
    return () => {
      active = false;
    };
  }, [path]);
  return result?.path === path ? result : { path };
}
function useShop() {
  const [user, setUser] = useState<User>();
  const [cart, setCart] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  const [error, warn] = useState("");
  const categories = useData<Category[]>("/categories");
  useEffect(() => {
    if (sessionStorage.token)
      Promise.all([api<User>("/auth/me"), api<Item[]>("/cart")])
        .then(([u, c]) => {
          setUser(u);
          setCart(c);
          setReady(true);
        })
        .catch((e) => warn(e.message));
    else {
      setCart(JSON.parse(localStorage.guest || "[]"));
      setReady(true);
    }
  }, []);
  async function login(register: boolean, body: unknown) {
    const { user, token } = await api<{ user: User; token: string }>(
      register ? "/auth/register" : "/auth/login",
      "POST",
      body,
    );
    sessionStorage.token = token;
    try {
      const merged = cart.length
        ? await api<Item[]>(
            "/cart",
            "POST",
            cart.map(({ productId, quantity, selectedColor }) => ({
              productId,
              quantity,
              selectedColor,
            })),
          )
        : await api<Item[]>("/cart");
      localStorage.removeItem("guest");
      setUser(user);
      setCart(merged);
    } catch (e) {
      sessionStorage.removeItem("token");
      throw e;
    }
  }
  async function change(item: Item, n?: number) {
    if (!ready) return;
    if (user) {
      setCart(
        await api<Item[]>(
          "/cart" + (n === undefined ? "" : "/" + item.id),
          n === undefined ? "POST" : n ? "PATCH" : "DELETE",
          n === undefined
            ? {
                productId: item.productId,
                selectedColor: item.selectedColor,
                quantity: 1,
              }
            : { quantity: n },
        ),
      );
    } else {
      const old = cart.find((x) => x.id === item.id);
      const quantity = n ?? (old?.quantity || 0) + 1;
      if (quantity > Math.min(99, item.product.stock))
        throw Error("Stock limit reached");
      const next = old
        ? cart
            .map((x) => (x.id === item.id ? { ...item, quantity } : x))
            .filter((x) => x.quantity)
        : [...cart, item];
      localStorage.guest = JSON.stringify(next);
      setCart(next);
    }
  }
  return {
    user,
    cart,
    setCart,
    ready,
    change,
    login,
    categories: categories.data || [],
    error: error || categories.error,
    warn,
  };
}
const Store = createContext<ReturnType<typeof useShop> | null>(null);
export const useStore = () => useContext(Store)!;
export function Provider({ children }: { children: ReactNode }) {
  const value = useShop();
  return (
    <Store.Provider value={value}>
      {value.error && (
        <div role="alert">
          {value.error} · Check the API connection or reload.
        </div>
      )}
      {children}
    </Store.Provider>
  );
}
export function Photo({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      onError={(e) => {
        e.currentTarget.onerror = null;
        if (!e.currentTarget.src.endsWith("/fallback.svg"))
          e.currentTarget.src = "/fallback.svg";
      }}
    />
  );
}
