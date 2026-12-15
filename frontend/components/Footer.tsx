"use client";

import Link from "next/link";
import { ArrowUp, Box, Handshake, Wallet, Headphones } from "lucide-react";
import { Logo } from "./Navbar";
import styles from "./Footer.module.css";

const topic = (name: string) => "/info?topic=" + encodeURIComponent(name);
const groups = [
  {
    title: "Get to know Us",
    icon: Box,
    links: [
      ["About Ayush", topic("About Ayush")],
      ["Today's Deals", "/products"],
      ["Explore in 3D", "/products?model=1&inStock=1"],
    ],
  },
  {
    title: "Make Money with Us",
    icon: Handshake,
    links: [
      ["Sell on Ayush", topic("Sell")],
      ["Become an Affiliate", topic("Become an Affiliate")],
    ],
  },
  {
    title: "Payments Products",
    icon: Wallet,
    links: [
      ["Payment methods", topic("Payment methods")],
      ["Gift Cards", topic("Gift Cards")],
      ["Your Cart", "/cart"],
    ],
  },
  {
    title: "Let US Help You",
    icon: Headphones,
    links: [
      ["Your Account", "/account"],
      ["Your Orders", "/orders"],
      ["Returns & Replacements", topic("Returns & Replacements")],
      ["Customer Service", topic("Customer Service")],
    ],
  },
] as const;

function backToTop() {
  document
    .querySelector<HTMLElement>("header .logo")
    ?.focus({ preventScroll: true });
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <button type="button" className={styles.top} onClick={backToTop}>
        <ArrowUp size={17} aria-hidden /> Back to Top
      </button>
      <div className={styles.columns}>
        {groups.map(({ title, icon: Icon, links }) => (
          <section key={title}>
            <h2>
              <Icon size={19} aria-hidden />
              {title}
            </h2>
            <ul>
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className={styles.brand}>
        <Logo />
        <div className={styles.legal}>
          <Link href={topic("Conditions")}>Conditions of Use</Link>
          <span aria-hidden>•</span>
          <Link href={topic("Privacy")}>Privacy Notice</Link>
          <span aria-hidden>•</span>
          <p>© 2026, Ayush.com, Inc.</p>
        </div>
      </div>
    </footer>
  );
}
