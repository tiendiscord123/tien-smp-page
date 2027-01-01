// Tien SMP Website Configuration
const SITE_CONFIG = {
  serverIP: "cheerleader-sweet.tun.ply.gg",
  discordInvite: "https://discord.gg/6kV5Tzkcs8",
  versions: "1.7.x → 26.x",
  bedrockIP: "analyzing-silent.tun.ply.gg",
  bedrockPort: "19132",
  donateLink: "", // paste your donation link here (PayPal, Ko-fi, etc.)
  mods: [
    // "file" = a .jar inside the "mods" folder (downloads from this site), "url" = an outside link
    { tag: "Required", name: "Tcoins Shop Client", desc: "Our custom companion client with a searchable Tcoins shop screen.", needs: "Made for Minecraft 26.4 with Fabric. Also needs Fabric API and Fabric Language Kotlin (Java 25).", file: "mods/tien-mod.jar" },
    { tag: "Voice chat", name: "Simple Voice Chat", desc: "Proximity voice chat: hear and talk to the players near you. Press V in game to open its settings.", url: "https://modrinth.com/plugin/simple-voice-chat" },
    { tag: "Optional", name: "ViaFabricPlus", desc: "A Fabric mod that lets a newer Minecraft client join servers running older versions, with fixes that make older versions feel like they used to. It only runs on the newest Minecraft client version.", url: "https://modrinth.com/mod/viafabricplus" }
  ],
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
  const raw = location.hash.slice(1), signup = raw === "signup";
  const hash = signup ? "login" : raw;
  const page = !hash ? "home" : pages.includes(hash) ? hash : "404";
  const navKey = signup ? "signup" : page;
  const signedIn = !!getMe();
  if ((page === "account" || page === "friends") && !signedIn) { location.replace("#login"); return; }
  if (page === "login" && signedIn) { location.replace("#account"); return; }
  updateNav();
  $$(".page").forEach((s) => { s.hidden = s.id !== `page-${page}`; });
  $$("#nav a").forEach((s) => {
    if (s.dataset.page === navKey) s.setAttribute("aria-current", "page");
    else s.removeAttribute("aria-current");
  });
  document.title = page === "home"
    ? "Tien SMP — Official Website"
    : `${page === "404" ? "404" : page[0].toUpperCase() + page.slice(1)} — Tien SMP`;
  if (page === "404") newGuess();
  if (page === "account") renderAccount();
  if (page === "friends") renderFriends();
  if (page === "login") authTab(signup ? "signup" : "login");
  closeMenu();
  window.scrollTo(0, 0);
  if (page === "home") drawScene();
}

// mobile menu
const menuBtn = $("#menu-btn"), nav = $("#nav"), bar = $(".nav-bar");
function closeMenu() { bar.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = "Menu"; }
menuBtn.addEventListener("click", () => {
  const open = bar.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.textContent = open ? "Close" : "Menu";
});
document.addEventListener("click", (e) => {
  if (bar.classList.contains("open") && !e.target.closest(".nav-bar, #menu-btn")) closeMenu();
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

// cursor glow on cards
document.addEventListener("pointermove", (e) => {
  const p = e.target.closest && e.target.closest(".panel");
  if (!p) return;
  const b = p.getBoundingClientRect();
  p.style.setProperty("--mx", e.clientX - b.left + "px");
  p.style.setProperty("--my", e.clientY - b.top + "px");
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
    try { await navigator.clipboard.writeText(({ email: SITE_CONFIG.supportEmail, port: SITE_CONFIG.bedrockPort, bedrock: SITE_CONFIG.bedrockIP })[btn.dataset.copy] || SITE_CONFIG.serverIP); }
    catch { msg = "Copy by hand"; }
    btn.textContent = msg;
    setTimeout(() => { btn.textContent = label; }, 1800);
  });
});

// ---------- Versions + Bedrock port ----------
$$("[data-versions]").forEach((el) => { el.textContent = SITE_CONFIG.versions; });
$$("[data-bedrock-ip]").forEach((el) => { el.textContent = SITE_CONFIG.bedrockIP; });
$$("[data-port]").forEach((el) => { el.textContent = SITE_CONFIG.bedrockPort; });

// ---------- Support email ----------
$$("[data-email]").forEach((el) => { el.textContent = SITE_CONFIG.supportEmail; });
$("#mail-link").href = `mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent("Tien SMP support")}`;

// ---------- Discord ----------
$("#discord-link").href = SITE_CONFIG.discordInvite;

// ---------- Accounts (saved in this browser only) ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem("tiensmp:" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("tiensmp:" + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem("tiensmp:" + k); } catch { /* ignore */ } }
};
const USER_RE = /^[A-Za-z0-9_]{3,16}$/;
const getUsers = () => store.get("users", {});
const saveUsers = (u) => store.set("users", u);
function getMe() {
  const id = store.get("session", null), rec = id && getUsers()[id];
  return rec ? { id, rec } : null;
}
function say(el, text, ok) { el.textContent = text; el.classList.toggle("ok", !!ok); }

async function hashPw(pw, saltB64) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" }, key, 256);
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  return { salt: b64(salt), hash: b64(bits) };
}
const canHash = () => !!(window.crypto && crypto.subtle);

function updateNav() {
  const me = getMe(), a = $("#nav-account");
  a.href = me ? "#account" : "#login";
  a.dataset.page = me ? "account" : "login";
  a.textContent = me ? me.rec.display : "Log in";
  $("#nav-friends").hidden = !me;
  $("#nav-signup").hidden = !!me;
}

function authTab(t) {
  ["login", "signup"].forEach((n) => {
    $(`#${n}-form`).hidden = n !== t;
    $(`#tab-${n}`).setAttribute("aria-pressed", String(n === t));
  });
}
$("#tab-login").addEventListener("click", () => { location.hash = "#login"; });
$("#tab-signup").addEventListener("click", () => { location.hash = "#signup"; });

$("#signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#signup-msg");
  const username = f.username.value.trim(), display = f.display.value.trim() || username, pw = f.password.value;
  if (!USER_RE.test(username)) return say(msg, "Username must be 3–16 letters, numbers or underscores.");
  if (display.length > 24) return say(msg, "Display name can be up to 24 characters.");
  if (pw.length < 8) return say(msg, "Password must be at least 8 characters.");
  if (pw !== f.pw2.value) return say(msg, "Passwords don't match.");
  if (!canHash()) return say(msg, "This page needs a secure (https) connection to create accounts.");
  const users = getUsers(), id = username.toLowerCase();
  if (users[id]) return say(msg, "That username is taken.");
  users[id] = { username, display, mc: "", created: Date.now(), ...(await hashPw(pw)) };
  if (!saveUsers(users) || !store.set("session", id)) return say(msg, "Couldn't save. Is browser storage blocked?");
  f.reset(); say(msg, "");
  location.hash = "#account";
});

$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#login-msg"), bad = "Wrong username or password.";
  const id = f.username.value.trim().toLowerCase(), u = getUsers()[id];
  if (!canHash()) return say(msg, "This page needs a secure (https) connection to log in.");
  if (!u) return say(msg, bad);
  if ((await hashPw(f.password.value, u.salt)).hash !== u.hash) return say(msg, bad);
  if (!store.set("session", id)) return say(msg, "Couldn't save. Is browser storage blocked?");
  f.reset(); say(msg, "");
  location.hash = "#account";
});

function renderAccount() {
  const me = getMe();
  if (!me) return;
  const f = $("#profile-form");
  f.username.value = me.rec.username; f.display.value = me.rec.display; f.mc.value = me.rec.mc || "";
  const since = new Date(me.rec.created).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  $("#acct-lead").textContent = `Signed in as ${me.rec.username} · Member since ${since}`;
  ["profile", "password"].forEach((n) => say($(`#${n}-msg`), ""));
}

$("#profile-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#profile-msg"), me = getMe();
  if (!me) return;
  const username = f.username.value.trim(), display = f.display.value.trim(), mc = f.mc.value.trim();
  if (!USER_RE.test(username)) return say(msg, "Username must be 3–16 letters, numbers or underscores.");
  if (!display || display.length > 24) return say(msg, "Display name must be 1–24 characters.");
  if (mc && !USER_RE.test(mc)) return say(msg, "Minecraft username must be 3–16 letters, numbers or underscores.");
  const users = getUsers(), id = username.toLowerCase();
  if (id !== me.id && users[id]) return say(msg, "That username is taken.");
  delete users[me.id];
  users[id] = { ...me.rec, username, display, mc };
  if (!saveUsers(users) || !store.set("session", id)) return say(msg, "Couldn't save. Is browser storage blocked?");
  updateNav(); renderAccount();
  say(msg, "Saved.", true);
});

$("#password-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#password-msg"), me = getMe();
  if (!me) return;
  if (f.password.value.length < 8) return say(msg, "New password must be at least 8 characters.");
  if (f.password.value !== f.pw2.value) return say(msg, "New passwords don't match.");
  if (!canHash()) return say(msg, "This page needs a secure (https) connection.");
  if ((await hashPw(f.current.value, me.rec.salt)).hash !== me.rec.hash) return say(msg, "Current password is wrong.");
  const users = getUsers();
  users[me.id] = { ...me.rec, ...(await hashPw(f.password.value)) };
  if (!saveUsers(users)) return say(msg, "Couldn't save. Is browser storage blocked?");
  f.reset();
  say(msg, "Password changed.", true);
});

$("#logout-btn").addEventListener("click", () => { store.del("session"); location.hash = "#home"; if (!location.hash || location.hash === "#home") route(); });

let deleteArmed = false;
$("#delete-btn").addEventListener("click", (e) => {
  const btn = e.currentTarget, me = getMe();
  if (!me) return;
  if (!deleteArmed) {
    deleteArmed = true; btn.textContent = "Click again to delete forever";
    setTimeout(() => { deleteArmed = false; btn.textContent = "Delete account"; }, 4000);
    return;
  }
  const users = getUsers(); delete users[me.id]; saveUsers(users);
  store.del("session"); deleteArmed = false; btn.textContent = "Delete account";
  location.hash = "#home";
});

// ---------- Friends (saved in this browser, per account) ----------
function saveFriends(list) {
  const me = getMe();
  if (!me) return false;
  const users = getUsers();
  users[me.id] = { ...me.rec, friends: list };
  return saveUsers(users);
}
function renderFriends() {
  const me = getMe();
  if (!me) return;
  const friends = me.rec.friends || [];
  $("#friends-list").replaceChildren(...friends.map((name) => {
    const li = document.createElement("li");
    const av = document.createElement("span"); av.className = "f-av"; av.textContent = name[0].toUpperCase();
    const nm = document.createElement("span"); nm.className = "f-name"; nm.textContent = name;
    const rm = document.createElement("button");
    rm.type = "button"; rm.className = "btn ghost sm"; rm.textContent = "Remove";
    rm.setAttribute("aria-label", `Remove ${name}`);
    rm.addEventListener("click", () => {
      saveFriends((getMe().rec.friends || []).filter((n) => n !== name));
      renderFriends();
    });
    li.append(av, nm, rm);
    return li;
  }));
  $("#friends-empty").hidden = friends.length > 0;
  $("#friends-count").textContent = friends.length ? `· ${friends.length}` : "";
  say($("#friend-msg"), "");
}
$("#friend-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#friend-msg"), me = getMe();
  if (!me) return;
  const name = f.friend.value.trim(), friends = me.rec.friends || [];
  const same = (n) => n && n.toLowerCase() === name.toLowerCase();
  if (!USER_RE.test(name)) return say(msg, "Enter a Minecraft username (3–16 letters, numbers or underscores).");
  if (same(me.rec.username) || same(me.rec.mc)) return say(msg, "That's you!");
  if (friends.some(same)) return say(msg, "Already in your list.");
  if (friends.length >= 100) return say(msg, "Your friends list is full (100).");
  if (!saveFriends([...friends, name])) return say(msg, "Couldn't save. Is browser storage blocked?");
  renderFriends(); f.reset();
  say(msg, `Added ${name}.`, true);
});

// ---------- Donate ----------
const donate = $("#donate-link");
if (SITE_CONFIG.donateLink) donate.href = SITE_CONFIG.donateLink;
else { donate.removeAttribute("href"); donate.classList.add("off"); donate.setAttribute("aria-disabled", "true"); donate.textContent = "Link coming soon"; }

// ---------- Mods page ----------
SITE_CONFIG.mods.forEach((m) => {
  const card = document.createElement("article");
  card.className = "panel mod";
  const tag = document.createElement("p"); tag.className = "role"; tag.textContent = m.tag;
  const name = document.createElement("h2"); name.textContent = m.name;
  const desc = document.createElement("p"); desc.textContent = m.desc;
  const btn = document.createElement("a"); btn.className = "btn"; btn.textContent = "Download";
  if (m.file) { btn.href = m.file; btn.setAttribute("download", ""); }
  else if (m.url) { btn.href = m.url; btn.target = "_blank"; btn.rel = "noopener noreferrer"; }
  else { btn.classList.add("off"); btn.setAttribute("aria-disabled", "true"); btn.textContent = "Download coming soon"; }
  card.append(tag, name, desc);
  if (m.needs) { const meta = document.createElement("p"); meta.className = "meta"; meta.textContent = m.needs; card.append(meta); }
  card.append(btn);
  $("#mods-list").append(card);
});

// ---------- Footer year + start ----------
$("#year").textContent = new Date().getFullYear();
route();
