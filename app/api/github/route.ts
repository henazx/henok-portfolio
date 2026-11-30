import { NextResponse } from "next/server";

import {
  fetchPublicRepositories,
  REPOSITORY_CACHE_HEADER,
} from "@/lib/server/github-activity";

/**
 * Public, read-only GitHub proxy. No token is used or exposed; responses are
 * cached for an hour so the unauthenticated API limit is not burned on every
 * page view.
 */
export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET() {
  const repositories = await fetchPublicRepositories();

  if (repositories === null) {
    // A blocked network or rate limit must never break the portfolio page.
    return NextResponse.json(
      { ok: false, repositories: [] },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { ok: true, repositories },
    { headers: { "Cache-Control": REPOSITORY_CACHE_HEADER } },
  );
}
