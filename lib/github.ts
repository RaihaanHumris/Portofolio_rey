import { site } from "@/lib/site";

export type GitHubRepo = {
  id: number;
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  category: ProjectCategory;
  topics: string[];
  stack: string[];
  stars: number;
  forks: number;
  pushedAt: string;
};

export type ProjectCategory = "Frontend" | "Backend" | "Fullstack" | "Lainnya";

/** Daftar sementara repositori yang ditampilkan di halaman utama bagian Proyek (case-insensitive) */
export const VISIBLE_PROJECT_REPOS = [
  "raizestream",
  "nur-art-shop_lb",
  "reytype",
  "telda-app",
  "inventori_lab_makn",
] as const;

export type ProjectScope = "featured" | "all";

type GitHubApiRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
  default_branch: string;
};

export function getGitHubUsername() {
  return process.env.GITHUB_USERNAME?.trim() || site.githubUsername;
}

const BOILERPLATE_README = [
  "this is a next.js project bootstrapped with",
  "bootstrapped with create-next-app",
  "look at the next.js github repository",
];

const GENERIC_DESCRIPTIONS = ["proyek web di github.", "no description provided."];

/**
 * Deskripsi repo ditulis pemiliknya sendiri dan sering berisi markup mentah
 * atau kredensial demo. Bersihkan sebelum tampil di halaman publik.
 */
export function cleanDescription(input: string | null | undefined): string {
  if (!input) return "";

  let text = input
    // markdown link -> teksnya saja
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // kode inline dan penekanan
    .replace(/[`*_~]+/g, "")
    // heading / bullet di awal baris
    .replace(/^\s*[#>-]+\s*/gm, "")
    // html
    .replace(/<[^>]+>/g, "")
    // emoji dan simbol dekoratif
    .replace(
      /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu,
      ""
    )
    // tanda kutip pembungkus
    .replace(/^["'“”]+|["'“”]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // kalau deskripsi menyebut akun demo, potong dari situ: jangan tampilkan kredensial
  const hint = /(akun\s+demo(nya)?|demo\s+account|akun\s+uji|login\s+demo|kredensial|credentials)/i.exec(text);
  if (hint) {
    text = text.slice(0, hint.index).replace(/[\s,;:.·-]+$/, "");
  }

  // sisa kredensial lain: "pass = password", "password: 12345", dst.
  text = text
    .replace(/\b(pass(word)?|pwd|sandi|pin)\s*[:=]\s*\S+/gi, "")
    .replace(/\b(admin|user(name)?)\s*[:=]\s*[\w.@-]+\s*(?=(pass|pwd|sandi))/gi, "")
    .replace(/\b(email|user)\s*[:=]\s*[\w.+-]+@[\w.-]+/gi, "")
    .replace(/\b(pass(word)?|pwd|sandi)\b\s*[:=]?\s*$/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,.;:-]+|[\s,.;:-]+$/g, "")
    .trim();

  const lower = text.toLowerCase();
  if (!text || GENERIC_DESCRIPTIONS.includes(lower)) return "";
  if (BOILERPLATE_README.some((p) => lower.includes(p))) return "";

  return text;
}

export function formatRepoTitle(name: string) {
  return name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Hanya URL http(s) valid — dipakai sebagai live demo di GitHub Homepage field */
export function normalizeLiveDemoUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;

  const trimmed = url.trim();
  if (trimmed === "#") return null;

  try {
    const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function demoHostname(homepage: string) {
  try {
    return new URL(homepage).hostname.replace(/^www\./, "");
  } catch {
    return homepage;
  }
}

function inferProjectCategory(language: string | null, stack: string[], description: string): ProjectCategory {
  const frontendStack = [
    "react",
    "next.js",
    "vue",
    "svelte",
    "angular",
    "tailwind css",
    "bootstrap",
    "three.js",
    "vite",
    "framer motion",
  ];
  const backendStack = ["express", "prisma"];
  const normalizedStack = stack.map((item) => item.toLowerCase());
  const normalizedLanguage = language?.toLowerCase() ?? "";
  const normalizedDescription = description.toLowerCase();
  const hasBackendStack = backendStack.some((item) => normalizedStack.includes(item));
  const hasBackendLanguage = ["php", "python", "go", "java", "ruby", "rust", "c#"].includes(normalizedLanguage);
  const hasFrontendFramework = frontendStack.some((item) => normalizedStack.includes(item));
  const hasFrontendLanguage = ["html", "css", "javascript", "typescript", "blade", "kotlin"].includes(normalizedLanguage);

  const hasFrontend =
    hasFrontendFramework ||
    (hasFrontendLanguage && !hasBackendStack && !hasBackendLanguage);
  const hasBackend =
    hasBackendStack ||
    hasBackendLanguage ||
    /\b(backend|back-end|api|server)\b/.test(normalizedDescription);

  if (normalizedStack.includes("next.js") || normalizedLanguage === "blade") return "Fullstack";
  if (hasFrontend && hasBackend) return "Fullstack";
  if (hasFrontend) return "Frontend";
  if (hasBackend) return "Backend";
  return "Lainnya";
}

export async function fetchGitHubRepos(
  limit = 100,
  scope: ProjectScope = "all"
): Promise<GitHubRepo[]> {
  const username = getGitHubUsername();
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "reydev-portfolio",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100&type=owner`,
    { headers, next: { revalidate: 600 } }
  );

  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}`);
  }

  const data = (await res.json()) as GitHubApiRepo[];
  const featuredRepoOrder = new Map<string, number>(
    VISIBLE_PROJECT_REPOS.map((name, index) => [name.toLowerCase(), index])
  );

  const validRepos = data
    .filter((repo) => {
      if (repo.fork || repo.archived || repo.private) return false;
      if (scope === "featured") {
        return featuredRepoOrder.has(repo.name.toLowerCase());
      }
      return true;
    })
    .sort((a, b) => {
      const orderA = featuredRepoOrder.get(a.name.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
      const orderB = featuredRepoOrder.get(b.name.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime();
    })
    .map((repo) => {
      const homepage = normalizeLiveDemoUrl(repo.homepage);
      return { repo, homepage };
    })
    .slice(0, limit);

  const repos = await Promise.all(
    validRepos.map(async ({ repo, homepage }) => {
      const stack: string[] = [];
      const githubDescription = repo.description?.trim();
      let description = githubDescription ?? "";

      try {
        const pkgRes = await fetch(
          `https://raw.githubusercontent.com/${username}/${repo.name}/${repo.default_branch}/package.json`
        );

        if (pkgRes.ok) {
          const pkg = await pkgRes.json();
          const deps = { ...pkg.dependencies, ...pkg.devDependencies };
          if (deps['react']) stack.push('React');
          if (deps['next']) stack.push('Next.js');
          if (deps['vue']) stack.push('Vue');
          if (deps['svelte']) stack.push('Svelte');
          if (deps['@angular/core']) stack.push('Angular');
          if (deps['tailwindcss']) stack.push('Tailwind CSS');
          if (deps['typescript']) stack.push('TypeScript');
          if (deps['express']) stack.push('Express');
          if (deps['prisma']) stack.push('Prisma');
          if (deps['vite']) stack.push('Vite');
          if (deps['bootstrap']) stack.push('Bootstrap');
          if (deps['framer-motion']) stack.push('Framer Motion');
          if (deps['three']) stack.push('Three.js');
        }

        if (!githubDescription) {
          const readmeRes = await fetch(
            `https://raw.githubusercontent.com/${username}/${repo.name}/${repo.default_branch}/README.md`
          );
          if (readmeRes.ok) {
            const readme = await readmeRes.text();
            const lines = readme.split('\n');
            for (const line of lines) {
              const t = line.trim();
              // find the first readable paragraph that is not a heading, image, or link-only
              if (t && !t.startsWith('#') && !t.startsWith('[') && !t.startsWith('<') && !t.startsWith('!') && !t.startsWith('=')) {
                if (t.length > 30) { // sufficiently long to be a description
                  description = t.length > 200 ? t.slice(0, 197) + '...' : t;
                  break;
                }
              }
            }
          }
        }
      } catch {
        // repo tanpa package.json atau README bisa diabaikan
      }

      return {
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: cleanDescription(description),
        htmlUrl: repo.html_url,
        homepage,
        language: repo.language,
        category: inferProjectCategory(repo.language, stack, description),
        topics: (repo.topics ?? []).slice(0, 4),
        stack,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        pushedAt: repo.pushed_at,
      };
    })
  );

  return repos;
}
