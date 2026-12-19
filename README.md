# Sid & Ani's Royal Mystery — Multilingual Gender Reveal App

An interactive, 10-minute digital Gender Reveal connecting **San Ramon (Tamil & English)**, **Sirsi (Kannada)**, and **Dubai (English)** across 8 phones and a live Google Meet Host Board.

## Quick Local Simulation (Today!)

Run a tiny local web server in this folder:

```bash
python3 -m http.server 8080
```

Then open these URLs:
- **Full Interactive Simulator (Boy ↔ Girl + Split Host & Phone View):**
  `http://localhost:8080/?sim=1`
- **Google Meet Host Board + Admin Panel:**
  `http://localhost:8080/?mode=host`
- **Family Phone View:**
  `http://localhost:8080/`
- **Secret Keeper Seal Link (Zero-Spoiler):**
  `http://localhost:8080/?mode=seal`

---

## Free Live Sync Setup (Firebase Spark Plan — \$0, No Credit Card)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Create a project** (e.g., `sid-ani-reveal`).
2. In the left sidebar: **Build → Realtime Database → Create Database** → pick **Start in test mode** (safe for a 1-day private family reveal; delete the DB afterward).
3. Click the **Gear icon → Project Settings → Your Apps → Web (`</>`)** → register app → copy the `firebaseConfig` object.
4. Paste those values into `sealed-config.js` under `APP_CONFIG.FIREBASE`.

---

## Free Hosting on GitHub Pages (Only Sid Needs GitHub!)

1. Create a new GitHub repo (e.g., `royal-mystery-reveal`) and push the contents of this `gender-reveal-app` folder to `main`.
2. In GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)` → Save**.
3. Within 1 minute, your shareable family link is live at:
   `https://<your-github-username>.github.io/royal-mystery-reveal/`
4. Share the plain link on WhatsApp for everyone's phones, and open `...?mode=host` on your laptop to share on Google Meet!

---

## Zero-Spoiler Sealing for Tomorrow

- **Option 1 (Antigravity Blind Seal):** Download your NIPT PDF (without opening it) and ask Antigravity to blindly read it and update `SEALED_TOKEN` in `sealed-config.js` without telling you!
- **Option 2 (Trusted Friend):** Send your friend `...?mode=seal` + the NIPT result; they click one button and lock the live Firebase room silently.
