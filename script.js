
// Tien SMP Website Configuration
const SITE_CONFIG = {
  serverIP: "cheerleader-sweet.tun.ply.gg",
  discordInvite: "https://discord.gg/6kV5Tzkcs8"
};

const pages = ["home", "rules", "about", "creators", "join", "discord"];

const nav = document.querySelector(".nav-wrap");
const menuToggle = document.querySelector(".menu-toggle");

// PAGE NAVIGATION
function showPage(page) {
  if (!pages.includes(page)) page = "home";

  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === `page-${page}`);
  });

  document.querySelectorAll(".nav-tab").forEach(tab => {
    const active = tab.dataset.page === page;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-current", active ? "page" : "false");
  });

  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");

  window.scrollTo({ top: 0, behavior: "smooth" });
  history.replaceState(null, "", `#${page}`);
}

// NAVIGATION BUTTONS
document.querySelectorAll("[data-page]").forEach(control => {
  control.addEventListener("click", event => {
    event.preventDefault();
    showPage(control.dataset.page);
  });
});

// HOME PAGE BUTTONS
document.querySelectorAll("[data-go]").forEach(control => {
  control.addEventListener("click", () => {
    showPage(control.dataset.go);
  });
});

// MOBILE MENU
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

// SERVER IP
const ipElement = document.getElementById("server-ip");
const copyButton = document.getElementById("copy-ip");
const feedback = document.getElementById("copy-feedback");

ipElement.textContent = SITE_CONFIG.serverIP;

copyButton.addEventListener("click", async () => {
  if (SITE_CONFIG.serverIP === "YOUR-SERVER-IP-HERE") {
    feedback.textContent = "Server IP has not been configured.";
    return;
  }

  try {
    await navigator.clipboard.writeText(SITE_CONFIG.serverIP);
    feedback.textContent = "Server IP copied successfully!";
  } catch {
    feedback.textContent = "Unable to copy. Please copy the IP manually.";
  }
});

// DISCORD INVITE
const discordLink = document.getElementById("discord-link");

discordLink.href = SITE_CONFIG.discordInvite;

discordLink.addEventListener("click", event => {
  if (SITE_CONFIG.discordInvite === "https://discord.gg/YOUR-INVITE") {
    event.preventDefault();
    document.querySelector(".placeholder-hint").textContent =
      "Discord invite has not been configured.";
  }
});

// AUTOMATIC COPYRIGHT YEAR
const currentYear = new Date().getFullYear();

document.getElementById("year").textContent = currentYear;
document.getElementById("footer-year").textContent = currentYear;

// INITIAL PAGE
const initialPage = location.hash.replace("#", "");

showPage(
  pages.includes(initialPage) ? initialPage : "home"
);
