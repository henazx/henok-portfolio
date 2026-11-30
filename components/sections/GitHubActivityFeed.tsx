import { fetchPublicRepositories } from "@/lib/server/github-activity";

import { GitHubActivity } from "./GitHubActivity";

/** Server-rendered feed; the browser no longer fetches the public API itself. */
export async function GitHubActivityFeed() {
  const repositories = await fetchPublicRepositories();
  return <GitHubActivity repositories={repositories} />;
}
