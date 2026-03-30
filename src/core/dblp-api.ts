import { requestJson } from "../env/gm";
import { ccfData } from "./ccf-data";
import { processPacmPlJournal } from "./ccf-rank";
import { apiCache, createApiCache } from "./api-cache";

type DblpAuthor =
  | string
  | {
      text?: string;
    };

type DblpHitInfo = {
  year?: string | number;
  url?: string;
  number?: string;
  venue?: string;
  type?: string;
  authors?: {
    author?: DblpAuthor | DblpAuthor[];
  };
};

type DblpHit = {
  info?: DblpHitInfo;
};

export type DblpHits = {
  hit?: DblpHit | DblpHit[];
  "@sent"?: string | number;
};

type DblpSearchResponse = {
  result?: {
    hits?: DblpHits;
  };
};

export type RankLookup = {
  flag: boolean;
  dblpPath: string;
};

type ApiCache = ReturnType<typeof createApiCache>;

const EMPTY_LOOKUP: RankLookup = {
  flag: false,
  dblpPath: "",
};

function asHitList(resp: DblpHits): DblpHit[] {
  if (!resp.hit) {
    return [];
  }
  return Array.isArray(resp.hit) ? resp.hit : [resp.hit];
}

function normalizeAuthor(author: DblpAuthor): string {
  if (typeof author === "string") {
    return author;
  }
  return author.text ?? "";
}

function extractAuthors(hit: DblpHit): string[] {
  const author = hit.info?.authors?.author;
  if (!author) {
    return [];
  }
  if (Array.isArray(author)) {
    return author.map(normalizeAuthor).filter((name) => name.length > 0);
  }
  const name = normalizeAuthor(author);
  return name ? [name] : [];
}

function normalizeAuthorName(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function matchAuthor(hitAuthors: string[], requestedAuthor: string): boolean {
  const requested = normalizeAuthorName(requestedAuthor);
  if (!requested) {
    return true;
  }
  const requestedTokens = requested.split(" ");
  const requestedLast = requestedTokens.at(-1) ?? requested;

  return hitAuthors.some((candidate) => {
    const normalized = normalizeAuthorName(candidate);
    if (!normalized) {
      return false;
    }
    if (normalized === requested || normalized.includes(requested) || requested.includes(normalized)) {
      return true;
    }
    const tokens = normalized.split(" ");
    return tokens.includes(requestedLast);
  });
}

function asYear(input: string | number | undefined): number | null {
  if (typeof input === "number" && Number.isFinite(input)) {
    return input;
  }
  if (typeof input === "string" && input.trim().length > 0) {
    const parsed = Number(input);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function withPathVariants(path: string): string[] {
  if (!path) {
    return [];
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const withoutPrefix = normalized.startsWith("/") ? normalized.slice(1) : normalized;
  return withoutPrefix ? [normalized, withoutPrefix] : [normalized];
}

function resolveCcfPath(rawPath: string): string | null {
  for (const key of withPathVariants(rawPath)) {
    if (ccfData.rankUrl[key]) {
      return key;
    }
    const mapped = ccfData.rankDb[key];
    if (mapped) {
      return mapped;
    }
  }
  return null;
}

function extractPathFromUrl(url: string | undefined): string | null {
  if (!url) {
    return null;
  }

  let pathname = url;
  try {
    pathname = new URL(url).pathname;
  } catch {
    pathname = url;
  }

  const tokens = pathname.split("/").filter((token) => token.length > 0);
  if (tokens.length === 0) {
    return null;
  }

  if (tokens[0] === "rec") {
    if (tokens.length < 3) {
      return null;
    }
    return `/${tokens[1]}/${tokens[2]}`;
  }

  if (tokens.length >= 2) {
    return `/${tokens[0]}/${tokens[1]}`;
  }

  return null;
}

function resolveHitPath(hit: DblpHit): string | null {
  const rawPath = extractPathFromUrl(hit.info?.url);
  if (!rawPath) {
    return null;
  }
  return resolveCcfPath(rawPath);
}

function resolveAbbreviationPath(token: string): string | null {
  const key = token.trim().toUpperCase();
  if (!key) {
    return null;
  }

  const fullName = ccfData.abbrFull[key];
  if (fullName) {
    const path = ccfData.fullUrl[fullName] ?? ccfData.fullUrl[fullName.toUpperCase()];
    if (path) {
      return path;
    }
  }

  for (const [path, abbr] of Object.entries(ccfData.rankAbbrName)) {
    if (abbr.toUpperCase() === key) {
      return path;
    }
  }

  for (const [abbr, full] of Object.entries(ccfData.abbrFull)) {
    if (!abbr.startsWith(key)) {
      continue;
    }
    const path = ccfData.fullUrl[full] ?? ccfData.fullUrl[full.toUpperCase()];
    if (path) {
      return path;
    }
  }

  return null;
}

function resolveHitAbbreviationPath(hit: DblpHit): string | null {
  const number = hit.info?.number?.trim();
  if (number && Number.isNaN(Number(number))) {
    const path = resolveAbbreviationPath(number);
    if (path) {
      return path;
    }
  }

  const venue = hit.info?.venue?.trim();
  if (venue) {
    return resolveAbbreviationPath(venue);
  }

  return null;
}

function resolveBestPath(hit: DblpHit): string | null {
  return resolveHitPath(hit) ?? resolveHitAbbreviationPath(hit);
}

function yearPriority(hitYear: number | null, requestedYear: number): number | null {
  if (hitYear === null) {
    return null;
  }
  if (hitYear === requestedYear) {
    return 0;
  }
  if (hitYear === requestedYear + 1) {
    return 1;
  }
  if (hitYear === requestedYear - 1) {
    return 2;
  }
  return null;
}

export function buildDblpQueryUrl(title: string, author: string, version: string): string {
  const query = `${title} author:${author}`.trim();
  return `https://dblp.org/search/publ/api?q=${encodeURIComponent(query)}&h=10&format=json&app=CCFrank4dblp_${version}`;
}

export function extractRankLookup(resp: DblpHits, year: number): RankLookup {
  return extractRankLookupForAuthor(resp, year, "");
}

export function extractRankLookupForAuthor(
  resp: DblpHits,
  year: number,
  requestedAuthor: string,
): RankLookup {
  const hits = asHitList(resp);
  let bestMatch: { priority: number; path: string } | null = null;

  for (const hit of hits) {
    if (hit.info?.type === "Informal Publications") {
      continue;
    }

    const hitYear = asYear(hit.info?.year);
    const priority = yearPriority(hitYear, year);
    if (priority === null) {
      continue;
    }

    const path = resolveBestPath(hit);
    if (!path) {
      continue;
    }

    const authors = extractAuthors(hit);
    if (authors.length > 0 && !matchAuthor(authors, requestedAuthor)) {
      continue;
    }

    if (authors.length > 0 || !hit.info?.authors) {
      const resolvedPath =
        path === "/journals/pacmpl/pacmpl" ? processPacmPlJournal(resp) : path;
      if (!bestMatch || priority < bestMatch.priority) {
        bestMatch = {
          priority,
          path: resolvedPath,
        };
      }
      if (priority === 0) {
        break;
      }
    }
  }

  if (!bestMatch) {
    return EMPTY_LOOKUP;
  }

  return {
    flag: true,
    dblpPath: bestMatch.path,
  };
}

export async function fetchRankLookup({
  title,
  author,
  year,
  version,
  cache = apiCache,
  request = requestJson,
}: {
  title: string;
  author: string;
  year: number;
  version: string;
  cache?: ApiCache;
  request?: <T>(url: string) => Promise<T>;
}): Promise<RankLookup> {
  const url = buildDblpQueryUrl(title, author, version);
  const cached = await cache.getItem<RankLookup>(url);
  if (cached) {
    return cached;
  }

  try {
    const response = await request<DblpSearchResponse>(url);
    const lookup = extractRankLookupForAuthor(response.result?.hits ?? {}, year, author);
    await cache.setItem(url, lookup);
    return lookup;
  } catch {
    return EMPTY_LOOKUP;
  }
}
