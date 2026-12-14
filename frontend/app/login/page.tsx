"use client";
import { useStore } from "../../components/store";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Login() {
  const { login, ready, user } = useStore();
  const [reg, set] = useState(false),
    [busy, lock] = useState(false),
    [msg, say] = useState("");
  const router = useRouter();
  if (user) return <a href="/account">View account</a>;
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        lock(true);
        try {
          await login(reg, Object.fromEntries(new FormData(e.currentTarget)));
          const next = new URLSearchParams(location.search).get("next");
          router.replace(
            next === "buy"
              ? "/checkout?buy=1"
              : next === "checkout"
                ? "/checkout"
                : next === "orders"
                  ? "/orders"
                  : "/account",
          );
        } catch (e) {
          say((e as Error).message);
          lock(false);
        }
      }}
    >
      <h1>{reg ? "Create account" : "Sign in"}</h1>
      {reg && (
        <input required name="name" placeholder="Full name" minLength={2} />
      )}
      <input required type="email" name="email" placeholder="Email" />
      <input
        required
        type="password"
        name="password"
        minLength={8}
        placeholder="Password (8+ characters)"
      />
      <button disabled={busy || !ready} className="gold">
        Continue
      </button>
      <button type="button" onClick={() => set(!reg)}>
        {reg ? "Sign in instead" : "Create your Ayush account"}
      </button>
      <p role="alert">{msg}</p>
    </form>
  );
}
