import "server-only";

import type { PublicRepository } from "@/types";

const USERNAME = "henazx";
const API_URL = `https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=4`;
const TIMEOUT_MS = 10_000;
const REVALIDATE_SECONDS = 3600;

export const REPOSITORY_CACHE_HEADER =
  "public, s-maxage=3600, stale-while-revalidate=86400";

function asRepository(value: unknown): PublicRepository | null {
  if (!value || typeof value !== "object") return null;
  const repo = value as Record<string, unknown>;
  if (
    typeof repo.id !== "number" ||
    typeof repo.name !== "string" ||
    typeof repo.html_url !== "string" ||
    typeof repo.updated_at !== "string" ||
    repo.private === true
  ) {
    return null;
  }

  return {
    id: repo.id,
    name: repo.name,
    description:
      typeof repo.description === "string" ? repo.description : null,
    href: repo.html_url,
    language: typeof repo.language === "string" ? repo.language : null,
    updatedAt: repo.updated_at,
    stars: typeof repo.stargazers_count === "number" ? repo.stargazers_count : 0,
    fork: repo.fork === true,
  };
}

/**
 * Returns validated public repositories, or `null` when GitHub is unavailable.
 * The null result lets callers show a stable failure state instead of an endless
 * client-side spinner. No token is used or exposed.
 */
export async function fetchPublicRepositories(): Promise<PublicRepository[] | null> {
  try {
    const response = await fetch(API_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`GitHub responded with ${response.status}.`);
    }

    const payload: unknown = await response.json();
    return Array.isArray(payload)
      ? payload
          .map(asRepository)
          .filter((repo): repo is PublicRepository => repo !== null)
          .slice(0, 3)
      : [];
  } catch (error) {
    console.error(
      "Public GitHub request failed",
      error instanceof Error ? error.message : "unknown error",
    );
    return null;
  }
}
