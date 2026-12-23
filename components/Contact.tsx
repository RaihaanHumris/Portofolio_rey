"use client";

import { useState } from "react";
import { githubProfileUrl, site } from "@/lib/site";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", summary: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.url) throw new Error();
      window.open(data.url, "_blank", "noopener");
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <section id="kontak" className="border-t border-line py-24 md:py-36">
      <div className="wrap grid gap-10 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5" data-reveal>
          <h2 className="font-display text-5xl leading-[0.95] md:text-7xl">
            Ada yang
            <br />
            mau dibuat?
          </h2>
          <p className="mt-8 max-w-sm leading-relaxed text-paper/85">
            Ceritakan sedikit soal proyeknya. Formulir ini membuka WhatsApp dengan pesan yang sudah
            terisi, jadi tinggal tekan kirim.
          </p>

          <ul className="mt-6 text-sm md:mt-8">
            {[
              { label: site.email, href: `mailto:${site.email}`, external: false },
              { label: "WhatsApp", href: `https://wa.me/${site.whatsapp}`, external: true },
              { label: "GitHub", href: githubProfileUrl(), external: true },
              { label: "LinkedIn", href: site.linkedin, external: true },
            ].map((l) => (
              <li key={l.label}>
                <a
                  className="link inline-block py-2.5"
                  href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="panel-3d space-y-6 p-6 sm:p-8 md:col-span-6 md:col-start-7" data-reveal>
          <label className="block">
            <span className="kicker block">Nama</span>
            <input className="field" type="text" required autoComplete="name" placeholder="Nama Anda" value={form.name} onChange={set("name")} />
          </label>
          <label className="block">
            <span className="kicker block">Email</span>
            <input className="field" type="email" required autoComplete="email" placeholder="email@contoh.com" value={form.email} onChange={set("email")} />
          </label>
          <label className="block">
            <span className="kicker block">Pesan</span>
            <textarea className="field min-h-32 resize-none" required rows={4} placeholder="Website apa yang Anda butuhkan, dan kapan targetnya?" value={form.summary} onChange={set("summary")} />
          </label>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <button type="submit" disabled={status === "sending"} className="btn disabled:opacity-50">
              {status === "sending" ? "Menyiapkan pesan..." : "Lanjut ke WhatsApp"}
            </button>
            {status === "error" && (
              <p className="text-sm text-muted" role="alert">
                Pesan gagal disiapkan. Coba lagi, atau email langsung ke {site.email}.
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
