"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { githubProfileUrl, site } from "@/lib/site";
import { demoHostname, formatRepoTitle, type GitHubRepo } from "@/lib/github";

// Repo yang punya screenshot sendiri tampil besar di atas, sisanya jadi daftar.
const screenshots: Record<string, string> = {
  "telda-app": "/Telda-cover.png",
  inventori_lab_makn: "/InventarisLab-cover.png",
};

const shot = (name: string) => screenshots[name.toLowerCase()];

function year(iso: string) {
  return new Date(iso).getFullYear();
}

function tagsOf(p: GitHubRepo) {
  return Array.from(new Set([...(p.language ? [p.language] : []), ...p.stack])).slice(0, 4);
}

function Featured({ project, index }: { project: GitHubRepo; index: number }) {
  const src = shot(project.name)!;
  const href = project.homepage ?? project.htmlUrl;
  return (
    <article className="grid gap-6 md:grid-cols-12 md:gap-10" data-reveal>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`frame-3d group block md:col-span-8 ${
          index % 2 ? "frame-3d-alt md:order-2" : ""
        }`}
      >
        <div className="frame-3d-surface relative aspect-[16/9] overflow-hidden rounded-sm border border-line bg-ink-2">
          <Image
            src={src}
            alt={`Tampilan ${formatRepoTitle(project.name)}`}
            fill
            sizes="(min-width: 768px) 60vw, 100vw"
            className="object-cover object-top transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
      </a>
      <div className={`flex flex-col justify-center md:col-span-4 ${index % 2 ? "md:order-1" : ""}`}>
        <p className="kicker">
          {String(index + 1).padStart(2, "0")} · {project.category} · {year(project.pushedAt)}
        </p>
        <h3 className="mt-3 font-display text-4xl leading-none">{formatRepoTitle(project.name)}</h3>
        {project.description && (
          <p className="mt-5 leading-relaxed text-paper/80">{project.description}</p>
        )}
        <p className="mt-5 text-sm text-muted">{tagsOf(project).join(", ")}</p>
        <div className="mt-6 flex gap-6 text-sm">
          {project.homepage && (
            <a className="link" href={project.homepage} target="_blank" rel="noopener noreferrer">
              {demoHostname(project.homepage)}
            </a>
          )}
          <a className="link" href={project.htmlUrl} target="_blank" rel="noopener noreferrer">
            Kode di GitHub
          </a>
        </div>
      </div>
    </article>
  );
}

function Row({ project, index }: { project: GitHubRepo; index: number }) {
  const href = project.homepage ?? project.htmlUrl;
  return (
    <li className="border-t border-line">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-1 bg-ink/60 py-6 transition-[background-color,transform] duration-200 hover:translate-x-1 hover:bg-ink-2 md:grid-cols-[3rem_1.2fr_2fr_auto] md:items-baseline md:gap-x-8 md:px-3"
      >
        <span className="kicker">{String(index + 1).padStart(2, "0")}</span>
        <span className="font-display text-2xl leading-tight transition-colors group-hover:text-lake md:text-3xl">
          {formatRepoTitle(project.name)}
        </span>
        <span className="col-start-2 text-sm leading-relaxed text-muted md:col-start-auto">
          {project.description || "Belum ada deskripsi di repo."}
        </span>
        <span className="col-start-2 text-xs text-muted md:col-start-auto md:text-right">
          {project.homepage ? "Demo" : "GitHub"} · {year(project.pushedAt)}
        </span>
      </a>
    </li>
  );
}

export default function Projects({ mode = "featured" }: { mode?: "featured" | "all" }) {
  const isAll = mode === "all";
  const [repos, setRepos] = useState<GitHubRepo[] | null>(null);
  const [error, setError] = useState(false);
  const profile = githubProfileUrl();

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/github/repos?scope=${mode}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => !cancelled && setRepos(d.repos ?? []))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [mode]);

  const featured = repos?.filter((r) => shot(r.name)) ?? [];
  const rest = repos?.filter((r) => !shot(r.name)) ?? [];

  return (
    <section
      id="proyek"
      className={isAll ? "pb-24 pt-28 md:pb-36 md:pt-36" : "border-t border-line py-24 md:py-36"}
    >
      <div className="wrap">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-6 md:mb-24" data-reveal>
          <div>
            {isAll && (
              <Link href="/" className="kicker link mb-5 inline-block">
                ← Kembali ke beranda
              </Link>
            )}
            {isAll ? (
              <h1 className="font-display text-5xl leading-none md:text-6xl">Semua proyek</h1>
            ) : (
              <h2 className="font-display text-5xl leading-none md:text-6xl">Proyek</h2>
            )}
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted">
            {isAll ? (
              <>
                Seluruh repo publik di GitHub{" "}
                <a className="link" href={profile} target="_blank" rel="noopener noreferrer">
                  @{site.githubUsername}
                </a>
                , diurutkan dari pilihan utama lalu yang terakhir dikerjakan.
              </>
            ) : (
              <>
                Proyek pilihan dari GitHub{" "}
                <a className="link" href={profile} target="_blank" rel="noopener noreferrer">
                  @{site.githubUsername}
                </a>
                .
              </>
            )}
          </p>
        </div>

        {repos === null && !error && (
          <p className="kicker" role="status">
            Mengambil daftar repo dari GitHub...
          </p>
        )}

        {error && (
          <p className="max-w-md leading-relaxed text-muted" role="alert">
            Daftar proyek gagal dimuat dari GitHub. Repo-nya tetap bisa dilihat langsung di{" "}
            <a className="link text-paper" href={profile} target="_blank" rel="noopener noreferrer">
              github.com/{site.githubUsername}
            </a>
            .
          </p>
        )}

        {repos && repos.length === 0 && (
          <p className="text-muted">Belum ada repo publik di akun GitHub ini.</p>
        )}

        {featured.length > 0 && (
          <div className="space-y-24 md:space-y-32">
            {featured.map((p, i) => (
              <Featured key={p.id} project={p} index={i} />
            ))}
          </div>
        )}

        {rest.length > 0 && (
          <div className={featured.length ? "mt-28" : ""}>
            <h3 className="kicker mb-4">{isAll ? "Semua repo lainnya" : "Repo pilihan lainnya"}</h3>
            <ul className="border-b border-line">
              {rest.map((p, i) => (
                <Row key={p.id} project={p} index={featured.length + i} />
              ))}
            </ul>
          </div>
        )}

        {!isAll && repos && repos.length > 0 && (
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4" data-reveal>
            <Link href="/other" className="btn">
              Lihat semua proyek
            </Link>
            <a className="link text-sm text-muted" href={profile} target="_blank" rel="noopener noreferrer">
              Buka GitHub @{site.githubUsername}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
