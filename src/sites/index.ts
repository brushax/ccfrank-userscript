import { fetchRankLookup } from "../core/dblp-api";
import { monkeyWindow } from "vite-plugin-monkey/dist/client";
import { connectedPapersAdapter } from "./connectedpapers";
import { dblpAdapter } from "./dblp";
import { scholarAdapter } from "./scholar";
import { semanticScholarAdapter } from "./semanticscholar";
import type { SiteAdapter } from "./types";
import { wosAdapter } from "./wos";

const adapters: SiteAdapter[] = [
  dblpAdapter,
  scholarAdapter,
  connectedPapersAdapter,
  semanticScholarAdapter,
  wosAdapter,
];

function resolveVersion(): string {
  return monkeyWindow.GM_info?.script?.version ?? "0.1.0";
}

export function runMatchedSite(location: Location = window.location): string | null {
  for (const adapter of adapters) {
    if (!adapter.matches(location)) {
      continue;
    }
    adapter.run({
      version: resolveVersion(),
      fetchRank: fetchRankLookup,
    });
    return adapter.id;
  }
  return null;
}
