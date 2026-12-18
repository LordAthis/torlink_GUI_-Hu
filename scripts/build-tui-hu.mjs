#!/usr/bin/env node
// Magyar nyelvű terminálos (TUI) torlnk építése a legfrissebb upstream forrásból.
// Builds a Hungarian TUI from the latest upstream source (non-destructive:
// works on a fresh clone in tui-hu/work, upstream is never modified in place).
//
//   node scripts/build-tui-hu.mjs [--ref <tag|branch>] [--repo <git url>]
//   futtatás: node tui-hu/work/dist/cli.cjs
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const work = path.join(root, "tui-hu", "work");
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};
const repo = opt("--repo", "https://github.com/baairon/torlink");
const ref = opt("--ref", "");
const win = process.platform === "win32";

function run(cmd, a, cwd = root) {
  const r = spawnSync(cmd, a, { cwd, stdio: "inherit", shell: win });
  if (r.status !== 0) {
    console.error(`\nHiba / failed: ${cmd} ${a.join(" ")}`);
    process.exit(r.status ?? 1);
  }
}

// 1) friss klón / fresh clone
fs.rmSync(work, { recursive: true, force: true });
run("git", ["clone", "--depth", "1", ...(ref ? ["--branch", ref] : []), repo, work]);

// 2) fordítás / apply translations
const { replacements } = JSON.parse(fs.readFileSync(path.join(root, "tui-hu", "translations.json"), "utf8"));
let applied = 0;
const missed = [];
const cache = new Map();
for (const { file, from, to } of replacements) {
  const full = path.join(work, file);
  if (!cache.has(file)) cache.set(file, fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null);
  const src = cache.get(file);
  if (src === null || !src.includes(from)) {
    missed.push(`${file}: ${from}`);
    continue;
  }
  cache.set(file, src.split(from).join(to));
  applied++;
}
for (const [file, text] of cache) if (text !== null) fs.writeFileSync(path.join(work, file), text);
console.log(`\nFordítás: ${applied}/${replacements.length} tétel alkalmazva.`);
if (missed.length) {
  console.warn(`Nem található (az upstream változhatott), kimarad / not found, skipped (${missed.length}):`);
  for (const m of missed) console.warn("  - " + m);
}

// 3) build
run(win ? "npm.cmd" : "npm", ["install", "--no-audit", "--no-fund"], work);
run(win ? "npm.cmd" : "npm", ["run", "build"], work);

const cli = path.join(work, "dist", "cli.cjs");
console.log(`\nKész. Indítás / run:\n  node "${cli}"`);
