import type { Metadata } from "next";
import FuturisticBackground from "@/components/FuturisticBackground";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "All Projects",
  description: "Seluruh proyek dan repositori publik Raihaan Humris dari GitHub.",
};

export default function OtherProjectsPage() {
  return (
    <>
      <FuturisticBackground />
      <Navbar />
      <div className="relative z-[1] min-h-screen flex flex-col">
        <main className="flex-1">
          <Projects mode="all" />
        </main>
        <Footer />
      </div>
    </>
  );
}
