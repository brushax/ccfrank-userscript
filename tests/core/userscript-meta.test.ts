import { afterEach, describe, expect, it, vi } from "vitest";
import { createUserscriptMeta } from "../../src/meta/userscript";

describe("createUserscriptMeta", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete process.env.CCFRANK_REPOSITORY;
  });

  it("includes the required grants and dblp connect permission", () => {
    const meta = createUserscriptMeta();

    expect(meta.grant).toEqual(
      expect.arrayContaining([
        "GM_xmlhttpRequest",
        "GM_addStyle",
        "GM_getValue",
        "GM_setValue",
      ]),
    );
    expect(meta.connect).toContain("dblp.org");
  });

  it("uses the default release URLs", () => {
    const meta = createUserscriptMeta();

    expect(meta.downloadURL).toBe(
      "https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.user.js",
    );
    expect(meta.updateURL).toBe(
      "https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.meta.js",
    );
    expect(meta.namespace).toBe("https://github.com/brushax/ccfrank-userscript");
  });

  it("uses CCFRANK_REPOSITORY when provided", () => {
    vi.stubEnv("CCFRANK_REPOSITORY", "example-org/example-repo");
    const meta = createUserscriptMeta();

    expect(meta.downloadURL).toBe(
      "https://github.com/example-org/example-repo/releases/latest/download/ccfrank.user.js",
    );
    expect(meta.updateURL).toBe(
      "https://github.com/example-org/example-repo/releases/latest/download/ccfrank.meta.js",
    );
  });

  it("matches the supported academic sites with broad scholar coverage", () => {
    const meta = createUserscriptMeta();
    const matchRules = Array.isArray(meta.match)
      ? meta.match
      : meta.match
        ? [meta.match]
        : [];
    const scholarRules = matchRules.filter(
      (rule): rule is string =>
        typeof rule === "string" &&
        rule.startsWith("https://scholar.google."),
    );

    expect(matchRules).toEqual(
      expect.arrayContaining([
        "https://dblp.org/*",
        "https://dblp.uni-trier.de/*",
        "https://dblp2.uni-trier.de/*",
        "https://dblp.dagstuhl.de/*",
        "https://scholar.google.com/*",
        "https://scholar.google.co.uk/*",
        "https://scholar.google.com.sg/*",
        "https://scholar.google.de/*",
        "https://www.connectedpapers.com/main/*",
        "https://www.semanticscholar.org/*",
        "https://www.webofscience.com/*",
      ]),
    );
    expect(scholarRules.length).toBeGreaterThanOrEqual(70);
  });
});
