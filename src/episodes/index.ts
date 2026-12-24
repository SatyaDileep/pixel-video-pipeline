import ep01 from "../data/episodes/ep01-deterministic-vs-probabilistic.json";
import gv01 from "../data/episodes/gv01-paddy-hello.json";
import type { ResolvedEpisode } from "../episode/types";

/**
 * Static episode registry. Every manifest under `src/data/episodes/*.json`
 * is imported here so Remotion bundles it and `Root.tsx` can register a
 * portrait + landscape composition pair for it.
 */
export const EPISODES: ResolvedEpisode[] = [
  ep01 as unknown as ResolvedEpisode,
  gv01 as unknown as ResolvedEpisode,
];

export function getEpisode(slug: string): ResolvedEpisode {
  const found = EPISODES.find((ep) => ep.slug === slug);
  if (!found) {
    throw new Error(`Unknown episode slug "${slug}". Add it to src/episodes/index.ts.`);
  }
  return found;
}
