import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-col justify-between gap-3 py-8 text-sm text-muted sm:flex-row">
        <p>
          © {new Date().getFullYear()} {site.fullName}
        </p>
        <a href="#top" className="link">
          Kembali ke atas
        </a>
      </div>
    </footer>
  );
}
