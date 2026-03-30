import { CcfData, ccfData as generatedCcfData } from "./ccf-data";

export type RankLookupType = "url" | "abbr" | "meeting" | "publication";

export interface RankInfo {
  ranks: string[];
  info: string;
}

const pacmPlConferenceMap: Record<string, string> = {
  oopsla: "/conf/oopsla/oopsla",
  oopsla1: "/conf/oopsla/oopsla",
  oopsla2: "/conf/oopsla/oopsla",
  popl: "/conf/popl/popl",
  pldi: "/conf/pldi/pldi",
  icfp: "/conf/icfp/icfp",
};

function cloneCcfData(source: CcfData): CcfData {
  return {
    rankUrl: { ...source.rankUrl },
    rankDb: { ...source.rankDb },
    rankFullName: { ...source.rankFullName },
    rankAbbrName: { ...source.rankAbbrName },
    fullUrl: { ...source.fullUrl },
    abbrFull: { ...source.abbrFull },
  };
}

let ccfData: CcfData = cloneCcfData(generatedCcfData);

export function setCcfData(next: CcfData): void {
  ccfData = cloneCcfData(next);
}

type PacmPlHit = { info?: { number?: string } };
type PacmPlResp = {
  hit?: PacmPlHit | PacmPlHit[];
  "@sent"?: number | string;
};

export function processPacmPlJournal(resp: PacmPlResp): string {
  const hits = Array.isArray(resp.hit) ? resp.hit : resp.hit ? [resp.hit] : [];
  for (const hit of hits) {
    const number = hit.info?.number?.toLowerCase();
    if (!number) {
      continue;
    }
    const mapped = pacmPlConferenceMap[number];
    if (mapped) {
      return mapped;
    }
  }
  return "/journals/pacmpl/pacmpl";
}

function splitRanks(raw: string | undefined): string[] {
  if (!raw || raw === "none") {
    return [];
  }
  return raw
    .split("/")
    .map((rank) => rank.trim())
    .filter((rank) => rank.length > 0);
}

function resolveByUrl(url: string, info: string): RankInfo {
  return {
    ranks: splitRanks(ccfData.rankUrl[url]),
    info,
  };
}

type ResolvedLookup = {
  url: string;
  info: string;
};

function findByAbbreviation(token: string): ResolvedLookup | null {
  const key = token.toUpperCase();
  const fromAbbrFull = ccfData.abbrFull[key];
  if (fromAbbrFull) {
    const url =
      ccfData.fullUrl[fromAbbrFull] ?? ccfData.fullUrl[fromAbbrFull.toUpperCase()] ?? "";
    if (url) {
      return {
        url,
        info: ccfData.rankFullName[url] ?? fromAbbrFull,
      };
    }
  }

  const fromLegacyRankAbbrName = ccfData.rankAbbrName[key];
  if (fromLegacyRankAbbrName) {
    const url =
      ccfData.fullUrl[fromLegacyRankAbbrName] ??
      ccfData.fullUrl[fromLegacyRankAbbrName.toUpperCase()] ??
      ccfData.rankFullName[fromLegacyRankAbbrName] ??
      "";
    if (url) {
      return {
        url,
        info: ccfData.rankFullName[url] ?? fromLegacyRankAbbrName,
      };
    }
  }

  for (const [url, abbr] of Object.entries(ccfData.rankAbbrName)) {
    if (abbr.toUpperCase() === key) {
      return {
        url,
        info: ccfData.rankFullName[url] ?? key,
      };
    }
  }

  return null;
}

function findByPublicationTitle(title: string): ResolvedLookup | null {
  const url = ccfData.fullUrl[title] ?? ccfData.fullUrl[title.toUpperCase()] ?? "";
  if (!url) {
    return null;
  }
  return {
    url,
    info: ccfData.rankFullName[url] ?? title,
  };
}

export function getRankInfo(refine: string | undefined, type: RankLookupType): RankInfo {
  if (!refine) {
    return { ranks: [], info: "" };
  }

  if (type === "url") {
    return resolveByUrl(refine, refine);
  }

  if (type === "abbr") {
    const resolved = findByAbbreviation(refine);
    if (!resolved) {
      return { ranks: [], info: "" };
    }
    return resolveByUrl(resolved.url, resolved.info);
  }

  if (type === "meeting") {
    const resolved = findByAbbreviation(refine);
    if (!resolved) {
      return { ranks: [], info: "" };
    }
    return resolveByUrl(resolved.url, resolved.info);
  }

  const resolved = findByPublicationTitle(refine);
  if (!resolved) {
    return { ranks: [], info: "" };
  }
  return resolveByUrl(resolved.url, resolved.info);
}

function hasRankPrefix(ranks: string[], prefix: string): boolean {
  const normalizedPrefix = prefix.toUpperCase();
  return ranks.some((rank) => {
    const normalizedRank = rank.toUpperCase();
    return (
      normalizedRank === normalizedPrefix ||
      normalizedRank.startsWith(`${normalizedPrefix}/`)
    );
  });
}

export function getRankClass(ranks: string[]): string {
  if (hasRankPrefix(ranks, "A")) {
    return "ccf-a";
  }
  if (hasRankPrefix(ranks, "B")) {
    return "ccf-b";
  }
  if (hasRankPrefix(ranks, "C")) {
    return "ccf-c";
  }
  if (hasRankPrefix(ranks, "E")) {
    return "ccf-e";
  }
  if (hasRankPrefix(ranks, "P")) {
    return "ccf-p";
  }
  return "ccf-none";
}
