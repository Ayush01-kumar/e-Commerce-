"use client";
import { useStore } from "../../components/store";
import Link from "next/link";
export default function Account() {
  const { user, ready } = useStore();
  return (
    <div className="panel">
      {user ? (
        <>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
          <Link href="/orders">Your orders</Link>
          <Link href="/cart">Review cart</Link>
          <button
            className="gold"
            onClick={() => {
              sessionStorage.removeItem("token");
              sessionStorage.removeItem("buy");
              location.assign("/");
            }}
          >
            Sign out
          </button>
        </>
      ) : ready ? (
        <Link href="/login">Sign in</Link>
      ) : (
        "Loading…"
      )}
    </div>
  );
}
