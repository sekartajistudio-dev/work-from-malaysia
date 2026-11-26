/* Trip KL–Genting · satu file, tanpa build step.
   Data: Supabase (login email + kata sandi, RLS is_member, Realtime). */
(() => {
"use strict";

const CFG = window.TRIP_CONFIG;
const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TABLES = ["members", "stops", "bookings", "packing_items", "packing_checks", "expenses", "expense_shares", "settings", "change_log"];
const CATS_MONEY = ["Makan", "Transport", "Tiket", "Belanja", "Hotel", "Lain-lain"];
const CASH_CATS = ["Makan", "Transport"];
const DAY_COLORS = ["#e8590c", "#1c7ed6", "#2f9e44", "#ae3ec9", "#f08c00", "#d6336c"];
const KIND_ICON = { car: "🚗", plane: "✈️", train: "🚆", food: "🍜", bed: "🛏️", laptop: "💻", pin: "📍" };

/* ---------- Avatar chibi (SVG buatan sendiri) ---------- */
const INK = "#2b1a12", SKIN = "#ffe6d6";
const AVA = {
  heny: { hair: "#2f4a9e", shade: "#1f3270", eye: "#3d8be0" },
  auryn: { hair: "#6aaeea", shade: "#4688c9", eye: "#5f9a2e" },
  aulia: { hair: "#9c72d8", shade: "#7550b5", eye: "#5f9a2e" },
};
function avatarKey(nameOrEmail) {
  const n = firstName(S && S.data ? nameOf(nameOrEmail) : nameOrEmail).toLowerCase();
  return AVA[n] ? n : (String(nameOrEmail).toLowerCase().match(/heny|auryn|aulia/) || ["heny"])[0];
}
function avatar(who, cls = "") {
  const k = avatarKey(who), c = AVA[k];
  const sw = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const eyes = (y = 55) => `
    <ellipse cx="39" cy="${y}" rx="6.5" ry="8" fill="${c.eye}" ${sw} stroke-width="2.4"/>
    <ellipse cx="61" cy="${y}" rx="6.5" ry="8" fill="${c.eye}" ${sw} stroke-width="2.4"/>
    <ellipse cx="39" cy="${y + 2}" rx="3.2" ry="4" fill="${INK}" opacity=".55"/><ellipse cx="61" cy="${y + 2}" rx="3.2" ry="4" fill="${INK}" opacity=".55"/>
    <circle cx="37" cy="${y - 3}" r="2.6" fill="#fff"/><circle cx="59" cy="${y - 3}" r="2.6" fill="#fff"/>
    <circle cx="41.5" cy="${y + 3}" r="1.2" fill="#fff"/><circle cx="63.5" cy="${y + 3}" r="1.2" fill="#fff"/>
    <ellipse cx="29" cy="${y + 9}" rx="5" ry="3" fill="#ff9aa8" opacity=".6"/><ellipse cx="71" cy="${y + 9}" rx="5" ry="3" fill="#ff9aa8" opacity=".6"/>`;
  const legs = (sock = SKIN, shoe = "#6b4226") => `
    <rect x="38" y="104" width="9" height="13" rx="3" fill="${sock}" ${sw} stroke-width="2.4"/>
    <rect x="53" y="104" width="9" height="13" rx="3" fill="${sock}" ${sw} stroke-width="2.4"/>
    <path d="M36 116h12v3a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" fill="${shoe}" ${sw} stroke-width="2"/>
    <path d="M52 116h12v3a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" fill="${shoe}" ${sw} stroke-width="2"/>`;
  const hairBack = `<path d="M17 54 Q12 18 50 13 Q88 18 83 54 L85 80 Q74 86 66 78 L34 78 Q26 86 15 80 Z" fill="${c.shade}" ${sw}/>`;
  const head = `<circle cx="50" cy="50" r="29" fill="${SKIN}" ${sw}/>`;
  const bangs = `<path d="M20 52 Q19 17 50 15 Q81 17 80 52 Q76 38 69 40 Q65 30 57 38 Q51 28 45 38 Q38 30 33 40 Q26 36 20 52 Z" fill="${c.hair}" ${sw}/>
    <path d="M32 24 Q42 18 52 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  const side = `<path d="M21 50 Q17 66 22 80 L29 78 Q25 64 27 52 Z M79 50 Q83 66 78 80 L71 78 Q75 64 73 52 Z" fill="${c.hair}" ${sw} stroke-width="2.4"/>`;
  let body = "", extra = "", front = "", mouth = `<path d="M47 69 Q50 72 53 69" fill="none" ${sw} stroke-width="2.2"/>`;
  if (k === "heny") {
    body = legs() + `<path d="M30 76 Q50 70 70 76 L78 108 Q50 114 22 108 Z" fill="#ffb3cd" ${sw}/>
      <path d="M25 96 Q50 101 75 96 L78 108 Q50 114 22 108 Z" fill="#fff4f8" opacity=".9"/>
      <path d="M30 76 L18 94 L26 98 L33 86 M70 76 L82 94 L74 98 L67 86" fill="#ffc6da" ${sw} stroke-width="2.4"/>
      <path d="M43 86 L50 89 L57 86 L57 93 L50 90 L43 93 Z" fill="${INK}"/>
      <path d="M41 77 Q50 81 59 77" fill="none" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="80" r="1.8" fill="#6fd0e0"/>`;
    front = `<g fill="rgba(255,255,255,.25)" stroke="${INK}" stroke-width="2.6"><circle cx="38.5" cy="55" r="10.5"/><circle cx="61.5" cy="55" r="10.5"/></g>
      <path d="M49 54 Q50 52 51 54 M28 53 L22 51 M72 53 L78 51" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    mouth = `<ellipse cx="50" cy="70" rx="2.6" ry="3" fill="#c0404f" ${sw} stroke-width="1.6"/>`;
  } else if (k === "auryn") {
    extra = `<path d="M22 34 L20 6 L42 20 Z" fill="${c.hair}" ${sw}/><path d="M25 28 L24 13 L36 21 Z" fill="#ffd0dc"/>
      <path d="M78 34 L80 6 L58 20 Z" fill="${c.hair}" ${sw}/><path d="M75 28 L76 13 L64 21 Z" fill="#ffd0dc"/>`;
    body = legs("#ffffff", "#3b3b5c") + `<path d="M32 76 Q50 70 68 76 L72 96 L28 96 Z" fill="#fff" ${sw}/>
      <path d="M26 94 L74 94 L80 106 Q50 111 20 106 Z" fill="#244a8c" ${sw}/>
      <path d="M24 101 Q50 105 76 101" fill="none" stroke="#fff" stroke-width="2"/>
      <path d="M33 76 L50 90 L67 76 L62 74 L50 84 L38 74 Z" fill="#244a8c" ${sw} stroke-width="2.4"/>
      <path d="M41 86 L50 90 L59 86 L58 95 L50 91 L42 95 Z" fill="#ff8fb0" ${sw} stroke-width="2"/>
      <path d="M32 78 L22 96 L29 99 L35 88 M68 78 L78 96 L71 99 L65 88" fill="#fff" ${sw} stroke-width="2.4"/>`;
  } else {
    extra = `<path d="M20 64 Q12 80 18 92 Q24 96 27 88 Q24 78 28 66 Z M80 64 Q88 80 82 92 Q76 96 73 88 Q76 78 72 66 Z" fill="${c.hair}" ${sw} stroke-width="2.4"/>
      <circle cx="24" cy="70" r="5" fill="#fff" ${sw} stroke-width="2"/><circle cx="76" cy="70" r="5" fill="#fff" ${sw} stroke-width="2"/>`;
    body = legs(SKIN, "#5a3a22") + `<path d="M28 98 L72 98 L78 108 Q50 113 22 108 Z" fill="#2c2c34" ${sw}/>
      <path d="M30 76 Q50 70 70 76 L74 100 Q50 104 26 100 Z" fill="#ffadc4" ${sw}/>
      <path d="M30 100 Q50 104 70 100" fill="none" stroke="#e88aa6" stroke-width="2"/>`;
    front = `<g ${sw} stroke-width="2.4"><path d="M38 80 L36 72 L43 76 Z M62 80 L64 72 L57 76 Z" fill="#fff"/>
      <rect x="35" y="75" width="30" height="22" rx="10" fill="#fff"/></g>
      <circle cx="44" cy="85" r="1.6" fill="${INK}"/><circle cx="56" cy="85" r="1.6" fill="${INK}"/>
      <path d="M48 89 Q50 91 52 89" fill="none" stroke="${INK}" stroke-width="1.4"/>
      <path d="M30 86 Q34 94 40 94 M70 86 Q66 94 60 94" fill="#ffadc4" ${sw} stroke-width="2.2"/>`;
  }
  return `<svg class="ava ${cls}" viewBox="0 0 100 124" aria-hidden="true">${hairBack}${body}${extra}${head}${side}${eyes()}${mouth}${bangs}${front}</svg>`;
}

/* ---------- Lapisan data ---------- */
let sb = null;
const api = window.TRIP_DEMO ? window.TRIP_DEMO.api : {
  async select(t) {
    let q = sb.from(t).select("*");
    const { data, error } = await q;
    if (error) throw error;
    return data;
  },
  async insert(t, rows) { const { error } = await sb.from(t).insert(rows); if (error) throw error; },
  async update(t, patch, match) { const { error } = await sb.from(t).update(patch).match(match); if (error) throw error; },
  async upsert(t, rows) { const { error } = await sb.from(t).upsert(rows); if (error) throw error; },
  async remove(t, match) { const { error } = await sb.from(t).delete().match(match); if (error) throw error; },
};

const S = { me: null, data: Object.fromEntries(TABLES.map(t => [t, []])), tab: "peta", mapDay: 0, mapMode: localStorage.getItem("mapMode") || "game", open: new Set(), schedDay: 1, moneyView: "catat" };

/* ---------- Util ---------- */
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2200);
}
function fail(e) { console.error(e); toast("Gagal: " + (e.message || e)); }
const rp = (n) => (Math.round(n) < 0 ? "−" : "") + "Rp" + Math.abs(Math.round(n)).toLocaleString("id-ID");
const rm = (n) => "RM" + Number(n).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (n, cur) => cur === "RM" ? rm(n) : rp(n);
const cents = (x) => Math.round(Number(x) * 100);
const setting = (k, d) => { const r = S.data.settings.find(s => s.key === k); return r ? Number(r.value) : d; };
const members = () => [...S.data.members].sort((a, b) => a.name.localeCompare(b.name));
// Kas bersama: uang patungan bertiga. paid_by = KAS berarti dibayar dari kas, bukan dari dompet pribadi.
const KAS = "kas";
const nameOf = (email) => email === KAS ? "Uang barengan" : (S.data.members.find(m => m.email.toLowerCase() === String(email).toLowerCase()) || {}).name || String(email || "?").split("@")[0];
const firstName = (n) => String(n).split(" ")[0];
const isMe = (email) => S.me && String(email).toLowerCase() === S.me.email.toLowerCase();
const dayDate = (d) => { const x = new Date(CFG.DAY1 + "T00:00:00+07:00"); x.setDate(x.getDate() + d - 1); return x; };
const dayLabel = (d) => dayDate(d).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
const stopsSorted = () => [...S.data.stops].sort((a, b) => a.day - b.day || a.sort - b.sort || a.id - b.id);
const toRp = (e, x) => e.currency === "RM" ? Number(x) * Number(e.rate) : Number(x);

function bothTimes(s) {
  const m = /^(\d{1,2}):(\d{2})/.exec(s.time || "");
  if (!m) return { main: s.time || "—", sub: "" };
  const h = +m[1], mm = m[2];
  const f = (x) => String((x + 24) % 24).padStart(2, "0") + ":" + mm;
  // Seperti di itinerary: jam lokal di atas, jam zona lain di bawahnya.
  if (s.tz === "W") return { main: f(h) + " WIB", sub: f(h + 1) + " MYT" };
  if (s.tz === "M") return { main: f(h) + " MYT", sub: f(h - 1) + " WIB" };
  return { main: s.time, sub: "" };
}
const gmaps = (s) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.map_q || (s.lat + "," + s.lng));
const iconOf = (s) => /^sholat/i.test(s.name || "") ? "🕌" : (KIND_ICON[s.kind] || "📍");
// Data yang masih perkiraan atau belum pasti diberi tanda "perlu dicek".
// Poin "Yang perlu dicek" dari itinerary, dihubungkan ke aktivitas lewat kata kunci di settings.perlu_dicek.
const checksFor = (s) => {
  const list = (S.data.settings.find(x => x.key === "perlu_dicek") || {}).value || [];
  const name = String(s.name || "").toLowerCase();
  return list.filter(c => c && Array.isArray(c.cari) && c.cari.some(k => name.includes(String(k).toLowerCase()))).map(c => c.text);
};
const needsCheck = (s) => checksFor(s).length > 0 || /\b(?:belum (?:ada|pasti|dicek)|tentatif|dikonfirmasi|dipastikan|ditentukan|ditemukan|diverifikasi|opsional|cek harga|cek jam|cek jadwal|cek tarif)/i.test([s.name, s.note, s.tip].join(" "));
const checkTag = (s) => needsCheck(s) ? `<span class="tag warn">perlu dicek</span>` : "";

/* ---------- Progres (dihitung dari data, tidak disimpan) ---------- */
function tripProgress() {
  const all = S.data.stops.length, done = S.data.stops.filter(s => s.done).length;
  return { all, done, pct: all ? Math.round(done / all * 100) : 0 };
}
function packOf(email) {
  const e = String(email).toLowerCase(), ids = new Set(itemsFor(email).map(i => i.id));
  const n = S.data.packing_checks.filter(c => c.member.toLowerCase() === e && ids.has(c.item_id)).length;
  return { n, all: ids.size };
}
const expCountOf = (email) => S.data.expenses.filter(x => String(x.created_by).toLowerCase() === String(email).toLowerCase()).length;

/* ---------- HUD ---------- */
function renderHud() {
  const p = tripProgress(), pk = packOf(S.me.email);
  $("#hudName").textContent = nameOf(S.me.email);
  $("#hudAva").innerHTML = avatar(S.me.email);
  $("#hudSub").textContent = `${p.done} dari ${p.all} aktivitas selesai`;
  $("#hudXp").textContent = `Perjalanan ${p.pct}%`;
  $("#hudNext").textContent = `Bawaanku ${pk.n}/${pk.all} siap`;
  $("#hudXpFill").style.width = p.pct + "%";
  renderCountdown();
}
function renderCountdown() {
  const now = Date.now(), dep = new Date(CFG.DEPART_AT).getTime();
  const el = $("#hudCount");
  if (now < dep) {
    const s = Math.floor((dep - now) / 1000);
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    el.innerHTML = "Berangkat<br><b>" + (d ? d + "h " : "") + h + "j " + m + "m</b>";
  } else {
    const day = Math.floor((now - dayDate(1).getTime()) / 86400000) + 1;
    el.innerHTML = day >= 1 && day <= 6 ? "Trip<br><b>Hari " + day + "/6</b>" : "Trip<br><b>Selesai 🎉</b>";
  }
}

/* ---------- Peta ---------- */
let map = null, layer = null;
function dayChips(el, current, withAll, onPick) {
  const days = [...new Set(S.data.stops.map(s => s.day))].sort((a, b) => a - b);
  el.innerHTML = (withAll ? `<button class="chip" data-d="0" aria-pressed="${current === 0}">Semua<small>6 hari</small></button>` : "") +
    days.map(d => `<button class="chip" data-d="${d}" aria-pressed="${current === d}">Hari ${d}<small>${esc(dayLabel(d))}</small></button>`).join("");
  el.onclick = (ev) => { const b = ev.target.closest("[data-d]"); if (b) onPick(+b.dataset.d); };
}
/* Peta petualangan: papan level bergambar, bukan peta geografis. */
const DAY_ZONE = [
  { t: "Salatiga → Kuala Lumpur", deco: ["✈️", "🏙️", "🎀", "☁️"], bg: "#ffd6ea" },
  { t: "KLCC, Chinatown, TRX", deco: ["🏛️", "🛍️", "🌳", "🚌"], bg: "#d6e9ff" },
  { t: "Batu Caves, Chow Kit, Titiwangsa", deco: ["🐒", "⛰️", "🌳", "🚆"], bg: "#ffe1f0" },
  { t: "Keramat lalu naik ke Genting", deco: ["🚠", "🏔️", "🌲", "☁️"], bg: "#e2dcff" },
  { t: "Genting turun ke KL", deco: ["🍲", "🏔️", "🌲", "🚗"], bg: "#ffd6ea" },
  { t: "Pulang ke Salatiga", deco: ["✈️", "🏠", "🎀", "☁️"], bg: "#d6e9ff" },
];
const FILL = ["🌸", "💗", "🌷", "⭐", "🎀", "🌼", "☁️", "🌸"];
function renderBoard() {
  const el = $("#board");
  const W = Math.max(300, el.clientWidth || 340);
  const list = stopsSorted().filter(s => !S.mapDay || s.day === S.mapDay);
  const next = stopsSorted().find(s => !s.done);
  const STEP = 92, SIGN = 140, PAD = 40, amp = Math.min(110, W / 2 - 52), cx = W / 2;
  let y = PAD, i = 0, html = "", zones = "", pts = [];
  const days = [...new Set(list.map(s => s.day))];
  days.forEach(d => {
    const z = DAY_ZONE[d - 1] || DAY_ZONE[0];
    const ds = list.filter(s => s.day === d), top = y;
    const done = ds.filter(s => s.done).length;
    html += `<div class="sign" style="top:${y}px"><b>Hari ${d}</b><span>${esc((settingJson("info_hari") || {})[d] || z.t)}</span><small>${esc(dayLabel(d))} · ${done}/${ds.length} aktivitas</small></div>`;
    y += SIGN;
    ds.forEach((s, k) => {
      const x = cx + amp * Math.sin(i * 0.95);
      pts.push([x, y]);
      const isNext = next && next.id === s.id;
      html += `<button class="node${s.done ? " done" : ""}${isNext ? " next" : ""}" style="left:${x}px;top:${y}px" data-mission="${s.id}" aria-label="Aktivitas ${esc(s.name)}">
        ${isNext ? '<i class="flag">🚩</i>' : ""}<span class="ne">${s.done ? "✅" : iconOf(s)}</span><b>${k + 1}</b>
        <em class="lbl ${x > cx ? "l" : "r"}" style="max-width:${Math.round(Math.max(90, Math.min(160, x > cx ? x - 52 : W - x - 52)))}px">${esc(bothTimes(s).main.replace(/ (WIB|MYT)$/, ""))} · ${esc(s.name)}</em></button>`;
      // hiasan di sisi yang kosong
      const side = x > cx ? 1 : -1, h = (s.id * 7 + k * 3) % FILL.length;
      const dx = cx - side * (amp * 0.55 + 30 + (s.id % 3) * 14);
      html += `<span class="deco" style="left:${dx}px;top:${y + 26}px">${k % 3 === 1 ? z.deco[k % z.deco.length] : FILL[h]}</span>`;
      y += STEP; i++;
    });
    y += 18;
    zones += `<div class="zone" style="top:${top - 14}px;height:${y - top + 4}px;--zbg:${z.bg}"></div>`;
  });
  const H = y + PAD;
  let d = "";
  pts.forEach(([x, yy], n) => {
    if (!n) { d = `M${x},${yy}`; return; }
    const [px, py] = pts[n - 1], gap = yy - py;
    d += ` C${px},${py + gap * .55} ${x},${yy - gap * .55} ${x},${yy}`;
  });
  // Party berdiri di aktivitas berikutnya (atau yang terakhir kalau semua selesai).
  const idx = list.findIndex(s => next && s.id === next.id);
  const at = pts[idx >= 0 ? idx : pts.length - 1];
  const party = at ? `<div class="party" id="party">${members().map(m => avatar(m.email)).join("")}</div>` : "";
  el.style.height = H + "px";
  el.innerHTML = zones + `<svg class="trail" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <path d="${d}" class="t1"/><path d="${d}" class="t2"/><path d="${d}" class="t3"/></svg>` + html + party +
    (list.length ? "" : '<div class="empty-note">Belum ada aktivitas.</div>');
  if (!at) return;
  const p = $("#party"), place = ([x, yy]) => { p.style.left = (x - 8) + "px"; p.style.top = (yy - 36) + "px"; };
  const prev = S.partyAt && S.partyAt.day === S.mapDay ? S.partyAt.xy : null;
  if (prev && (prev[0] !== at[0] || prev[1] !== at[1])) {
    place(prev);
    p.classList.add("walking");
    requestAnimationFrame(() => requestAnimationFrame(() => { place(at); }));
    setTimeout(() => p.classList.remove("walking"), 1400);
  } else place(at);
  S.partyAt = { day: S.mapDay, xy: at };
}

function renderMap() {
  // Peta ikut hari yang dipilih di Dashboard.
  S.mapDay = S.dashDay || 1;
  // Dashboard menampilkan dua peta sekaligus: peta petualangan dan peta asli.
  renderBoard();
  if (!window.L) { $("#map").innerHTML = '<div class="empty-note">Peta butuh internet.</div>'; return; }
  if (!map) {
    map = L.map("map", { zoomControl: false, attributionControl: true });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", {
      maxZoom: 19, subdomains: "abc",
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · HOT'
    }).addTo(map);
    layer = L.layerGroup().addTo(map);
  }
  layer.clearLayers();
  // Peta asli hanya untuk tempat: lewati baris kerja dan perjalanan.
  const stops = stopsSorted().filter(s => s.lat != null && s.lng != null && !["laptop", "car", "train"].includes(s.kind) && (!S.mapDay || s.day === S.mapDay));
  const next = stopsSorted().find(s => !s.done);
  const pts = [], myPts = [];
  const byDay = {};
  stops.forEach(s => (byDay[s.day] ||= []).push(s));
  Object.entries(byDay).forEach(([d, list]) => {
    const color = DAY_COLORS[(d - 1) % DAY_COLORS.length];
    const line = list.map(s => [s.lat, s.lng]);
    L.polyline(line, { color: "#fff8e8", weight: 9, opacity: .95, lineCap: "round", lineJoin: "round" }).addTo(layer);
    L.polyline(line, { color, weight: 4, dashArray: "2 9", opacity: 1, lineCap: "round" }).addTo(layer);
    // Titik yang sama dipakai beberapa aktivitas: tampilkan satu penanda saja.
    const seen = new Map();
    list.forEach((s, i) => seen.set(s.lat + "," + s.lng, { s, n: i + 1, all: [...(seen.get(s.lat + "," + s.lng)?.all || []), s] }));
    seen.forEach(({ s, n, all }) => {
      const done = all.every(x => x.done), isNext = next && all.some(x => x.id === next.id);
      const target = all.find(x => !x.done) || s;
      const icon = L.divIcon({ className: "", iconSize: [40, 48], iconAnchor: [20, 46],
        html: `<div class="pin${done ? " done" : ""}${isNext ? " next" : ""}" style="--c:${color}"><span class="pe">${done ? "✅" : iconOf(target)}</span><b>${n}</b></div>` });
      L.marker([s.lat, s.lng], { icon, title: target.name, zIndexOffset: isNext ? 1000 : 0 }).on("click", () => showMission(target.id)).addTo(layer);
      pts.push([s.lat, s.lng]);
      if (s.lng < 105) myPts.push([s.lat, s.lng]); // titik di Malaysia
    });
  });
  setTimeout(() => {
    map.invalidateSize();
    // Fokus ke titik Malaysia; jalur ke Semarang tetap tergambar keluar layar.
    const fit = myPts.length ? myPts : pts;
    if (fit.length) map.fitBounds(fit, { padding: [36, 36], maxZoom: 15 });
    else map.setView([3.139, 101.6869], 11);
  }, 50);
}
function showMission(id) {
  const s = S.data.stops.find(x => x.id === id); if (!s) return;
  const t = bothTimes(s), el = $("#mission");
  el.hidden = false;
  el.innerHTML = `
    <button class="close" data-close-mission aria-label="Tutup">×</button>
    <div class="muted small">Hari ${s.day} · ${esc(t.main)}${t.sub ? " / " + esc(t.sub) : ""}</div>
    <h3>${iconOf(s)} ${esc(s.name)}</h3>
    <div class="meta">
      ${s.area ? `<span class="tag">${esc(s.area)}</span>` : ""}
      ${s.duration ? `<span class="tag">⏱ ${esc(s.duration)}</span>` : ""}
      ${s.est_rm != null ? `<span class="tag amber">${s.est_rm > 0 ? "perkiraan RM" + esc(s.est_rm) : "gratis"}</span>` : ""}
      ${s.done ? `<span class="tag ok">Selesai</span>` : ""}
      ${checkTag(s)}
    </div>
    ${s.note ? `<div class="det">${esc([s.duration, s.note].filter(Boolean).join(", "))}</div>` : ""}
    ${s.howto ? `<div class="det"><b>Cara ke sana:</b> ${esc(s.howto)}</div>` : ""}
    ${s.tip ? `<div class="det"><b>Tips:</b> ${esc(s.tip)}</div>` : ""}
    <div class="actions">
      <button class="btn ${s.done ? "" : "ok"}" data-done="${s.id}">${s.done ? "Batalkan selesai" : "Tandai selesai"}</button>
      <a class="btn" href="${esc(gmaps(s))}" target="_blank" rel="noopener">Google Maps</a>
    </div>`;
}
async function toggleStop(id) {
  const s = S.data.stops.find(x => x.id === id); if (!s) return;
  const done = !s.done;
  s.done = done; renderAll();
  if (!$("#mission").hidden) showMission(id);
  try { await api.update("stops", { done }, { id }); toast(done ? "Aktivitas selesai" : "Ditandai belum selesai"); }
  catch (e) { s.done = !done; renderAll(); fail(e); }
}

/* ---------- Dashboard Hari ini ---------- */
const tripDayNow = () => { const d = Math.floor((Date.now() - dayDate(1).getTime()) / 86400000) + 1; return d >= 1 && d <= 6 ? d : null; };
const dayOfTime = (iso) => Math.floor((new Date(iso).getTime() - dayDate(1).getTime()) / 86400000) + 1;
function renderDashboard() {
  if (!S.dashDay) S.dashDay = tripDayNow() || 1;
  const d = S.dashDay, today = tripDayNow() === d;
  dayChips($("#dashDays"), d, false, x => { S.dashDay = x; renderDashboard(); });
  const list = stopsSorted().filter(s => s.day === d);
  const done = list.filter(s => s.done).length;
  $("#dashHead").innerHTML = `<h2>${today ? "Hari ini, " : ""}Hari ${d}, ${esc(dayLabel(d))}</h2><span class="muted small">${done}/${list.length} selesai</span>`;
  const sub = (settingJson("info_hari") || {})[d];
  $("#dashSub").textContent = sub || ""; $("#dashSub").hidden = !sub;

  // Aktivitas berikutnya
  const next = list.find(s => !s.done);
  if (next) {
    const t = bothTimes(next);
    $("#dashNext").innerHTML = `<div class="card dcard next">
      <div class="dlabel">Berikutnya</div>
      <div class="dnext"><div class="tm">${esc(t.main.replace(/ (WIB|MYT)$/, ""))}<small>${esc(t.main.slice(-3))}</small>${t.sub ? `<small class="eq">${esc(t.sub)}</small>` : ""}</div>
      <div><div class="nm">${iconOf(next)} ${esc(next.name)}</div>${next.note ? `<div class="det full">${esc(next.note)}</div>` : ""}</div></div>
      <div class="actions"><button class="btn ok" data-done="${next.id}">Tandai selesai</button>
      ${next.map_q ? `<a class="btn" href="${esc(gmaps(next))}" target="_blank" rel="noopener">Google Maps</a>` : ""}</div></div>`;
  } else $("#dashNext").innerHTML = list.length ? `<div class="card dcard"><div class="dlabel">Berikutnya</div><p class="muted">Semua aktivitas hari ini sudah selesai.</p></div>` : "";

  renderRouteEditor(d, list);

  // Peringatan hari ini
  const warn = list.filter(needsCheck);
  $("#dashWarn").innerHTML = `<div class="card dcard warnbox"><div class="dlabel">⚠️ Perlu dicek hari ini (${warn.length})</div>
    ${warn.length ? `<ul class="dlist">${warn.map(s => `<li class="${s.done ? "done" : ""}"><b>${esc(s.time)} ${esc(s.tz === "W" ? "WIB" : "MYT")}</b> ${esc(s.name)}<span>${esc(checksFor(s).join(" ") || s.note || "")}</span></li>`).join("")}</ul>` : `<p class="muted small">Tidak ada yang perlu dicek hari ini.</p>`}</div>`;

  // Keuangan hari ini
  const rate = setting("rate", 4300), me = S.me.email.toLowerCase(), est = estRm(list);
  const exDay = S.data.expenses.filter(e => dayOfTime(e.spent_at) === d);
  const totalDay = exDay.reduce((a, e) => a + toRp(e, e.amount), 0);
  const mineDay = exDay.reduce((a, e) => {
    if (!e.shared) return a + (String(e.paid_by).toLowerCase() === me ? toRp(e, e.amount) : 0);
    const s = S.data.expense_shares.find(x => x.expense_id === e.id && x.member.toLowerCase() === me);
    return a + (s ? toRp(e, s.share) : 0);
  }, 0);
  const wallets = walletInfo(S.me.email);
  $("#dashMoney").innerHTML = `<div class="card dcard"><div class="dlabel">💰 Keuangan hari ini</div>
    <div class="stats">
      <div class="stat"><span>Perkiraan per orang</span><b>${est ? rm(est) : "-"}</b><small>${est ? rp(est * rate) : ""}</small></div>
      <div class="stat"><span>Tercatat hari ini</span><b>${rp(totalDay)}</b><small>${exDay.length} catatan, bagianku ${rp(mineDay)}</small></div>
    </div>
    ${wallets.map(w => `<div class="line"><span>${w.icon} Saldo ${w.label}ku <small class="muted">(awal ${rm(w.modal)})</small></span><span class="num ${w.left < 0 ? "neg" : ""}">${rm(w.left)}</span></div>`).join("")}
    ${(() => { const k = kasInfo(); return `<div class="line"><span>💰 Uang barengan <small class="muted">(awal ${rm(k.awal)})</small></span><span class="num ${k.left < 0 ? "neg" : ""}">${rm(k.left)}</span></div>`; })()}
    <button class="btn primary" data-go="uang">Catat pengeluaran</button></div>`;

  // Tempat yang perlu dicek lokasinya hari ini
  const seen = new Set(), places = [];
  list.forEach(s => { if (!s.map_q || ["laptop", "car", "train"].includes(s.kind) || seen.has(s.map_q)) return; seen.add(s.map_q); places.push(s); });
  $("#dashPlaces").innerHTML = places.length ? `<div class="card dcard"><div class="dlabel">📍 Cek tempat hari ini (${places.length})</div>
    <ul class="dlist">${places.map(s => `<li><b>${esc(s.time)}</b> ${esc(s.map_q)}<span>${esc(s.area || "")}</span><a class="btn sm" href="${esc(gmaps(s))}" target="_blank" rel="noopener">Buka peta</a></li>`).join("")}</ul></div>` : "";

  // Persiapan yang belum beres
  const prep = S.data.packing_items.filter(i => i.cat === "Persiapan" && !/sudah/i.test(i.note || "")).sort((a, b) => a.sort - b.sort);
  renderMap();
  $("#dashPrep").innerHTML = prep.length ? `<div class="card dcard"><div class="dlabel">📝 Persiapan belum beres (${prep.length})</div>
    <ul class="dlist">${prep.map(i => `<li>${esc(i.text)}${i.note ? `<span>${esc(i.note)}</span>` : ""}</li>`).join("")}</ul></div>` : "";
}

/* ---------- Edit rute (di Dashboard) ---------- */
const KIND_LABEL = { pin: "📍 Tempat", food: "🍜 Makan", car: "🚗 Mobil atau Grab", train: "🚆 Kereta", plane: "✈️ Pesawat", bed: "🛏️ Hotel atau istirahat", laptop: "💻 Kerja" };
// Urutan waktu dalam menit WIB, supaya jam WIB dan MYT bisa dibandingkan.
const wibMinutes = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(s.time || ""); if (!m) return 99999; return (+m[1]) * 60 + (+m[2]) - (s.tz === "M" ? 60 : 0); };
function renderRouteEditor(day, list) {
  const el = $("#dashRoute"); if (!el) return;
  // Data teman masuk saat sedang mengisi formulir: jangan gambar ulang supaya isian tidak hilang.
  if (S.live && el.querySelector("form")) return;
  const open = S.routeOpen, editing = S.routeEdit;
  const form = (s) => `<form class="routeform" data-routeform="${s ? s.id : "new"}">
      <div class="grid2">
        <label>Jam<input name="time" type="time" value="${esc(s ? s.time : "")}" required></label>
        <label>Zona<select name="tz"><option value="M" ${!s || s.tz === "M" ? "selected" : ""}>MYT (Malaysia)</option><option value="W" ${s && s.tz === "W" ? "selected" : ""}>WIB</option></select></label>
      </div>
      <label>Nama aktivitas<input name="name" maxlength="120" value="${esc(s ? s.name : "")}" required placeholder="mis. MAKAN - Nasi lemak"></label>
      <label>Jenis<select name="kind">${Object.entries(KIND_LABEL).map(([k, v]) => `<option value="${k}" ${s && s.kind === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <label>Keterangan<textarea name="note" rows="2" maxlength="400" placeholder="mis. 30 mnt, sekitar RM15 per orang">${esc(s ? s.note || "" : "")}</textarea></label>
      <div class="grid2">
        <label>Cari di peta<input name="map_q" maxlength="120" value="${esc(s ? s.map_q || "" : "")}" placeholder="mis. Pavilion Kuala Lumpur"></label>
        <label>Perkiraan RM<input name="est_rm" type="number" min="0" step="0.5" inputmode="decimal" value="${s && s.est_rm != null ? s.est_rm : ""}"></label>
      </div>
      <label>Alasan ${s ? "perubahan" : "menambah"}<input name="reason" maxlength="200" ${s ? "required" : ""} placeholder="${s ? "mis. tempatnya tutup, ganti ke yang dekat hotel" : "mis. saran Kak Yusra (boleh kosong)"}"></label>
      <div class="actions"><button class="btn primary sm" type="submit">Simpan</button><button class="btn ghost sm" type="button" data-routeedit="">Batal</button></div>
    </form>`;
  // Formulir alasan untuk membatalkan atau memulihkan aktivitas.
  const reasonForm = (s, mode) => `<form class="routeform" data-routereason="${mode}:${s.id}">
      <div class="nm">${mode === "batal" ? "Batalkan" : "Pulihkan"}: ${esc(s.name)}</div>
      <label>Alasan<input name="reason" maxlength="200" required placeholder="${mode === "batal" ? "mis. hujan, waktunya tidak cukup" : "mis. ternyata jadi pergi"}"></label>
      <div class="actions"><button class="btn primary sm" type="submit">${mode === "batal" ? "Batalkan aktivitas" : "Pulihkan"}</button><button class="btn ghost sm" type="button" data-routeedit="">Tidak jadi</button></div>
    </form>`;
  const cancelled = S.cancelled.stops.filter(s => s.day === day).sort((a, b) => wibMinutes(a) - wibMinutes(b));
  const logs = S.data.change_log.filter(l => l.kind === "stop" && (l.after?.day === day || l.before?.day === day)).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  el.innerHTML = `<div class="card dcard routecard">
    <div class="dlabel">✏️ Edit rute hari ini <button class="btn ghost sm" data-routeopen="${open ? "" : "1"}">${open ? "Tutup" : "Buka"}</button></div>
    ${open ? `<div class="routelist">${list.map(s => editing === s.id ? form(s) : editing === "batal:" + s.id ? reasonForm(s, "batal") : `<div class="routerow${s.done ? " done" : ""}">
        <span class="rt">${esc(s.time)} <small>${s.tz === "W" ? "WIB" : "MYT"}</small></span>
        <span class="rn">${iconOf(s)} ${esc(s.name)}</span>
        <span class="ra"><button class="btn ghost sm" data-routeedit="${s.id}">Ubah</button><button class="btn ghost sm" data-routeedit="batal:${s.id}">Batalkan</button></span>
      </div>`).join("")}</div>
      ${editing === "new" ? form(null) : `<button class="btn primary" data-routeedit="new">+ Tambah aktivitas</button>`}
      ${cancelled.length ? `<div class="dsub">Dibatalkan (${cancelled.length})</div>${cancelled.map(s => editing === "pulihkan:" + s.id ? reasonForm(s, "pulihkan") : `<div class="routerow cancelled">
        <span class="rt">${esc(s.time)} <small>${s.tz === "W" ? "WIB" : "MYT"}</small></span>
        <span class="rn"><s>${esc(s.name)}</s><small class="why">Alasan: ${esc(s.cancel_reason || "-")}</small></span>
        <span class="ra"><button class="btn ghost sm" data-routeedit="pulihkan:${s.id}">Pulihkan</button></span>
      </div>`).join("")}` : ""}
      ${historyList(logs, "Riwayat perubahan rute")}
      <p class="hint">Urutan otomatis mengikuti jam. Tidak ada yang terhapus: yang dibatalkan tetap tersimpan beserta alasannya.</p>` : `<p class="hint">${list.length} aktivitas${cancelled.length ? `, ${cancelled.length} dibatalkan` : ""}${logs.length ? `, ${logs.length} perubahan tercatat` : ""}. Buka untuk mengubah, menambah, atau membatalkan aktivitas.</p>`}
  </div>`;
}
// Daftar riwayat perubahan: siapa, kapan, apa yang berubah, dan alasannya.
const FIELD_LABEL = { time: "jam", tz: "zona", name: "nama", kind: "jenis", note: "keterangan", map_q: "peta", est_rm: "perkiraan RM", title: "judul", amount: "jumlah", currency: "mata uang", category: "kategori", place: "tempat", paid_by: "dibayar", shared: "split bill", method: "cara bayar", rate: "kurs", shares: "pembagian" };
const ACTION_LABEL = { tambah: "menambah", ubah: "mengubah", batal: "membatalkan", pulihkan: "memulihkan" };
function fmtVal(k, v) {
  if (v == null || v === "") return "kosong";
  if (k === "paid_by") return nameOf(v);
  if (k === "tz") return v === "W" ? "WIB" : "MYT";
  if (k === "shared") return v ? "ya" : "tidak";
  if (k === "shares" && Array.isArray(v)) return v.map(s => nameOf(s.member) + " " + s.share).join(", ");
  return String(v);
}
function diffText(before, after) {
  if (!before || !after) return "";
  return Object.keys(FIELD_LABEL).filter(k => k in after && JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null))
    .map(k => `${FIELD_LABEL[k]}: ${esc(fmtVal(k, before[k]))} → ${esc(fmtVal(k, after[k]))}`).join("; ");
}
function historyList(logs, title) {
  if (!logs.length) return "";
  return `<details class="histbox"><summary>🕘 ${title} (${logs.length})</summary>${logs.slice(0, 40).map(l => {
    const when = new Date(l.at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kuala_Lumpur" });
    const d = l.action === "ubah" ? diffText(l.before, l.after) : "";
    return `<div class="hist"><div><b>${esc(nameOf(l.who))}</b> ${ACTION_LABEL[l.action] || esc(l.action)} <b>${esc(l.label)}</b> <span class="muted small">${when} MYT</span></div>
      ${d ? `<div class="small">${d}</div>` : ""}${l.reason ? `<div class="small why">Alasan: ${esc(l.reason)}</div>` : ""}</div>`;
  }).join("")}</details>`;
}
async function saveRoute(form) {
  const id = form.dataset.routeform, f = form.elements, day = S.dashDay || 1;
  const est = f.est_rm.value === "" ? null : Number(f.est_rm.value);
  const row = { day, time: f.time.value, tz: f.tz.value, name: f.name.value.trim(), kind: f.kind.value, note: f.note.value.trim(), map_q: f.map_q.value.trim(), est_rm: est };
  const reason = f.reason.value.trim();
  if (!row.name || !row.time) return toast("Isi jam dan nama aktivitas.");
  if (id !== "new" && !reason) return toast("Isi alasan perubahannya dulu.");
  const pick = (s) => ({ day: s.day, time: s.time, tz: s.tz, name: s.name, kind: s.kind, note: s.note || "", map_q: s.map_q || "", est_rm: s.est_rm ?? null });
  try {
    if (id === "new") {
      await api.insert("stops", [{ ...row, sort: day * 1000 + 999, area: "", howto: "", duration: "", tip: "", done: false }]);
      await reload("stops");
      const added = S.data.stops.filter(s => s.day === day && s.name === row.name && s.time === row.time).sort((a, b) => b.id - a.id)[0];
      await logChange("stop", added ? added.id : "", "tambah", row.name, reason, null, row);
    } else {
      const old = S.data.stops.find(s => s.id === +id);
      if (old && old.map_q !== row.map_q) { row.lat = null; row.lng = null; }
      await api.update("stops", row, { id: +id });
      await logChange("stop", id, "ubah", row.name, reason, old ? pick(old) : null, pick(row));
      await reload("stops");
    }
    await resortDay(day);
    S.routeEdit = null; toast("Rute tersimpan"); renderAll();
  } catch (err) { fail(err); }
}
// Batalkan atau pulihkan aktivitas: datanya tidak dihapus, hanya ditandai beserta alasannya.
async function reasonRoute(form) {
  const [mode, sid] = form.dataset.routereason.split(":"), id = +sid, reason = form.elements.reason.value.trim();
  if (!reason) return toast("Isi alasannya dulu.");
  const s = [...S.data.stops, ...S.cancelled.stops].find(x => x.id === id); if (!s) return;
  try {
    const cancel = mode === "batal";
    await api.update("stops", { cancelled: cancel, cancel_reason: cancel ? reason : "" }, { id });
    await logChange("stop", id, cancel ? "batal" : "pulihkan", s.name, reason, { day: s.day }, { day: s.day });
    await reload("stops");
    S.routeEdit = null; toast(cancel ? "Aktivitas dibatalkan" : "Aktivitas dipulihkan"); renderAll();
  } catch (err) { fail(err); }
}
// Susun ulang nomor urut aktivitas satu hari mengikuti jam.
async function resortDay(day) {
  const list = S.data.stops.filter(s => s.day === day).sort((a, b) => wibMinutes(a) - wibMinutes(b) || a.sort - b.sort);
  for (let i = 0; i < list.length; i++) {
    const want = day * 1000 + (i + 1) * 10;
    if (list[i].sort !== want) { await api.update("stops", { sort: want }, { id: list[i].id }); list[i].sort = want; }
  }
}

/* ---------- Jadwal ---------- */
function renderSchedule() {
  dayChips($("#schedDays"), S.schedDay, false, d => { S.schedDay = d; renderSchedule(); });
  const list = stopsSorted().filter(s => s.day === S.schedDay);
  const done = list.filter(s => s.done).length;
  const est = estRm(list);
  $("#schedHead").innerHTML = `<h2>Hari ${S.schedDay}, ${esc(dayLabel(S.schedDay))}</h2><span class="muted small">${done}/${list.length} selesai</span>`;
  const sub = (settingJson("info_hari") || {})[S.schedDay];
  $("#schedSub").textContent = sub ? sub + ". Jam MYT (Malaysia) = WIB + 1 jam." : "";
  $("#schedSub").hidden = !sub;
  $("#schedEst").innerHTML = est ? `Perkiraan biaya hari ini sekitar <b>${rm(est)}</b> per orang (${rp(est * setting("rate", 4300))}). Angka perkiraan, belum termasuk pengeluaran nyata.` : "";
  $("#schedEst").hidden = !est;
  $("#schedList").innerHTML = list.length ? list.map(s => {
    const t = bothTimes(s), open = S.open.has(s.id);
    // Keterangan dari itinerary selalu tampil utuh, sama seperti di PDF.
    const line = [s.duration, s.note].filter(Boolean).join(", ");
    const hasMore = s.howto || s.est_rm != null || s.tip || s.area || s.map_q;
    const cat = /^SHOLAT/i.test(s.name) ? " cat-sholat" : /^MAKAN/i.test(s.name) ? " cat-makan" : /^KERJA/i.test(s.name) ? " cat-kerja" : ["car", "train"].includes(s.kind) ? " cat-jalan" : "";
    return `<div class="row${cat}${s.done ? " done" : ""}${open ? " open" : ""}">
      <div class="tm">${esc(t.main.replace(/ (WIB|MYT)$/, ""))}<small>${esc(t.main.slice(-3))}</small>${t.sub ? `<small class="eq">${esc(t.sub)}</small>` : ""}</div>
      <button class="rowmain" ${hasMore ? `data-expand="${s.id}" aria-expanded="${open}"` : "disabled"}>
        <span class="nm">${iconOf(s)} ${esc(s.name)}</span>
        ${line ? `<span class="det full">${esc(line)}</span>` : ""}
        ${needsCheck(s) ? checkTag(s) : ""}
        ${hasMore && !open ? `<span class="more">Lihat lokasi</span>` : ""}
      </button>
      <button class="tick" data-done="${s.id}" aria-pressed="${!!s.done}" aria-label="Tandai selesai: ${esc(s.name)}">✓</button>
      ${open ? `<div class="detail">
        ${checksFor(s).map(c => `<div class="warnline"><b>Perlu dicek</b> ${esc(c)}</div>`).join("")}
        ${s.area ? `<div><b>Tempat</b> ${esc(s.area)}</div>` : ""}
        ${s.howto ? `<div><b>Cara ke sana</b> ${esc(s.howto)}</div>` : ""}
        ${s.duration ? `<div><b>Durasi</b> ${esc(s.duration)}</div>` : ""}
        ${s.est_rm != null ? `<div><b>Perkiraan biaya</b> ${s.est_rm > 0 ? "sekitar RM" + esc(s.est_rm) : "gratis"}</div>` : ""}
        ${s.tip ? `<div><b>Tips</b> ${esc(s.tip)}</div>` : ""}
        ${s.map_q ? `<a class="btn sm" href="${esc(gmaps(s))}" target="_blank" rel="noopener">Buka di Google Maps</a>` : ""}
      </div>` : ""}
    </div>`;
  }).join("") : '<div class="empty-note">Belum ada jadwal.</div>';
  renderTripInfo();
}
const settingJson = (k) => { const r = S.data.settings.find(s => s.key === k); return r ? r.value : null; };
// Halaman "Waktu dan tempat sholat" dan "Yang perlu dicek" dari itinerary.
function renderTripInfo() {
  const sh = settingJson("info_sholat"), cek = settingJson("perlu_dicek");
  $("#tripInfo").innerHTML = (sh ? `<details class="card info">
      <summary>🕌 Waktu dan tempat sholat</summary>
      <p class="hint">${esc(sh.judul || "")}</p>
      <div class="tblwrap"><table class="ptable"><thead><tr>${(sh.kolom || []).map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${(sh.baris || []).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <ul>${(sh.catatan || []).map(c => `<li>${esc(c)}</li>`).join("")}</ul>
    </details>` : "") + (Array.isArray(cek) && cek.length ? `<details class="card info">
      <summary>🔎 Yang perlu dicek (${cek.length})</summary>
      <ul>${cek.map(c => `<li>${esc(typeof c === "string" ? c : c.text)}</li>`).join("")}</ul>
    </details>` : "");
}
const estRm = (list) => list.reduce((a, s) => a + (Number(s.est_rm) || 0), 0);

/* ---------- Tiket & hotel ---------- */
function fmtDate(d) { return d ? new Date(d + "T00:00:00+07:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" }) : ""; }
function renderTickets() {
  const myFirst = firstName(nameOf(S.me.email)).toLowerCase();
  const rows = [...S.data.bookings].sort((a, b) => a.sort - b.sort || a.id - b.id);
  $("#ticketList").innerHTML = rows.length ? rows.map(b => {
    const d = b.details || {};
    if (b.kind === "flight") {
      return `<article class="card ticket flight">
        <div class="top"><div><div class="kind">✈️ Penerbangan · ${esc(fmtDate(b.date_from))}</div><h3>${esc(b.title)}</h3></div></div>
        <div class="route">
          <div class="end"><b>${esc(b.time_from)}</b><span>${esc(b.place_from)}</span></div>
          <div class="mid">✈<br>${esc(d.duration || "")}</div>
          <div class="end r"><b>${esc(b.time_to)}</b><span>${esc(b.place_to)}</span></div>
        </div>
        <div class="pax">${(d.bookings || []).map(p => `
          <div class="pnr">
            <span class="muted small">Kode booking</span>
            <span class="code">${esc(p.code)}</span><button class="copy" data-copy="${esc(p.code)}">Salin</button>
            <div class="people">${(p.people || []).map(x => `
              <div class="${firstName(x.name).toLowerCase() === myFirst ? "me" : ""}"><span class="who">${avatar(x.name, "mini")}${esc(x.name)} · Kursi ${esc(x.seat)}</span><span class="muted">${esc(x.bag)}</span></div>`).join("")}
            </div>
            ${p.extra || p.booked ? `<div class="hint">${[p.extra, p.booked ? "Dipesan " + p.booked : ""].filter(Boolean).map(esc).join(", ")}</div>` : ""}
          </div>`).join("")}
        </div>
        ${d.class ? `<div class="hint">${esc(d.class)}</div>` : ""}
        ${b.note ? `<div class="det">💡 ${esc(b.note)}</div>` : ""}
      </article>`;
    }
    const empty = !d.ref && !d.room;
    const nights = d.nights || (b.date_from && b.date_to ? Math.round((new Date(b.date_to) - new Date(b.date_from)) / 86400000) : null);
    return `<article class="card ticket hotel${empty ? " empty" : ""}">
      <div class="kind">🏨 Hotel</div>
      <h3>${esc(b.title)}</h3>
      <dl class="kv">
        <dt>Check-in</dt><dd>${esc(fmtDate(b.date_from))}</dd>
        <dt>Check-out</dt><dd>${esc(fmtDate(b.date_to))}</dd>
        ${nights ? `<dt>Malam</dt><dd>${nights} malam</dd>` : ""}
        ${b.place_from ? `<dt>Lokasi</dt><dd>${esc(b.place_from)}</dd>` : ""}
        ${d.room ? `<dt>Kamar</dt><dd>${esc(d.room)} × ${esc(d.rooms || 1)}</dd>` : ""}
        ${d.ref ? `<dt>Booking</dt><dd><span class="code">${esc(d.ref)}</span> <button class="copy" data-copy="${esc(String(d.ref).replace(/\D/g, ""))}">Salin</button></dd>` : ""}
        ${d.booked_by ? `<dt>Atas nama</dt><dd>${esc(d.booked_by)}</dd>` : ""}
        ${d.room_usd ? `<dt>Biaya kamar</dt><dd>USD ${esc(d.room_usd)}${d.discount_usd ? `, diskon USD ${esc(d.discount_usd)}` : ""}</dd>` : ""}
        ${d.price_idr ? `<dt>Total</dt><dd>${rp(d.price_idr)}${d.price_usd ? ` (USD ${esc(d.price_usd)})` : ""}</dd>` : ""}
        ${d.paid_at ? `<dt>Dibayar</dt><dd>${esc(d.paid_at)}</dd>` : ""}
      </dl>
      ${b.place_from ? `<div class="actions"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.title + " " + b.place_from)}">Google Maps</a></div>` : ""}
      ${b.note ? `<div class="det">💡 ${esc(b.note)}</div>` : ""}
    </article>`;
  }).join("") : '<div class="card empty-note">Belum ada data tiket.</div>';
}

/* ---------- Bawaan ---------- */
// Barang bersama (owner kosong) tampil untuk semua. Barang tambahan pribadi (owner = email)
// hanya ada di daftar pemiliknya, tapi tetap terlihat oleh yang lain di bagian "Bawaan teman".
const sameEmail = (a, b) => String(a || "").toLowerCase() === String(b || "").toLowerCase();
const itemsFor = (email) => S.data.packing_items.filter(i => !i.owner || sameEmail(i.owner, email));
function renderPacking() {
  const sortI = (a, b) => a.sort - b.sort || a.id - b.id;
  const items = itemsFor(S.me.email).sort(sortI);
  const mem = members();
  const checks = S.data.packing_checks;
  const has = (id, email) => checks.some(c => c.item_id === id && sameEmail(c.member, email));
  const mine = items.filter(i => has(i.id, S.me.email)).length;
  $("#packProgress").textContent = `${mine}/${items.length} siap`;
  const cats = [...new Set(items.map(i => i.cat))];
  $("#packList").innerHTML = (items.length ? cats.map(cat => `
    <div class="cat"><h3>${esc(cat)}</h3><div class="card">
      ${items.filter(i => i.cat === cat).map(i => `
        <div class="item">
          <button class="tick" data-pack="${i.id}" aria-pressed="${has(i.id, S.me.email)}" aria-label="Centang ${esc(i.text)}">✓</button>
          <div><div class="nm">${esc(i.text)} ${i.owner ? '<span class="tag own">punyaku</span>' : ""}</div>${i.note ? `<div class="det">${esc(i.note)}</div>` : ""}</div>
          <div class="dots">${(i.owner ? mem.filter(m => sameEmail(m.email, i.owner)) : mem).map(m => `<span class="dot${has(i.id, m.email) ? " on" : ""}" title="${esc(m.name)}">${avatar(m.email)}</span>`).join("")}</div>
          <button class="x" data-unpack="${i.id}" aria-label="Hapus ${esc(i.text)}">×</button>
        </div>`).join("")}
    </div></div>`).join("") : '<div class="card empty-note">Belum ada barang.</div>')
    + friendsPacking(has, sortI);
  const sel = $("#packCat"), cur = sel.value;
  const allCats = [...new Set([...cats, "Tambahan"])];
  sel.innerHTML = allCats.map(c => `<option>${esc(c)}</option>`).join("");
  if (allCats.includes(cur)) sel.value = cur;
}
function friendsPacking(has, sortI) {
  const others = members().filter(m => !sameEmail(m.email, S.me.email));
  const blocks = others.map(m => {
    const own = S.data.packing_items.filter(i => sameEmail(i.owner, m.email)).sort(sortI);
    if (!own.length) return "";
    const done = own.filter(i => has(i.id, m.email)).length;
    return `<details class="card friend"><summary><span class="fava">${avatar(m.email)}</span> Bawaan tambahan ${esc(m.name)} <span class="muted small">(${done}/${own.length} siap)</span></summary>
      ${own.map(i => `<div class="fitem${has(i.id, m.email) ? " ok" : ""}"><span>${has(i.id, m.email) ? "✅" : "⬜"}</span><span><b>${esc(i.text)}</b> <span class="muted small">${esc(i.cat)}${i.note ? ", " + esc(i.note) : ""}</span></span></div>`).join("")}
    </details>`;
  }).join("");
  return blocks ? `<h2 class="h">Bawaan teman</h2><p class="hint">Barang tambahan pribadi teman. Hanya bisa dilihat, tidak masuk ke daftarmu.</p>${blocks}` : "";
}
async function togglePack(id) {
  const email = S.me.email;
  const i = S.data.packing_checks.findIndex(c => c.item_id === id && c.member.toLowerCase() === email.toLowerCase());
  try {
    if (i >= 0) { const [c] = S.data.packing_checks.splice(i, 1); renderAll(); await api.remove("packing_checks", { item_id: id, member: c.member }); }
    else { S.data.packing_checks.push({ item_id: id, member: email }); renderAll(); await api.insert("packing_checks", [{ item_id: id, member: email }]); toast("Ditandai siap"); }
  } catch (e) { fail(e); await reload("packing_checks"); }
}

/* ---------- Uang ---------- */
// Jenis pengeluaran: pribadi (uang sendiri), split (ditalangi satu orang lalu dibagi), kas (dipotong dari uang barengan).
const F = { currency: "RM", shared: false, mode: "rata", parts: {}, method: "Tunai", type: "pribadi" };
const TYPE_LABEL = { pribadi: "👤 Pribadi", split: "🧾 Split bill", kas: "💰 Uang barengan" };
function renderMoneyForm() {
  const mem = members(), rate = setting("rate", 4300);
  if (!Object.keys(F.parts).length) mem.forEach(m => F.parts[m.email] = { on: true, val: "" });
  const stops = stopsSorted();
  $("#money-catat").innerHTML = `
  <form class="card mform${F.edit ? " editing" : ""}" id="expForm">
    ${F.edit ? `<div class="editnote">✏️ Mengedit: <b>${esc(F.edit.title)}</b></div>` : ""}
    <label>Untuk apa<input id="fTitle" required maxlength="80" placeholder="mis. Nasi lemak"></label>
    <div class="amount-row">
      <label>Jumlah<input id="fAmount" type="number" inputmode="decimal" step="0.01" min="0.01" required></label>
      <label>Mata uang<select id="fCur"><option ${F.currency === "RM" ? "selected" : ""}>RM</option><option ${F.currency === "Rp" ? "selected" : ""}>Rp</option></select></label>
    </div>
    <div class="toggle3" id="fType" role="group" aria-label="Jenis pengeluaran">
      ${Object.entries(TYPE_LABEL).map(([k, v]) => `<button type="button" data-type="${k}" aria-pressed="${F.type === k}">${v}</button>`).join("")}
    </div>
    <div class="typehint" id="typeHint"></div>
    <div class="grid2">
      <label>Kategori<select id="fCat">${CATS_MONEY.map(c => `<option>${c}</option>`).join("")}</select></label>
      <label id="paidWrap"><span id="paidLabel">Dibayar oleh</span><select id="fPaid">${mem.map(m => `<option value="${esc(m.email)}" ${isMe(m.email) ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select></label>
    </div>
    <div class="toggle" id="fMethod" role="group" aria-label="Bayar pakai">
      <button type="button" data-method="Tunai" aria-pressed="${F.method !== "BCA"}">💵 Bayar tunai</button>
      <button type="button" data-method="BCA" aria-pressed="${F.method === "BCA"}">💳 Bayar pakai BCA</button>
    </div>
    <label>Di mana<input id="fPlace" maxlength="80" placeholder="mis. Jalan Alor" list="placeList"></label>
    <datalist id="placeList">${[...new Set(stops.map(s => s.name))].map(n => `<option value="${esc(n)}">`).join("")}</datalist>
    <label id="rateWrap" ${F.currency === "RM" ? "" : "hidden"}>Kurs (Rp per RM)<input id="fRate" type="number" step="1" min="1" value="${rate}"></label>
    <div id="splitBox" ${F.type === "split" ? "" : "hidden"}>
      <div class="hint" style="margin-bottom:6px">Dibagi ke siapa saja?</div>
      <div class="toggle" id="fMode" style="margin-bottom:8px">
        <button type="button" data-m="rata" aria-pressed="${F.mode === "rata"}">Bagi rata</button>
        <button type="button" data-m="atur" aria-pressed="${F.mode === "atur"}">Atur sendiri</button>
      </div>
      <div class="parts" id="fParts">${mem.map(m => `
        <div class="part">
          <input type="checkbox" data-pon="${esc(m.email)}" ${F.parts[m.email]?.on ? "checked" : ""} aria-label="Ikut: ${esc(m.name)}">
          <span>${esc(m.name)}</span>
          <input type="number" step="0.01" min="0" inputmode="decimal" data-pval="${esc(m.email)}" value="${esc(F.parts[m.email]?.val ?? "")}" ${F.mode === "rata" ? "readonly" : ""}>
        </div>`).join("")}
      </div>
      <div class="hint" id="splitHint"></div>
    </div>
    ${F.edit ? `<label>Alasan perubahan<input id="fReason" required maxlength="200" placeholder="mis. salah ketik jumlah"></label>` : ""}
    <button class="btn primary" type="submit" id="fSave">${F.edit ? "Simpan perubahan" : "Simpan"}</button>
    ${F.edit ? '<button class="btn ghost" type="button" data-canceledit>Batal edit</button>' : ""}
  </form>`;
  if (F.edit) {
    const e = F.edit;
    $("#fTitle").value = e.title; $("#fAmount").value = e.amount; $("#fCat").value = e.category;
    if (e.paid_by !== KAS) $("#fPaid").value = e.paid_by;
    $("#fPlace").value = e.place || "";
    if ($("#fRate") && e.currency === "RM") $("#fRate").value = e.rate;
  }
  syncTypeForm();
  updateSplit();
}
// Tampilkan isian sesuai jenis: pribadi, split bill, atau uang barengan.
function syncTypeForm() {
  const t = F.type || "pribadi";
  F.shared = t === "split";
  const hints = {
    pribadi: "Pakai uang sendiri. Saldo dompet orang itu yang berkurang.",
    split: "Satu orang nalangin dulu, lalu dibagi. Yang lain tercatat berutang ke yang nalangin.",
    kas: "Dipotong dari kas bersama. Tidak ada yang berutang, saldo pribadi tidak berubah."
  };
  if ($("#typeHint")) $("#typeHint").textContent = hints[t];
  if ($("#paidWrap")) $("#paidWrap").hidden = t === "kas";
  if ($("#paidLabel")) $("#paidLabel").textContent = t === "split" ? "Ditalangi oleh" : "Uang siapa";
  if ($("#fMethod")) $("#fMethod").hidden = t === "kas";
  if ($("#splitBox")) $("#splitBox").hidden = t !== "split";
  document.querySelectorAll("#fType button").forEach(b => b.setAttribute("aria-pressed", b.dataset.type === t));
}
// Edit pengeluaran yang sudah dicatat: formulir Catat diisi dengan data lama.
function startEditExpense(id) {
  const e = S.data.expenses.find(x => x.id === id); if (!e) return;
  const sh = S.data.expense_shares.filter(s => s.expense_id === id);
  F.edit = e; F.currency = e.currency; F.shared = !!e.shared; F.method = e.method || "Tunai";
  F.type = e.paid_by === KAS ? "kas" : e.shared ? "split" : "pribadi";
  F.mode = e.shared ? "atur" : "rata"; F.parts = {};
  members().forEach(m => { const s = sh.find(x => sameEmail(x.member, m.email)); F.parts[m.email] = { on: e.shared ? !!s : true, val: s ? String(s.share) : "" }; });
  S.moneyView = "catat"; renderMoneyForm(); renderMoney();
  $("#expForm").scrollIntoView({ behavior: "smooth", block: "start" });
}
function cancelEditExpense() {
  F.edit = null; F.parts = {}; F.shared = false; F.mode = "rata"; F.type = "pribadi"; renderMoneyForm();
}
function equalSplit(total, emails) {
  const tc = cents(total), n = emails.length;
  if (!n) return {};
  const base = Math.floor(tc / n), rem = tc - base * n;
  return Object.fromEntries(emails.map((e, i) => [e, (base + (i === 0 ? rem : 0)) / 100]));
}
function updateSplit() {
  const form = $("#expForm"); if (!form) return;
  const amt = Number($("#fAmount").value) || 0;
  const on = members().map(m => m.email).filter(e => F.parts[e]?.on);
  if (F.mode === "rata") {
    const sp = equalSplit(amt, on);
    members().forEach(m => { const v = sp[m.email]; F.parts[m.email].val = v != null && amt ? v.toFixed(2) : ""; const inp = form.querySelector(`[data-pval="${CSS.escape(m.email)}"]`); if (inp) inp.value = F.parts[m.email].val; });
  }
  const hint = $("#splitHint");
  if (!F.shared || !hint) return;
  const sum = on.reduce((a, e) => a + (Number(F.parts[e].val) || 0), 0);
  const diff = Math.round((amt - sum) * 100) / 100;
  hint.className = "hint" + (Math.abs(diff) > 0.01 ? " bad" : "");
  hint.textContent = !on.length ? "Pilih minimal satu peserta." :
    Math.abs(diff) <= 0.01 ? `Jumlah bagian pas: ${money(sum, F.currency)}` : `Jumlah bagian ${money(sum, F.currency)}, selisih ${money(diff, F.currency)} dari total.`;
}
async function saveExpense(ev) {
  ev.preventDefault();
  const title = $("#fTitle").value.trim(), amount = Number($("#fAmount").value);
  const currency = $("#fCur").value, rate = currency === "RM" ? Number($("#fRate").value) || setting("rate", 4300) : 1;
  if (!title || !(amount > 0)) return toast("Isi nama dan jumlah.");
  let shares = [];
  const fromKas = F.type === "kas";
  F.shared = F.type === "split";
  if (F.shared) {
    const on = members().map(m => m.email).filter(e => F.parts[e]?.on);
    if (!on.length) return toast("Pilih peserta barengan.");
    if (F.mode === "rata") { const sp = equalSplit(amount, on); shares = on.map(e => ({ member: e, share: sp[e] })); }
    else shares = on.map(e => ({ member: e, share: Math.round((Number(F.parts[e].val) || 0) * 100) / 100 }));
    const sum = shares.reduce((a, s) => a + s.share, 0);
    if (Math.abs(sum - amount) > 0.01) return toast("Jumlah bagian harus sama dengan total.");
  }
  const fields = { title, amount, currency, rate, category: $("#fCat").value, place: $("#fPlace").value.trim(),
    paid_by: fromKas ? KAS : $("#fPaid").value, shared: F.shared, method: fromKas ? "Tunai" : (F.method === "BCA" ? "BCA" : "Tunai") };
  const reason = $("#fReason") ? $("#fReason").value.trim() : "";
  if (F.edit && !reason) return toast("Isi alasan perubahannya dulu.");
  $("#fSave").disabled = true;
  if (F.edit) {
    const id = F.edit.id;
    const oldShares = S.data.expense_shares.filter(s => s.expense_id === id).map(s => ({ member: s.member, share: Number(s.share) }));
    const pickE = (e, sh) => ({ title: e.title, amount: Number(e.amount), currency: e.currency, rate: Number(e.rate), category: e.category, place: e.place || "", paid_by: e.paid_by, shared: !!e.shared, method: e.method || "Tunai", shares: sh });
    const before = pickE(F.edit, oldShares);
    try {
      await api.update("expenses", fields, { id });
      await api.remove("expense_shares", { expense_id: id });
      if (shares.length) await api.insert("expense_shares", shares.map(s => ({ expense_id: id, ...s })));
      Object.assign(S.data.expenses.find(x => x.id === id) || {}, fields);
      await logChange("expense", id, "ubah", title, reason, before, pickE(fields, shares));
      S.data.expense_shares = S.data.expense_shares.filter(s => s.expense_id !== id).concat(shares.map(s => ({ expense_id: id, ...s })));
      F.edit = null; F.parts = {}; F.shared = false; F.mode = "rata"; F.type = "pribadi";
      renderMoneyForm(); toast("Perubahan tersimpan"); renderAll();
    } catch (e) { fail(e); await reload("expenses"); await reload("expense_shares"); renderAll(); }
    finally { const b = $("#fSave"); if (b) b.disabled = false; }
    return;
  }
  const id = crypto.randomUUID();
  const row = { id, ...fields, spent_at: new Date().toISOString(), created_by: S.me.email };
  try {
    await api.insert("expenses", [row]);
    if (shares.length) {
      try { await api.insert("expense_shares", shares.map(s => ({ expense_id: id, ...s }))); }
      catch (e) { await api.remove("expenses", { id }).catch(() => {}); throw e; }
    }
    S.data.expenses.push(row);
    await logChange("expense", id, "tambah", title, "", null, null);
    shares.forEach(s => S.data.expense_shares.push({ expense_id: id, ...s }));
    F.parts = {}; F.shared = false; F.mode = "rata"; F.type = "pribadi";
    renderMoneyForm();
    toast("Pengeluaran tersimpan");
    renderAll();
  } catch (e) { fail(e); }
  finally { const b = $("#fSave"); if (b) b.disabled = false; }
}
// Kas tunai per orang: modal bisa diubah per orang (settings.cash_member), standarnya settings.cash_rm.
// Dompet per orang: Tunai (standar settings.cash_rm) dan BCA (standar settings.bca_rm).
// Modal bisa diubah per orang lewat settings.wallet_member = { email: { tunai, bca } }.
const WALLETS = [{ key: "tunai", method: "Tunai", label: "Tunai", icon: "💵", def: "cash_rm", defVal: 400 }, { key: "bca", method: "BCA", label: "BCA", icon: "💳", def: "bca_rm", defVal: 200 }];
function walletInfo(email) {
  const e = String(email).toLowerCase(), own = (settingJson("wallet_member") || {})[e] || {};
  return WALLETS.map(w => {
    const modal = own[w.key] != null ? Number(own[w.key]) : setting(w.def, w.defVal);
    const rows = S.data.expenses.filter(x => x.currency === "RM" && (x.method || "Tunai") === w.method && String(x.paid_by).toLowerCase() === e);
    const sum = (f) => rows.filter(f).reduce((a, x) => a + Number(x.amount), 0);
    const makan = sum(x => x.category === "Makan"), transport = sum(x => x.category === "Transport"), lain = sum(x => x.category !== "Makan" && x.category !== "Transport");
    return { ...w, modal, makan, transport, lain, left: modal - makan - transport - lain };
  });
}
async function saveWallet(email, vals) {
  const cur = { ...(settingJson("wallet_member") || {}) };
  cur[String(email).toLowerCase()] = { tunai: Math.round(Number(vals.tunai) * 100) / 100, bca: Math.round(Number(vals.bca) * 100) / 100 };
  try {
    await api.upsert("settings", [{ key: "wallet_member", value: cur }]);
    const row = S.data.settings.find(s => s.key === "wallet_member");
    if (row) row.value = cur; else S.data.settings.push({ key: "wallet_member", value: cur });
    S.editCash = null; toast("Saldo awal tersimpan"); renderAll();
  } catch (err) { fail(err); }
}
function kasInfo() {
  const awal = Number((settingJson("kas_bersama") || {}).awal || 0);
  const rows = S.data.expenses.filter(x => x.paid_by === KAS);
  const inRm = (x) => x.currency === "RM" ? Number(x.amount) : Number(x.amount) / (Number(x.rate) || setting("rate", 4300));
  const byCat = {};
  rows.forEach(x => byCat[x.category] = (byCat[x.category] || 0) + inRm(x));
  const used = rows.reduce((a, x) => a + inRm(x), 0);
  return { awal, used, left: awal - used, byCat, count: rows.length };
}
async function saveKas(val) {
  const value = { ...(settingJson("kas_bersama") || {}), awal: Math.round(Number(val) * 100) / 100 };
  try {
    await api.upsert("settings", [{ key: "kas_bersama", value }]);
    const row = S.data.settings.find(s => s.key === "kas_bersama");
    if (row) row.value = value; else S.data.settings.push({ key: "kas_bersama", value });
    S.editKas = false; toast("Saldo uang barengan tersimpan"); renderAll();
  } catch (err) { fail(err); }
}
function balances() {
  const bal = Object.fromEntries(members().map(m => [m.email.toLowerCase(), 0]));
  const shares = S.data.expense_shares;
  S.data.expenses.filter(e => e.shared).forEach(e => {
    const p = String(e.paid_by).toLowerCase();
    bal[p] = (bal[p] || 0) + toRp(e, e.amount);
    shares.filter(s => s.expense_id === e.id).forEach(s => { const k = s.member.toLowerCase(); bal[k] = (bal[k] || 0) - toRp(e, s.share); });
  });
  return bal;
}
function settle(bal) {
  const deb = Object.entries(bal).filter(([, v]) => v < -1).map(([k, v]) => ({ k, v: -v })).sort((a, b) => b.v - a.v);
  const cred = Object.entries(bal).filter(([, v]) => v > 1).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
  const out = [];
  while (deb.length && cred.length) {
    deb.sort((a, b) => b.v - a.v); cred.sort((a, b) => b.v - a.v);
    const d = deb[0], c = cred[0], x = Math.min(d.v, c.v);
    out.push({ from: d.k, to: c.k, amt: x });
    d.v -= x; c.v -= x;
    if (d.v < 1) deb.shift();
    if (c.v < 1) cred.shift();
  }
  return out;
}
function renderSummary() {
  const ex = S.data.expenses, me = S.me.email.toLowerCase();
  const total = ex.reduce((a, e) => a + toRp(e, e.amount), 0);
  const myPart = (e) => {
    if (!e.shared) return String(e.paid_by).toLowerCase() === me ? toRp(e, e.amount) : 0;
    const s = S.data.expense_shares.find(s => s.expense_id === e.id && s.member.toLowerCase() === me);
    return s ? toRp(e, s.share) : 0;
  };
  const mine = ex.reduce((a, e) => a + myPart(e), 0);
  const byCat = {};
  ex.forEach(e => { const v = myPart(e); if (v) byCat[e.category] = (byCat[e.category] || 0) + v; });
  const bal = balances(), plan = settle(bal);
  $("#money-ringkas").innerHTML = `
    <div class="stats">
      <div class="card stat"><span>Total semua</span><b>${rp(total)}</b></div>
      <div class="card stat"><span>Bagian saya</span><b>${rp(mine)}</b></div>
    </div>
    ${(() => { const k = kasInfo(); return `<div class="card box kasbox"><h3>💰 Uang barengan</h3>
      <div class="line"><span>Sisa uang barengan</span><span class="num ${k.left < 0 ? "neg" : ""}">${rm(k.left)}</span></div>
      <div class="cashdet">Awal ${rm(k.awal)}, terpakai ${rm(k.used)} (${k.count} catatan)${Object.keys(k.byCat).length ? ": " + Object.entries(k.byCat).map(([c, v]) => `${esc(c.toLowerCase())} ${rm(v)}`).join(", ") : ""}</div>
      ${S.editKas ? `<form class="cashform" data-kasform>
        <label>Saldo awal uang barengan (RM)<input type="number" inputmode="decimal" min="0" step="0.01" name="awal" value="${k.awal}" required></label>
        <button class="btn primary sm" type="submit">Simpan</button><button class="btn ghost sm" type="button" data-editkas="0">Batal</button>
      </form>` : `<button class="btn ghost sm" data-editkas="1">Ubah saldo awal</button>`}
      <div class="hint">Saat mencatat, pilih jenis "💰 Uang barengan" supaya terpotong dari sini.</div>
    </div>`; })()}
    <div class="card box"><h3>🧾 Pelunasan split bill</h3>
      ${plan.length ? plan.map(p => `<div class="line"><span>${esc(nameOf(p.from))} → ${esc(nameOf(p.to))}</span><span class="num">${rp(p.amt)}</span></div>`).join("") : '<div class="muted small">Semua impas. 🎉</div>'}
    </div>
    <div class="card box"><h3>Saldo split bill</h3>
      ${members().map(m => { const v = bal[m.email.toLowerCase()] || 0; return `<div class="line"><span>${esc(m.name)}</span><span class="num ${v > 1 ? "pos" : v < -1 ? "neg" : ""}">${v > 1 ? "+" : ""}${rp(v)}</span></div>`; }).join("")}
      <div class="hint" style="margin-top:6px">Plus akan menerima uang, minus harus membayar.</div>
    </div>
    <div class="card box"><h3>Saldo dompet per orang</h3>
      ${members().map(m => {
        const ws = walletInfo(m.email), editing = S.editCash === m.email;
        return `<div class="cashrow">
          <div class="line"><span><b>${esc(m.name)}</b></span>
            ${editing ? "" : `<button class="btn ghost sm" data-editcash="${esc(m.email)}">Ubah saldo awal</button>`}</div>
          ${ws.map(w => `<div class="wallet"><div class="line"><span>${w.icon} ${w.label}</span><span class="num ${w.left < 0 ? "neg" : ""}">Sisa ${rm(w.left)}</span></div>
            <div class="cashdet">Awal ${rm(w.modal)}, makan ${rm(w.makan)}, transport ${rm(w.transport)}, lainnya ${rm(w.lain)}</div></div>`).join("")}
          ${editing ? `<form class="cashform" data-cashform="${esc(m.email)}">
            <label>Tunai ${esc(m.name)} (RM)<input type="number" inputmode="decimal" min="0" step="1" name="tunai" value="${ws[0].modal}" required></label>
            <label>BCA ${esc(m.name)} (RM)<input type="number" inputmode="decimal" min="0" step="1" name="bca" value="${ws[1].modal}" required></label>
            <button class="btn primary sm" type="submit">Simpan</button><button class="btn ghost sm" type="button" data-editcash="">Batal</button>
          </form>` : ""}
        </div>`;
      }).join("")}
      <div class="hint" style="margin-top:6px">Dihitung dari pengeluaran dalam RM yang dibayar orang itu, sesuai pilihan "Bayar pakai" saat mencatat.</div>
    </div>
    <div class="card box"><h3>Bagian saya per kategori</h3>
      ${Object.keys(byCat).length ? Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="line"><span>${esc(k)}</span><span class="num">${rp(v)}</span></div>`).join("") : '<div class="muted small">Belum ada pengeluaran.</div>'}
    </div>
    <div class="card box"><h3>Perkiraan biaya dari jadwal</h3>
      ${[1, 2, 3, 4, 5, 6].map(d => { const v = estRm(S.data.stops.filter(s => s.day === d)); return `<div class="line"><span>Hari ${d}, ${esc(dayLabel(d))}</span><span class="num">${v ? rm(v) : "-"}</span></div>`; }).join("")}
      <div class="line"><b>Total per orang</b><span class="num">${rm(estRm(S.data.stops))} (${rp(estRm(S.data.stops) * setting("rate", 4300))})</span></div>
      <div class="hint" style="margin-top:6px">Dijumlah dari perkiraan biaya di jadwal. Terpisah dari pengeluaran yang sudah dicatat di atas.</div>
    </div>`;
}
// Formulir alasan untuk membatalkan atau memulihkan pengeluaran.
function expReasonForm(e, mode) {
  return `<form class="routeform" data-expreason="${mode}:${esc(e.id)}">
    <div class="nm">${mode === "batal" ? "Batalkan" : "Pulihkan"}: ${esc(e.title)} (${money(e.amount, e.currency)})</div>
    <label>Alasan<input name="reason" maxlength="200" required placeholder="${mode === "batal" ? "mis. dobel dicatat, tidak jadi beli" : "mis. ternyata memang dibayar"}"></label>
    <div class="actions"><button class="btn primary sm" type="submit">${mode === "batal" ? "Batalkan pengeluaran" : "Pulihkan"}</button><button class="btn ghost sm" type="button" data-expreasonopen="">Tidak jadi</button></div>
  </form>`;
}
async function reasonExpense(form) {
  const raw = form.dataset.expreason, k = raw.indexOf(":"), mode = raw.slice(0, k), id = raw.slice(k + 1);
  const reason = form.elements.reason.value.trim();
  if (!reason) return toast("Isi alasannya dulu.");
  const e = [...S.data.expenses, ...S.cancelled.expenses].find(x => x.id === id); if (!e) return;
  try {
    const cancel = mode === "batal";
    await api.update("expenses", { cancelled: cancel, cancel_reason: cancel ? reason : "" }, { id });
    await logChange("expense", id, cancel ? "batal" : "pulihkan", e.title, reason, null, null);
    await reload("expenses");
    S.expReason = null; toast(cancel ? "Pengeluaran dibatalkan" : "Pengeluaran dipulihkan"); renderAll();
  } catch (err) { fail(err); }
}
function renderHistory() {
  if (S.live && $("#money-riwayat").querySelector("form")) return;
  const ex =[...S.data.expenses].sort((a, b) => String(b.spent_at).localeCompare(String(a.spent_at)));
  const gone = [...S.cancelled.expenses].sort((a, b) => String(b.spent_at).localeCompare(String(a.spent_at)));
  const logs = S.data.change_log.filter(l => l.kind === "expense" && l.action !== "tambah").sort((a, b) => String(b.at).localeCompare(String(a.at)));
  $("#money-riwayat").innerHTML = `<div class="card">${ex.length ? ex.map(e => {
    if (S.expReason === "batal:" + e.id) return expReasonForm(e, "batal");
    const sh = S.data.expense_shares.filter(s => s.expense_id === e.id);
    const when = new Date(e.spent_at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kuala_Lumpur" });
    return `<div class="exp">
      <div class="t">${esc(e.title)}</div>
      <div class="a">${money(e.amount, e.currency)}</div>
      <div class="s">${esc(e.category)}${e.place ? " · " + esc(e.place) : ""} · ${e.paid_by === KAS ? "💰 dari uang barengan" : `dibayar ${esc(nameOf(e.paid_by))} (${esc(e.method || "Tunai")})`} · ${when} MYT
        ${e.shared ? `<br>🧾 Split bill: ${sh.map(s => esc(nameOf(s.member)) + " " + money(s.share, e.currency)).join(", ")}` : e.paid_by === KAS ? "" : " · Pribadi"}
        ${e.currency === "RM" ? `<br>${rp(toRp(e, e.amount))} (kurs ${Number(e.rate).toLocaleString("id-ID")})` : ""}
        · <button class="btn ghost sm" data-editexp="${esc(e.id)}" style="padding:0 4px">Edit</button>
        · <button class="btn ghost sm" data-expreasonopen="batal:${esc(e.id)}" style="padding:0 4px">Batalkan</button></div>
    </div>`;
  }).join("") : '<div class="empty-note">Belum ada pengeluaran.</div>'}</div>
  ${gone.length ? `<div class="card"><div class="dsub">Dibatalkan (${gone.length}), tidak ikut dihitung</div>${gone.map(e => S.expReason === "pulihkan:" + e.id ? expReasonForm(e, "pulihkan") : `<div class="exp cancelled">
      <div class="t"><s>${esc(e.title)}</s></div><div class="a"><s>${money(e.amount, e.currency)}</s></div>
      <div class="s">${esc(e.category)} · ${e.paid_by === KAS ? "uang barengan" : "dibayar " + esc(nameOf(e.paid_by))}<span class="why">Alasan: ${esc(e.cancel_reason || "-")}</span>
        · <button class="btn ghost sm" data-expreasonopen="pulihkan:${esc(e.id)}" style="padding:0 4px">Pulihkan</button></div>
    </div>`).join("")}</div>` : ""}
  ${logs.length ? `<div class="card">${historyList(logs, "Riwayat perubahan pengeluaran")}</div>` : ""}`;
}
function renderMoney() {
  document.querySelectorAll("#moneySeg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === S.moneyView));
  ["catat", "ringkas", "riwayat"].forEach(v => $("#money-" + v).hidden = v !== S.moneyView);
  // Formulir hanya dibuat sekali, supaya isian tidak hilang saat data teman masuk.
  if (!$("#expForm")) renderMoneyForm();
  renderSummary(); renderHistory();
}

/* ---------- Progres ---------- */
const bar = (pct) => `<span class="pbar"><i style="width:${pct}%"></i></span>`;
function renderProgress() {
  const p = tripProgress();
  const ex = S.data.expenses, total = ex.reduce((a, e) => a + toRp(e, e.amount), 0);
  $("#progHead").innerHTML = `<div class="lv">${p.pct}%</div><div><b>Perjalanan</b></div>
    <div class="muted small">${p.done} dari ${p.all} aktivitas selesai, ${ex.length} pengeluaran tercatat (${rp(total)})</div>`;
  const days = [...new Set(S.data.stops.map(s => s.day))].sort((a, b) => a - b);
  $("#progDays").innerHTML = days.map(d => {
    const ds = S.data.stops.filter(s => s.day === d), n = ds.filter(s => s.done).length, pct = Math.round(n / ds.length * 100);
    return `<div class="line prow"><span><b>Hari ${d}</b> <span class="muted small">${esc(dayLabel(d))}</span>${bar(pct)}</span><span class="num">${n}/${ds.length}</span></div>`;
  }).join("");
  $("#teamList").innerHTML = members().map(m => {
    const pk = packOf(m.email), pct = pk.all ? Math.round(pk.n / pk.all * 100) : 0, c = expCountOf(m.email);
    return `<div class="line team"><span class="tava">${avatar(m.email)}</span><span class="tname">${esc(m.name)}${isMe(m.email) ? " (kamu)" : ""}
      <br><span class="muted small">Bawaan ${pk.n}/${pk.all} siap, ${c} pengeluaran dicatat</span>${bar(pct)}</span><span class="num">${pct}%</span></div>`;
  }).join("");
}

/* ---------- Render dan navigasi ---------- */
function renderAll() {
  if (!S.me) return;
  renderHud();
  if (S.tab === "peta") renderDashboard();
  if (S.tab === "jadwal") renderSchedule();
  if (S.tab === "tiket") renderTickets();
  if (S.tab === "bawaan") renderPacking();
  if (S.tab === "uang") renderMoney();
  if (S.tab === "progres") renderProgress();
}
function go(tab) {
  S.tab = tab;
  document.querySelectorAll(".tab").forEach(s => s.hidden = s.id !== "tab-" + tab);
  document.querySelectorAll("#tabbar button").forEach(b => b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  renderAll();
  window.scrollTo(0, 0);
  history.replaceState(null, "", "#" + tab);
}

function bindEvents() {
  $("#tabbar").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) go(b.dataset.tab); };
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("button,a"); if (!t) return;
    if (t.dataset.done) return toggleStop(+t.dataset.done);
    if (t.dataset.expand) { const id = +t.dataset.expand; S.open.has(id) ? S.open.delete(id) : S.open.add(id); return renderSchedule(); }
    if (t.dataset.go) return go(t.dataset.go);
    if (t.dataset.mission) return showMission(+t.dataset.mission);
    if (t.hasAttribute("data-close-mission")) { $("#mission").hidden = true; return; }
    if (t.dataset.mode) { S.mapMode = t.dataset.mode; localStorage.setItem("mapMode", S.mapMode); $("#mission").hidden = true; return renderMap(); }
    if (t.dataset.editcash !== undefined) { S.editCash = t.dataset.editcash || null; return renderSummary(); }
    if (t.dataset.pack) return togglePack(+t.dataset.pack);
    if (t.dataset.copy) { try { await navigator.clipboard.writeText(t.dataset.copy); toast("Disalin: " + t.dataset.copy); } catch { toast(t.dataset.copy); } return; }
    if (t.dataset.routeopen !== undefined) { S.routeOpen = !!t.dataset.routeopen; S.routeEdit = null; return renderDashboard(); }
    if (t.dataset.routeedit !== undefined) { const v = t.dataset.routeedit; S.routeEdit = v === "new" || v.includes(":") ? v : (v ? +v : null); return renderDashboard(); }
    if (t.dataset.expreasonopen !== undefined) { S.expReason = t.dataset.expreasonopen || null; return renderHistory(); }
    if (t.dataset.editkas) { S.editKas = t.dataset.editkas === "1"; return renderSummary(); }
    if (t.dataset.editexp) return startEditExpense(t.dataset.editexp);
    if (t.hasAttribute("data-canceledit")) return cancelEditExpense();
    if (t.dataset.unpack) {
      const it = S.data.packing_items.find(i => i.id === +t.dataset.unpack);
      if (!it || !confirm(it.owner ? `Hapus "${it.text}" dari bawaanmu?` : `Hapus "${it.text}" dari daftar semua orang?`)) return;
      try { await api.remove("packing_items", { id: it.id }); S.data.packing_items = S.data.packing_items.filter(i => i.id !== it.id); S.data.packing_checks = S.data.packing_checks.filter(c => c.item_id !== it.id); renderAll(); } catch (err) { fail(err); }
      return;
    }
    if (t.closest("#moneySeg")) { S.moneyView = t.dataset.v; return renderMoney(); }
    if (t.closest("#fType")) { F.type = t.dataset.type; syncTypeForm(); return updateSplit(); }
    if (t.closest("#fMethod")) { F.method = t.dataset.method; $("#fMethod").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === t)); return; }
    if (t.closest("#fMode")) { F.mode = t.dataset.m; $("#fMode").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === t)); document.querySelectorAll("[data-pval]").forEach(i => i.readOnly = F.mode === "rata"); return updateSplit(); }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "fAmount") updateSplit();
    if (t.id === "fCur") { F.currency = t.value; $("#rateWrap").hidden = t.value !== "RM"; updateSplit(); }
    if (t.dataset.pon) { F.parts[t.dataset.pon].on = t.checked; updateSplit(); }
    if (t.dataset.pval) { F.parts[t.dataset.pval].val = t.value; updateSplit(); }
  });
  document.addEventListener("change", (e) => { if (e.target.id === "fCur") { F.currency = e.target.value; $("#rateWrap").hidden = e.target.value !== "RM"; updateSplit(); } });
  document.addEventListener("submit", (e) => {
    if (e.target.id === "expForm") return saveExpense(e);
    if (e.target.dataset.routeform) { e.preventDefault(); return saveRoute(e.target); }
    if (e.target.dataset.routereason) { e.preventDefault(); return reasonRoute(e.target); }
    if (e.target.dataset.expreason) { e.preventDefault(); return reasonExpense(e.target); }
    if (e.target.hasAttribute("data-kasform")) { e.preventDefault(); return saveKas(e.target.elements.awal.value); }
    if (e.target.dataset.cashform) { e.preventDefault(); const el = e.target.elements; saveWallet(e.target.dataset.cashform, { tunai: el.tunai.value, bca: el.bca.value }); }
  });
  $("#packForm").onsubmit = async (e) => {
    e.preventDefault();
    const text = $("#packText").value.trim(); if (!text) return;
    const sort = Math.max(0, ...S.data.packing_items.map(i => i.sort)) + 1;
    // Barang yang ditambah sendiri jadi milik pribadi, tidak muncul di daftar teman.
    try { await api.insert("packing_items", [{ text, cat: $("#packCat").value, sort, owner: S.me.email }]); $("#packText").value = ""; await reload("packing_items"); renderAll(); toast("Ditambahkan ke bawaanmu"); }
    catch (err) { fail(err); }
  };
  $("#logout").onclick = signOut;
  setInterval(renderCountdown, 30000);
}

/* ---------- Data dan realtime ---------- */
// Aktivitas dan pengeluaran yang dibatalkan tidak dipakai di hitungan, tapi tetap disimpan untuk riwayat.
S.cancelled = { stops: [], expenses: [] };
async function reload(t) {
  const rows = await api.select(t);
  if (t === "stops" || t === "expenses") { S.data[t] = rows.filter(r => !r.cancelled); S.cancelled[t] = rows.filter(r => r.cancelled); }
  else S.data[t] = rows;
}
// Catat perubahan beserta alasannya ke tabel change_log.
async function logChange(kind, ref_id, action, label, reason, before, after) {
  const row = { kind, ref_id: String(ref_id), action, label, reason, before: before || null, after: after || null, who: S.me.email, at: new Date().toISOString() };
  try { await api.insert("change_log", [row]); S.data.change_log.push(row); } catch (err) { console.warn(err); }
}
async function loadAll() { await Promise.all(TABLES.map(reload)); }
let reloadTimer = {};
function subscribe() {
  if (window.TRIP_DEMO) return;
  const ch = sb.channel("trip");
  TABLES.filter(t => t !== "members" && t !== "settings").forEach(t =>
    ch.on("postgres_changes", { event: "*", schema: "public", table: t }, () => {
      clearTimeout(reloadTimer[t]);
      reloadTimer[t] = setTimeout(async () => { try { await reload(t); S.live = true; renderAll(); } catch (e) { console.warn(e); } finally { S.live = false; } }, 250);
    }));
  ch.subscribe();
  document.addEventListener("visibilitychange", async () => { if (!document.hidden) { try { await loadAll(); renderAll(); } catch (e) { console.warn(e); } } });
}

/* ---------- Login ---------- */
function show(id) { ["auth", "denied", "app", "boot"].forEach(x => $("#" + x).hidden = x !== id); }
let signup = false;
function bindAuth() {
  $("#authToggle").onclick = () => {
    signup = !signup;
    $("#authSubmit").textContent = signup ? "Daftar" : "Masuk";
    $("#authToggle").textContent = signup ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar";
    $("#authPass").autocomplete = signup ? "new-password" : "current-password";
    $("#authMsg").textContent = "";
  };
  $("#authForm").onsubmit = async (e) => {
    e.preventDefault();
    const uname = $("#authEmail").value.trim().toLowerCase(), password = $("#authPass").value, msg = $("#authMsg");
    const email = uname.includes("@") ? uname : uname + "@" + (CFG.LOGIN_DOMAIN || "work-from-malaysia.pages.dev");
    msg.className = "msg"; msg.textContent = "Sebentar…"; $("#authSubmit").disabled = true;
    try {
      const call = signup ? sb.auth.signUp({ email, password }) : sb.auth.signInWithPassword({ email, password });
      const r = await Promise.race([call, new Promise((_, rej) => setTimeout(() => rej(new Error("TIMEOUT")), 20000))]);
      if (r.error) throw r.error;
      if (signup && !r.data.session) { msg.className = "msg ok"; msg.textContent = "Akun dibuat, tapi belum bisa langsung masuk. Minta Heny mematikan konfirmasi email di Supabase, lalu coba masuk lagi."; }
      else {
        msg.textContent = "";
        // Jangan bergantung hanya pada onAuthStateChange: langsung masuk kalau login berhasil.
        if (r.data && r.data.user && $("#app").hidden) enter(r.data.user);
      }
    } catch (err) {
      const m = String(err.message || err);
      msg.textContent = m === "TIMEOUT" ? "Tidak ada jawaban dari server. Cek internet, muat ulang halaman, lalu coba lagi."
        : /Failed to fetch|NetworkError|Load failed/i.test(m) ? "Tidak bisa terhubung ke server. Cek internet lalu coba lagi."
        : /Invalid login/i.test(m) ? "Nama pengguna atau kata sandi salah." : /already registered/i.test(m) ? "Nama ini sudah didaftarkan. Silakan masuk." : /Email not confirmed/i.test(m) ? "Akun belum aktif. Minta Heny mematikan konfirmasi email di Supabase." : m;
    } finally { $("#authSubmit").disabled = false; }
  };
  $("#deniedOut").onclick = signOut;
  $("#deniedReload").onclick = () => location.reload();
}
async function signOut() { if (sb) await sb.auth.signOut(); S.me = null; show("auth"); }

let started = false;
async function enter(user) {
  if (!user) { S.me = null; show("auth"); return; }
  S.me = { email: user.email };
  try {
    await reload("members");
    if (!S.data.members.some(m => m.email.toLowerCase() === user.email.toLowerCase())) {
      $("#deniedEmail").textContent = String(user.email).split("@")[0]; show("denied"); return;
    }
    await loadAll();
  } catch (e) { fail(e); show("auth"); return; }
  show("app");
  if (!started) { started = true; bindEvents(); subscribe(); }
  const h = location.hash.slice(1);
  go(["peta", "jadwal", "tiket", "bawaan", "uang", "progres"].includes(h) ? h : "peta");
}

async function boot() {
  bindAuth();
  if (window.TRIP_DEMO) { return enter(window.TRIP_DEMO.user); }
  if (!window.supabase) { show("auth"); $("#authMsg").textContent = "Tidak bisa memuat Supabase. Cek koneksi internet."; return; }
  // Kunci sesi bawaan supabase-js bisa macet di Safari iPhone, jadi diganti kunci kosong.
  sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, lock: async (_name, _timeout, fn) => await fn() }
  });
  let last = null;
  sb.auth.onAuthStateChange((ev, session) => {
    const email = session?.user?.email || null;
    if (email === last && ev !== "INITIAL_SESSION") return;
    last = email;
    setTimeout(() => enter(session?.user || null), 0);
  });
}
boot();
})();
// versi 2026-11-24b
