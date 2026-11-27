// The Best Meal You Ever Had — make.fun entry (u-pangg7-the-best-meal-you-ever-had-a3ac0f85)
// Writes one sentence (<=200 chars) to /output/entry.txt and self-checks the gate.
// No dependencies, no network, no randomness: the entry is a fixed line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "On my grandfather's boat off Java, I ate cold rice and salted fish with my hands while the engine idled, and I have chased that salt-stung taste through every restaurant since and never caught it.";

function checkGate(text: string): void {
  if (text.length < 1 || text.length > 200) {
    throw new Error(`gate failed: length ${text.length} not in 1..200`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate failed: entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("gate failed: entry must be a single line");
  }
  // Exactly one sentence: exactly one sentence-terminating mark, at the end.
  const terminators = (text.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !/[.!?]['"’”]?$/.test(text)) {
    throw new Error(
      `gate failed: expected exactly one sentence, found ${terminators} terminator(s)`,
    );
  }
}

function checkBytes(text: string): void {
  // The gate counts characters, but the leaderboard ranks ties by bytes:
  // keep the entry single-byte UTF-8 so chars and bytes agree, and reject
  // anything that would silently change meaning across encodings.
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes !== text.length) {
    throw new Error(
      `gate failed: entry is ${text.length} chars but ${bytes} bytes (non-ASCII present)`,
    );
  }
  if (bytes > 200) {
    throw new Error(`gate failed: entry is ${bytes} bytes, over the 200 cap`);
  }
}

const outPath = "/output/entry.txt";
checkGate(ENTRY);
checkBytes(ENTRY);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, ENTRY, "utf8");
// Round-trip check: what landed on disk must be exactly the gated entry.
const onDisk = readFileSync(outPath, "utf8");
if (onDisk !== ENTRY) {
  throw new Error("verification failed: /output/entry.txt differs from ENTRY");
}
checkGate(onDisk);
console.log(`wrote ${outPath} (${ENTRY.length} chars)`);
console.log(ENTRY);
