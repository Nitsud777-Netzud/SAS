"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navigation = [
  { label: "HOME", href: "/#top", key: "home" },
  { label: "VOLUNTEER", href: "/volunteer", key: "volunteer" },
  { label: "UPDATES", href: "/#updates", key: "updates" },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 761px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [menuOpen]);

  const isCurrent = (key: string) => {
    if (key === "volunteer") return (pathname ?? "").startsWith("/volunteer");
    return key === "home" && pathname === "/";
  };

  return (
    <>
      <header className="site-header container">
        <Link href="/#top" className="wordmark" aria-label="Students Against Surveillance home">S.A.S.</Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link key={item.key} className={item.key === "volunteer" ? "nav-volunteer" : undefined} href={item.href} aria-current={isCurrent(item.key) ? "page" : undefined}>{item.label}</Link>
          ))}
        </nav>
        <button
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >{menuOpen ? "CLOSE" : "MENU"}</button>
      </header>
      <nav id="mobile-navigation" className={`mobile-nav ${menuOpen ? "is-open" : ""}`} aria-label="Mobile navigation" hidden={!menuOpen}>
        {navigation.map((item) => (
          <Link key={item.key} className={item.key === "volunteer" ? "nav-volunteer" : undefined} href={item.href} aria-current={isCurrent(item.key) ? "page" : undefined} onClick={() => setMenuOpen(false)}>
            {item.label}<span aria-hidden="true">→</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
