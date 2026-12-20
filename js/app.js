// ============================================================================
// MAIN APP ROUTER — Phone Flow, Host Board, Secret Keeper Seal & Simulator Mode
// ============================================================================

import { PLAYERS, PLAYER_BY_ID, renderAvatarHtml, renderAvatarText } from "./puzzles.js";
import { LANGUAGES, t } from "./i18n.js";
import { RoomStore } from "./sync.js";
import { renderPlayerGame, resetLocalGameState, playChime } from "./games.js";
import { renderHostScreen, resetHostUiFlags } from "./host.js";

const params = new URLSearchParams(window.location.search);
const isSimulator = params.get("sim") === "1";
const mode = params.get("mode") || (isSimulator ? "sim" : "player");

const phoneSession = {
  lang: null,
  playerId: null,
  subStep: "predict",
  draftPrediction: null,
  draftBoyName: "",
  draftGirlName: ""
};

const simState = {
  pathKey: "alpha",
  view: "split",
  activePlayerId: "doddappa",
  phoneStepMode: "auto"
};

let store = null;
let syncMode = "local";
let currentState = null;

async function boot() {
  store = new RoomStore({ isSimulator, simNamespace: "sim_v1" });
  const info = await store.init();
  syncMode = info.mode;

  if (!isSimulator && mode === "player") {
    const savedPid = sessionStorage.getItem("gr_my_pid");
    const savedLang = sessionStorage.getItem("gr_my_lang");
    if (savedLang) phoneSession.lang = savedLang;
    if (savedPid && PLAYER_BY_ID[savedPid]) phoneSession.playerId = savedPid;
  }

  store.subscribe((nextState) => {
    currentState = nextState;

    if (!isSimulator && mode === "player" && phoneSession.playerId) {
      const ps = nextState.players[phoneSession.playerId];
      if (!ps || (ps.claimedBy && ps.claimedBy !== store.deviceId) || !ps.claimedBy) {
        if (sessionStorage.getItem("gr_claimed_once") === phoneSession.playerId && !ps?.claimedBy) {
          phoneSession.playerId = null;
          phoneSession.subStep = "predict";
          sessionStorage.removeItem("gr_my_pid");
          sessionStorage.removeItem("gr_claimed_once");
        }
      }
    }

    renderApp();
  });
}

function renderApp() {
  const root = document.getElementById("app");
  if (!root || !currentState) return;

  if (mode === "seal") {
    renderSealKeeperScreen(root);
    return;
  }

  if (mode === "host" && !isSimulator) {
    renderHostScreen(root, {
      store,
      state: currentState,
      simPathOverride: null,
      isSimulator: false,
      syncMode
    });
    return;
  }

  if (isSimulator) {
    renderSimulatorShell(root);
    return;
  }

  root.innerHTML = `<div class="phone-page"><div class="phone-frame-live" id="phoneLiveRoot"></div></div>`;
  renderPhoneExperience(root.querySelector("#phoneLiveRoot"), {
    state: currentState,
    simMode: false
  });
}

// ============================================================================
// SIMULATOR SHELL (?sim=1)
// ============================================================================

function renderSimulatorShell(root) {
  const activePlayer = PLAYER_BY_ID[simState.activePlayerId];
  const simLang = phoneSession.lang || activePlayer.defaultLang;

  root.innerHTML = `
    <div class="sim-ribbon">
      <div class="sim-group">
        <span class="sim-badge">SIMULATOR</span>
        <div class="sim-seg">
          <button class="sim-btn ${simState.pathKey === "alpha" ? "active boy" : ""}" id="simBoyBtn">
            Boy (Little Prince)
          </button>
          <button class="sim-btn ${simState.pathKey === "omega" ? "active girl" : ""}" id="simGirlBtn">
            Girl (Little Princess)
          </button>
        </div>
      </div>

      <div class="sim-group">
        <div class="sim-seg">
          <button class="sim-btn ${simState.view === "split" ? "active" : ""}" data-view="split">Split</button>
          <button class="sim-btn ${simState.view === "host" ? "active" : ""}" data-view="host">Host Only</button>
          <button class="sim-btn ${simState.view === "phone" ? "active" : ""}" data-view="phone">Phone Only</button>
        </div>
      </div>

      <div class="sim-group">
        <label class="sim-lbl">Phone:</label>
        <select class="sim-select" id="simPlayerSel">
          ${PLAYERS.map(
            (p) => `<option value="${p.id}" ${p.id === simState.activePlayerId ? "selected" : ""}>
              ${renderAvatarText(p)} ${p.name} (${p.tier === "tough" ? "Tough" : "Easy"})
            </option>`
          ).join("")}
        </select>
        <select class="sim-select sm" id="simLangSel">
          <option value="en" ${simLang === "en" ? "selected" : ""}>English</option>
          <option value="ta" ${simLang === "ta" ? "selected" : ""}>தமிழ்</option>
          <option value="kn" ${simLang === "kn" ? "selected" : ""}>ಕನ್ನಡ</option>
        </select>
      </div>

      <div class="sim-group">
        <button class="sim-btn ghost" id="simJumpPlayBtn">▶ Jump to Questions</button>
        <button class="sim-btn ghost" id="simTestOnboardBtn">Test Intro Flow</button>
        <button class="sim-btn ghost" id="simSeedBtn">Fill All 9 Predictions</button>
        <button class="sim-btn ghost" id="simResetBtn">Reset</button>
      </div>
    </div>

    <div class="sim-workspace view-${simState.view}">
      ${
        simState.view === "split" || simState.view === "phone"
          ? `<div class="sim-phone-col">
              <div class="sim-phone-bezel">
                <div class="sim-phone-notch"></div>
                <div class="sim-phone-screen" id="simPhoneRoot"></div>
              </div>
            </div>`
          : ""
      }
      ${
        simState.view === "split" || simState.view === "host"
          ? `<div class="sim-host-col" id="simHostRoot"></div>`
          : ""
      }
    </div>
  `;

  const hostRoot = root.querySelector("#simHostRoot");
  if (hostRoot) {
    renderHostScreen(hostRoot, {
      store,
      state: currentState,
      simPathOverride: simState.pathKey,
      isSimulator: true,
      syncMode
    });
  }

  const phoneRoot = root.querySelector("#simPhoneRoot");
  if (phoneRoot) {
    if (simState.phoneStepMode === "auto") {
      phoneSession.playerId = simState.activePlayerId;
      phoneSession.lang = simLang;
    }
    renderPhoneExperience(phoneRoot, {
      state: currentState,
      simMode: true
    });
  }

  root.querySelector("#simBoyBtn").addEventListener("click", () => {
    simState.pathKey = "alpha";
    resetHostUiFlags();
    renderApp();
  });
  root.querySelector("#simGirlBtn").addEventListener("click", () => {
    simState.pathKey = "omega";
    resetHostUiFlags();
    renderApp();
  });
  root.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      simState.view = btn.dataset.view;
      renderApp();
    });
  });
  root.querySelector("#simPlayerSel").addEventListener("change", (e) => {
    simState.activePlayerId = e.target.value;
    simState.phoneStepMode = "auto";
    phoneSession.playerId = simState.activePlayerId;
    phoneSession.lang = PLAYER_BY_ID[simState.activePlayerId].defaultLang;
    phoneSession.subStep = "predict";
    renderApp();
  });
  root.querySelector("#simLangSel").addEventListener("change", (e) => {
    phoneSession.lang = e.target.value;
    store.setPlayerLang(simState.activePlayerId, e.target.value);
    renderApp();
  });
  root.querySelector("#simJumpPlayBtn").addEventListener("click", async () => {
    simState.phoneStepMode = "auto";
    phoneSession.playerId = simState.activePlayerId;
    phoneSession.lang = PLAYER_BY_ID[simState.activePlayerId].defaultLang;
    await store.setPhase("playing");
  });
  root.querySelector("#simTestOnboardBtn").addEventListener("click", () => {
    simState.phoneStepMode = "onboarding";
    phoneSession.lang = null;
    phoneSession.playerId = null;
    phoneSession.subStep = "predict";
    phoneSession.draftPrediction = null;
    phoneSession.draftBoyName = "";
    phoneSession.draftGirlName = "";
    renderApp();
  });
  root.querySelector("#simSeedBtn").addEventListener("click", async () => {
    await store.seedSimulatorPredictions();
    if (currentState.phase === "lobby") {
      await store.setPhase("chart");
    }
  });
  root.querySelector("#simResetBtn").addEventListener("click", async () => {
    resetLocalGameState();
    resetHostUiFlags();
    simState.phoneStepMode = "auto";
    phoneSession.subStep = "predict";
    phoneSession.draftPrediction = null;
    phoneSession.draftBoyName = "";
    phoneSession.draftGirlName = "";
    await store.resetRoom(true);
  });
}

// ============================================================================
// FAMILY PHONE EXPERIENCE (Clean Language Picker -> Avatar -> Predict -> Names)
// ============================================================================

function renderPhoneExperience(container, { state, simMode }) {
  // 1. LANGUAGE PICKER — Clean, with Mommy & Appa waving "Hi!"
  if (!phoneSession.lang) {
    const mommy = PLAYER_BY_ID.ani;
    const appa = PLAYER_BY_ID.sid;
    container.innerHTML = `
      <div class="phone-screen center-screen">
        <div class="welcome-duo">
          <div class="duo-char dance-wave">
            <span class="speech-bubble">Hi!</span>
            ${renderAvatarHtml(mommy, "lg")}
            <span class="duo-name">Ani</span>
          </div>
          <div class="duo-char dance-wave delay-1">
            <span class="speech-bubble">Let's play!</span>
            ${renderAvatarHtml(appa, "lg")}
            <span class="duo-name">Sid</span>
          </div>
        </div>
        <div class="crest-line">ANI &amp; SID WELCOME YOU TO</div>
        <h1 class="phone-h1">The Royal Mystery</h1>

        <div class="card lang-card">
          <div class="card-title">Language · மொழி · ಭಾಷೆ</div>
          <div class="lang-buttons">
            ${LANGUAGES.map(
              (l) => `
              <button class="lang-btn" data-lang="${l.code}">
                <div class="lang-text">
                  <div class="lang-native">${l.native}</div>
                </div>
                <span class="lang-arrow">→</span>
              </button>
            `
            ).join("")}
          </div>
        </div>
        ${
          !simMode
            ? `<div class="host-corner-links">
                <a href="?mode=host" class="tiny-link">Host Screen</a>
                <span>·</span>
                <a href="?sim=1" class="tiny-link">Simulator</a>
              </div>`
            : ""
        }
      </div>
    `;
    container.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        phoneSession.lang = btn.dataset.lang;
        if (!simMode) sessionStorage.setItem("gr_my_lang", phoneSession.lang);
        playChime("letter");
        renderApp();
      });
    });
    return;
  }

  const lang = phoneSession.lang;

  // 2. AVATAR PICKER
  if (!phoneSession.playerId) {
    container.innerHTML = `
      <div class="phone-screen">
        <div class="phone-nav">
          <button class="link-btn" id="backLangBtn">${t(lang, "backToLang")}</button>
          <span class="nav-pill">${lang.toUpperCase()}</span>
        </div>

        <h2 class="phone-h2">${t(lang, "pickAvatarTitle")}</h2>
        <p class="phone-sub">${t(lang, "pickAvatarSub")}</p>

        <div class="avatar-grid">
          ${PLAYERS.map((p) => {
            const ps = state.players[p.id] || {};
            const isClaimedByOther = Boolean(ps.claimedBy && ps.claimedBy !== store.deviceId && !simMode);
            return `
              <button class="avatar-card ${isClaimedByOther ? "taken" : ""}" data-pid="${p.id}" style="--accent:${p.color}; --soft:${p.softBg}" ${
              isClaimedByOther ? "disabled" : ""
            }>
                <div class="av-emoji">${renderAvatarHtml(p, "lg")}</div>
                <div class="av-name">${p.name}</div>
                <div class="av-city">${p.city}</div>
                <div class="av-status ${isClaimedByOther ? "taken" : ""}">
                  ${isClaimedByOther ? t(lang, "claimed") : t(lang, "available")}
                </div>
              </button>
            `;
          }).join("")}
        </div>
        <p class="muted tiny center">${t(lang, "confirmWrongAvatar")}</p>
      </div>
    `;

    container.querySelector("#backLangBtn").addEventListener("click", () => {
      phoneSession.lang = null;
      renderApp();
    });
    container.querySelectorAll(".avatar-card:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.dataset.pid;
        phoneSession.playerId = pid;
        if (simMode) {
          simState.activePlayerId = pid;
          simState.phoneStepMode = "auto";
        } else {
          sessionStorage.setItem("gr_my_pid", pid);
          sessionStorage.setItem("gr_claimed_once", pid);
        }
        playChime("letter");
        await store.claimAvatar(pid, lang);
      });
    });
    return;
  }

  const pid = phoneSession.playerId;
  const player = PLAYER_BY_ID[pid];
  const ps = state.players[pid] || {};

  // 3. PREDICTION -> BABY NAMES (Zero blue/pink, clean minimal typography!)
  if (!ps.submitted && (state.phase === "lobby" || state.phase === "chart")) {
    if (phoneSession.subStep === "predict") {
      const selected = phoneSession.draftPrediction || ps.prediction;
      container.innerHTML = `
        <div class="phone-screen">
          <div class="phone-nav">
            <span class="player-pill" style="background:${player.color}">${renderAvatarHtml(player, "xs")} ${player.name}</span>
            <span class="nav-pill">${t(lang, "stepPrediction")}</span>
          </div>

          <div class="card predict-card">
            <h2 class="phone-h2">${t(lang, "predictTitle")}</h2>
            <p class="muted">${t(lang, "predictSub")}</p>

            <div class="gender-choice-grid">
              <button class="gender-btn boy ${selected === "boy" ? "selected" : ""}" data-g="boy">
                <span class="gb-crest">I</span>
                <strong>${t(lang, "boyLabel")}</strong>
                <span>${t(lang, "boySub")}</span>
              </button>
              <button class="gender-btn girl ${selected === "girl" ? "selected" : ""}" data-g="girl">
                <span class="gb-crest">II</span>
                <strong>${t(lang, "girlLabel")}</strong>
                <span>${t(lang, "girlSub")}</span>
              </button>
            </div>

            <button class="btn primary full lg" id="toNamesBtn" ${!selected ? "disabled" : ""}>
              ${t(lang, "nextBtn")}
            </button>
          </div>
        </div>
      `;
      container.querySelectorAll(".gender-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          phoneSession.draftPrediction = btn.dataset.g;
          playChime("letter");
          renderApp();
        });
      });
      container.querySelector("#toNamesBtn").addEventListener("click", () => {
        if (!phoneSession.draftPrediction) return;
        phoneSession.subStep = "names";
        renderApp();
      });
      return;
    }

    container.innerHTML = `
      <div class="phone-screen">
        <div class="phone-nav">
          <button class="link-btn" id="backPredictBtn">← Back</button>
          <span class="nav-pill">${t(lang, "stepNames")}</span>
        </div>

        <div class="card names-card">
          <h2 class="phone-h2">${t(lang, "namesTitle")}</h2>
          <p class="muted">${t(lang, "namesSub")}</p>

          <div class="field-group">
            <label class="field-label boy-lbl">${t(lang, "boyNameLabel")}</label>
            <input type="text" id="boyNameIn" class="text-input" placeholder="${t(lang, "boyNamePlaceholder")}" value="${escapeAttr(
              phoneSession.draftBoyName
            )}" />
          </div>

          <div class="field-group">
            <label class="field-label girl-lbl">${t(lang, "girlNameLabel")}</label>
            <input type="text" id="girlNameIn" class="text-input" placeholder="${t(lang, "girlNamePlaceholder")}" value="${escapeAttr(
              phoneSession.draftGirlName
            )}" />
          </div>

          <button class="btn primary full lg" id="lockInBtn">${t(lang, "lockInBtn")}</button>
        </div>
      </div>
    `;
    const boyIn = container.querySelector("#boyNameIn");
    const girlIn = container.querySelector("#girlNameIn");
    boyIn.addEventListener("input", (e) => (phoneSession.draftBoyName = e.target.value));
    girlIn.addEventListener("input", (e) => (phoneSession.draftGirlName = e.target.value));
    container.querySelector("#backPredictBtn").addEventListener("click", () => {
      phoneSession.subStep = "predict";
      renderApp();
    });
    container.querySelector("#lockInBtn").addEventListener("click", async () => {
      playChime("win");
      await store.submitPredictions(pid, {
        prediction: phoneSession.draftPrediction || "boy",
        boyName: boyIn.value.trim() || "Little Prince",
        girlName: girlIn.value.trim() || "Little Princess"
      });
      phoneSession.subStep = "predict";
    });
    return;
  }

  // 4. WAITING LOBBY / CHART
  if (state.phase === "lobby") {
    const readyCount = PLAYERS.filter((p) => state.players[p.id]?.submitted).length;
    container.innerHTML = `
      <div class="phone-screen center-screen">
        <div class="card waiting-card">
          <div class="crest-line">LOCKED IN</div>
          <h2>${t(lang, "waitingLobbyTitle")}</h2>
          <p class="muted">${t(lang, "waitingLobbySub")}</p>
          <div class="ready-pill">
            ${t(lang, "readyCount")}: <strong>${readyCount} ${t(lang, "of")} ${PLAYERS.length}</strong>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (state.phase === "chart") {
    const boyVotes = PLAYERS.filter((p) => state.players[p.id]?.prediction === "boy").length;
    const girlVotes = PLAYERS.filter((p) => state.players[p.id]?.prediction === "girl").length;
    const tot = boyVotes + girlVotes || 1;
    const bPct = Math.round((boyVotes / tot) * 100);
    container.innerHTML = `
      <div class="phone-screen center-screen">
        <div class="card waiting-card">
          <div class="crest-line">PREDICTIONS</div>
          <h2>${t(lang, "chartScreenTitle")}</h2>
          <p class="muted">${t(lang, "chartScreenSub")}</p>
          <div class="mini-split-bar">
            <div class="msb-boy" style="width:${bPct}%">Boy · ${boyVotes}</div>
            <div class="msb-girl" style="width:${100 - bPct}%">Girl · ${girlVotes}</div>
          </div>
          <p class="muted small">${t(lang, "chartWaitingStart")}</p>
        </div>
      </div>
    `;
    return;
  }

  // 5. ACTIVE GAME
  if (state.phase === "playing") {
    container.innerHTML = `<div class="phone-screen game-screen" id="activeGameRoot"></div>`;
    renderPlayerGame(container.querySelector("#activeGameRoot"), {
      playerId: pid,
      lang,
      playerState: ps,
      onUnlockIndices: (indices) => store.unlockIndices(pid, indices),
      onCheer: (emoji) => store.sendCheer(pid, emoji)
    });
    return;
  }

  // 6. CIPHER & REVEAL
  if (state.phase === "cipher") {
    container.innerHTML = `
      <div class="phone-screen center-screen">
        <div class="card waiting-card gold-border">
          <div class="crest-line">FINAL CIPHER</div>
          <h2>${t(lang, "cipherWaitTitle")}</h2>
          <p class="muted">${t(lang, "cipherWaitSub")}</p>
        </div>
      </div>
    `;
    return;
  }

  if (state.phase === "reveal") {
    container.innerHTML = `
      <div class="phone-screen center-screen">
        <div class="card waiting-card gold-border">
          <div class="crest-line">WALKOUT REVEAL</div>
          <h2>${t(lang, "revealWaitTitle")}</h2>
          <p class="muted">${t(lang, "revealWaitSub")}</p>
        </div>
      </div>
    `;
  }
}

// ============================================================================
// SECRET KEEPER SEAL SCREEN (?mode=seal)
// ============================================================================

function renderSealKeeperScreen(root) {
  let sealedDone = false;
  const draw = () => {
    root.innerHTML = `
      <div class="phone-page">
        <div class="card seal-card">
          <div class="crest-line">SECRET KEEPER</div>
          <h1>Sealed Royal Envelope</h1>
          <p class="muted">
            Sid &amp; Ani don't know the gender yet. Tap the NIPT result below to silently lock tomorrow's game with an opaque token.
            <strong>They will never see which button you tapped.</strong>
          </p>
          ${
            sealedDone
              ? `<div class="seal-success">
                  <h2>Envelope Sealed</h2>
                  <p>Tomorrow's live game room is now locked and ready. You can close this tab.</p>
                </div>`
              : `<div class="gender-choice-grid">
                  <button class="gender-btn boy" id="sealBoy">
                    <span class="gb-crest">I</span>
                    <strong>Seal: Baby Boy</strong>
                    <span>Little Prince</span>
                  </button>
                  <button class="gender-btn girl" id="sealGirl">
                    <span class="gb-crest">II</span>
                    <strong>Seal: Baby Girl</strong>
                    <span>Little Princess</span>
                  </button>
                </div>`
          }
        </div>
      </div>
    `;
    root.querySelector("#sealBoy")?.addEventListener("click", async () => {
      await store.sealRoomPath("alpha");
      sealedDone = true;
      draw();
    });
    root.querySelector("#sealGirl")?.addEventListener("click", async () => {
      await store.sealRoomPath("omega");
      sealedDone = true;
      draw();
    });
  };
  draw();
}

function escapeAttr(s) {
  return String(s || "").replace(/"/g, "&quot;");
}

boot();
