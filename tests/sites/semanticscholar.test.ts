import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { setCcfData } from "../../src/core/ccf-rank";
import { annotateSemanticScholar } from "../../src/sites/semanticscholar";

const fixture = readFileSync(
  path.resolve(process.cwd(), "tests/fixtures/semanticscholar.html"),
  "utf8",
);

describe("semanticscholar adapter", () => {
  beforeEach(() => {
    setCcfData({
      rankUrl: {
        "/conf/popl/popl": "A",
      },
      rankDb: {},
      rankFullName: {},
      rankAbbrName: {
        "/conf/popl/popl": "POPL",
      },
      fullUrl: {
        POPL: "/conf/popl/popl",
      },
      abbrFull: {
        POPL: "POPL",
      },
    });
  });

  it("extracts venue abbreviation and appends rank", () => {
    document.body.innerHTML = fixture;

    annotateSemanticScholar();

    expect(document.querySelector(".ccf-rank")?.textContent).toContain("CCF A");
  });
});
