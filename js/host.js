// ============================================================================
// GOOGLE MEET SHARED HOST BOARD — 3x3 ROYAL VAULT + 9-WORD SECRET PROPHECY
// + 60FPS CANVAS CINEMATIC REVEAL + 9-CARD ANONYMOUS BABY NAME FLIP GAME
// ============================================================================

import {
  PLAYERS,
  PROPHECY_PLAYERS,
  PLAYER_BY_ID,
  REVEAL_PATHS,
  DANCER_META,
  SITTING_IMG,
  renderAvatarHtml,
  renderMiniDancerHtml,
  revealedLetterCount
} from "./puzzles.js";
import { resolveSealedPath } from "../sealed-config.js";
import { playChime } from "./games.js";
import { launchCinematicReveal } from "./cinematic.js";

// Shuffled mystery order for the 9 anonymous baby names
const ANON_ORDER = ["ajji", "revati", "doddappa", "ani", "thatha", "paati", "doddamma", "ajja", "sid"];

let hostUi = {
  adminOpen: true,
  peekOtherNames: false,
  cinematicActive: false,
  confirmRevealModal: null, // null | "cinematic" | "direct"
  lastCheerId: null,
  lastRevealFired: false
};

export function resetHostUiFlags() {
  hostUi.peekOtherNames = false;
  hostUi.cinematicActive = false;
  hostUi.confirmRevealModal = null;
  hostUi.lastRevealFired = false;
}

function getRevealConfig(state, simPathOverride) {
  const pathKey = simPathOverride || resolveSealedPath(state.sealedToken);
  return { pathKey, cfg: REVEAL_PATHS[pathKey] || REVEAL_PATHS.alpha };
}

function countVaultProgress(state) {
  let unlockedTiles = 0;
  let totalStepsDone = 0;
  let totalStepsAll = 0;
  for (const p of PLAYERS) {
    const done = ((state.players[p.id] && state.players[p.id].unlockedIndices) || []).length;
    totalStepsAll += p.totalSteps;
    totalStepsDone += Math.min(done, p.totalSteps);
    if (done >= p.totalSteps) unlockedTiles++;
  }
  return { unlockedTiles, totalTiles: PLAYERS.length, totalStepsDone, totalStepsAll };
}

function fireConfetti(colors) {
  if (typeof window.confetti !== "function") return;
  const end = Date.now() + 2800;
  (function frame() {
    window.confetti({ particleCount: 5, angle: 60, spread: 65, origin: { x: 0, y: 0.7 }, colors });
    window.confetti({ particleCount: 5, angle: 120, spread: 65, origin: { x: 1, y: 0.7 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

function spawnFloatingCheer(container, cheer) {
  const p = PLAYER_BY_ID[cheer.playerId];
  const layer = container.querySelector("#cheerFloatLayer");
  if (!layer || !p) return;
  const el = document.createElement("div");
  el.className = "floating-cheer";
  el.style.left = `${12 + Math.random() * 72}%`;
  el.innerHTML = `<span class="fc-avatar dance-celebrate">${renderAvatarHtml(p, "sm")}</span><span class="fc-em">${cheer.emoji}</span><span class="fc-name">${p.name}</span>`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 2900);
}

function renderRoyalArchCardHtml(cfg) {
  return `
    <div class="royal-arch-card">
      <div class="fifa-card-shimmer"></div>
      <div class="royal-arch-inner">
        <div class="royal-arch-portrait">
          <img src="${cfg.throneImg}" alt="${cfg.displayTitle} on Royal Throne" />
        </div>
        <div class="royal-arch-meta-bar">
          <span>HOUSE ANI &amp; SID</span>
          <span class="meta-dot">·</span>
          <span>14 WEEKS</span>
        </div>
        <div class="fifa-nameplate">
          <div class="fifa-name">${cfg.displayTitle}</div>
          <div class="fifa-subtag">${cfg.banner.en}</div>
        </div>
      </div>
    </div>
  `;
}

function renderFullBodyDancerHtml(player, idx) {
  const m = DANCER_META[player.id] || DANCER_META.sid;
  return `
    <div class="pixar-dancer-unit" style="--delay:${idx * 140}ms">
      <span class="speech-bubble gold dancer-bubble">${m.cheer}</span>
      <div class="pixar-dancer-frame ${m.groove}">
        <img src="${m.imgA}" alt="${player.name} dance step 1" class="pixar-dancer-img step-a" />
        <img src="${m.imgB}" alt="${player.name} dance step 2" class="pixar-dancer-img step-b" />
      </div>
      <div class="dancer-name">${player.name}</div>
    </div>
  `;
}

// ============================================================================
// MAIN HOST RENDERER
// ============================================================================

export function renderHostScreen(container, { store, state, simPathOverride, isSimulator, syncMode }) {
  // Never stomp on the active 60fps canvas cinematic overlay if Firebase ticks mid-animation
  if (hostUi.cinematicActive && document.getElementById("cinematicOverlay")) {
    return;
  }

  const { cfg } = getRevealConfig(state, simPathOverride);
  const prog = countVaultProgress(state);

  const joinedCount = PLAYERS.filter((p) => state.players[p.id]?.claimedBy).length;
  const submittedCount = PLAYERS.filter((p) => state.players[p.id]?.submitted).length;
  const boyVotes = PLAYERS.filter((p) => state.players[p.id]?.prediction === "boy");
  const girlVotes = PLAYERS.filter((p) => state.players[p.id]?.prediction === "girl");

  if (state.phase === "reveal" && !hostUi.lastRevealFired) {
    hostUi.lastRevealFired = true;
    setTimeout(() => fireConfetti(cfg.theme.confettiColors), 150);
  }
  if (state.phase !== "reveal") {
    hostUi.lastRevealFired = false;
  }

  let stageHtml = "";

  // ---- PHASE 1: LOBBY (9 AVATARS) ----
  if (state.phase === "lobby") {
    stageHtml = `
      <div class="host-hero">
        <div class="host-eyebrow">ANI &amp; SID WELCOME YOU TO</div>
        <h1 class="host-h1">The Royal Mystery</h1>
        <p class="host-lead">Pick your language, select your avatar, lock in your prediction, and drop your anonymous baby names.</p>
      </div>

      <div class="lobby-grid grid-3x3">
        ${PLAYERS.map((p) => {
          const ps = state.players[p.id] || {};
          const status = ps.submitted ? "ready" : ps.claimedBy ? "joined" : "waiting";
          const statusLabel = ps.submitted
            ? "Predictions Locked ✓"
            : ps.claimedBy
            ? "Picking Predictions…"
            : "Not Picked Yet";
          const langBadge = ps.lang === "ta" ? "தமிழ்" : ps.lang === "kn" ? "ಕನ್ನಡ" : "EN";
          const waveBubble = ps.submitted ? "Ready!" : ps.claimedBy ? "Hi!" : "";
          return `
            <div class="lobby-card ${status}" style="--accent:${p.color}; --soft:${p.softBg}">
              <div class="lobby-top">
                <span class="lobby-avatar ${ps.claimedBy ? "dance-wave" : ""}">
                  ${waveBubble ? `<span class="mini-bubble">${waveBubble}</span>` : ""}
                  ${renderAvatarHtml(p, "lg")}
                </span>
                <span class="lobby-lang">${langBadge}</span>
              </div>
              <div class="lobby-name">${p.name}</div>
              <div class="lobby-city">${p.city}</div>
              <div class="lobby-status-pill ${status}">${statusLabel}</div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="host-footer-cta">
        <div class="host-progress-note">
          <strong>${joinedCount}/${PLAYERS.length}</strong> Joined · <strong>${submittedCount}/${PLAYERS.length}</strong> Predictions Locked
        </div>
        <button class="btn primary lg" id="hostToChartBtn">Show Live Prediction Chart →</button>
      </div>
    `;
  }

  // ---- PHASE 2: PREDICTION CHART ----
  else if (state.phase === "chart") {
    const totalVotes = boyVotes.length + girlVotes.length;
    const boyPct = totalVotes ? Math.round((boyVotes.length / totalVotes) * 100) : 50;
    const girlPct = totalVotes ? 100 - boyPct : 50;

    stageHtml = `
      <div class="host-hero compact">
        <div class="host-eyebrow">BEFORE ANY CLUES BEGIN</div>
        <h1 class="host-h1">Family Prediction Chart</h1>
        <p class="host-lead">Who thinks it's a Little Prince vs a Little Princess? Suggested names stay anonymous until the grand finale.</p>
      </div>

      <div class="chart-panel">
        <div class="chart-donut-wrap">
          <div class="chart-donut" style="background: conic-gradient(var(--team-boy) 0% ${boyPct}%, var(--team-girl) ${boyPct}% 100%);">
            <div class="chart-donut-hole">
              <div class="donut-num">${totalVotes}/${PLAYERS.length}</div>
              <div class="donut-sub">Votes Cast</div>
            </div>
          </div>
        </div>

        <div class="chart-bars">
          <div class="bar-group">
            <div class="bar-label-row">
              <span class="team-tag boy">Team Boy · Little Prince</span>
              <strong>${boyVotes.length} votes (${boyPct}%)</strong>
            </div>
            <div class="bar-track"><div class="bar-fill boy" style="width:${boyPct}%"></div></div>
            <div class="voter-chips">
              ${
                boyVotes.length
                  ? boyVotes.map((p) => `<span class="voter-chip boy">${renderAvatarHtml(p, "xs")} ${p.name}</span>`).join("")
                  : `<span class="muted small">No votes yet</span>`
              }
            </div>
          </div>

          <div class="bar-group">
            <div class="bar-label-row">
              <span class="team-tag girl">Team Girl · Little Princess</span>
              <strong>${girlVotes.length} votes (${girlPct}%)</strong>
            </div>
            <div class="bar-track"><div class="bar-fill girl" style="width:${girlPct}%"></div></div>
            <div class="voter-chips">
              ${
                girlVotes.length
                  ? girlVotes.map((p) => `<span class="voter-chip girl">${renderAvatarHtml(p, "xs")} ${p.name}</span>`).join("")
                  : `<span class="muted small">No votes yet</span>`
              }
            </div>
          </div>
        </div>
      </div>

      <div class="host-footer-cta host-cheer-strip">
        ${renderMiniDancerHtml("ani", { size: "sm", bubble: "Ready?!" })}
        <div class="cta-mid">
          <button class="btn ghost" id="hostBackLobbyBtn">← Back to Lobby</button>
          <button class="btn primary lg pulse-glow" id="hostStartGameBtn">Unlock the 3×3 Royal Vault →</button>
        </div>
        ${renderMiniDancerHtml("sid", { size: "sm", delayMs: 250, bubble: "Let's go!" })}
      </div>
    `;
  }

  // ---- PHASE 3: 3x3 ROYAL STAINED-GLASS VAULT + 9-WORD SECRET PROPHECY ----
  else if (state.phase === "playing") {
    const allUnlocked = prog.unlockedTiles === prog.totalTiles;
    stageHtml = `
      <div class="host-play-header">
        <div>
          <div class="host-eyebrow">3×3 ROYAL VAULT · EVERY PHONE UNLOCKS ONE SEAL</div>
          <h1 class="host-h2">The 9-Word Royal Prophecy</h1>
        </div>
        <div class="play-progress-pill">
          <strong>${prog.unlockedTiles}/${prog.totalTiles}</strong> Vault Tiles Unlocked
        </div>
      </div>

      <!-- LIVE 9-WORD PROPHECY BANNER (Full-body sitting & waving character perched on the LAST letter!) -->
      <div class="prophecy-banner">
        ${PROPHECY_PLAYERS.map((p, idx) => {
          const done = ((state.players[p.id] && state.players[p.id].unlockedIndices) || []).length;
          const revCount = revealedLetterCount(p, done);
          const isComplete = done >= p.totalSteps;
          const sitImg = SITTING_IMG[p.id] || p.avatarImg;
          return `
            <div class="prophecy-word ${isComplete ? "complete" : ""}" style="--accent:${p.color}">
              <div class="pw-sitter-row">
                <div class="pw-sitter ${isComplete ? "dance-celebrate" : "dance-wave"}" style="animation-delay:${idx * 160}ms">
                  <img src="${sitImg}" alt="${p.name} sitting and waving" />
                </div>
              </div>
              <div class="pw-tiles">
                ${p.word
                  .split("")
                  .map((ch, i) => `<span class="pw-char ${i < revCount ? "lit" : ""}">${i < revCount ? ch : "·"}</span>`)
                  .join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <!-- 3x3 ORNATE GOLDEN VAULT GRID -->
      <div class="vault-grid-3x3">
        ${PLAYERS.map((p) => {
          const done = ((state.players[p.id] && state.players[p.id].unlockedIndices) || []).length;
          const pct = Math.min(100, Math.round((done / p.totalSteps) * 100));
          const unlocked = done >= p.totalSteps;
          return `
            <div class="vault-tile ${unlocked ? "unlocked" : ""}" style="--accent:${p.color}">
              <div class="vt-shimmer"></div>
              <div class="vt-top">
                <span class="vt-avatar">
                  ${unlocked ? renderMiniDancerHtml(p.id, { size: "xs" }) : renderAvatarHtml(p, "md")}
                </span>
                <span class="vt-badge">${unlocked ? "UNLOCKED ✓" : `${done}/${p.totalSteps}`}</span>
              </div>
              <div class="vt-name">${p.name}</div>
              <div class="vt-word-preview">
                ${p.word
                  .split("")
                  .map((ch, idx) => (idx < revealedLetterCount(p, done) ? ch : "•"))
                  .join(" ")}
              </div>
              <div class="vt-bar"><div class="vt-bar-fill" style="width:${pct}%"></div></div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="host-footer-cta">
        <button class="btn ghost" id="hostBackChartBtn">← Prediction Chart</button>
        <button class="btn gold lg ${allUnlocked ? "pulse-glow" : ""}" id="hostTransformBtn">
          Decode the 9-Word Prophecy →
        </button>
      </div>
    `;
  }

  // ---- PHASE 4: 14-LETTER GOLDEN CIPHER EXTRACTION FROM THE 9-WORD PROPHECY ----
  else if (state.phase === "cipher") {
    const goldKeySet = new Set(cfg.goldenPositions.map((g) => `${g.w},${g.i}`));
    const scrambledTiles = cfg.scrambleOrder.map((origIdx) => ({
      origIdx,
      ...cfg.goldenPositions[origIdx]
    }));
    const hintLevel = state.cipherHintLevel || 0;
    const hintHighlightedOrig = new Set(
      hintLevel === 1 ? [0, 1, 2, 3] : hintLevel >= 2 ? [0, 1, 2, 3, 4, 5, 6, 7] : []
    );

    stageHtml = `
      <div class="cipher-stage">
        <div class="host-eyebrow gold-text">ALL 9 SEALS BROKEN · 14 GOLDEN LETTERS EXTRACTED</div>
        <h1 class="host-h1">Decode Our Baby's Royal Title</h1>
        <p class="cipher-multilingual">
          <span>Every player's word in our prophecy hid <strong>14 golden letters</strong>. Unscramble them together before we open the Palace Doors!</span>
          <span class="native-sub">தமிழ்: 9 வார்த்தைகளிலும் ஒளிந்திருந்த 14 தங்க எழுத்துக்களைச் சேர்த்துக் கண்டுபிடியுங்கள்!</span>
          <span class="native-sub">ಕನ್ನಡ: 9 ಪದಗಳಲ್ಲಿ ಅಡಗಿರುವ 14 ಚಿನ್ನದ ಅಕ್ಷರಗಳನ್ನು ಜೋಡಿಸಿ ಊಹಿಸಿ!</span>
        </p>

        <!-- Highlighted 9-Word Prophecy showing exact golden letters + sitting characters on last letter -->
        <div class="prophecy-banner cipher-extract-banner">
          ${PROPHECY_PLAYERS.map((p, idx) => {
            const sitImg = SITTING_IMG[p.id] || p.avatarImg;
            return `
            <div class="prophecy-word complete">
              <div class="pw-sitter-row">
                <div class="pw-sitter dance-wave" style="animation-delay:${idx * 140}ms">
                  <img src="${sitImg}" alt="${p.name} sitting and waving" />
                </div>
              </div>
              <div class="pw-tiles">
                ${p.word
                  .split("")
                  .map((ch, i) => {
                    const isGold = goldKeySet.has(`${p.wordIdx},${i}`);
                    return `<span class="pw-char ${isGold ? "gold-pick" : "faded"}">${ch}</span>`;
                  })
                  .join("")}
              </div>
            </div>
          `;
          }).join("")}
        </div>

        <div class="cipher-ring-card wide">
          <div class="cipher-ring-label">14 Jumbled Golden Letters — Call Out Your Guesses!</div>
          <div class="cipher-tiles">
            ${scrambledTiles
              .map((item, idx) => {
                const isHinted = hintHighlightedOrig.has(item.origIdx);
                return `
                  <div class="cipher-tile ${isHinted ? "hint-glow" : ""}" style="animation-delay:${idx * 55}ms">
                    <span class="ct-letter">${item.ch}</span>
                    ${isHinted ? `<span class="ct-order">#${item.origIdx + 1}</span>` : ""}
                  </div>
                `;
              })
              .join("")}
          </div>
          <div class="cipher-question-box">
            <strong>Final Question:</strong> Who is taking the Royal Throne in Sid &amp; Ani's home?
            ${
              hintLevel >= 1
                ? `<div class="cipher-hint-note">Hint Active: Numbered golden tiles show their exact starting positions.</div>`
                : ""
            }
          </div>
        </div>

        ${
          !isSimulator
            ? `<div class="live-reveal-warning">
                ⚠️ <strong>LIVE SEALED MODE:</strong> Clicking Reveal below will unveil <strong>Ani &amp; Sid's REAL NIPT baby gender</strong>. Make sure everyone is watching Google Meet!
              </div>`
            : ""
        }

        <div class="host-footer-cta host-cheer-strip">
          ${renderMiniDancerHtml("thatha", { size: "sm", bubble: "Guess it!" })}
          <div class="cta-mid">
            <button class="btn ghost" id="hostCipherHintBtn" ${hintLevel >= 2 ? "disabled" : ""}>
              ${hintLevel === 0 ? "Highlight 4 Hint Positions" : hintLevel === 1 ? "Highlight 4 More Hints" : "All Hints Shown"}
            </button>
            <button class="btn reveal-btn lg pulse-glow" id="hostFinalRevealBtn">
              OPEN PALACE DOORS &amp; REVEAL
            </button>
          </div>
          ${renderMiniDancerHtml("paati", { size: "sm", delayMs: 220, bubble: "Almost there!" })}
        </div>
      </div>
    `;
  }

  // ---- PHASE 5: GRAND REVEAL + 9-CARD ANONYMOUS BABY NAME GAME ----
  else if (state.phase === "reveal") {
    const winGender = cfg.gender;
    const winners = PLAYERS.filter((p) => state.players[p.id]?.prediction === winGender);
    const otherGender = winGender === "boy" ? "girl" : "boy";
    const nameField = hostUi.peekOtherNames
      ? otherGender === "boy"
        ? "boyName"
        : "girlName"
      : winGender === "boy"
      ? "boyName"
      : "girlName";

    const nameEntries = ANON_ORDER.map((pid) => {
      const p = PLAYER_BY_ID[pid];
      const ps = state.players[pid] || {};
      const suggested = (ps[nameField] || "").trim();
      return {
        player: p,
        suggested,
        revealed: Boolean(state.revealedNameAuthors && state.revealedNameAuthors[pid])
      };
    }).filter((x) => x.suggested);

    stageHtml = `
      <div class="reveal-hero fifa-stage" style="background:${cfg.theme.bgGradient}">
        <div class="fifa-stage-glow"></div>
        <div class="reveal-stage-grid">
          <div class="reveal-card-col">
            ${renderRoyalArchCardHtml(cfg)}
          </div>
          <div class="reveal-copy-col">
            <div class="reveal-eyebrow-gold">HOUSE ANI &amp; SID · 14 WEEKS · ROYAL REVEAL</div>
            <div class="reveal-solved-tiles shuffle-in">
              ${cfg.cipherWords
                .map(
                  (word, wIdx) => `<div class="reveal-word-group">
                  ${word
                    .split("")
                    .map(
                      (ch, cIdx) => `<span class="reveal-gold-tile" style="animation-delay:${(wIdx * 5 + cIdx) * 90}ms">${ch}</span>`
                    )
                    .join("")}
                </div>`
                )
                .join("")}
            </div>
            <div class="reveal-banner-fifa">${cfg.banner.en}</div>
            <div class="reveal-welcome">${cfg.subtitle.en}</div>
            <div class="reveal-hero-actions">
              <button class="btn glass-btn" id="replayWalkoutBtn">Replay Magic Shuffle &amp; Reveal</button>
              <button class="btn glass-btn" id="replayConfettiBtn">Gold Confetti</button>
            </div>
          </div>
        </div>
      </div>

      <div class="reveal-lower-grid">
        <div class="card reveal-card dancefloor-card">
          <div class="parade-title">The Whole Family Hits the Dance Floor!</div>
          <div class="dancefloor-stage">
            ${PLAYERS.map((p, idx) => renderFullBodyDancerHtml(p, idx)).join("")}
          </div>
        </div>

        <div class="card reveal-card">
          <div class="section-head">
            <h3>Prediction Champions (${winners.length}/${PLAYERS.length})</h3>
          </div>
          <div class="winner-list">
            ${
              winners.length
                ? winners
                    .map(
                      (p) => `<div class="winner-pill" style="--accent:${p.color}">
                      ${renderAvatarHtml(p, "xs")}
                      <strong>${p.name}</strong>
                      <span class="winner-city">${p.city}</span>
                    </div>`
                    )
                    .join("")
                : `<p class="muted">Everyone was surprised!</p>`
            }
          </div>
        </div>

        <div class="card reveal-card name-game-card">
          <div class="section-head">
            <div>
              <h3>Guess Who Suggested Each ${
                hostUi.peekOtherNames
                  ? otherGender === "boy"
                    ? "Boy"
                    : "Girl"
                  : winGender === "boy"
                  ? "Little Prince"
                  : "Little Princess"
              } Name</h3>
              <p class="muted small">Read each anonymous name aloud, guess who wrote it, then tap the card to flip it open.</p>
            </div>
            <div class="name-game-btns">
              <button class="btn ghost sm" id="revealAllAuthorsBtn">Flip All Cards</button>
              <button class="btn ghost sm" id="peekOtherBtn">
                ${hostUi.peekOtherNames ? "Back to Winning Gender Names" : `Peek at ${otherGender === "boy" ? "Boy" : "Girl"} Names`}
              </button>
            </div>
          </div>

          <div class="anon-names-grid grid-3">
            ${
              nameEntries.length
                ? nameEntries
                    .map(
                      (entry, idx) => `
                  <button class="anon-flip-card ${entry.revealed ? "flipped" : ""}" data-pid="${entry.player.id}">
                    <div class="anon-flip-inner">
                      <div class="anon-front">
                        <span class="anon-badge">Mystery Name #${idx + 1}</span>
                        <div class="anon-baby-name">${escapeHtml(entry.suggested)}</div>
                        <div class="anon-tap-hint">Suggested by: <strong>???</strong> · Tap to reveal</div>
                      </div>
                      <div class="anon-back" style="border-color:${entry.player.color}; background:${entry.player.softBg}">
                        <div class="anon-baby-name small">${escapeHtml(entry.suggested)}</div>
                        <div class="anon-author">
                          <span class="anon-avatar">${renderAvatarHtml(entry.player, "sm")}</span>
                          <div>
                            <strong>${entry.player.name}</strong>
                            <div class="anon-city">${entry.player.city}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                `
                    )
                    .join("")
                : `<p class="muted">No baby names submitted yet.</p>`
            }
          </div>

          <div class="keepsake-row">
            <button class="btn primary" id="downloadPosterBtn">Save Keepsake Poster (PNG)</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---- COLLAPSIBLE ADMIN DRAWER (9 PLAYERS!) ----
  const adminDrawerHtml = `
    <aside class="admin-drawer ${hostUi.adminOpen ? "open" : "closed"}">
      <div class="admin-head">
        <div>
          <div class="admin-title">Sid's Admin Panel</div>
          <div class="admin-sub">
            ${
              isSimulator
                ? "Simulator Mode (Local)"
                : syncMode === "firebase"
                ? "Live Firebase Sync"
                : "Local Multi-Tab Mode"
            } · ${state.phase === "reveal" ? "Revealed" : "Reveal Sealed"}
          </div>
        </div>
        <button class="icon-btn" id="toggleAdminBtn" title="Hide/Show Admin Panel">✕</button>
      </div>

      <div class="admin-section">
        <div class="admin-sec-label">Game Phase Controls</div>
        <div class="admin-phase-pills">
          ${[
            ["lobby", "1. Lobby"],
            ["chart", "2. Chart"],
            ["playing", "3. Royal Vault"],
            ["cipher", "4. Cipher"],
            ["reveal", "5. Reveal"]
          ]
            .map(([ph, lbl]) => `<button class="phase-pill ${state.phase === ph ? "active" : ""}" data-phase="${ph}">${lbl}</button>`)
            .join("")}
        </div>
      </div>

      <div class="admin-section">
        <div class="admin-sec-label">Live Avatar Roster (9 Players)</div>
        <div class="admin-roster">
          ${PLAYERS.map((p) => {
            const ps = state.players[p.id] || {};
            const claimed = Boolean(ps.claimedBy);
            const done = (ps.unlockedIndices || []).length;
            return `
              <div class="ar-row">
                <div class="ar-info">
                  <span class="ar-dot ${ps.submitted ? "ready" : claimed ? "claimed" : "empty"}"></span>
                  <span class="ar-name">${renderAvatarHtml(p, "xs")} ${p.name}</span>
                  <span class="ar-prog">${done}/${p.totalSteps}</span>
                </div>
                <div class="ar-actions">
                  ${
                    claimed
                      ? `<button class="mini-btn danger" data-release="${p.id}">Release</button>`
                      : `<span class="ar-unclaimed">Open</span>`
                  }
                  ${
                    state.phase === "playing" && done < p.totalSteps
                      ? `<button class="mini-btn" data-nudge="${p.id}" title="Advance 1 step (Wi-Fi fallback)">+1</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <div class="admin-section admin-quick-tools">
        <div class="admin-sec-label">Quick Actions</div>
        <div class="admin-tool-grid">
          ${
            state.phase === "playing"
              ? `<button class="btn ghost sm" id="adminFillAllBtn">Unlock All 9 Vault Tiles</button>`
              : ""
          }
          <button class="btn ghost sm" id="copyPlayerLinkBtn">Copy Family Link</button>
          <button class="btn ghost sm danger-text" id="adminResetBtn">Reset Room</button>
        </div>
        <div id="copyFeedback" class="tiny-feedback"></div>
      </div>
    </aside>
  `;

  container.innerHTML = `
    <div class="host-shell ${hostUi.adminOpen ? "with-admin" : ""}">
      <div class="host-main">
        <div class="host-topbar">
          <div class="host-brand">ANI &amp; SID · THE ROYAL MYSTERY</div>
          <div class="host-topbar-actions">
            ${!hostUi.adminOpen ? `<button class="btn ghost sm" id="openAdminBtn">Admin Controls</button>` : ""}
          </div>
        </div>
        <div class="host-stage-inner">
          ${stageHtml}
        </div>
        <div id="cheerFloatLayer" class="cheer-float-layer"></div>
      </div>
      ${adminDrawerHtml}
    </div>
    <div id="cinematicMount"></div>
    ${
      hostUi.confirmRevealModal
        ? `<div class="modal-backdrop" id="revealConfirmBackdrop">
            <div class="modal-card">
              <div class="modal-warn-badge">⚠️ LIVE SEALED GENDER WARNING</div>
              <h2>Real Gender Reveal Ahead!</h2>
              <p class="modal-copy">
                You are in <strong>LIVE SEALED MODE</strong>. Proceeding will immediately reveal
                <strong>Ani &amp; Sid's REAL NIPT baby gender</strong> on screen!
              </p>
              <p class="muted small" style="margin-bottom:20px;">
                Double-check that all 9 family members are watching Google Meet before continuing.
              </p>
              <div class="modal-actions">
                <button class="btn ghost" id="cancelRealRevealBtn">Cancel — Not Yet</button>
                <button class="btn reveal-btn" id="confirmRealRevealBtn">Yes, Everyone Is Watching — REVEAL!</button>
              </div>
            </div>
          </div>`
        : ""
    }
  `;

  if (state.lastCheer && state.lastCheer.id !== hostUi.lastCheerId) {
    hostUi.lastCheerId = state.lastCheer.id;
    spawnFloatingCheer(container, state.lastCheer);
  }

  const rerender = () => renderHostScreen(container, { store, state, simPathOverride, isSimulator, syncMode });

  const triggerCinematic = (transitionToRevealPhase = true) => {
    const mount = container.querySelector("#cinematicMount");
    if (!mount) return;
    hostUi.cinematicActive = true;
    hostUi.lastRevealFired = true;
    launchCinematicReveal(mount, cfg, {
      onFireConfetti: () => fireConfetti(cfg.theme.confettiColors),
      onComplete: () => {
        hostUi.cinematicActive = false;
        if (transitionToRevealPhase && state.phase !== "reveal") {
          store.setPhase("reveal");
        } else {
          rerender();
        }
      }
    });
  };

  container.querySelector("#toggleAdminBtn")?.addEventListener("click", () => { hostUi.adminOpen = false; rerender(); });
  container.querySelector("#openAdminBtn")?.addEventListener("click", () => { hostUi.adminOpen = true; rerender(); });
  container.querySelector("#hostToChartBtn")?.addEventListener("click", () => store.setPhase("chart"));
  container.querySelector("#hostBackLobbyBtn")?.addEventListener("click", () => store.setPhase("lobby"));
  container.querySelector("#hostStartGameBtn")?.addEventListener("click", () => store.setPhase("playing"));
  container.querySelector("#hostBackChartBtn")?.addEventListener("click", () => store.setPhase("chart"));
  container.querySelector("#hostTransformBtn")?.addEventListener("click", () => {
    playChime("win");
    store.setPhase("cipher");
  });
  container.querySelector("#hostCipherHintBtn")?.addEventListener("click", () => store.advanceCipherHint());
  container.querySelector("#hostFinalRevealBtn")?.addEventListener("click", () => {
    if (!isSimulator) {
      hostUi.confirmRevealModal = "cinematic";
      rerender();
      return;
    }
    triggerCinematic(true);
  });
  container.querySelector("#cancelRealRevealBtn")?.addEventListener("click", () => {
    hostUi.confirmRevealModal = null;
    rerender();
  });
  container.querySelector("#confirmRealRevealBtn")?.addEventListener("click", () => {
    const targetMode = hostUi.confirmRevealModal;
    hostUi.confirmRevealModal = null;
    if (targetMode === "direct") {
      store.setPhase("reveal");
    } else {
      rerender();
      triggerCinematic(true);
    }
  });
  container.querySelector("#replayWalkoutBtn")?.addEventListener("click", () => triggerCinematic(false));
  container.querySelector("#replayConfettiBtn")?.addEventListener("click", () => {
    playChime("vault_reveal");
    fireConfetti(cfg.theme.confettiColors);
  });

  container.querySelectorAll(".anon-flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      playChime("letter");
      store.toggleRevealNameAuthor(card.dataset.pid);
    });
  });
  container.querySelector("#revealAllAuthorsBtn")?.addEventListener("click", () => {
    playChime("win");
    store.revealAllNameAuthors();
  });
  container.querySelector("#peekOtherBtn")?.addEventListener("click", () => {
    hostUi.peekOtherNames = !hostUi.peekOtherNames;
    rerender();
  });
  container.querySelector("#downloadPosterBtn")?.addEventListener("click", () => downloadKeepsakePoster(state, cfg));

  container.querySelectorAll(".phase-pill").forEach((btn) =>
    btn.addEventListener("click", () => {
      const targetPhase = btn.dataset.phase;
      if (targetPhase === "reveal" && !isSimulator && state.phase !== "reveal") {
        hostUi.confirmRevealModal = "direct";
        rerender();
        return;
      }
      store.setPhase(targetPhase);
    })
  );
  container.querySelectorAll("[data-release]").forEach((btn) =>
    btn.addEventListener("click", () => store.releaseAvatar(btn.dataset.release))
  );
  container.querySelectorAll("[data-nudge]").forEach((btn) =>
    btn.addEventListener("click", () => {
      playChime("letter");
      store.adminNudgeLetter(btn.dataset.nudge);
    })
  );
  container.querySelector("#adminFillAllBtn")?.addEventListener("click", () => {
    playChime("win");
    store.adminSolveAllWords();
  });
  container.querySelector("#copyPlayerLinkBtn")?.addEventListener("click", async () => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(cleanUrl);
      const fb = container.querySelector("#copyFeedback");
      if (fb) fb.textContent = "✓ Family phone link copied!";
    } catch (_) {
      const fb = container.querySelector("#copyFeedback");
      if (fb) fb.textContent = cleanUrl;
    }
  });
  container.querySelector("#adminResetBtn")?.addEventListener("click", () => {
    if (confirm("Reset the whole room back to Lobby (keeps your sealed gender untouched)?")) {
      resetHostUiFlags();
      store.resetRoom(true);
    }
  });
}

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================================================
// KEEPSAKE POSTER PNG GENERATOR (9 PLAYERS)
// ============================================================================

function downloadKeepsakePoster(state, cfg) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1620;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1200, 1620);
  grad.addColorStop(0, "#090B10");
  grad.addColorStop(0.5, "#1E1B14");
  grad.addColorStop(1, "#090B10");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 1620);

  ctx.textAlign = "center";
  ctx.fillStyle = "#D4AF37";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("HOUSE ANI & SID · ROYAL REVEAL", 600, 95);

  ctx.fillStyle = "#FEF08A";
  ctx.font = "800 84px Georgia, serif";
  ctx.fillText(cfg.displayTitle, 600, 205);

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "700 32px sans-serif";
  ctx.fillText(cfg.banner.en, 600, 265);

  ctx.fillStyle = "rgba(255,255,255,0.96)";
  roundRect(ctx, 80, 325, 1040, 1185, 32);
  ctx.fill();

  ctx.fillStyle = "#0F172A";
  ctx.font = "700 32px sans-serif";
  ctx.fillText("Family Predictions & Baby Name Vault", 600, 395);

  const winField = cfg.gender === "boy" ? "boyName" : "girlName";
  let y = 468;
  for (const p of PLAYERS) {
    const ps = state.players[p.id] || {};
    const won = ps.prediction === cfg.gender;
    ctx.fillStyle = won ? "#FEF9C3" : "#F8FAFC";
    roundRect(ctx, 130, y - 40, 940, 94, 18);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 29px sans-serif";
    ctx.fillText(`${p.name} (${p.city})`, 165, y + 4);

    ctx.fillStyle = "#475569";
    ctx.font = "500 23px sans-serif";
    const predTxt = ps.prediction ? (ps.prediction === "boy" ? "Voted Boy" : "Voted Girl") : "—";
    ctx.fillText(`${predTxt} ${won ? "★" : ""}`, 165, y + 36);

    ctx.textAlign = "right";
    ctx.fillStyle = "#B45309";
    ctx.font = "700 31px Georgia, serif";
    ctx.fillText(ps[winField] || "—", 1035, y + 16);

    y += 110;
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#D4AF37";
  ctx.font = "600 24px sans-serif";
  ctx.fillText("14 Weeks · Forever Keepsake", 600, 1568);

  const link = document.createElement("a");
  link.download = `sid-ani-${cfg.gender}-keepsake.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
