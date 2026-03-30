import type { fetchRankLookup } from "../core/dblp-api";

export type RankFetcher = typeof fetchRankLookup;

export type SiteAdapterContext = {
  version: string;
  fetchRank: RankFetcher;
};

export interface SiteAdapter {
  readonly id: string;
  matches(location: Location): boolean;
  run(context: SiteAdapterContext): void;
}
