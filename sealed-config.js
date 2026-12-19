// ============================================================================
// SEALED CONFIGURATION (Zero-Spoiler Token + Optional Firebase Realtime Sync)
// ============================================================================
//
// 1. SEALED GENDER TOKEN:
//    This opaque token determines tomorrow's live reveal path WITHOUT writing
//    the words "boy" or "girl" anywhere in plain sight.
//    - In Simulator Mode (?sim=1), you can freely test BOTH paths locally.
//    - For Reveal Day, either:
//        (a) Use the blind NIPT sealer or have a friend tap ?mode=seal, OR
//        (b) Let Antigravity blindly read your NIPT PDF and update SEALED_TOKEN.
//
// 2. FIREBASE REALTIME DATABASE (100% Free Spark Plan):
//    Paste your Firebase web config below when ready for live sync across
//    San Ramon, Sirsi, and Dubai. Leave apiKey empty ("") to run locally via
//    browser localStorage + BroadcastChannel (great for testing today!).
// ============================================================================

export const APP_CONFIG = {
  // Opaque sealed token (never edit manually if you want to stay surprised!)
  // Default placeholder is set to path A for initial local testing.
  SEALED_TOKEN: "ROYAL_SEAL_7F9A_ALPHA",

  // Room ID in Firebase (change this string if you want a brand-new clean room)
  ROOM_ID: "sid-ani-royal-reveal-2026",

  // Optional 4-digit Admin PIN for Host Controls drawer (default "1304" for 13w4d!)
  // You can leave empty "" for instant 1-click Admin access on your laptop.
  ADMIN_PIN: "",

  // Firebase Realtime Database config (Free Spark Plan — no credit card needed)
  FIREBASE: {
    apiKey: "AIzaSyB2Y7KD2g6U4o0gEmbNJ4y-JAtXYCJD9sI",
    authDomain: "royal-mystery-reveal.firebaseapp.com",
    databaseURL: "https://royal-mystery-reveal-default-rtdb.firebaseio.com",
    projectId: "royal-mystery-reveal",
    storageBucket: "royal-mystery-reveal.firebasestorage.app",
    messagingSenderId: "801790135171",
    appId: "1:801790135171:web:e87bc1a4497b4ecdf684b6"
  }
};

// Opaque token resolver — keeps path identifiers abstracted from casual glances
const _MAP = Object.freeze({
  ROYAL_SEAL_7F9A_ALPHA: "alpha",
  ROYAL_SEAL_4C2E_OMEGA: "omega"
});

export function resolveSealedPath(token) {
  return _MAP[token] || "alpha";
}

export function getTokenForPath(pathKey) {
  return pathKey === "omega" ? "ROYAL_SEAL_4C2E_OMEGA" : "ROYAL_SEAL_7F9A_ALPHA";
}
