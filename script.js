// Tien SMP Website Configuration
const SITE_CONFIG = {
  serverIP: "cheerleader-sweet.tun.ply.gg",
  discordInvite: "https://discord.gg/6kV5Tzkcs8",
  supportEmail: "iscoolmimi76@gmail.com"
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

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
  const x = c.getContext("2d"), r = rng(11);
  const px = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const gy = Math.round(H * 0.78);

  // night sky in bands, stars, moon
  ["#0b1630", "#10214a", "#173064", "#1f4180", "#2a569c"].forEach((col, i) =>
    px(col, 0, Math.floor(i * gy / 5), W, Math.ceil(gy / 5) + 1));
  for (let i = 0; i < W * gy / 70; i++)
    px(r() < 0.3 ? "#fff" : "#8fb4ea", Math.floor(r() * W), Math.floor(r() * gy * 0.7));
  px("#eaf3ff", Math.round(W * 0.82), 7, 6, 6);

  const hill = (col, base, amp, f, ph) => {
    for (let i = 0; i < W; i++) {
      const t = Math.round(base + Math.sin(i * f + ph) * amp + Math.sin(i * f * 2.7 + ph) * amp * 0.4);
      px(col, i, t, 1, H - t);
    }
  };
  hill("#183a6b", gy - 9, 4, 0.045, 1);
  hill("#14503a", gy - 3, 3, 0.07, 3);

  for (let n = 0; n < Math.max(4, W / 14); n++) {
    const tx = Math.floor(r() * (W - 8)) + 3;
    px("#2c1f14", tx, gy - 6, 2, 6);
    px("#0e3b2a", tx - 2, gy - 11, 6, 3); px("#0e3b2a", tx - 1, gy - 13, 4, 2);
  }

  px("#2f8f3a", 0, gy, W, 2); px("#46b04a", 0, gy, W, 1);
  px("#3b2a1c", 0, gy + 2, W, H - gy - 2);
  const stoneY = Math.round(H - (H - gy) * 0.22);
  px("#262b36", 0, stoneY, W, H - stoneY);
  for (let i = 0; i < W * (H - gy) / 9; i++) {
    const sx = Math.floor(r() * W), sy = gy + 3 + Math.floor(r() * (H - gy - 3));
    px(sy >= stoneY ? (r() < 0.5 ? "#1d222b" : "#313846") : (r() < 0.5 ? "#2c1f14" : "#4d3826"), sx, sy, 1 + Math.floor(r() * 2), 1);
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
  $$("#nav a").forEach((s) => {
    if (s.dataset.page === page) s.setAttribute("aria-current", "page");
    else s.removeAttribute("aria-current");
  });
  document.title = page === "home"
    ? "Tien SMP — Official Website"
    : `${page === "404" ? "404" : page[0].toUpperCase() + page.slice(1)} — Tien SMP`;
  if (page === "404") newGuess();
  closeMenu();
  window.scrollTo(0, 0);
  if (page === "home") drawScene();
}

// mobile menu
const menuBtn = $("#menu-btn"), nav = $("#nav");
function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
menuBtn.addEventListener("click", () => {
  menuBtn.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
});
nav.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });

// command search
$("#cmd-search").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  let n = 0;
  $$(".cmds li").forEach((li) => {
    const match = li.textContent.toLowerCase().includes(q);
    li.hidden = !match;
    if (match) n++;
  });
  $("#cmd-empty").hidden = n > 0;
});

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
