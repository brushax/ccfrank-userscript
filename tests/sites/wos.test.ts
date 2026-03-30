import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { setCcfData } from "../../src/core/ccf-rank";
import { annotateWos } from "../../src/sites/wos";

const fixture = readFileSync(path.resolve(process.cwd(), "tests/fixtures/wos.html"), "utf8");

describe("wos adapter", () => {
  beforeEach(() => {
    setCcfData({
      rankUrl: {
        "/journals/tosem/tosem": "B",
        "/conf/popl/popl": "A",
      },
      rankDb: {},
      rankFullName: {},
      rankAbbrName: {
        "/conf/popl/popl": "POPL",
      },
      fullUrl: {
        "ACM TRANSACTIONS ON TESTING": "/journals/tosem/tosem",
        POPL: "/conf/popl/popl",
      },
      abbrFull: {
        POPL: "POPL",
      },
    });
  });

  it("annotates publication and meeting fields", () => {
    document.body.innerHTML = fixture;

    annotateWos();

    expect(document.querySelectorAll(".ccf-rank")).toHaveLength(2);
    expect(document.querySelector(".ccf-rank")?.textContent).toContain("CCF B");
  });
});
