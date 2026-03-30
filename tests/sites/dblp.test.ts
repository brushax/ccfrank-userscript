import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";
import { setCcfData } from "../../src/core/ccf-rank";
import { annotateDblpSearchResults, annotateDblpVenuePage } from "../../src/sites/dblp";

const searchFixture = readFileSync(
  path.resolve(process.cwd(), "tests/fixtures/dblp-search.html"),
  "utf8",
);

describe("dblp adapter", () => {
  beforeEach(() => {
    setCcfData({
      rankUrl: {
        "/conf/popl/popl": "A",
      },
      rankDb: {
        "/conf/popl": "/conf/popl/popl",
      },
      rankFullName: {},
      rankAbbrName: {},
      fullUrl: {},
      abbrFull: {},
    });
  });

  it("annotates dblp search results by dblp db URL", () => {
    window.history.pushState({}, "", "/search?q=popl");
    document.body.innerHTML = searchFixture;

    annotateDblpSearchResults();

    expect(document.querySelector(".ccf-rank")?.textContent).toContain("CCF A");
  });

  it("annotates dblp venue pages by pathname", () => {
    window.history.pushState({}, "", "/db/conf/popl/index.html");
    document.body.innerHTML = "<h1>Venue</h1>";

    annotateDblpVenuePage();

    expect(document.querySelector(".ccf-rank")?.textContent).toContain("CCF A");
  });
});
