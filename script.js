// Tien SMP Website Configuration
const SITE_CONFIG = {
  serverIP: "cheerleader-sweet.tun.ply.gg",
  discordInvite: "https://discord.gg/6kV5Tzkcs8",
  supportEmail: "iscoolmimi76@gmail.com"
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// ---------- Hotbar icons (8x8 pixel maps, # = filled) ----------
const ICONS = {
  home:     ["...##...", "..####..", ".######.", "########", ".######.", ".##..##.", ".##..##.", ".##..##."],
  rules:    [".######.", ".#....#.", ".#.##.#.", ".#....#.", ".#.##.#.", ".#....#.", ".#.##.#.", ".######."],
  commands: ["......##", ".....##.", "....##..", "...##...", "..##....", ".##.....", "##......", "#......."],
  about:    ["..####..", ".#.##.#.", "#.####.#", "########", "########", "#.####.#", ".#.##.#.", "..####.."],
  creators: ["..####..", "..####..", "..####..", "...##...", ".######.", "########", "########", "########"],
  join:     ["....#...", "....##..", "#######.", "########", "########", "#######.", "....##..", "....#..."],
  support:  ["........", "########", "##....##", "#.#..#.#", "#..##..#", "#......#", "#......#", "########"],
  discord:  [".######.", "########", "########", "########", "########", ".######.", "..##....", ".#......"]
};

$$("[data-icon]").forEach((svg) => {
  let d = "";
  ICONS[svg.dataset.icon].forEach((row, y) =>
    [...row].forEach((c, x) => { if (c === "#") d += `M${x} ${y}h1v1h-1z`; })
  );
  svg.setAttribute("viewBox", "0 0 8 8");
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.innerHTML = `<path fill="currentColor" d="${d}"/>`;
});

// ---------- Pixel landscape behind the home hero ----------
function rng(seed) {
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function drawScene() {
  const c = $("#scene");
  const P = 6; // screen pixels per scene pixel
  const W = Math.ceil(c.clientWidth / P), H = Math.ceil(c.clientHeight / P);
  if (!W || !H) return;
  c.width = W; c.height = H;
  const x = c.getContext("2d"), r = rng(7);
  const px = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const gy = Math.round(H * 0.74);

  // sky in hard bands, sun, clouds
  ["#0a8fd0", "#12a0df", "#32b2e8", "#5cc4ee", "#86d5f3"].forEach((col, i) =>
    px(col, 0, Math.floor(i * gy / 5), W, Math.ceil(gy / 5) + 1));
  px("#fff7c2", Math.round(W * 0.8), 6, 7, 7);
  [[0.12, 0.1], [0.45, 0.22], [0.66, 0.06]].forEach(([a, b]) => {
    const cx = Math.round(W * a), cy = Math.round(gy * b) + 3;
    px("#fff", cx, cy, 14, 3); px("#fff", cx + 3, cy - 2, 8, 2); px("#fff", cx + 5, cy + 3, 9, 1);
  });

  // distant hills
  const hill = (col, base, amp, f, ph) => {
    for (let i = 0; i < W; i++) {
      const t = Math.round(base + Math.sin(i * f + ph) * amp + Math.sin(i * f * 2.7 + ph) * amp * 0.4);
      px(col, i, t, 1, H - t);
    }
  };
  hill("#2b8bb0", gy - 8, 4, 0.045, 1);
  hill("#3a9d4a", gy - 3, 3, 0.07, 3);

  // trees
  for (let n = 0; n < Math.max(4, W / 14); n++) {
    const tx = Math.floor(r() * (W - 8)) + 3;
    px("#6b4325", tx, gy - 6, 2, 6);
    px("#2f7d32", tx - 2, gy - 11, 6, 3); px("#2f7d32", tx - 1, gy - 13, 4, 2);
    px("#3f9a3f", tx - 1, gy - 11, 2, 1);
  }

  // ground: grass, dirt, stone
  px("#58b33a", 0, gy, W, 2); px("#7bcf4f", 0, gy, W, 1);
  for (let i = 0; i < W; i++) if (r() < 0.4) px("#58b33a", i, gy + 2, 1, 1);
  px("#8a5a33", 0, gy + 2, W, H - gy - 2);
  const stoneY = Math.round(H - (H - gy) * 0.22);
  px("#4a4f57", 0, stoneY, W, H - stoneY);
  for (let i = 0; i < W * (H - gy) / 9; i++) {
    const sx = Math.floor(r() * W), sy = gy + 3 + Math.floor(r() * (H - gy - 3));
    const inStone = sy >= stoneY;
    px(inStone ? (r() < 0.5 ? "#3a3e44" : "#5d636b") : (r() < 0.5 ? "#6b4325" : "#a06a3c"), sx, sy, 1 + Math.floor(r() * 2), 1);
  }
}

// ---------- 404: Mimi guesses why it failed ----------
const GUESSES = [
  "Maybe you typed the link wrong.",
  "Maybe Tien deleted the page and forgot to tell anyone.",
  "Maybe the page got lost in a cave.",
  "Maybe a creeper blew it up.",
  "Maybe the page is on vacation."
];
let lastGuess = -1;
function newGuess() {
  let i;
  do { i = Math.floor(Math.random() * GUESSES.length); } while (i === lastGuess);
  lastGuess = i;
  $("#guess").textContent = GUESSES[i];
}
$("#guess-btn").addEventListener("click", newGuess);

// ---------- Page routing (#home, #rules, ...) ----------
const pages = $$(".page").map((p) => p.id.replace("page-", ""));

function route() {
  const hash = location.hash.slice(1);
  const page = !hash ? "home" : pages.includes(hash) ? hash : "404";
  $$(".page").forEach((s) => { s.hidden = s.id !== `page-${page}`; });
  $$(".slot").forEach((s) => {
    if (s.dataset.page === page) s.setAttribute("aria-current", "page");
    else s.removeAttribute("aria-current");
  });
  document.title = page === "home"
    ? "Tien SMP — Official Website"
    : `${page === "404" ? "404" : page[0].toUpperCase() + page.slice(1)} — Tien SMP`;
  if (page === "404") newGuess();
  window.scrollTo(0, 0);
  if (page === "home") drawScene();
}

window.addEventListener("hashchange", route);
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (!$("#page-home").hidden) drawScene(); }, 150);
});

// ---------- Server IP ----------
$$("[data-ip]").forEach((el) => { el.textContent = SITE_CONFIG.serverIP; });

$$("[data-copy]").forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    let msg = "Copied!";
    try { await navigator.clipboard.writeText(btn.dataset.copy === "email" ? SITE_CONFIG.supportEmail : SITE_CONFIG.serverIP); }
    catch { msg = "Copy by hand"; }
    btn.textContent = msg;
    setTimeout(() => { btn.textContent = label; }, 1800);
  });
});

// ---------- Support email ----------
$$("[data-email]").forEach((el) => { el.textContent = SITE_CONFIG.supportEmail; });
$("#mail-link").href = `mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent("Tien SMP support")}`;

// ---------- Discord ----------
$("#discord-link").href = SITE_CONFIG.discordInvite;

// ---------- Footer year + start ----------
$("#year").textContent = new Date().getFullYear();
route();
