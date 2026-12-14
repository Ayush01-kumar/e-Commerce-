"use client";
import Link from "next/link";
import { Logo } from "./Navbar";
export default function Footer() {
  return (
    <footer>
      <button
        className="w-full bg-[#37475a] py-4"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        Back to Top
      </button>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto p-10">
        {[
          ["Get to know Us", "About Ayush", "Customer Service"],
          ["Make Money with Us", "Sell", "Become an Affiliate"],
          ["Payments Products", "Payment methods", "Gift Cards"],
          [
            "Let US Help You",
            "Your Account",
            "Your Orders",
            "Returns & Replacements",
          ],
        ].map(([title, ...links]) => (
          <div key={title}>
            <strong>{title}</strong>
            {links.map((x) => (
              <Link
                className="block mt-2 text-gray-300"
                key={x}
                href={
                  x === "Your Account"
                    ? "/account"
                    : x === "Your Orders"
                      ? "/orders"
                      : "/info?topic=" + encodeURIComponent(x)
                }
              >
                {x}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="bg-[#131921] p-6 text-center">
        <Logo />
        <p>
          <Link href="/info?topic=Conditions">Conditions of Use</Link> •{" "}
          <Link href="/info?topic=Privacy">Privacy Notice</Link> • © 2026,
          Ayush.com, Inc.
        </p>
      </div>
    </footer>
  );
}
