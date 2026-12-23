"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

export default function Footer() {
  const isHome = usePathname() === "/";

  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-col justify-between gap-3 py-8 text-sm text-muted sm:flex-row">
        <p>
          © {new Date().getFullYear()} {site.fullName}
        </p>
        <div className="flex flex-wrap items-center gap-6">
          {!isHome && (
            <Link href="/" className="link">
              Kembali ke beranda
            </Link>
          )}
          <a href="#top" className="link">
            Kembali ke atas
          </a>
        </div>
      </div>
    </footer>
  );
}
