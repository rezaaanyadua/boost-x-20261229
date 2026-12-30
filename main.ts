// Hand-in for the 29 December Boost X round: read the post list, sanity
// check it, and pass it through to the output folder untouched.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const listPath = join(botDir, "POSTS.json");
const rawText = readFileSync(listPath, "utf8");

let data: unknown;
try {
  data = JSON.parse(rawText);
} catch {
  throw new Error("POSTS.json could not be parsed as JSON");
}

const entries = (data as { posts?: unknown }).posts;
if (!Array.isArray(entries) || entries.length === 0 || entries.length > 4) {
  throw new Error("POSTS.json needs between one and four post addresses");
}

const postAddress =
  /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const seenIds = new Set<string>();
let author: string | null = null;

for (const entry of entries) {
  if (typeof entry !== "string") {
    throw new Error("each post address has to be a string");
  }
  const found = postAddress.exec(entry.trim());
  if (!found) {
    throw new Error(`unrecognised post address: ${entry}`);
  }
  const handle = found[1].toLowerCase();
  if (author === null) {
    author = handle;
  } else if (author !== handle) {
    throw new Error("every post must come from the same account");
  }
  if (seenIds.has(found[2])) {
    throw new Error(`post ${found[2]} is listed twice`);
  }
  seenIds.add(found[2]);
}

if (author !== "zkii_gr") {
  throw new Error(`this round's posts are @zkii_gr's, not @${author}'s`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), rawText);
console.log(
  `boost-x-20261229: handing in ${entries.length} distinct @${author} post(s)`,
);
