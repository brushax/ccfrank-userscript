import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setCcfData } from "../../src/core/ccf-rank";
import { annotateScholar } from "../../src/sites/scholar";

const fixture = readFileSync(
  path.resolve(process.cwd(), "tests/fixtures/scholar-search.html"),
  "utf8",
);

describe("scholar adapter", () => {
  beforeEach(() => {
    setCcfData({
      rankUrl: {
        "/conf/popl/popl": "A",
      },
      rankDb: {},
      rankFullName: {},
      rankAbbrName: {},
      fullUrl: {},
      abbrFull: {},
    });
  });

  it("fetches dblp lookup and appends rank on /scholar", async () => {
    window.history.pushState({}, "", "/scholar?q=test");
    document.body.innerHTML = fixture;

    const fetchRank = vi.fn(async () => ({ flag: true, dblpPath: "/conf/popl/popl" }));

    await annotateScholar({ version: "0.1.0", fetchRank });

    expect(fetchRank).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".ccf-rank")?.textContent).toContain("CCF A");
  });
});
