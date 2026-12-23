import Image from "next/image";
import { site, stack } from "@/lib/site";

export default function About() {
  return (
    <section id="tentang" className="border-t border-line py-24 md:py-36">
      <div className="wrap grid gap-14 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-4" data-reveal>
          <figure className="w-full max-w-[17rem]">
            <div className="frame-3d">
              <div className="frame-3d-surface relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-line bg-ink-2">
                <Image
                  src="/about.jpg"
                  alt={`Foto ${site.fullName}`}
                  fill
                  sizes="(min-width: 768px) 30vw, 90vw"
                  className="object-cover grayscale transition duration-700 hover:grayscale-0"
                />
              </div>
            </div>
            <figcaption className="mt-5 text-sm text-muted">
              {site.fullName}, {site.location}
            </figcaption>
          </figure>
        </div>

        <div className="md:col-span-7 md:col-start-6">
          <h2 className="font-display text-5xl leading-none md:text-6xl" data-reveal>
            Tentang
          </h2>

          <div className="mt-10 space-y-5 text-lg leading-relaxed text-paper/85" data-reveal>
            <p>
              Nama saya {site.fullName}. Saya tinggal di Ende dan sekolah di {site.school}, jurusan{" "}
              {site.major}.
            </p>
            <p>
              Sehari-hari saya paling sering pakai Laravel untuk backend dan Next.js untuk frontend.
              Bagian yang paling saya nikmati adalah saat rancangan di kertas berubah jadi aplikasi
              yang bisa dipakai, seperti sistem inventaris lab dan aplikasi antrean digital.
            </p>
          </div>

          <dl className="mt-14 grid gap-8 border-t border-line pt-8 sm:grid-cols-2" data-reveal>
            {Object.entries(stack).map(([group, items]) => (
              <div key={group}>
                <dt className="kicker mb-3">{group}</dt>
                <dd className="leading-loose">{items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
