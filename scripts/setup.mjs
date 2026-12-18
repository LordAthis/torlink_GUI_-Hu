#!/usr/bin/env node
// Telepíti / frissíti az upstream torlnk csomagot (mindig a legfrissebbet).
// Installs / updates the upstream torlnk package (always the latest).
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const major = Number(process.versions.node.split(".")[0]);
if (major < 22) {
  console.error(`Node.js 22 vagy újabb kell (most: v${process.versions.node}). https://nodejs.org`);
  console.error(`Node.js 22+ is required (found v${process.versions.node}).`);
  process.exit(1);
}

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
console.log("torlnk telepítése/frissítése… / installing latest torlnk…");
const r = spawnSync(npm, ["install", "torlnk@latest", "--no-audit", "--no-fund"], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (r.status !== 0) process.exit(r.status ?? 1);

const meta = JSON.parse(fs.readFileSync(path.join(root, "node_modules", "torlnk", "package.json"), "utf8"));
console.log(`\nKész. torlnk v${meta.version}`);
console.log("Indítás / start:  npm start    (vagy ./start.sh, start.cmd)");
