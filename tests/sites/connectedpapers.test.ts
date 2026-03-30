import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setCcfData } from "../../src/core/ccf-rank";
import { annotateConnectedPapers } from "../../src/sites/connectedpapers";

const fixture = readFileSync(
  path.resolve(process.cwd(), "tests/fixtures/connectedpapers.html"),
  "utf8",
);

describe("connectedpapers adapter", () => {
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

  it("annotates main and related papers", async () => {
    document.body.innerHTML = fixture;

    const fetchRank = vi.fn(async () => ({ flag: true, dblpPath: "/conf/popl/popl" }));

    await annotateConnectedPapers({ version: "0.1.0", fetchRank });

    expect(fetchRank).toHaveBeenCalledTimes(2);
    expect(document.querySelectorAll(".ccf-rank")).toHaveLength(2);
  });
});
