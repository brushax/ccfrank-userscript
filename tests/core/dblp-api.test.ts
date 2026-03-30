import { describe, expect, it, vi } from "vitest";
import fixture from "../fixtures/dblp-search-response.json";
import { createApiCache } from "../../src/core/api-cache";
import {
  buildDblpQueryUrl,
  extractRankLookup,
  extractRankLookupForAuthor,
  fetchRankLookup,
  type RankLookup,
} from "../../src/core/dblp-api";

describe("dblp api core", () => {
  it("builds dblp query url with encoded title/author: and app version", () => {
    const url = buildDblpQueryUrl("A Test Paper", "Smith", "0.1.0");

    expect(url).toContain(encodeURIComponent("A Test Paper author:Smith"));
    expect(url).toContain("app=CCFrank4dblp_0.1.0");
  });

  it("extracts a canonical rank lookup path from dblp hits", () => {
    const lookup = extractRankLookup(fixture.result.hits, 2024);

    expect(lookup.flag).toBe(true);
    expect(lookup.dblpPath).toBe("/conf/popl/popl");
  });

  it("selects by author when multiple hits share the same year", () => {
    const hits = {
      hit: [
        {
          info: {
            year: "2024",
            url: "https://dblp.org/rec/conf/pldi/pldi2024.html",
            authors: { author: [{ text: "Alice A" }] },
          },
        },
        {
          info: {
            year: "2024",
            url: "https://dblp.org/rec/conf/popl/popl2024.html",
            authors: { author: [{ text: "Bob Smith" }] },
          },
        },
      ],
      "@sent": 2,
    };

    const lookup = extractRankLookupForAuthor(hits, 2024, "Smith");

    expect(lookup).toEqual({ flag: true, dblpPath: "/conf/popl/popl" });
  });

  it("accepts a +1 fuzzy year match like upstream dblp logic", () => {
    const hits = {
      hit: [
        {
          info: {
            year: "2025",
            url: "https://dblp.org/rec/conf/popl/popl2025.html",
            authors: { author: [{ text: "Bob Smith" }] },
          },
        },
      ],
      "@sent": 1,
    };

    const lookup = extractRankLookupForAuthor(hits, 2024, "Smith");

    expect(lookup).toEqual({ flag: true, dblpPath: "/conf/popl/popl" });
  });

  it("falls back to venue abbreviation when dblp path mapping is missing", () => {
    const hits = {
      hit: [
        {
          info: {
            year: "2024",
            url: "https://dblp.org/rec/conf/unknown/unknown2024.html",
            venue: "POPL",
            authors: { author: [{ text: "Bob Smith" }] },
          },
        },
      ],
      "@sent": 1,
    };

    const lookup = extractRankLookupForAuthor(hits, 2024, "Smith");

    expect(lookup).toEqual({ flag: true, dblpPath: "/conf/popl/popl" });
  });

  it("returns cached lookup before request is called", async () => {
    const backend = {
      async get<T>(): Promise<T | null> {
        return {
          value: { flag: true, dblpPath: "/conf/popl/popl" } satisfies RankLookup,
          expires: Date.now() + 60_000,
        } as T;
      },
      async set(key: string, value: unknown): Promise<void> {
        void key;
        void value;
      },
      async remove(key: string): Promise<void> {
        void key;
      },
    };
    const cache = createApiCache(backend);
    const requestSpy = vi.fn(async (url: string) => {
      void url;
      return fixture;
    });
    const request = requestSpy as unknown as <T>(url: string) => Promise<T>;

    const result = await fetchRankLookup({
      title: "A Test Paper",
      author: "Smith",
      year: 2024,
      version: "0.1.0",
      cache,
      request,
    });

    expect(result).toEqual({ flag: true, dblpPath: "/conf/popl/popl" });
    expect(requestSpy).not.toHaveBeenCalled();
  });

  it("requests and caches miss results", async () => {
    const get = vi.fn(async () => null);
    const set = vi.fn(async (key: string, value: unknown) => {
      void key;
      void value;
    });
    const cache = createApiCache({
      get,
      set,
      remove: vi.fn(async () => undefined),
    });
    const requestSpy = vi.fn(async (url: string) => {
      void url;
      return fixture;
    });
    const request = requestSpy as unknown as <T>(url: string) => Promise<T>;

    const result = await fetchRankLookup({
      title: "A Test Paper",
      author: "Smith",
      year: 2024,
      version: "0.1.0",
      cache,
      request,
    });

    expect(result).toEqual({ flag: true, dblpPath: "/conf/popl/popl" });
    expect(requestSpy).toHaveBeenCalledTimes(1);
    expect(set).toHaveBeenCalledTimes(1);
  });

  it("rewrites pacmpl journal entries to mapped conference paths", () => {
    const lookup = extractRankLookup(
      {
        hit: [
          {
            info: {
              year: "2024",
              url: "https://dblp.org/rec/journals/pacmpl/pacmpl2024.html",
              number: "popl",
              authors: { author: [{ text: "Alice Smith" }] },
            },
          },
        ],
        "@sent": 1,
      },
      2024,
    );

    expect(lookup).toEqual({ flag: true, dblpPath: "/conf/popl/popl" });
  });

  it("removes expired cached records", async () => {
    const remove = vi.fn(async (key: string) => {
      void key;
    });
    const backend = {
      async get<T>(): Promise<T | null> {
        return {
          value: "stale",
          expires: Date.now() - 1,
        } as T;
      },
      async set(key: string, value: unknown): Promise<void> {
        void key;
        void value;
      },
      remove,
    };
    const cache = createApiCache(backend);

    await expect(cache.getItem<string>("expired-key")).resolves.toBeNull();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("returns empty lookup on request failures", async () => {
    const cache = createApiCache({
      get: vi.fn(async () => null),
      set: vi.fn(async () => undefined),
      remove: vi.fn(async () => undefined),
    });
    const request = vi.fn(async () => {
      throw new Error("network down");
    }) as unknown as <T>(url: string) => Promise<T>;

    const result = await fetchRankLookup({
      title: "Broken Request",
      author: "Smith",
      year: 2024,
      version: "0.1.0",
      cache,
      request,
    });

    expect(result).toEqual({ flag: false, dblpPath: "" });
  });
});
