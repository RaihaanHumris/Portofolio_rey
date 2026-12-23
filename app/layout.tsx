import type { Metadata } from "next";
import localFont from "next/font/local";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

// Font disimpan di repo supaya build tidak bergantung pada akses Google Fonts.
const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  variable: "--font-manrope",
  weight: "400 700",
  display: "swap",
});

const instrument = localFont({
  src: [
    { path: "./fonts/instrument-serif-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic-latin.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
});

const url = "https://www.raihaanhumris.my.id";
const description =
  "Portofolio Raihaan Humris, web developer dari Ende, NTT. Proyek website dan aplikasi web dengan Laravel dan Next.js.";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: {
    default: "Raihaan Humris, web developer",
    template: "%s | Raihaan Humris",
  },
  description,
  keywords: ["Raihaan Humris", "Web Developer", "Fullstack", "Next.js", "Laravel", "Ende", "NTT", "Portofolio"],
  authors: [{ name: "Raihaan Humris" }],
  creator: "Raihaan Humris",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url,
    title: "Raihaan Humris, web developer",
    description,
    siteName: "Raihaan Humris",
    images: [{ url: "/about.jpg", width: 1200, height: 630, alt: "Raihaan Humris" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Raihaan Humris, web developer",
    description,
    images: ["/about.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${url}/#person`,
      name: "Raihaan Humris",
      alternateName: "Muhammad Raihaan Humris",
      jobTitle: "Web Developer",
      url,
      image: {
        "@type": "ImageObject",
        "@id": `${url}/#personimage`,
        url: `${url}/about.jpg`,
        caption: "Muhammad Raihaan Humris",
        inLanguage: "id-ID",
      },
      sameAs: [
        "https://github.com/RaihaanHumris",
        "https://linkedin.com/in/raihaanhumris",
        "https://instagram.com/reyhanhumris",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${url}/#website`,
      url,
      name: "Raihaan Humris",
      description,
      publisher: { "@id": `${url}/#person` },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${manrope.variable} ${instrument.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="relative min-h-screen">
        <div className="page-grid-bg" aria-hidden="true" />
        <SmoothScroll />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
