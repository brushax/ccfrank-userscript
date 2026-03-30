import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

function extractMetaBlock(source) {
  const start = source.indexOf("// ==UserScript==");
  const end = source.indexOf("// ==/UserScript==");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("Unable to locate userscript metadata block");
  }
  return `${source.slice(start, end)}// ==/UserScript==\n`;
}

function hash(content) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

export async function prepareReleaseArtifacts(
  distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist"),
) {
  const userScriptPath = path.join(distDir, "ccfrank.user.js");
  const metaPath = path.join(distDir, "ccfrank.meta.js");
  const checksumsPath = path.join(distDir, "checksums.txt");

  const userScript = await fs.readFile(userScriptPath, "utf8");
  const metaScript = extractMetaBlock(userScript);
  await fs.writeFile(metaPath, metaScript, "utf8");

  const checksums = [
    `${hash(userScript)}  ccfrank.user.js`,
    `${hash(metaScript)}  ccfrank.meta.js`,
  ].join("\n");
  await fs.writeFile(checksumsPath, `${checksums}\n`, "utf8");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await prepareReleaseArtifacts();
}
