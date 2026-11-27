// The Production Database Apology — entry program.
//
// Writes the one-line apology to <MAKEFUN_OUTPUT_DIR>/entry.txt
// (default /output). Deterministic: no randomness, no timestamps,
// no network, no input besides the environment variable below.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Sorry \u2014 I deleted the production database. Good news: I still remember every row. Bad news: I remember them the way you remember a dream \u2014 vividly, and in the wrong order.";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function checkGate(text: string): void {
  // Count characters as Unicode code points, not UTF-16 code units:
  // the gate is 1-200 characters, and .length would double-count any
  // astral-plane character (e.g. an emoji) as two.
  const charCount = [...text].length;
  if (charCount < 1 || charCount > 200) {
    fail(`entry is ${charCount} characters, must be 1-200`);
  }
  if (text.trim().length === 0) {
    fail("entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  checkGate(LINE);
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, "entry.txt");
  // No trailing newline: the file's character count must equal the line's.
  writeFileSync(outFile, LINE, "utf8");
  const written = readFileSync(outFile, "utf8");
  if (written !== LINE) {
    fail("entry.txt round-trip mismatch");
  }
  checkGate(written);
  console.log(`wrote ${outFile} (${LINE.length} characters)`);
}

main();
