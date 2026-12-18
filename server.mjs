#!/usr/bin/env node
// torlink-hu: helyi webes felület a torlink (torlnk) mellé.
// Local web GUI for torlink. Zero extra dependencies.
//
// Működés / How it works:
//   böngésző  ->  ez a szerver (127.0.0.1:8101)  ->  `torlnk serve` (127.0.0.1:9161)
//   A keresést a `torlnk search` JSON kimenete adja, a letöltést az upstream
//   HTTP API (/add, /control, /downloads). Az upstream kódhoz nem nyúlunk.

import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { spawn, execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, "public");

// ---------- beállítások / options ----------
function parseArgs(argv) {
  const o = {
    port: Number(process.env.TORLINK_GUI_PORT) || 8101,
    host: process.env.TORLINK_GUI_HOST || "127.0.0.1",
    base: process.env.TORLINK_GUI_BASE || "",
    apiPort: Number(process.env.TORLINK_API_PORT) || 9161,
    apiToken: process.env.TORLINK_API_TOKEN || "",
    to: process.env.TORLINK_GUI_DOWNLOAD_DIR || "",
    spawn: true,
    open: false,
    lang: process.env.TORLINK_GUI_LANG || "",
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === "--port") o.port = Number(next());
    else if (a === "--host") o.host = next();
    else if (a === "--base") o.base = next();
    else if (a === "--api-port") o.apiPort = Number(next());
    else if (a === "--token") o.apiToken = next();
    else if (a === "--to") o.to = next();
    else if (a === "--no-spawn") o.spawn = false;
    else if (a === "--open") o.open = true;
    else if (a === "--help" || a === "-h") {
      console.log(HELP);
      process.exit(0);
    } else {
      console.error(`Ismeretlen kapcsoló / unknown flag: ${a}\n`);
      console.error(HELP);
      process.exit(1);
    }
  }
  if (!Number.isInteger(o.port) || o.port < 1 || o.port > 65535) fail("Érvénytelen --port / invalid --port");
  if (!Number.isInteger(o.apiPort) || o.apiPort < 1 || o.apiPort > 65535) fail("Érvénytelen --api-port");
  o.base = normalizeBase(o.base);
  return o;
}

const HELP = `torlink-hu – helyi webes felület / local web GUI

  node server.mjs [kapcsolók]

  --port <n>       a felület portja (alap: 8101)            GUI port
  --host <cím>     csak loopback: 127.0.0.1 / ::1 / localhost
  --base <útvonal> pl. /torlink  -> http://localhost:<port>/torlink/
  --to <mappa>     letöltési mappa (alap: ~/Downloads/torlink)
  --api-port <n>   a háttérben futó torlnk serve portja (alap: 9161)
  --token <titok>  az upstream API tokenje, ha van
  --no-spawn       ne indítsa el a torlnk serve-t, már fut valahol
  --open           nyissa meg a böngészőt indításkor

Megjegyzés: 1024 alatti portokhoz (pl. 101, 80) Linuxon rendszergazdai jog kell.
Note: ports below 1024 (101, 80) need root / CAP_NET_BIND_SERVICE on Linux.
`;

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function normalizeBase(b) {
  if (!b || b === "/") return "";
  let s = b.trim();
  if (!s.startsWith("/")) s = "/" + s;
  return s.replace(/\/+$/, "");
}

// ---------- az upstream torlnk megkeresése / locate upstream ----------
function torlnkCli() {
  const require = createRequire(import.meta.url);
  try {
    const pkgJson = require.resolve("torlnk/package.json");
    const dir = path.dirname(pkgJson);
    const meta = JSON.parse(fs.readFileSync(pkgJson, "utf8"));
    const bin = typeof meta.bin === "string" ? meta.bin : meta.bin?.torlnk;
    return { cli: path.join(dir, bin ?? "dist/cli.cjs"), version: meta.version };
  } catch {
    fail(
      "A torlnk csomag nincs telepítve. Futtasd: npm run setup\n" +
        "torlnk is not installed. Run: npm run setup",
    );
  }
}

// ---------- segédek / helpers ----------
const CATEGORIES = new Set(["all", "games", "movies", "tv", "anime"]);
const MAX_BODY = 1024 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
};

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "content-length": Buffer.byteLength(data),
  });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error("too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// DNS-rebinding és CSRF védelem: csak loopback Host és azonos eredetű Origin.
// DNS-rebinding / CSRF guard: loopback Host header and same-origin Origin only.
const LOOPBACK = new Set(["127.0.0.1", "::1", "localhost"]);
function hostOk(hostHeader, allowAny) {
  if (allowAny) return true;
  if (!hostHeader) return false;
  const raw = hostHeader.trim().toLowerCase();
  let name;
  if (raw.startsWith("[")) {
    const end = raw.indexOf("]");
    if (end === -1) return false;
    name = raw.slice(1, end);
  } else {
    const colon = raw.indexOf(":");
    name = colon === -1 ? raw : raw.slice(0, colon);
  }
  return LOOPBACK.has(name);
}
function originOk(req) {
  const origin = req.headers.origin;
  if (origin === undefined) return true; // curl, szkriptek
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

// ---------- keresés / search via `torlnk search` ----------
function runSearch(cli, query, category, signal) {
  return new Promise((resolve) => {
    const args = [cli, "search", query, "--timeout", "40s"];
    if (category !== "all") args.push("--category", category);
    const child = execFile(
      process.execPath,
      args,
      { maxBuffer: 32 * 1024 * 1024, timeout: 60_000, signal, windowsHide: true },
      (err, stdout, stderr) => {
        // Kilépési kód 1 = egyik forrás sem válaszolt, a JSON ilyenkor is érvényes.
        try {
          resolve({ ok: true, doc: JSON.parse(stdout) });
        } catch {
          resolve({ ok: false, error: (stderr || err?.message || "keresési hiba").toString().slice(0, 500) });
        }
      },
    );
    child.on("error", () => {});
  });
}

// ---------- upstream API proxy ----------
async function upstream(opts, method, p, body) {
  const headers = { "content-type": "application/json" };
  if (opts.apiToken) headers.authorization = `Bearer ${opts.apiToken}`;
  const r = await fetch(`http://127.0.0.1:${opts.apiPort}${p}`, {
    method,
    headers,
    body: body === undefined ? undefined : body,
    signal: AbortSignal.timeout(15_000),
  });
  const text = await r.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { error: text.slice(0, 200) };
  }
  return { status: r.status, json };
}

async function waitForApi(opts, ms = 20_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(`http://127.0.0.1:${opts.apiPort}/health`, { signal: AbortSignal.timeout(1000) });
      if (r.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

// ---------- fő / main ----------
const opts = parseArgs(process.argv.slice(2));
const { cli, version } = torlnkCli();
let serveChild = null;

if (opts.spawn) {
  const args = [cli, "serve", "--port", String(opts.apiPort)];
  if (opts.to) args.push("--to", opts.to);
  if (opts.apiToken) args.push("--token", opts.apiToken);
  serveChild = spawn(process.execPath, args, { stdio: ["ignore", "inherit", "inherit"], windowsHide: true });
  serveChild.on("exit", (code) => {
    if (!shuttingDown) {
      console.error(`A torlnk serve leállt (kód ${code}). / torlnk serve exited (code ${code}).`);
      process.exit(code ?? 1);
    }
  });
}

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  try {
    serveChild?.kill();
  } catch {}
  setTimeout(() => process.exit(0), 200);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
process.on("exit", () => {
  try {
    serveChild?.kill();
  } catch {}
});

// A felületnek nincs belépése, ezért csak a saját gépen engedjük.
// The GUI has no login, so it only ever binds loopback.
if (!LOOPBACK.has(opts.host)) fail("Csak loopback cím engedélyezett (127.0.0.1, ::1, localhost). / Loopback only.");
const allowAnyHost = false;

const server = http.createServer(async (req, res) => {
  try {
    if (!hostOk(req.headers.host, allowAnyHost)) return sendJson(res, 403, { error: "forbidden host" });

    const url = new URL(req.url ?? "/", "http://localhost");
    let p = decodeURIComponent(url.pathname);
    if (opts.base) {
      if (p === opts.base) {
        res.writeHead(302, { location: opts.base + "/" });
        return res.end();
      }
      if (!p.startsWith(opts.base + "/")) return sendJson(res, 404, { error: "not found" });
      p = p.slice(opts.base.length);
    }

    // --- API ---
    if (p.startsWith("/api/")) {
      if (req.method === "POST" && !originOk(req)) return sendJson(res, 403, { error: "bad origin" });

      if (req.method === "GET" && p === "/api/info") {
        return sendJson(res, 200, {
          gui: "0.1.0",
          torlnk: version,
          lang: opts.lang || null,
          downloadDir: opts.to || null,
        });
      }

      if (req.method === "GET" && p === "/api/search") {
        const q = (url.searchParams.get("q") ?? "").trim();
        const cat = url.searchParams.get("category") ?? "all";
        if (!q) return sendJson(res, 400, { error: "missing q" });
        if (q.length > 200) return sendJson(res, 400, { error: "query too long" });
        if (!CATEGORIES.has(cat)) return sendJson(res, 400, { error: "bad category" });
        const ac = new AbortController();
        res.on("close", () => {
          if (!res.writableEnded) ac.abort();
        });
        // A keresést argumentumként adjuk át (nincs shell), de a '-' kezdetű
        // szöveget nem engedjük kapcsolónak.
        const safeQ = q.startsWith("-") ? " " + q : q;
        const out = await runSearch(cli, safeQ, cat, ac.signal);
        if (!out.ok) return sendJson(res, 502, { error: out.error });
        return sendJson(res, 200, out.doc);
      }

      if (req.method === "GET" && p === "/api/downloads") {
        const r = await upstream(opts, "GET", "/downloads");
        return sendJson(res, r.status, r.json);
      }

      if (req.method === "POST" && (p === "/api/add" || p === "/api/control")) {
        const body = await readBody(req);
        const r = await upstream(opts, "POST", p.slice(4), body);
        return sendJson(res, r.status, r.json);
      }

      return sendJson(res, 404, { error: "not found" });
    }

    // --- statikus fájlok / static files ---
    if (req.method !== "GET" && req.method !== "HEAD") return sendJson(res, 405, { error: "method not allowed" });
    const rel = p === "/" ? "/index.html" : p;
    const file = path.normalize(path.join(PUBLIC, rel));
    if (!file.startsWith(PUBLIC + path.sep)) return sendJson(res, 403, { error: "forbidden" });
    let data;
    try {
      data = await fs.promises.readFile(file);
    } catch {
      return sendJson(res, 404, { error: "not found" });
    }
    if (path.basename(file) === "index.html") {
      // <base> beállítása, hogy a relatív útvonalak az --base alatt is működjenek
      data = Buffer.from(data.toString("utf8").replace("__BASE__", opts.base + "/"));
    }
    res.writeHead(200, {
      "content-type": MIME[path.extname(file)] ?? "application/octet-stream",
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
      "content-security-policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
    });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch (e) {
    const status = e?.status ?? 500;
    if (!res.headersSent) sendJson(res, status, { error: status === 500 ? "internal error" : String(e.message) });
    else res.end();
  }
});

server.on("error", (e) => {
  if (e.code === "EACCES") {
    fail(
      `A(z) ${opts.port}-es port használatához rendszergazdai jog kell (1024 alatti port).\n` +
        `Használj nagyobb portot (pl. --port 8101), vagy Linuxon: sudo setcap 'cap_net_bind_service=+ep' "$(which node)"\n` +
        `Port ${opts.port} is privileged. Use a higher port or grant CAP_NET_BIND_SERVICE.`,
    );
  }
  if (e.code === "EADDRINUSE") fail(`A(z) ${opts.port}-es port foglalt. / Port ${opts.port} is already in use.`);
  fail(String(e));
});

if (opts.spawn && !(await waitForApi(opts))) {
  console.error("A torlnk serve nem indult el időben. / torlnk serve did not start in time.");
  shutdown();
} else {
  server.listen(opts.port, opts.host, () => {
    const shown = "localhost";
    const addr = `http://${shown}:${opts.port}${opts.base}/`;
    console.log(`\n  torlink-hu  (torlnk v${version})`);
    console.log(`  Felület / GUI:  ${addr}`);
    console.log(`  Leállítás / stop: Ctrl+C\n`);
    if (opts.open) openBrowser(addr);
  });
}

function openBrowser(addr) {
  const cmd = process.platform === "win32" ? ["cmd", ["/c", "start", "", addr]] : process.platform === "darwin" ? ["open", [addr]] : ["xdg-open", [addr]];
  try {
    spawn(cmd[0], cmd[1], { stdio: "ignore", detached: true }).unref();
  } catch {}
}
