"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, site, type SectionId } from "@/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [active, setActive] = useState<SectionId | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const els = isHome
      ? navLinks
          .map((l) => document.getElementById(l.id))
          .filter((el): el is HTMLElement => el !== null)
      : [];

    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (!isHome) return;

      // section aktif = yang terakhir sudah melewati 45% tinggi layar
      const line = window.innerHeight * 0.45;
      let current: SectionId | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id as SectionId;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const currentActive: SectionId | null = isHome
    ? active
    : pathname === "/other"
      ? "proyek"
      : null;

  const getHref = (href: string) => (isHome ? href : `/${href}`);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "bg-ink" : ""
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between">
        <Link
          href={isHome ? "#top" : "/"}
          className="font-display text-xl tracking-tight"
          onClick={() => setOpen(false)}
        >
          {site.name}
        </Link>

        <nav aria-label="Navigasi utama" className="hidden sm:block">
          <ul className="flex gap-8 text-sm">
            {navLinks.map((l) => (
              <li key={l.id}>
                <Link
                  href={getHref(l.href)}
                  aria-current={currentActive === l.id ? "true" : undefined}
                  className={`relative py-2 transition-colors hover:text-paper ${
                    currentActive === l.id ? "text-paper" : "text-muted"
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-px bg-lake transition-all duration-300 ${
                      currentActive === l.id ? "w-full" : "w-0"
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="sm:hidden -mr-3 flex min-h-11 items-center px-3 text-sm text-muted"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Tutup" : "Menu"}
        </button>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigasi mobile" className="sm:hidden border-t border-line">
          <ul className="wrap py-4">
            {navLinks.map((l) => (
              <li key={l.id}>
                <Link
                  href={getHref(l.href)}
                  onClick={() => setOpen(false)}
                  className="block py-3 font-display text-3xl"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
