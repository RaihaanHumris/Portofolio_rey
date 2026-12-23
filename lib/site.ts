export const site = {
  name: "Raihaan Humris",
  fullName: "Muhammad Raihaan Humris",
  brand: "ReyDev",
  role: "Web developer",
  location: "Ende, Flores",
  school: "MAKN Ende",
  major: "Pengembangan Perangkat Lunak dan Gim",
  email: "raihaanhumris@gmail.com",
  whatsapp: "628233934478",
  githubName: "Muhammad Raihaan Humris",
  /** @handle GitHub. Bisa ditimpa lewat .env: GITHUB_USERNAME=handle_anda */
  githubUsername: "RaihaanHumris",
  linkedin: "https://linkedin.com/in/raihaanhumris",
  instagram: "https://instagram.com/reyhanhumris",
} as const;

export function githubProfileUrl(username: string = site.githubUsername) {
  return `https://github.com/${username}`;
}

export const navLinks = [
  { id: "tentang", label: "Tentang", href: "#tentang" },
  { id: "proyek", label: "Proyek", href: "#proyek" },
  { id: "kontak", label: "Kontak", href: "#kontak" },
] as const;

export type SectionId = (typeof navLinks)[number]["id"];

export const stack = {
  "Bahasa dan framework": ["HTML", "CSS", "JavaScript", "TypeScript", "PHP", "Laravel", "Next.js", "Node.js"],
  "Alat dan database": ["MySQL", "Tailwind CSS", "Git", "WordPress"],
} as const;
