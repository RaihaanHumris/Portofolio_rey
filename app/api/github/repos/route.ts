import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubRepos, getGitHubUsername, type ProjectScope } from "@/lib/github";
import { githubProfileUrl, site } from "@/lib/site";

export async function GET(request: NextRequest) {
  const scopeParam = request.nextUrl.searchParams.get("scope");
  const scope: ProjectScope = scopeParam === "featured" ? "featured" : "all";

  try {
    const repos = await fetchGitHubRepos(100, scope);
    return NextResponse.json(
      {
        username: getGitHubUsername(),
        displayName: site.githubName,
        profileUrl: githubProfileUrl(getGitHubUsername()),
        scope,
        repos,
        fetchedAt: new Date().toISOString(),
      },
    );
  } catch (error) {
    console.error("GitHub repos error:", error);
    return NextResponse.json(
      {
        error: "Gagal memuat repositori GitHub.",
        username: getGitHubUsername(),
        profileUrl: githubProfileUrl(getGitHubUsername()),
      },
      { status: 502 }
    );
  }
}
