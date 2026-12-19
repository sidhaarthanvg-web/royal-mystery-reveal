// ============================================================================
// GOOGLE MEET SHARED HOST BOARD + 10-SEC EA FIFA WALKOUT REVEAL + ADMIN PANEL
// ============================================================================

import {
  PLAYERS,
  PLAYER_BY_ID,
  GRID_ROWS,
  GRID_COLS,
  CROSSWORD_CELLS,
  REVEAL_PATHS,
  renderAvatarHtml
} from "./puzzles.js";
import { resolveSealedPath } from "../sealed-config.js";
import { playChime } from "./games.js";

const ANON_ORDER = ["ajji", "doddappa", "ani", "thatha", "paati", "doddamma", "ajja", "sid"];

let hostUi = {
  adminOpen: true,
  peekOtherNames: false,
  walkoutActive: false,
  walkoutStage: 0, // 1: shaking pack, 2: flare 1, 3: flare 2, 4: holographic spin, 5: card reveal drop
  lastCheerId: null,
  lastRevealFired: false,
  walkoutTimers: []
};

export function resetHostUiFlags() {
  clearWalkoutTimers();
  hostUi.peekOtherNames = false;
  hostUi.walkoutActive = false;
  hostUi.walkoutStage = 0;
  hostUi.lastRevealFired = false;
}

function clearWalkoutTimers() {
  for (const id of hostUi.walkoutTimers) clearTimeout(id);
  hostUi.walkoutTimers = [];
}

function getRevealConfig(state, simPathOverride) {
  const pathKey = simPathOverride || resolveSealedPath(state.sealedToken);
  return { pathKey, cfg: REVEAL_PATHS[pathKey] || REVEAL_PATHS.alpha };
}

function isCellRevealed(cell, state) {
  return cell.owners.some((o) => {
    const ps = state.players[o.playerId];
    return ps && (ps.unlockedIndices || []).includes(o.index);
  });
}

function countTotalProgress(state) {
  let doneWords = 0;
  let totalLetters = 0;
  let unlockedLetters = 0;
  for (const p of PLAYERS) {
    const u = ((state.players[p.id] && state.players[p.id].unlockedIndices) || []).length;
    totalLetters += p.word.length;
    unlockedLetters += u;
    if (u >= p.word.length) doneWords++;
  }
  return { doneWords, totalWords: PLAYERS.length, unlockedLetters, totalLetters };
}

function fireConfetti(colors) {
  if (typeof window.confetti !== "function") return;
  const end = Date.now() + 2800;
  (function frame() {
    window.confetti({
      particleCount: 5,
      angle: 60,
      spread: 65,
      origin: { x: 0, y: 0.7 },
      colors
    });
    window.confetti({
      particleCount: 5,
      angle: 120,
      spread: 65,
      origin: { x: 1, y: 0.7 },
      colors
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

function spawnFloatingCheer(container, cheer) {
  const p = PLAYER_BY_ID[cheer.playerId];
  const layer = container.querySelector("#cheerFloatLayer");
  if (!layer || !p) return;
  const el = document.createElement("div");
  el.className = "floating-cheer";
  el.style.left = `${15 + Math.random() * 70}%`;
  el.innerHTML = `<span class="fc-em">${cheer.emoji}</span><span class="fc-name">${p.name}</span>`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// ============================================================================
// EA FIFA ULTIMATE CARD MARKUP (Reusable in Walkout + Grand Reveal Stage)
// ============================================================================

function renderFifaCardHtml(cfg, { extraClass = "" } = {}) {
  return `
    <div class="fifa-card ${extraClass}">
      <div class="fifa-card-shimmer"></div>
      <div class="fifa-card-border">
        <div class="fifa-card-header-line">
          <span>HOUSE SID &amp; ANI</span>
          <span>13W 4D</span>
        </div>
        <div class="fifa-portrait-wrap full">
          <img src="${cfg.throneImg}" alt="${cfg.displayTitle} on Royal Throne" class="fifa-portrait" />
        </div>

        <div class="fifa-nameplate">
          <div class="fifa-name">${cfg.displayTitle}</div>
          <div class="fifa-subtag">${cfg.banner.en}</div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// 10-SECOND EA FIFA WALKOUT OVERLAY SEQUENCE
// ============================================================================

function renderWalkoutOverlayHtml(stage, cfg) {
  let bodyHtml = "";
  if (stage === 1) {
    bodyHtml = `
      <div class="wo-pack-wrap">
        <div class="wo-beams"></div>
        <div class="wo-sealed-pack shaking-pack">
          <div class="wo-pack-foil"></div>
          <div class="wo-pack-emblem">S &amp; A</div>
          <div class="wo-pack-title">ROYAL REVEAL</div>
          <div class="wo-pack-sub">SEALED EDITION</div>
        </div>
        <div class="wo-caption">OPENING SEALED ROYAL PACK…</div>
      </div>
    `;
  } else if (stage === 2) {
    bodyHtml = `
      <div class="wo-flare-screen">
        <div class="wo-flare-bar"></div>
        <div class="wo-flare-eyebrow">ALL 14 GOLDEN LETTERS DECODED</div>
        <div class="wo-flare-big">SID &amp; ANI</div>
        <div class="wo-flare-sub">A NEW CHAPTER BEGINS</div>
      </div>
    `;
  } else if (stage === 3) {
    bodyHtml = `
      <div class="wo-flare-screen">
        <div class="wo-flare-bar gold"></div>
        <div class="wo-flare-eyebrow">13 WEEKS · 4 DAYS</div>
        <div class="wo-flare-big">ROYAL HEIR</div>
        <div class="wo-flare-sub">THE ROYAL THRONE AWAITS</div>
      </div>
    `;
  } else if (stage === 4) {
    bodyHtml = `
      <div class="wo-spin-wrap">
        <div class="wo-beams intense"></div>
        <div class="wo-hologram-shield">
          <div class="wo-pack-foil fast"></div>
          <div class="wo-shield-q">?</div>
          <div class="wo-shield-sub">APPROACHING THE THRONE…</div>
        </div>
      </div>
    `;
  } else if (stage === 5) {
    bodyHtml = `
      <div class="wo-drop-wrap">
        <div class="wo-beams intense"></div>
        <div class="wo-drop-eyebrow">${cfg.banner.en}</div>
        ${renderFifaCardHtml(cfg, { extraClass: "walkout-slam" })}
        <div class="wo-drop-multi">${cfg.banner.ta} · ${cfg.banner.kn}</div>
      </div>
    `;
  }

  return `
    <div class="walkout-overlay stage-${stage}" id="walkoutOverlay">
      <div class="wo-particles"></div>
      ${bodyHtml}
      <button class="wo-skip-btn" id="skipWalkoutBtn">Skip →</button>
    </div>
  `;
}

// ============================================================================
// MAIN HOST RENDERER
// ============================================================================

export function renderHostScreen(container, { store, state, simPathOverride, isSimulator, syncMode }) {
  const { cfg } = getRevealConfig(state, simPathOverride);
  const prog = countTotalProgress(state);

  const joinedCount = PLAYERS.filter((p) => state.players[p.id]?.claimedBy).length;
  const submittedCount = PLAYERS.filter((p) => state.players[p.id]?.submitted).length;
  const boyVotes = PLAYERS.filter((p) => state.players[p.id]?.prediction === "boy");
  const girlVotes = PLAYERS.filter((p) => state.players[p.id]?.prediction === "girl");

  if (state.phase === "reveal" && !hostUi.lastRevealFired && !hostUi.walkoutActive) {
    hostUi.lastRevealFired = true;
    setTimeout(() => {
      fireConfetti(cfg.theme.confettiColors);
    }, 150);
  }
  if (state.phase !== "reveal") {
    hostUi.lastRevealFired = false;
  }

  // ---- MAIN STAGE CONTENT BY PHASE ----
  let stageHtml = "";

  if (state.phase === "lobby") {
    stageHtml = `
      <div class="host-hero">
        <div class="host-eyebrow">HOUSE SID &amp; ANI</div>
        <h1 class="host-h1">The Royal Mystery</h1>
        <p class="host-lead">Pick your language, select your avatar, lock in your prediction, and submit your secret baby names.</p>
      </div>

      <div class="lobby-grid">
        ${PLAYERS.map((p) => {
          const ps = state.players[p.id] || {};
          const status = ps.submitted ? "ready" : ps.claimedBy ? "joined" : "waiting";
          const statusLabel = ps.submitted
            ? "Predictions Locked ✓"
            : ps.claimedBy
            ? "Picking Predictions…"
            : "Not Picked Yet";
          const langBadge = ps.lang === "ta" ? "தமிழ்" : ps.lang === "kn" ? "ಕನ್ನಡ" : "EN";
          return `
            <div class="lobby-card ${status}" style="--accent:${p.color}; --soft:${p.softBg}">
              <div class="lobby-top">
                <span class="lobby-avatar">${renderAvatarHtml(p, "md")}</span>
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
          <strong>${joinedCount}/8</strong> Joined · <strong>${submittedCount}/8</strong> Predictions Locked
        </div>
        <button class="btn primary lg" id="hostToChartBtn">
          Show Live Prediction Chart →
        </button>
      </div>
    `;
  } else if (state.phase === "chart") {
    const totalVotes = boyVotes.length + girlVotes.length;
    const boyPct = totalVotes ? Math.round((boyVotes.length / totalVotes) * 100) : 50;
    const girlPct = totalVotes ? 100 - boyPct : 50;

    stageHtml = `
      <div class="host-hero compact">
        <div class="host-eyebrow">BEFORE ANY CLUES BEGIN</div>
        <h1 class="host-h1">Family Prediction Chart</h1>
        <p class="host-lead">Who thinks it's a Little Prince vs a Little Princess? Baby names stay locked anonymously until the finale.</p>
      </div>

      <div class="chart-panel">
        <div class="chart-donut-wrap">
          <div class="chart-donut" style="background: conic-gradient(var(--team-boy) 0% ${boyPct}%, var(--team-girl) ${boyPct}% 100%);">
            <div class="chart-donut-hole">
              <div class="donut-num">${totalVotes}/8</div>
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
                  ? boyVotes
                      .map((p) => `<span class="voter-chip boy">${renderAvatarHtml(p, "xs")} ${p.name}</span>`)
                      .join("")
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
                  ? girlVotes
                      .map((p) => `<span class="voter-chip girl">${renderAvatarHtml(p, "xs")} ${p.name}</span>`)
                      .join("")
                  : `<span class="muted small">No votes yet</span>`
              }
            </div>
          </div>
        </div>
      </div>

      <div class="host-footer-cta">
        <button class="btn ghost" id="hostBackLobbyBtn">← Back to Lobby</button>
        <button class="btn primary lg pulse-glow" id="hostStartGameBtn">
          Start 8-Player Crossword Mission →
        </button>
      </div>
    `;
  } else if (state.phase === "playing") {
    const allSolved = prog.doneWords === prog.totalWords;
    stageHtml = `
      <div class="host-play-header">
        <div>
          <div class="host-eyebrow">LIVE CROSSWORD BOARD</div>
          <h1 class="host-h2">The Grand Family Crossword</h1>
        </div>
        <div class="play-progress-pill">
          <strong>${prog.doneWords}/8</strong> Words Solved · <strong>${prog.unlockedLetters}/${prog.totalLetters}</strong> Letters
        </div>
      </div>

      <div class="play-layout">
        <div class="crossword-wrap">
          <div class="crossword-grid" style="grid-template-columns: repeat(${GRID_COLS}, 1fr);">
            ${Array.from({ length: GRID_ROWS }, (_, r) =>
              Array.from({ length: GRID_COLS }, (_, c) => {
                const cell = CROSSWORD_CELLS[`${r},${c}`];
                if (!cell) return `<div class="cw-cell empty"></div>`;
                const revealed = isCellRevealed(cell, state);
                const primaryColor = cell.owners[0].color;
                const numBadge = cell.clueNumbers.length
                  ? `<span class="cw-num" style="color:${cell.clueNumbers[0].color}">${cell.clueNumbers[0].num}</span>`
                  : "";
                return `
                  <div class="cw-cell active ${revealed ? "revealed" : ""}" style="--cell-color:${primaryColor}">
                    ${numBadge}
                    <span class="cw-letter">${revealed ? cell.ch : ""}</span>
                  </div>
                `;
              }).join("")
            ).join("")}
          </div>
        </div>

        <div class="scoreboard-col">
          <div class="sb-title">Live Detectives</div>
          ${PLAYERS.map((p) => {
            const u = ((state.players[p.id] && state.players[p.id].unlockedIndices) || []).length;
            const pct = Math.round((u / p.word.length) * 100);
            const done = u >= p.word.length;
            return `
              <div class="sb-row ${done ? "done" : ""}" style="--accent:${p.color}">
                <div class="sb-row-top">
                  <span class="sb-who">
                    <span class="sb-num" style="background:${p.color}">${p.clueNumber}</span>
                    ${renderAvatarHtml(p, "xs")} <strong>${p.name}</strong>
                    <span class="sb-dir">${p.dir === "across" ? "→" : "↓"}</span>
                  </span>
                  <span class="sb-count">${done ? "✓ DONE" : `${u}/${p.word.length}`}</span>
                </div>
                <div class="sb-bar"><div class="sb-bar-fill" style="width:${pct}%; background:${p.color}"></div></div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <div class="host-footer-cta">
        <button class="btn ghost" id="hostBackChartBtn">← Prediction Chart</button>
        <button class="btn gold lg ${allSolved ? "pulse-glow" : ""}" id="hostTransformBtn">
          Transform Crossword → 14-Letter Cipher
        </button>
      </div>
    `;
  } else if (state.phase === "cipher") {
    const goldenSet = new Set(cfg.goldenCells.map((g) => `${g.r},${g.c}`));
    const scrambledTiles = cfg.scrambleOrder.map((origIdx) => ({
      origIdx,
      ...cfg.goldenCells[origIdx]
    }));
    const hintLevel = state.cipherHintLevel || 0;
    const hintHighlightedOrig = new Set(
      hintLevel === 1 ? [0, 1, 2, 3] : hintLevel >= 2 ? [0, 1, 2, 3, 4, 5, 6, 7] : []
    );

    stageHtml = `
      <div class="cipher-stage">
        <div class="host-eyebrow gold-text">CROSSWORD DECODED · 14 GOLDEN LETTERS</div>
        <h1 class="host-h1">Unscramble the Royal Title</h1>
        <p class="cipher-multilingual">
          <span>Hidden across all 8 words are <strong>14 golden letters</strong>. Unscramble them together before we open the Royal Pack!</span>
          <span class="native-sub">தமிழ்: 8 வார்த்தைகளிலும் ஒளிந்திருந்த 14 தங்க எழுத்துக்களைச் சேர்த்துக் கண்டுபிடியுங்கள்!</span>
          <span class="native-sub">ಕನ್ನಡ: 8 ಪದಗಳಲ್ಲಿ ಅಡಗಿರುವ 14 ಚಿನ್ನದ ಅಕ್ಷರಗಳನ್ನು ಜೋಡಿಸಿ ಊಹಿಸಿ!</span>
        </p>

        <div class="cipher-split">
          <div class="mini-cw-card">
            <div class="mini-cw-label">14 Golden Tiles Extracted From Every Player</div>
            <div class="crossword-grid mini" style="grid-template-columns: repeat(${GRID_COLS}, 1fr);">
              ${Array.from({ length: GRID_ROWS }, (_, r) =>
                Array.from({ length: GRID_COLS }, (_, c) => {
                  const cell = CROSSWORD_CELLS[`${r},${c}`];
                  if (!cell) return `<div class="cw-cell empty"></div>`;
                  const isGold = goldenSet.has(`${r},${c}`);
                  return `<div class="cw-cell active ${isGold ? "golden-extracted" : "faded-cell"}">
                    <span class="cw-letter">${cell.ch}</span>
                  </div>`;
                }).join("")
              ).join("")}
            </div>
          </div>

          <div class="cipher-ring-card">
            <div class="cipher-ring-label">14 Jumbled Golden Letters — Call Out Your Guesses</div>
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
        </div>

        <div class="host-footer-cta">
          <button class="btn ghost" id="hostCipherHintBtn" ${hintLevel >= 2 ? "disabled" : ""}>
            ${hintLevel === 0 ? "Highlight 4 Hint Positions" : hintLevel === 1 ? "Highlight 4 More Hints" : "All Hints Shown"}
          </button>
          <button class="btn reveal-btn lg pulse-glow" id="hostFinalRevealBtn">
            OPEN ROYAL PACK &amp; REVEAL
          </button>
        </div>
      </div>
    `;
  } else if (state.phase === "reveal") {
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
            ${renderFifaCardHtml(cfg, { extraClass: "interactive-hover" })}
          </div>
          <div class="reveal-copy-col">
            <div class="reveal-eyebrow-gold">HOUSE SID &amp; ANI · ROYAL REVEAL</div>
            <div class="reveal-solved-tiles">
              ${cfg.cipherWords
                .map(
                  (word) => `<div class="reveal-word-group">
                  ${word
                    .split("")
                    .map((ch) => `<span class="reveal-gold-tile">${ch}</span>`)
                    .join("")}
                </div>`
                )
                .join("")}
            </div>
            <div class="reveal-banner-fifa">${cfg.banner.en}</div>
            <div class="reveal-sub-multi">
              <span>${cfg.banner.ta}</span>
              <span class="sep">·</span>
              <span>${cfg.banner.kn}</span>
            </div>
            <div class="reveal-welcome">${cfg.subtitle.en}</div>
            <div class="reveal-hero-actions">
              <button class="btn glass-btn" id="replayWalkoutBtn">Replay 10s Walkout</button>
              <button class="btn glass-btn" id="replayConfettiBtn">Gold Confetti</button>
            </div>
          </div>
        </div>
      </div>

      <div class="reveal-lower-grid">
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
              <p class="muted small">Read each anonymous name aloud, guess who suggested it, then tap the card to flip it open.</p>
            </div>
            <div class="name-game-btns">
              <button class="btn ghost sm" id="revealAllAuthorsBtn">Flip All Cards</button>
              <button class="btn ghost sm" id="peekOtherBtn">
                ${hostUi.peekOtherNames ? "Back to Winning Gender Names" : `Peek at ${otherGender === "boy" ? "Boy" : "Girl"} Names`}
              </button>
            </div>
          </div>

          <div class="anon-names-grid">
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

  // ---- COLLAPSIBLE ADMIN DRAWER ----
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
            ["playing", "3. Crossword"],
            ["cipher", "4. Cipher"],
            ["reveal", "5. Reveal"]
          ]
            .map(
              ([ph, lbl]) => `
            <button class="phase-pill ${state.phase === ph ? "active" : ""}" data-phase="${ph}">${lbl}</button>
          `
            )
            .join("")}
        </div>
      </div>

      <div class="admin-section">
        <div class="admin-sec-label">Live Avatar Roster (Wrong Pick Rescue)</div>
        <div class="admin-roster">
          ${PLAYERS.map((p) => {
            const ps = state.players[p.id] || {};
            const claimed = Boolean(ps.claimedBy);
            const u = (ps.unlockedIndices || []).length;
            return `
              <div class="ar-row">
                <div class="ar-info">
                  <span class="ar-dot ${ps.submitted ? "ready" : claimed ? "claimed" : "empty"}"></span>
                  <span class="ar-name">${renderAvatarHtml(p, "xs")} ${p.name}</span>
                  <span class="ar-prog">${u}/${p.word.length}</span>
                </div>
                <div class="ar-actions">
                  ${
                    claimed
                      ? `<button class="mini-btn danger" data-release="${p.id}" title="Release avatar if someone picked wrong">Release</button>`
                      : `<span class="ar-unclaimed">Open</span>`
                  }
                  ${
                    state.phase === "playing" && u < p.word.length
                      ? `<button class="mini-btn" data-nudge="${p.id}" title="Unlock next letter (Wi-Fi fallback)">+1</button>`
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
              ? `<button class="btn ghost sm" id="adminFillAllBtn">Complete Crossword</button>`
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
          <div class="host-brand">HOUSE SID &amp; ANI · ROYAL MYSTERY</div>
          <div class="host-topbar-actions">
            ${
              !hostUi.adminOpen
                ? `<button class="btn ghost sm" id="openAdminBtn">Admin Controls</button>`
                : ""
            }
          </div>
        </div>
        <div class="host-stage-inner">
          ${stageHtml}
        </div>
        <div id="cheerFloatLayer" class="cheer-float-layer"></div>
      </div>
      ${adminDrawerHtml}
    </div>
    ${hostUi.walkoutActive ? renderWalkoutOverlayHtml(hostUi.walkoutStage, cfg) : ""}
  `;

  if (state.lastCheer && state.lastCheer.id !== hostUi.lastCheerId) {
    hostUi.lastCheerId = state.lastCheer.id;
    spawnFloatingCheer(container, state.lastCheer);
  }

  // ---- WIRE EVENTS ----
  const rerender = () => renderHostScreen(container, { store, state, simPathOverride, isSimulator, syncMode });

  const startTenSecondWalkout = (transitionToRevealPhase = true) => {
    clearWalkoutTimers();
    hostUi.walkoutActive = true;
    hostUi.walkoutStage = 1;
    hostUi.lastRevealFired = true;
    playChime("walkout_build");
    rerender();

    // Stage 2 (2.4s): FIFA Walkout Flare #1 — 99 OVR · HOUSE SID & ANI
    hostUi.walkoutTimers.push(
      setTimeout(() => {
        hostUi.walkoutStage = 2;
        playChime("walkout_flare");
        rerender();
      }, 2400)
    );

    // Stage 3 (4.4s): FIFA Walkout Flare #2 — 13W 4D · THE ROYAL THRONE AWAITS
    hostUi.walkoutTimers.push(
      setTimeout(() => {
        hostUi.walkoutStage = 3;
        playChime("walkout_flare");
        rerender();
      }, 4400)
    );

    // Stage 4 (6.3s): Shimmering Holographic Shield Spin
    hostUi.walkoutTimers.push(
      setTimeout(() => {
        hostUi.walkoutStage = 4;
        playChime("walkout_build");
        rerender();
      }, 6300)
    );

    // Stage 5 (8.1s): BOOM! FIFA Card Slam + Throne Artwork + Gold Confetti!
    hostUi.walkoutTimers.push(
      setTimeout(() => {
        hostUi.walkoutStage = 5;
        playChime("walkout_drop");
        fireConfetti(cfg.theme.confettiColors);
        rerender();
      }, 8100)
    );

    // Finish (~11.0s): Transition cleanly into the permanent Reveal + Anonymous Name Game stage
    hostUi.walkoutTimers.push(
      setTimeout(() => {
        hostUi.walkoutActive = false;
        hostUi.walkoutStage = 0;
        if (transitionToRevealPhase && state.phase !== "reveal") {
          store.setPhase("reveal");
        } else {
          rerender();
        }
      }, 11000)
    );
  };

  container.querySelector("#skipWalkoutBtn")?.addEventListener("click", () => {
    clearWalkoutTimers();
    hostUi.walkoutActive = false;
    hostUi.walkoutStage = 0;
    playChime("walkout_drop");
    fireConfetti(cfg.theme.confettiColors);
    if (state.phase !== "reveal") {
      store.setPhase("reveal");
    } else {
      rerender();
    }
  });

  container.querySelector("#toggleAdminBtn")?.addEventListener("click", () => {
    hostUi.adminOpen = false;
    rerender();
  });
  container.querySelector("#openAdminBtn")?.addEventListener("click", () => {
    hostUi.adminOpen = true;
    rerender();
  });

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
    startTenSecondWalkout(true);
  });

  container.querySelector("#replayWalkoutBtn")?.addEventListener("click", () => {
    startTenSecondWalkout(false);
  });

  container.querySelector("#replayConfettiBtn")?.addEventListener("click", () => {
    playChime("walkout_drop");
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

  container.querySelector("#downloadPosterBtn")?.addEventListener("click", () => {
    downloadKeepsakePoster(state, cfg);
  });

  // Admin Drawer Events
  container.querySelectorAll(".phase-pill").forEach((btn) => {
    btn.addEventListener("click", () => store.setPhase(btn.dataset.phase));
  });
  container.querySelectorAll("[data-release]").forEach((btn) => {
    btn.addEventListener("click", () => store.releaseAvatar(btn.dataset.release));
  });
  container.querySelectorAll("[data-nudge]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playChime("letter");
      store.adminNudgeLetter(btn.dataset.nudge);
    });
  });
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
// KEEPSAKE POSTER PNG GENERATOR (Royal Obsidian & Gold — Zero Blue/Pink!)
// ============================================================================

function downloadKeepsakePoster(state, cfg) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1200, 1500);
  grad.addColorStop(0, "#090B10");
  grad.addColorStop(0.5, "#1E1B14");
  grad.addColorStop(1, "#090B10");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 1500);

  ctx.textAlign = "center";
  ctx.fillStyle = "#D4AF37";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("HOUSE SID & ANI · ROYAL GENDER REVEAL", 600, 95);

  ctx.fillStyle = "#FEF08A";
  ctx.font = "800 84px Georgia, serif";
  ctx.fillText(cfg.displayTitle, 600, 210);

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "700 34px sans-serif";
  ctx.fillText(cfg.banner.en, 600, 275);

  ctx.fillStyle = "rgba(255,255,255,0.96)";
  roundRect(ctx, 80, 340, 1040, 1060, 32);
  ctx.fill();

  ctx.fillStyle = "#0F172A";
  ctx.font = "700 34px sans-serif";
  ctx.fillText("Family Predictions & Baby Name Vault", 600, 415);

  const winField = cfg.gender === "boy" ? "boyName" : "girlName";
  let y = 490;
  for (const p of PLAYERS) {
    const ps = state.players[p.id] || {};
    const won = ps.prediction === cfg.gender;
    ctx.fillStyle = won ? "#FEF9C3" : "#F8FAFC";
    roundRect(ctx, 130, y - 42, 940, 96, 18);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 30px sans-serif";
    ctx.fillText(`${p.name} (${p.city})`, 165, y + 6);

    ctx.fillStyle = "#475569";
    ctx.font = "500 24px sans-serif";
    const predTxt = ps.prediction ? (ps.prediction === "boy" ? "Voted Boy" : "Voted Girl") : "—";
    ctx.fillText(`${predTxt} ${won ? "★" : ""}`, 165, y + 40);

    ctx.textAlign = "right";
    ctx.fillStyle = "#B45309";
    ctx.font = "700 32px Georgia, serif";
    ctx.fillText(ps[winField] || "—", 1035, y + 18);

    y += 112;
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#D4AF37";
  ctx.font = "600 24px sans-serif";
  ctx.fillText("13 Weeks & 4 Days · Forever Keepsake", 600, 1455);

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
