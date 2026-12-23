import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Semua Proyek",
  description: "Seluruh proyek dan repositori publik Raihaan Humris dari GitHub.",
};

export default function OtherProjectsPage() {
  return (
    <>
      <Navbar />
      <main id="top" className="min-h-[calc(100vh-5rem)]">
        <Projects mode="all" />
      </main>
      <Footer />
    </>
  );
}
