// ============================================================================
// REALTIME SYNC LAYER — Firebase Realtime DB (Free Spark Plan) + Local Fallback
// ============================================================================
// - If APP_CONFIG.FIREBASE.apiKey is set, syncs live across San Ramon, Sirsi,
//   and Dubai via Firebase Realtime Database.
// - Otherwise (or in Simulator Mode ?sim=1), syncs instantly across browser
//   tabs via localStorage + BroadcastChannel so you can simulate everything
//   locally with zero setup!
// ============================================================================

import { APP_CONFIG, getTokenForPath } from "../sealed-config.js";
import { PLAYERS, SIM_SAMPLE_DATA } from "./puzzles.js";

function createInitialRoomState(sealedToken = APP_CONFIG.SEALED_TOKEN) {
  const players = {};
  for (const p of PLAYERS) {
    players[p.id] = {
      claimedBy: null,
      claimedAt: null,
      lang: p.defaultLang,
      prediction: null,
      boyName: "",
      girlName: "",
      submitted: false,
      unlockedIndices: []
    };
  }
  return {
    phase: "lobby", // lobby | chart | playing | cipher | reveal
    sealedToken,
    cipherHintLevel: 0,
    revealedNameAuthors: {},
    lastCheer: null,
    players,
    updatedAt: Date.now()
  };
}

function normalizeState(raw) {
  const base = createInitialRoomState((raw && raw.sealedToken) || APP_CONFIG.SEALED_TOKEN);
  if (!raw) return base;
  base.phase = raw.phase || "lobby";
  base.sealedToken = raw.sealedToken || APP_CONFIG.SEALED_TOKEN;
  base.cipherHintLevel = Number(raw.cipherHintLevel || 0);
  base.revealedNameAuthors = raw.revealedNameAuthors || {};
  base.lastCheer = raw.lastCheer || null;
  base.updatedAt = raw.updatedAt || Date.now();
  if (raw.players) {
    for (const p of PLAYERS) {
      const rp = raw.players[p.id];
      if (rp) {
        let unlocked = [];
        if (Array.isArray(rp.unlockedIndices)) {
          unlocked = rp.unlockedIndices.filter((x) => typeof x === "number");
        } else if (rp.unlockedIndices && typeof rp.unlockedIndices === "object") {
          unlocked = Object.values(rp.unlockedIndices).filter((x) => typeof x === "number");
        }
        base.players[p.id] = {
          claimedBy: rp.claimedBy || null,
          claimedAt: rp.claimedAt || null,
          lang: rp.lang || p.defaultLang,
          prediction: rp.prediction || null,
          boyName: rp.boyName || "",
          girlName: rp.girlName || "",
          submitted: Boolean(rp.submitted),
          unlockedIndices: [...new Set(unlocked)].sort((a, b) => a - b)
        };
      }
    }
  }
  return base;
}

export class RoomStore {
  constructor({ isSimulator = false, simNamespace = "sim" } = {}) {
    this.isSimulator = isSimulator;
    this.storageKey = isSimulator
      ? `gr_room_${APP_CONFIG.ROOM_ID}_${simNamespace}`
      : `gr_room_${APP_CONFIG.ROOM_ID}_live`;
    this.listeners = new Set();
    this.state = createInitialRoomState();
    this.useFirebase =
      !isSimulator &&
      Boolean(APP_CONFIG.FIREBASE && APP_CONFIG.FIREBASE.apiKey && APP_CONFIG.FIREBASE.databaseURL);
    this.dbRef = null;
    this.bc = null;
    this.deviceId = this._getOrCreateDeviceId();
  }

  _getOrCreateDeviceId() {
    let id = sessionStorage.getItem("gr_device_id");
    if (!id) {
      id = "dev_" + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem("gr_device_id", id);
    }
    return id;
  }

  async init() {
    if (this.useFirebase) {
      try {
        const [{ initializeApp, getApps }, { getDatabase, ref, onValue, set, get }] = await Promise.all([
          import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
          import("https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js")
        ]);
        const app = getApps().length ? getApps()[0] : initializeApp(APP_CONFIG.FIREBASE);
        const db = getDatabase(app);
        this.dbRef = ref(db, `rooms/${APP_CONFIG.ROOM_ID}`);
        this._fbSet = set;
        this._fbGet = get;

        const snap = await get(this.dbRef);
        if (!snap.exists()) {
          const initial = createInitialRoomState();
          await set(this.dbRef, initial);
          this.state = initial;
        } else {
          this.state = normalizeState(snap.val());
        }

        onValue(this.dbRef, (snapshot) => {
          this.state = normalizeState(snapshot.val());
          this._emit();
        });
        return { mode: "firebase" };
      } catch (err) {
        console.warn("Firebase init failed, falling back to local mode:", err);
        this.useFirebase = false;
      }
    }

    // LocalStorage + BroadcastChannel mode (instant multi-tab & simulator sync!)
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        this.state = normalizeState(JSON.parse(saved));
      } catch (_) {
        this.state = createInitialRoomState();
      }
    } else {
      this.state = createInitialRoomState();
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    }

    if ("BroadcastChannel" in window) {
      this.bc = new BroadcastChannel(this.storageKey);
      this.bc.onmessage = (ev) => {
        if (ev.data) {
          this.state = normalizeState(ev.data);
          this._emit();
        }
      };
    }

    window.addEventListener("storage", (ev) => {
      if (ev.key === this.storageKey && ev.newValue) {
        try {
          this.state = normalizeState(JSON.parse(ev.newValue));
          this._emit();
        } catch (_) {}
      }
    });

    return { mode: this.isSimulator ? "simulator" : "local" };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  async _commit(mutator) {
    const next = normalizeState(JSON.parse(JSON.stringify(this.state)));
    mutator(next);
    next.updatedAt = Date.now();
    this.state = next;

    if (this.useFirebase && this.dbRef && this._fbSet) {
      await this._fbSet(this.dbRef, next);
    } else {
      localStorage.setItem(this.storageKey, JSON.stringify(next));
      if (this.bc) this.bc.postMessage(next);
      this._emit();
    }
  }

  // ---- PLAYER ACTIONS ----

  async claimAvatar(playerId, lang, forceDeviceId = null) {
    const dev = forceDeviceId || this.deviceId;
    await this._commit((s) => {
      const p = s.players[playerId];
      if (!p) return;
      p.claimedBy = dev;
      p.claimedAt = Date.now();
      if (lang) p.lang = lang;
    });
  }

  async setPlayerLang(playerId, lang) {
    await this._commit((s) => {
      if (s.players[playerId]) s.players[playerId].lang = lang;
    });
  }

  async submitPredictions(playerId, { prediction, boyName, girlName }) {
    await this._commit((s) => {
      const p = s.players[playerId];
      if (!p) return;
      p.prediction = prediction;
      p.boyName = (boyName || "").trim();
      p.girlName = (girlName || "").trim();
      p.submitted = true;
      if (!p.claimedBy) {
        p.claimedBy = this.deviceId;
        p.claimedAt = Date.now();
      }
    });
  }

  async unlockIndices(playerId, indices) {
    await this._commit((s) => {
      const p = s.players[playerId];
      if (!p) return;
      const merged = new Set([...(p.unlockedIndices || []), ...indices]);
      p.unlockedIndices = [...merged].sort((a, b) => a - b);
    });
  }

  async sendCheer(playerId, emoji) {
    await this._commit((s) => {
      s.lastCheer = {
        id: Math.random().toString(36).slice(2, 9),
        playerId,
        emoji,
        ts: Date.now()
      };
    });
  }

  // ---- ADMIN ACTIONS ----

  async releaseAvatar(playerId) {
    await this._commit((s) => {
      const p = s.players[playerId];
      if (!p) return;
      p.claimedBy = null;
      p.claimedAt = null;
      p.submitted = false;
      p.prediction = null;
      p.boyName = "";
      p.girlName = "";
    });
  }

  async adminNudgeLetter(playerId) {
    const meta = PLAYERS.find((x) => x.id === playerId);
    if (!meta) return;
    await this._commit((s) => {
      const p = s.players[playerId];
      const set = new Set(p.unlockedIndices || []);
      for (let i = 0; i < meta.word.length; i++) {
        if (!set.has(i)) {
          set.add(i);
          break;
        }
      }
      p.unlockedIndices = [...set].sort((a, b) => a - b);
    });
  }

  async adminSolveAllWords() {
    await this._commit((s) => {
      for (const meta of PLAYERS) {
        s.players[meta.id].unlockedIndices = Array.from({ length: meta.word.length }, (_, i) => i);
      }
    });
  }

  async setPhase(phase) {
    await this._commit((s) => {
      s.phase = phase;
      if (phase === "cipher") {
        s.cipherHintLevel = 0;
      }
    });
  }

  async advanceCipherHint() {
    await this._commit((s) => {
      s.cipherHintLevel = Math.min(2, (s.cipherHintLevel || 0) + 1);
    });
  }

  async toggleRevealNameAuthor(playerId) {
    await this._commit((s) => {
      s.revealedNameAuthors[playerId] = !s.revealedNameAuthors[playerId];
    });
  }

  async revealAllNameAuthors() {
    await this._commit((s) => {
      for (const p of PLAYERS) {
        s.revealedNameAuthors[p.id] = true;
      }
    });
  }

  async sealRoomPath(pathKey) {
    const token = getTokenForPath(pathKey);
    await this._commit((s) => {
      s.sealedToken = token;
    });
  }

  async resetRoom(preserveSealedToken = true) {
    const token = preserveSealedToken ? this.state.sealedToken : APP_CONFIG.SEALED_TOKEN;
    const fresh = createInitialRoomState(token);
    this.state = fresh;
    if (this.useFirebase && this.dbRef && this._fbSet) {
      await this._fbSet(this.dbRef, fresh);
    } else {
      localStorage.setItem(this.storageKey, JSON.stringify(fresh));
      if (this.bc) this.bc.postMessage(fresh);
      this._emit();
    }
  }

  async seedSimulatorPredictions() {
    await this._commit((s) => {
      for (const p of PLAYERS) {
        const sample = SIM_SAMPLE_DATA[p.id];
        s.players[p.id].claimedBy = `sim_${p.id}`;
        s.players[p.id].claimedAt = Date.now();
        s.players[p.id].lang = p.defaultLang;
        s.players[p.id].prediction = sample.prediction;
        s.players[p.id].boyName = sample.boyName;
        s.players[p.id].girlName = sample.girlName;
        s.players[p.id].submitted = true;
      }
    });
  }
}
