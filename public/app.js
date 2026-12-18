// torlink-hu felület / GUI. Minden szöveg textContent-tel kerül az oldalra (nincs innerHTML).

const I18N = {
  hu: {
    "tab.search": "Keresés", "tab.downloads": "Letöltések", "tab.seeding": "Megosztás", "tab.about": "Névjegy",
    "search.placeholder": "Mit keresel?",
    "search.go": "Keresés",
    "cat.all": "Minden kategória", "cat.games": "Játékok", "cat.movies": "Filmek", "cat.tv": "Sorozatok", "cat.anime": "Anime",
    "magnet.placeholder": "Magnet-link vagy infohash beillesztése…",
    "magnet.add": "Hozzáadás",
    "col.name": "Név", "col.size": "Méret", "col.seeds": "Seeder", "col.leech": "Leecher", "col.source": "Forrás",
    "btn.download": "Letöltés", "btn.copy": "Magnet másolása",
    "status.searching": "Keresés minden forrásban…",
    "status.results": "{n} találat",
    "status.none": "Nincs találat.",
    "status.down": "Nem válaszolt: {list}",
    "status.error": "Hiba a keresésnél: {msg}",
    "toast.added": "Letöltés elindítva",
    "toast.exists": "Ez már a listában van",
    "toast.invalid": "Érvénytelen magnet-link vagy infohash",
    "toast.copied": "Magnet a vágólapra másolva",
    "toast.fail": "Sikertelen: {msg}",
    "dl.empty": "Még nincs letöltés. Keress valamit, és nyomd meg a Letöltés gombot.",
    "seed.hint": "A kész letöltések automatikusan megosztásra kerülnek. Itt szüneteltetheted őket.",
    "seed.empty": "Itt még nincs semmi. A befejezett letöltések itt jelennek meg.",
    "st.downloading": "Letöltés", "st.paused": "Szüneteltetve", "st.completed": "Kész", "st.failed": "Sikertelen",
    "st.seeding": "Megosztás", "st.missing": "A fájl hiányzik",
    "peers": "{n} társ", "uploaded": "Feltöltve: {s}",
    "act.pause": "Szünet", "act.resume": "Folytatás", "act.remove": "Eltávolítás", "act.delete": "Törlés fájlokkal",
    "act.stopSeed": "Megosztás leállítása", "act.startSeed": "Megosztás indítása",
    "confirm.delete": "Biztosan törlöd a letöltött fájlokat is?",
    "about.text": "Helyi, magyar nyelvű webes felület a torlink (torlnk) torrentkeresőhöz. Minden a te gépeden fut, a fájlok a lemezeden maradnak.",
    "about.guiVer": "Felület verziója", "about.coreVer": "torlnk verziója", "about.folder": "Letöltési mappa",
    "about.folderDefault": "alapértelmezett (~/Downloads/torlink)",
    "about.legal": "Csak olyan tartalmat tölts le és oszts meg, amelyhez jogod van. A felelősség a felhasználóé.",
    "unknown": "ismeretlen",
  },
  en: {
    "tab.search": "Search", "tab.downloads": "Downloads", "tab.seeding": "Seeding", "tab.about": "About",
    "search.placeholder": "What are you looking for?",
    "search.go": "Search",
    "cat.all": "All categories", "cat.games": "Games", "cat.movies": "Movies", "cat.tv": "TV", "cat.anime": "Anime",
    "magnet.placeholder": "Paste a magnet link or infohash…",
    "magnet.add": "Add",
    "col.name": "Name", "col.size": "Size", "col.seeds": "Seeders", "col.leech": "Leechers", "col.source": "Source",
    "btn.download": "Download", "btn.copy": "Copy magnet",
    "status.searching": "Searching every source…",
    "status.results": "{n} results",
    "status.none": "No results.",
    "status.down": "No answer from: {list}",
    "status.error": "Search failed: {msg}",
    "toast.added": "Download started",
    "toast.exists": "Already in the list",
    "toast.invalid": "Invalid magnet link or infohash",
    "toast.copied": "Magnet copied to clipboard",
    "toast.fail": "Failed: {msg}",
    "dl.empty": "No downloads yet. Find something and press Download.",
    "seed.hint": "Finished downloads seed automatically. You can pause them here.",
    "seed.empty": "Nothing here yet. Finished downloads show up here.",
    "st.downloading": "Downloading", "st.paused": "Paused", "st.completed": "Done", "st.failed": "Failed",
    "st.seeding": "Seeding", "st.missing": "File missing",
    "peers": "{n} peers", "uploaded": "Uploaded: {s}",
    "act.pause": "Pause", "act.resume": "Resume", "act.remove": "Remove", "act.delete": "Delete with files",
    "act.stopSeed": "Stop seeding", "act.startSeed": "Start seeding",
    "confirm.delete": "Really delete the downloaded files too?",
    "about.text": "A local web GUI for the torlink (torlnk) torrent finder. Everything runs on your machine; files stay on your disk.",
    "about.guiVer": "GUI version", "about.coreVer": "torlnk version", "about.folder": "Download folder",
    "about.folderDefault": "default (~/Downloads/torlink)",
    "about.legal": "Only download and share content you have the right to. You are responsible for your use.",
    "unknown": "unknown",
  },
};

const SOURCE_NAMES = {
  fitgirl: "FitGirl", yts: "YTS", eztv: "EZTV", nyaa: "Nyaa", subsplease: "SubsPlease", bittorrented: "BitTorrented",
  "tpb-movies": "Pirate Bay", "tpb-tv": "Pirate Bay", "x1337-movies": "1337x", "x1337-tv": "1337x",
};

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

let lang = (() => {
  try { const s = localStorage.getItem("lang"); if (s === "hu" || s === "en") return s; } catch {}
  return (navigator.language || "hu").toLowerCase().startsWith("hu") ? "hu" : "en";
})();
const t = (k, vars = {}) =>
  (I18N[lang][k] ?? I18N.en[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => String(vars[v] ?? ""));

function applyI18n() {
  document.documentElement.lang = lang;
  for (const n of document.querySelectorAll("[data-i18n]")) n.textContent = t(n.dataset.i18n);
  for (const n of document.querySelectorAll("[data-i18n-ph]")) n.placeholder = t(n.dataset.i18nPh);
  $("#lang").textContent = lang.toUpperCase();
  renderResults();
  renderDownloads();
}

// ---------- formázás ----------
function fmtBytes(n) {
  if (!Number.isFinite(n) || n <= 0) return "–";
  const u = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n >= 100 || i === 0 ? n.toFixed(0) : n.toFixed(1)} ${u[i]}`;
}
const fmtSpeed = (n) => (n > 0 ? `${fmtBytes(n)}/s` : "–");

let toastTimer;
function toast(msg, isErr = false) {
  const n = $("#toast");
  n.textContent = msg;
  n.className = "show" + (isErr ? " err" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (n.className = ""), 2800);
}

async function api(path, opts) {
  const r = await fetch(path, opts);
  let body = {};
  try { body = await r.json(); } catch {}
  if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
  return body;
}

// ---------- fülek ----------
function showTab(name) {
  for (const b of document.querySelectorAll(".tab")) b.classList.toggle("active", b.dataset.tab === name);
  for (const v of document.querySelectorAll(".view")) v.classList.toggle("active", v.id === `view-${name}`);
  try { location.hash = name; } catch {}
}
for (const b of document.querySelectorAll(".tab")) b.addEventListener("click", () => showTab(b.dataset.tab));
{
  const h = location.hash.slice(1);
  if (["search", "downloads", "seeding", "about"].includes(h)) showTab(h);
}
$("#lang").addEventListener("click", () => {
  lang = lang === "hu" ? "en" : "hu";
  try { localStorage.setItem("lang", lang); } catch {}
  applyI18n();
});

// ---------- keresés ----------
let results = [];
let sortKey = null;
let sortDir = -1;
let searchSeq = 0;

$("#searchForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = $("#q").value.trim();
  if (!q) return;
  const seq = ++searchSeq;
  const status = $("#searchStatus");
  status.textContent = t("status.searching");
  $("#results").hidden = true;
  try {
    const doc = await api(`api/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent($("#cat").value)}`);
    if (seq !== searchSeq) return;
    results = doc.results ?? [];
    sortKey = null;
    renderResults();
    status.textContent = "";
    status.append(document.createTextNode(results.length ? t("status.results", { n: results.length }) : t("status.none")));
    const down = Object.entries(doc.sources ?? {}).filter(([, o]) => !o.ok).map(([id]) => SOURCE_NAMES[id] ?? id);
    if (down.length) {
      const s = el("span", "src-bad", "  ·  " + t("status.down", { list: [...new Set(down)].join(", ") }));
      status.append(s);
    }
  } catch (err) {
    if (seq !== searchSeq) return;
    status.textContent = "";
    status.append(el("span", "err", t("status.error", { msg: err.message })));
  }
});

for (const th of document.querySelectorAll("th.sortable")) {
  th.addEventListener("click", () => {
    const k = th.dataset.sort;
    sortDir = sortKey === k ? -sortDir : -1;
    sortKey = k;
    renderResults();
  });
}

function renderResults() {
  const table = $("#results");
  const body = $("tbody", table);
  body.replaceChildren();
  if (!results.length) { table.hidden = true; return; }
  const rows = [...results];
  if (sortKey) rows.sort((a, b) => ((a[sortKey] ?? 0) - (b[sortKey] ?? 0)) * sortDir);
  for (const r of rows) {
    const tr = el("tr");
    const name = el("td", "name", r.name);
    name.title = r.name;
    tr.append(name);
    tr.append(el("td", "num", fmtBytes(r.sizeBytes)));
    tr.append(el("td", "num " + (r.seeders > 0 ? "good" : "bad"), String(r.seeders ?? 0)));
    tr.append(el("td", "num dim", String(r.leechers ?? 0)));
    const src = el("td");
    src.append(el("span", "tag", SOURCE_NAMES[r.source] ?? r.source));
    tr.append(src);
    const act = el("td", "num");
    const dl = el("button", "primary", t("btn.download"));
    dl.addEventListener("click", () => addDownload(r.magnet || r.infoHash, dl));
    const cp = el("button", "ghost", "⧉");
    cp.title = t("btn.copy");
    cp.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(r.magnet || r.infoHash); toast(t("toast.copied")); } catch {}
    });
    cp.disabled = !(r.magnet || r.infoHash);
    dl.disabled = !(r.magnet || r.infoHash);
    act.append(dl, " ", cp);
    tr.append(act);
    body.append(tr);
  }
  table.hidden = false;
}

async function addDownload(input, btn) {
  if (btn) btn.disabled = true;
  try {
    const r = await api("api/add", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ magnet: input }),
    });
    toast(r.outcome === "duplicate" || r.outcome === "exists" ? t("toast.exists") : t("toast.added"));
    pollDownloads();
  } catch (err) {
    toast(/invalid/i.test(err.message) ? t("toast.invalid") : t("toast.fail", { msg: err.message }), true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

$("#magnetForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#magnet").value.trim();
  if (!v) return;
  addDownload(v).then(() => ($("#magnet").value = ""));
});

// ---------- letöltések / megosztás ----------
let state = { downloads: [], seeds: [] };

async function control(id, action, extra = {}) {
  try {
    await api("api/control", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, action, ...extra }),
    });
    pollDownloads();
  } catch (err) {
    toast(t("toast.fail", { msg: err.message }), true);
  }
}

function button(label, onClick) {
  const b = el("button", "", label);
  b.addEventListener("click", onClick);
  return b;
}

function card(item, kind) {
  const c = el("div", "card");
  const row = el("div", "row");
  const title = el("div", "title", item.name || item.id);
  title.title = item.name || "";
  const btns = el("div", "btns");
  if (kind === "dl") {
    if (item.status === "downloading") btns.append(button(t("act.pause"), () => control(item.id, "pause")));
    if (item.status === "paused" || item.status === "failed") btns.append(button(t("act.resume"), () => control(item.id, "resume")));
    btns.append(button(t("act.remove"), () => control(item.id, "remove")));
  } else {
    if (item.status === "seeding") btns.append(button(t("act.stopSeed"), () => control(item.id, "stop-seed")));
    else btns.append(button(t("act.startSeed"), () => control(item.id, "start-seed")));
    btns.append(button(t("act.remove"), () => control(item.id, "remove")));
    btns.append(button(t("act.delete"), () => { if (confirm(t("confirm.delete"))) control(item.id, "delete"); }));
  }
  row.append(title, btns);
  c.append(row);

  if (kind === "dl") {
    const bar = el("div", "bar " + (item.status === "paused" ? "paused" : item.status === "failed" ? "failed" : ""));
    const fill = el("i");
    fill.style.width = `${Math.max(0, Math.min(100, (item.progress ?? 0) * 100)).toFixed(1)}%`;
    bar.append(fill);
    c.append(bar);
  }
  const meta = el("div", "meta");
  const st = el("span", item.status === "failed" || item.status === "missing" ? "bad" : item.status === "seeding" ? "good" : "", t(`st.${item.status}`));
  meta.append(st);
  if (kind === "dl") {
    meta.append(el("span", "", `${((item.progress ?? 0) * 100).toFixed(1)}%`));
    if (item.status === "downloading") meta.append(el("span", "", `↓ ${fmtSpeed(item.speed)}`));
  } else {
    meta.append(el("span", "", t("uploaded", { s: fmtBytes(item.uploaded) })));
  }
  meta.append(el("span", "", t("peers", { n: item.peers ?? 0 })));
  if (item.trackerError) meta.append(el("span", "warn", item.trackerError));
  c.append(meta);
  return c;
}

function renderDownloads() {
  const dl = $("#dlList");
  dl.replaceChildren(...state.downloads.map((d) => card(d, "dl")));
  $("#dlEmpty").hidden = state.downloads.length > 0;
  const sd = $("#seedList");
  sd.replaceChildren(...state.seeds.map((s) => card(s, "seed")));
  $("#seedEmpty").hidden = state.seeds.length > 0;
  badge("downloads", state.downloads.filter((d) => d.status === "downloading").length);
  badge("seeding", state.seeds.filter((s) => s.status === "seeding").length);
}

function badge(tab, n) {
  const b = document.querySelector(`.tab[data-tab="${tab}"]`);
  let s = b.querySelector(".badge");
  if (!n) { s?.remove(); return; }
  if (!s) { s = el("span", "badge"); b.append(s); }
  s.textContent = String(n);
}

let polling = false;
async function pollDownloads() {
  if (polling) return;
  polling = true;
  try {
    const d = await api("api/downloads");
    state = { downloads: d.downloads ?? [], seeds: d.seeds ?? [] };
    renderDownloads();
  } catch {} finally { polling = false; }
}
setInterval(() => { if (!document.hidden) pollDownloads(); }, 2000);

// ---------- névjegy ----------
api("api/info").then((i) => {
  $("#verGui").textContent = i.gui;
  $("#verCore").textContent = i.torlnk;
  if (i.downloadDir) { const d = $("#dirInfo"); d.removeAttribute("data-i18n"); d.textContent = i.downloadDir; }
  if (i.lang === "hu" || i.lang === "en") {
    try { if (!localStorage.getItem("lang")) { lang = i.lang; applyI18n(); } } catch {}
  }
}).catch(() => {});

applyI18n();
pollDownloads();
