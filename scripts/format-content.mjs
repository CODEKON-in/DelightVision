#!/usr/bin/env node
/**
 * Formats `content/*.json` the way the content manager writes them.
 *
 * The content manager rewrites a whole file on every save. If the file on disk
 * is formatted any other way, a one-word edit by the client shows up as a
 * diff touching every line, which makes the history useless for seeing what
 * actually changed. Keeping both sides on the same formatting is what keeps
 * those diffs small.
 *
 * The format is plain `JSON.stringify(value, null, 2)` with a closing
 * newline — the default of every JSON tool, so nothing here is special and
 * any editor can reproduce it.
 *
 * Run it after hand-editing a content file:
 *
 *     node scripts/format-content.mjs
 *
 * It only ever reformats. Values are compared before and after, and the file
 * is left alone if anything about its content would change.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = path.join(root, 'content');

const files = fs
  .readdirSync(contentDir)
  .filter((name) => name.endsWith('.json'))
  .sort();

let changed = 0;

for (const name of files) {
  const file = path.join(contentDir, name);
  const original = fs.readFileSync(file, 'utf8');

  let parsed;
  try {
    parsed = JSON.parse(original);
  } catch (error) {
    console.error(`  ${name}: not valid JSON, left alone (${error.message})`);
    process.exitCode = 1;
    continue;
  }

  const formatted = `${JSON.stringify(parsed, null, 2)}\n`;

  // Formatting must never alter content. Re-parse and compare before writing.
  if (JSON.stringify(JSON.parse(formatted)) !== JSON.stringify(parsed)) {
    console.error(`  ${name}: reformatting would change its content, left alone`);
    process.exitCode = 1;
    continue;
  }

  if (formatted === original) {
    console.log(`  ${name}: already formatted`);
    continue;
  }

  fs.writeFileSync(file, formatted, 'utf8');
  console.log(`  ${name}: reformatted`);
  changed += 1;
}

console.log(`\n${changed} of ${files.length} file(s) reformatted.`);
