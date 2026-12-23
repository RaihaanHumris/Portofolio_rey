import GridScene from "./GridScene";
import { site } from "@/lib/site";

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <GridScene />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/65 to-transparent md:w-[68%] md:via-ink/40" />
        <div className="absolute inset-y-0 right-0 w-[16%] bg-gradient-to-l from-ink to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-ink to-transparent" />
        {/* mobile: teks menempati bagian bawah, jadi bidang grid di area itu diredam */}
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-ink via-ink/92 to-transparent md:hidden" />
      </div>

      <div className="wrap relative flex flex-1 flex-col justify-end pb-10 pt-24 md:justify-center md:pb-24 md:pt-28">
        <p className="kicker mb-4 md:mb-6">
          {site.role} · {site.location}
        </p>
        <h1 className="font-display text-[clamp(3.5rem,11vw,9.5rem)] leading-[0.9] tracking-[-0.02em]">
          Raihaan
          <br />
          <em className="text-paper/70">Humris</em>
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed text-paper/85 sm:text-lg md:mt-8">
          Saya membuat website dan aplikasi web, dari tampilan sampai database-nya. Sekarang masih
          sekolah di {site.school}, jurusan {site.major}.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-10">
          <a href="#proyek" className="btn">
            Lihat proyek
          </a>
          <a href="#kontak" className="link inline-flex min-h-11 items-center text-sm">
            Kirim pesan
          </a>
        </div>
      </div>
    </section>
  );
}
