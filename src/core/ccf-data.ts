import { abbrFull } from "../data/generated/ccf-abbr-full";
import { fullUrl } from "../data/generated/ccf-full-url";
import { rankAbbrName } from "../data/generated/ccf-rank-abbr";
import { rankDb } from "../data/generated/ccf-rank-db";
import { rankFullName } from "../data/generated/ccf-rank-full";
import { rankUrl as generatedRankUrl } from "../data/generated/ccf-rank-url";

export type RankValue = "A" | "B" | "C" | "E" | "P" | "none" | "A/B" | "B/C";

export interface CcfData {
  // Generated table directions:
  // rankDb: short dblp path -> canonical dblp path
  // rankFullName/rankAbbrName: canonical dblp path -> display title/abbr
  // fullUrl/abbrFull: normalized title or abbr -> canonical dblp path/title
  rankUrl: Record<string, RankValue>;
  rankDb: Record<string, string>;
  rankFullName: Record<string, string>;
  rankAbbrName: Record<string, string>;
  fullUrl: Record<string, string>;
  abbrFull: Record<string, string>;
}

export const ccfData: CcfData = {
  rankUrl: generatedRankUrl as Record<string, RankValue>,
  rankDb,
  rankFullName,
  rankAbbrName,
  fullUrl,
  abbrFull,
};

export const emptyCcfData: CcfData = {
  rankUrl: {},
  rankDb: {},
  rankFullName: {},
  rankAbbrName: {},
  fullUrl: {},
  abbrFull: {},
};
