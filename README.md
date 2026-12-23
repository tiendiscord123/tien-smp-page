# Tien SMP Website

Static site: modern dark design with a pixel night-landscape hero, no build tools.

## Files
- `index.html` — all pages (home, rules, commands, about, creators, join, discord, support)
- `style.css` — design
- `script.js` — page routing, pixel landscape, mobile menu, command search, copy buttons

## Settings
Open `script.js` and edit `SITE_CONFIG` (`serverIP`, `discordInvite`, `supportEmail`).

## Preview
Open `index.html` in a browser.

## Publish with GitHub Pages
Upload the three files to a repository's root, then Settings → Pages → Deploy from a branch → `main` / root.

## Icons
`favicon.svg`, `favicon.ico` and `icons/` are the site icons. `server-icon.png` (64x64) is for the Minecraft server: put it next to `server.properties` and restart.

## 404 page
Wrong links like `#rulez` show the in-site 404 page. `404.html` makes GitHub Pages send wrong addresses there too. If the site lives at `username.github.io/repo-name/`, change `HOME_URL` at the top of `404.html` to `"/repo-name/"`.
