// ============================================================================
// ALL 9 UPGRADED PLAYER MINI-GAMES (Phone UI)
// ============================================================================
// - Doddappa, Doddamma, Rev Aunty: 3-Stage Baby Gauntlet
//     Stage 1: Hard-Mode 5-Letter Baby Wordle
//     Stage 2: Clever Baby Mini-Connections (3 groups x 4 words)
//     Stage 3: Open-Ended Multi-Step 4-Letter Word Ladder (using DICT4!)
// - Paati: 10 Visual Tamil Proverb Rebus Puzzles (Voice Mic ta-IN + Tap Cards!)
// - Thatha: 10 Classic SPB & TMS Tamil Movie Lyric Trivia Questions!
// - Ajja & Ajji: 7 Kannada Questions (3 BJP Politics + 4 Realistic Flower Photos!)
// - Sid: 5 Logic & Mini-Cipher Locks | Ani: 5 Visual Rebus Puzzles
// ============================================================================

import { GAME_DATA, PLAYERS, PLAYER_BY_ID, renderAvatarHtml, renderMiniDancerHtml, revealedLetterCount } from "./puzzles.js";
import { DICT4 } from "./dict4.js";
import { t } from "./i18n.js";

// Cheerful Web Audio chimes + Cinematic Vault Reveal soundscape
export function playChime(type = "letter") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window.__grAudioCtx) window.__grAudioCtx = new AudioCtx();
    const ctx = window.__grAudioCtx;
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;

    if (type === "vault_rumble") {
      // Deep trembling orchestral bass swell (~3s)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(48, now);
      osc.frequency.exponentialRampToValueAtTime(98, now + 2.8);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, now);
      filter.frequency.exponentialRampToValueAtTime(650, now + 2.8);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 2.5);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 3.05);
      return;
    }

    if (type === "vault_open") {
      // Majestic shimmering swell as the palace doors open
      [146.83, 220, 293.66, 440].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.08 + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + 2.05);
      });
      return;
    }

    if (type === "vault_reveal") {
      // Triumphant major orchestral fanfare chord
      [130.81, 261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = i < 2 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1900, now);
        gain.gain.setValueAtTime(0.001, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.1, now + i * 0.045 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + 2.65);
      });
      return;
    }

    const notes =
      type === "win"
        ? [523.25, 659.25, 783.99, 1046.5]
        : [587.33, 880];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.13, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.35);
    });
  } catch (_) {}
}

function localized(val, lang) {
  if (typeof val === "string") return val;
  return val[lang] || val.en || "";
}

function normalizeAnswer(str) {
  return String(str || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

function createGauntletUi() {
  return {
    guesses: [],
    current: "",
    showWordleHint: false,
    wordleErr: "",
    connSolvedIds: [],
    connSelected: [],
    connMistakes: 0,
    connMsg: "",
    ladderChain: null,
    ladderInput: "",
    ladderErr: "",
    showLadderHint: false
  };
}

const localUi = {
  doddappa: createGauntletUi(),
  doddamma: createGauntletUi(),
  revati: createGauntletUi(),
  paati: { wrongOpt: null, listening: false, heardText: "", missedVoice: false, showOptions: false },
  thatha: { wrongOpt: null },
  sid: { input: "", showHint: false, err: "" },
  ani: { input: "", showChoices: false, showHint: false, err: "" },
  ajja: { wrongOpt: null },
  ajji: { wrongOpt: null }
};

export function resetLocalGameState(playerId) {
  const keys = playerId ? [playerId] : Object.keys(localUi);
  for (const k of keys) {
    if (k === "doddappa" || k === "doddamma" || k === "revati") localUi[k] = createGauntletUi();
    else if (k === "paati") localUi[k] = { wrongOpt: null, listening: false, heardText: "", missedVoice: false, showOptions: false };
    else if (k === "thatha" || k === "ajja" || k === "ajji") localUi[k] = { wrongOpt: null };
    else if (k === "sid") localUi[k] = { input: "", showHint: false, err: "" };
    else if (k === "ani") localUi[k] = { input: "", showChoices: false, showHint: false, err: "" };
  }
}

function getCompletedSet(playerState) {
  return new Set((playerState && playerState.unlockedIndices) || []);
}

function nextPendingStep(player, completedSet) {
  for (let i = 0; i < player.totalSteps; i++) {
    if (!completedSet.has(i)) return i;
  }
  return -1;
}

// ============================================================================
// MAIN RENDER DISPATCHER
// ============================================================================

// Random per-session buddy seed so Question 1 gets a different family cheerleader for every player!
const buddySeeds = Object.fromEntries(
  PLAYERS.map((p, idx) => [p.id, Math.floor(Math.random() * 97) + idx * 7])
);

export function renderPlayerGame(container, { playerId, lang, playerState, onUnlockIndices, onCheer }) {
  const player = PLAYER_BY_ID[playerId];
  const completed = getCompletedSet(playerState);
  const completedCount = completed.size;
  const revealedLetters = revealedLetterCount(player, completedCount);
  const allDone = completedCount >= player.totalSteps;

  const topBarHtml = `
    <div class="secret-word-bar" style="--accent:${player.color}; --soft:${player.softBg}">
      <div class="secret-word-meta">
        <span class="player-pill" style="background:${player.color}">
          ${renderAvatarHtml(player, "xs")} ${player.name}
        </span>
        <span class="secret-word-count">
          <strong>${completedCount}/${player.totalSteps}</strong>
        </span>
      </div>
      <div class="secret-word-title">${t(lang, "yourSecretWord")}</div>
      <div class="secret-slots">
        ${player.word
          .split("")
          .map((ch, idx) => {
            const isOpen = idx < revealedLetters;
            return `<div class="secret-slot ${isOpen ? "unlocked" : ""}">
              ${isOpen ? ch : "?"}
            </div>`;
          })
          .join("")}
      </div>
    </div>
  `;

  if (allDone) {
    container.innerHTML = `
      ${topBarHtml}
      <div class="card complete-card">
        <div class="victory-dancer">
          ${renderMiniDancerHtml(playerId, { size: "md", bubble: "Woohoo!" })}
        </div>
        <div class="crest-line">VAULT TILE UNLOCKED</div>
        <h2>${t(lang, "wordCompleteTitle")}</h2>
        <p class="muted">${t(lang, "wordCompleteSub")}</p>
        <div class="cheer-row">
          ${["🎉", "👏", "❤️", "🔥", "⭐", "👑"]
            .map((em) => `<button class="cheer-btn" data-cheer="${em}">${em}</button>`)
            .join("")}
        </div>
        <div id="cheerFeedback" class="cheer-feedback"></div>
      </div>
    `;
    container.querySelectorAll(".cheer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const em = btn.dataset.cheer;
        playChime("letter");
        onCheer(em);
        const fb = container.querySelector("#cheerFeedback");
        if (fb) {
          fb.textContent = `${em} ${t(lang, "cheerSent")}`;
          fb.classList.add("show");
          setTimeout(() => fb.classList.remove("show"), 1600);
        }
      });
    });
    return;
  }

  // Rotating randomized full-body dancing cheerleader buddy below each question!
  const buddyPool = PLAYERS.filter((p) => p.id !== playerId);
  const seed = buddySeeds[playerId] || 0;
  const buddy = buddyPool[(seed + completedCount * 3) % buddyPool.length] || PLAYERS[0];
  const buddyPhrases = {
    en: [
      `Go ${player.name}! You've got this!`,
      `Cheering you on, ${player.name}!`,
      `Almost there — keep going!`,
      `You're crushing it, ${player.name}!`
    ],
    ta: [
      `கலக்குங்க ${player.name}!`,
      `சூப்பரா விளையாடுறீங்க!`,
      `அருமை! தொடர்ந்து போங்க!`,
      `நான் உங்களுக்கு சியர் பண்றேன்!`
    ],
    kn: [
      `ಭೇಷ್ ${player.name}! ಮುಂದುವರಿಸಿ!`,
      `ಸೂಪರ್ ಆಗಿ ಆಡುತ್ತಿದ್ದೀರಿ!`,
      `ಅದ್ಭುತ! ಇನ್ನೂ ಸ್ವಲ್ಪ ಮಾತ್ರ!`,
      `ನಾನು ನಿಮಗೆ ಹುರಿದುಂಬಿಸುತ್ತಿದ್ದೇನೆ!`
    ]
  };
  const phraseList = buddyPhrases[lang] || buddyPhrases.en;
  const buddyMsg = phraseList[(seed + completedCount) % phraseList.length];

  container.innerHTML = `
    ${topBarHtml}
    <div class="game-stage-host" id="gameStageHost"></div>
    <div class="buddy-cheer-bar">
      ${renderMiniDancerHtml(buddy.id, { size: "sm" })}
      <div class="buddy-cheer-copy">
        <div class="buddy-cheer-who">${buddy.name} is cheering you on!</div>
        <div class="buddy-cheer-msg">“${buddyMsg}”</div>
      </div>
    </div>
  `;
  const host = container.querySelector("#gameStageHost");

  const completeStep = (stepIdx) => {
    playChime(stepIdx + 1 >= player.totalSteps ? "win" : "letter");
    spawnEncouragementCameo(playerId, lang);
    onUnlockIndices([stepIdx]);
  };

  switch (player.gameType) {
    case "baby_gauntlet":
      renderBabyGauntlet(host, { player, lang, completed, completeStep });
      break;
    case "tamil_proverbs":
      renderTamilProverbs(host, { player, lang, completed, completeStep });
      break;
    case "tamil_songs":
      renderTamilSongs(host, { player, lang, completed, completeStep });
      break;
    case "logic_cipher":
      renderSidGame(host, { player, lang, completed, completeStep });
      break;
    case "rebus":
      renderAniGame(host, { player, lang, completed, completeStep });
      break;
    case "kannada_mix":
      renderKannadaMix(host, { player, lang, completed, completeStep });
      break;
  }
}

// ============================================================================
// 1, 2 & 3. DODDAPPA, DODDAMMA & REV AUNTY — 3-STAGE BABY GAUNTLET
//   Stage 0: Hard-Mode Baby Wordle
//   Stage 1: Clever Baby Mini-Connections
//   Stage 2: Open-Ended Multi-Step 4-Letter Word Ladder
// ============================================================================

function evaluateWordleGuess(guess, target) {
  const res = Array(5).fill("absent");
  const counts = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) res[i] = "correct";
    else counts[target[i]] = (counts[target[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] !== "correct" && counts[guess[i]] > 0) {
      res[i] = "present";
      counts[guess[i]]--;
    }
  }
  return res;
}

function validateHardMode(guess, prevGuesses, target) {
  if (!prevGuesses.length) return null;
  const last = prevGuesses[prevGuesses.length - 1];
  const ev = evaluateWordleGuess(last, target);
  for (let i = 0; i < 5; i++) {
    if (ev[i] === "correct" && guess[i] !== last[i]) {
      return `Hard Mode: Position ${i + 1} must be "${last[i]}".`;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (ev[i] === "present" && !guess.includes(last[i])) {
      return `Hard Mode: Must include "${last[i]}".`;
    }
  }
  return null;
}

function differsByOneLetter(a, b) {
  if (!a || !b || a.length !== 4 || b.length !== 4) return false;
  let diff = 0;
  for (let i = 0; i < 4; i++) if (a[i] !== b[i]) diff++;
  return diff === 1;
}

function renderBabyGauntlet(host, { player, lang, completed, completeStep }) {
  const data = GAME_DATA[player.id];
  const st = localUi[player.id];
  const stageIdx = nextPendingStep(player, completed);
  const rerender = () => renderBabyGauntlet(host, { player, lang, completed, completeStep });

  // Clean up any stale global Wordle listener before switching stages
  if (window.__wordleKeyHandler) {
    window.removeEventListener("keydown", window.__wordleKeyHandler);
    window.__wordleKeyHandler = null;
  }

  // ---- STAGE 1: BABY HARD-MODE WORDLE ----
  if (stageIdx === 0) {
    const target = data.wordle.target;
    const keyStatus = {};
    const priority = { absent: 1, present: 2, correct: 3 };
    for (const g of st.guesses) {
      const ev = evaluateWordleGuess(g, target);
      for (let i = 0; i < 5; i++) {
        const ch = g[i];
        if (!keyStatus[ch] || priority[ev[i]] > priority[keyStatus[ch]]) keyStatus[ch] = ev[i];
      }
    }

    const rowsHtml = Array.from({ length: 6 }, (_, r) => {
      const guess = st.guesses[r];
      const isCurrent = r === st.guesses.length;
      const ev = guess ? evaluateWordleGuess(guess, target) : null;
      return `<div class="wordle-row">
        ${Array.from({ length: 5 }, (_, c) => {
          const ch = guess ? guess[c] : isCurrent ? st.current[c] || "" : "";
          const cls = ev ? ev[c] : ch ? "filled" : "";
          return `<div class="wordle-tile ${cls}">${ch}</div>`;
        }).join("")}
      </div>`;
    }).join("");

    const kbdRows = ["QWERTYUIOP", "ASDFGHJKL", "⏎ZXCVBNM⌫"];
    const outOfTries = st.guesses.length >= 6 && !st.guesses.includes(target);

    host.innerHTML = `
      <div class="card game-card">
        <div class="stage-badge">Stage 1 of 3 · Baby-Themed Wordle</div>
        <p class="game-sub">Solve this 5-letter <strong>baby-themed</strong> Wordle (Hard Mode: reuse revealed hints!) to unlock your first Vault letters.</p>
        <div class="wordle-grid">${rowsHtml}</div>
        ${st.wordleErr ? `<div class="error-banner">${st.wordleErr}</div>` : ""}
        ${
          st.showWordleHint
            ? `<div class="hint-box">Hint: ${data.wordle.hint}</div>`
            : st.guesses.length >= 2
            ? `<button class="link-btn" id="wHintBtn">${t(lang, "hintBtn")}</button>`
            : ""
        }
        ${
          outOfTries
            ? `<div class="rescue-box">
                <p>The word was <strong>${target}</strong>!</p>
                <button class="btn primary full" id="wRescueBtn">Continue to Stage 2 →</button>
              </div>`
            : `<div class="wordle-kbd">
                ${kbdRows
                  .map(
                    (row) => `<div class="kbd-row">
                    ${row
                      .split("")
                      .map((k) => {
                        const cls = keyStatus[k] || "";
                        const wide = k === "⏎" || k === "⌫" ? "wide" : "";
                        const label = k === "⏎" ? "GO" : k;
                        return `<button class="kbd-key ${cls} ${wide}" data-key="${k}">${label}</button>`;
                      })
                      .join("")}
                  </div>`
                  )
                  .join("")}
              </div>`
        }
      </div>
    `;

    const submitWordle = () => {
      st.wordleErr = "";
      if (st.current.length !== 5) {
        st.wordleErr = "Enter all 5 letters first.";
        rerender();
        return;
      }
      const hardErr = validateHardMode(st.current, st.guesses, target);
      if (hardErr) {
        st.wordleErr = hardErr;
        rerender();
        return;
      }
      const g = st.current;
      st.guesses.push(g);
      st.current = "";
      if (g === target) {
        completeStep(0);
        return;
      }
      rerender();
    };

    const handleKey = (k) => {
      if (outOfTries) return;
      if (k === "⌫" || k === "BACKSPACE") {
        st.current = st.current.slice(0, -1);
        st.wordleErr = "";
        rerender();
      } else if (k === "⏎" || k === "ENTER") {
        submitWordle();
      } else if (/^[A-Z]$/.test(k) && st.current.length < 5) {
        st.current += k;
        st.wordleErr = "";
        rerender();
      }
    };

    host.querySelectorAll(".kbd-key").forEach((btn) => btn.addEventListener("click", () => handleKey(btn.dataset.key)));
    host.querySelector("#wHintBtn")?.addEventListener("click", () => { st.showWordleHint = true; rerender(); });
    host.querySelector("#wRescueBtn")?.addEventListener("click", () => completeStep(0));

    window.__wordleKeyHandler = (e) => {
      if (!document.body.contains(host)) {
        window.removeEventListener("keydown", window.__wordleKeyHandler);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) handleKey(key);
    };
    window.addEventListener("keydown", window.__wordleKeyHandler);
    return;
  }

  // ---- STAGE 2: CLEVER BABY-THEMED MINI-CONNECTIONS ----
  if (stageIdx === 1) {
    const groups = data.connections.groups;
    const solvedGroups = groups.filter((g) => st.connSolvedIds.includes(g.id));
    const remainingGroups = groups.filter((g) => !st.connSolvedIds.includes(g.id));
    const solvedWords = new Set(solvedGroups.flatMap((g) => g.words));
    const visibleWords = data.connections.order.filter((w) => !solvedWords.has(w));

    host.innerHTML = `
      <div class="card game-card">
        <div class="stage-badge">Stage 2 of 3 · Baby Mini-Connections</div>
        <p class="game-sub">Group all 12 words into <strong>3 baby-themed categories of 4</strong> — watch out for sneaky overlaps!</p>

        ${solvedGroups
          .map(
            (g) => `
          <div class="conn-solved" style="background:${g.bg}; border-color:${g.color}">
            <div class="conn-solved-title" style="color:${g.color}">${g.title}</div>
            <div class="conn-solved-words">${g.words.join(" · ")}</div>
          </div>
        `
          )
          .join("")}

        <div class="conn-grid">
          ${visibleWords
            .map((w) => {
              const sel = st.connSelected.includes(w);
              return `<button class="conn-tile ${sel ? "selected" : ""}" data-word="${w}">${w}</button>`;
            })
            .join("")}
        </div>

        ${st.connMsg ? `<div class="error-banner">${st.connMsg}</div>` : ""}

        <div class="conn-actions">
          <button class="btn ghost" id="connClear">Deselect</button>
          <button class="btn primary" id="connSubmit" ${st.connSelected.length !== 4 ? "disabled" : ""}>
            Submit (${st.connSelected.length}/4)
          </button>
        </div>
        ${
          st.connMistakes >= 2 && remainingGroups.length > 0
            ? `<button class="link-btn" id="connHint">Reveal one category hint</button>`
            : ""
        }
      </div>
    `;

    host.querySelectorAll(".conn-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = btn.dataset.word;
        st.connMsg = "";
        if (st.connSelected.includes(w)) st.connSelected = st.connSelected.filter((x) => x !== w);
        else if (st.connSelected.length < 4) st.connSelected.push(w);
        rerender();
      });
    });

    host.querySelector("#connClear").addEventListener("click", () => {
      st.connSelected = [];
      st.connMsg = "";
      rerender();
    });

    host.querySelector("#connSubmit").addEventListener("click", () => {
      if (st.connSelected.length !== 4) return;
      const match = remainingGroups.find((g) => g.words.every((w) => st.connSelected.includes(w)));
      if (match) {
        st.connSolvedIds.push(match.id);
        st.connSelected = [];
        st.connMsg = "";
        playChime("letter");
        if (st.connSolvedIds.length >= groups.length) {
          completeStep(1);
          return;
        }
        rerender();
        return;
      }
      const oneAway = remainingGroups.some(
        (g) => g.words.filter((w) => st.connSelected.includes(w)).length === 3
      );
      st.connMistakes++;
      st.connMsg = oneAway ? "SO close — you're ONE word away!" : "Not a matching group — look closely for red herrings!";
      rerender();
    });

    host.querySelector("#connHint")?.addEventListener("click", () => {
      st.connMsg = `Category Hint: "${remainingGroups[0].title}"`;
      rerender();
    });
    return;
  }

  // ---- STAGE 3: OPEN-ENDED MULTI-STEP 4-LETTER WORD LADDER ----
  const lad = data.ladder;
  if (!st.ladderChain) st.ladderChain = [lad.start];
  const lastWord = st.ladderChain[st.ladderChain.length - 1];

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">Stage 3 of 3 · Open Word Ladder</div>
      <p class="game-sub">${lad.prompt}</p>

      <div class="open-ladder-header">
        <span class="ol-pill start">START: ${lad.start}</span>
        <span class="ol-arrow">➔</span>
        <span class="ol-pill target">GOAL: ${lad.end}</span>
      </div>

      <div class="open-ladder-chain">
        ${st.ladderChain
          .map(
            (w, idx) => `
          <div class="ol-rung ${idx === 0 ? "start" : ""}">
            <span class="ol-step-num">${idx}</span>
            <span class="ol-word">${w}</span>
          </div>
        `
          )
          .join("")}
        <div class="ol-rung next-target">
          <span class="ol-step-num">→</span>
          <span class="ol-word muted">Next 4-letter word (1 letter change from ${lastWord})</span>
        </div>
      </div>

      <div class="input-row">
        <input type="text" id="ladInput" class="text-input" maxlength="4" placeholder="Type next 4-letter word…" value="${st.ladderInput}" autocomplete="off" />
        <div class="conn-actions" style="margin-top:0">
          <button class="btn ghost" id="ladUndo" ${st.ladderChain.length <= 1 ? "disabled" : ""}>↺ Undo</button>
          <button class="btn primary" id="ladAdd">Add Step →</button>
        </div>
      </div>

      ${st.ladderErr ? `<div class="error-banner">${st.ladderErr}</div>` : ""}
      ${
        st.showLadderHint
          ? `<div class="hint-box">${lad.hintPath}</div>`
          : `<button class="link-btn" id="ladHintBtn">Need a path hint?</button>`
      }
    </div>
  `;

  const inp = host.querySelector("#ladInput");
  inp.focus();
  inp.setSelectionRange(inp.value.length, inp.value.length);

  const tryAdd = () => {
    const nextW = normalizeAnswer(inp.value);
    st.ladderErr = "";
    if (nextW.length !== 4) {
      st.ladderErr = "Please enter a 4-letter English word.";
      st.ladderInput = inp.value;
      rerender();
      return;
    }
    if (!differsByOneLetter(lastWord, nextW)) {
      st.ladderErr = `"${nextW}" must change EXACTLY ONE letter from "${lastWord}".`;
      st.ladderInput = inp.value;
      rerender();
      return;
    }
    if (nextW !== lad.end && !DICT4.has(nextW)) {
      st.ladderErr = `"${nextW}" isn't in our 4-letter English dictionary — try another word!`;
      st.ladderInput = inp.value;
      rerender();
      return;
    }
    st.ladderChain.push(nextW);
    st.ladderInput = "";
    playChime("letter");
    if (nextW === lad.end) {
      completeStep(2);
      return;
    }
    rerender();
  };

  inp.addEventListener("input", (e) => (st.ladderInput = e.target.value.toUpperCase()));
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") tryAdd(); });
  host.querySelector("#ladAdd").addEventListener("click", tryAdd);
  host.querySelector("#ladUndo").addEventListener("click", () => {
    if (st.ladderChain.length > 1) {
      st.ladderChain.pop();
      st.ladderErr = "";
      rerender();
    }
  });
  host.querySelector("#ladHintBtn")?.addEventListener("click", () => {
    st.showLadderHint = true;
    rerender();
  });
}

// ============================================================================
// 4. PAATI — 10 VISUAL TAMIL PROVERB REBUS PUZZLES (Voice Mic + Tap Cards!)
// ============================================================================

function renderTamilProverbs(host, { player, lang, completed, completeStep }) {
  const stepIdx = nextPendingStep(player, completed);
  const item = GAME_DATA.paati.proverbs[stepIdx];
  const st = localUi.paati;
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

  const resetForNext = () => {
    st.wrongOpt = null;
    st.heardText = "";
    st.missedVoice = false;
    st.showOptions = false;
    st.listening = false;
  };

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">பழமொழிப் புதிர் · ${stepIdx + 1} / ${player.totalSteps}</div>
      <div class="rebus-box proverb-rebus">
        <div class="proverb-visual">${item.visual}</div>
      </div>
      <p class="game-question large-native">${localized(item.sub, lang)}</p>

      ${
        SpeechRec
          ? `<div class="voice-box">
              <button class="btn gold full lg" id="paatiMicBtn">
                ${st.listening ? "🎙️ கேட்கிறது… இப்போது தமிழில் சொல்லுங்கள்!" : "🎙️ மைக்கை அழுத்தி தமிழில் சொல்லுங்கள்"}
              </button>
              ${st.heardText ? `<div class="heard-pill">கேட்டது: “${st.heardText}”</div>` : ""}
            </div>`
          : `<div class="hint-box">இந்த உலாவியில் மைக் வசதி இல்லை — கீழே உள்ள விருப்பங்களைத் திறக்கவும்.</div>`
      }

      ${
        st.missedVoice && !st.showOptions
          ? `<div class="ask-options-box">
              <p class="large-native" style="margin:0 0 10px; font-weight:700;">
                சரியாகப் புரியவில்லை! மீண்டும் சொல்லிப் பார்க்கலாம் — அல்லது <strong>விருப்பங்கள் (Options)</strong> காட்டவா?
              </p>
              <button class="btn primary full" id="paatiShowOptsBtn">ஆம், விருப்பங்களைக் காட்டு (Show Options)</button>
            </div>`
          : !st.showOptions
          ? `<div class="center" style="margin-top:8px;">
              <button class="link-btn" id="paatiShowOptsLink">விருப்பங்கள் வேண்டுமா? (Want options?)</button>
            </div>`
          : ""
      }

      ${
        st.showOptions
          ? `<div class="quiz-options" style="margin-top:12px;">
              ${item.options
                .map(
                  (opt, idx) => `
                <button class="quiz-opt-btn big-native ${st.wrongOpt === idx ? "wrong-shake" : ""}" data-opt="${idx}">
                  ${opt}
                </button>
              `
                )
                .join("")}
            </div>`
          : ""
      }
      ${st.wrongOpt !== null ? `<div class="error-banner">${t(lang, "tryAgain")}</div>` : ""}
    </div>
  `;

  const rerender = () => renderTamilProverbs(host, { player, lang, completed, completeStep });

  host.querySelector("#paatiShowOptsBtn")?.addEventListener("click", () => {
    st.showOptions = true;
    rerender();
  });
  host.querySelector("#paatiShowOptsLink")?.addEventListener("click", () => {
    st.showOptions = true;
    rerender();
  });

  host.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.opt);
      if (item.options[idx] === item.answer) {
        resetForNext();
        completeStep(stepIdx);
      } else {
        st.wrongOpt = idx;
        rerender();
      }
    });
  });

  const micBtn = host.querySelector("#paatiMicBtn");
  if (micBtn && SpeechRec) {
    micBtn.addEventListener("click", () => {
      try {
        const rec = new SpeechRec();
        rec.lang = "ta-IN";
        rec.interimResults = false;
        rec.maxAlternatives = 4;
        st.listening = true;
        st.heardText = "";
        st.missedVoice = false;
        rerender();

        rec.onresult = (ev) => {
          st.listening = false;
          const transcripts = Array.from(ev.results[0]).map((r) =>
            r.transcript.toLowerCase().replace(/\s+/g, "")
          );
          st.heardText = ev.results[0][0].transcript;
          const matched = transcripts.some((tr) =>
            item.keywords.some((kw) => tr.includes(kw.toLowerCase().replace(/\s+/g, "")))
          );
          if (matched) {
            resetForNext();
            completeStep(stepIdx);
          } else {
            st.missedVoice = true;
            rerender();
          }
        };
        rec.onerror = () => {
          st.listening = false;
          st.missedVoice = true;
          rerender();
        };
        rec.onend = () => {
          if (st.listening) {
            st.listening = false;
            st.missedVoice = true;
            rerender();
          }
        };
        rec.start();
      } catch (_) {
        st.listening = false;
        st.missedVoice = true;
        rerender();
      }
    });
  }
}

// ============================================================================
// 5. THATHA — 10 CLASSIC SPB & TMS TAMIL SONG LYRIC TRIVIA
// ============================================================================

function renderTamilSongs(host, { player, lang, completed, completeStep }) {
  const stepIdx = nextPendingStep(player, completed);
  const q = GAME_DATA.thatha.questions[stepIdx];
  const st = localUi.thatha;

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">பாடல் வினாடி வினா · ${stepIdx + 1} / ${player.totalSteps}</div>
      <div class="lyric-card">
        <div class="lyric-ta">${q.lyricTa}</div>
        <div class="lyric-en">${q.lyricEn}</div>
      </div>
      <p class="game-question large-native">${localized(q.prompt, lang)}</p>
      <div class="quiz-options">
        ${q.options
          .map(
            (opt) => `
          <button class="quiz-opt-btn big-native ${st.wrongOpt === opt.id ? "wrong-shake" : ""}" data-opt="${opt.id}">
            ${localized(opt.label, lang)}
          </button>
        `
          )
          .join("")}
      </div>
      ${st.wrongOpt ? `<div class="error-banner">${t(lang, "tryAgain")}</div>` : ""}
    </div>
  `;

  host.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const opt = q.options.find((o) => o.id === btn.dataset.opt);
      if (opt && opt.correct) {
        st.wrongOpt = null;
        completeStep(stepIdx);
      } else {
        st.wrongOpt = btn.dataset.opt;
        renderTamilSongs(host, { player, lang, completed, completeStep });
      }
    });
  });
}

// ============================================================================
// 6. SID — 5 LOGIC & MINI-CIPHER LOCKS
// ============================================================================

function renderSidGame(host, { player, lang, completed, completeStep }) {
  const stepIdx = nextPendingStep(player, completed);
  const step = GAME_DATA.sid.steps[stepIdx];
  const st = localUi.sid;

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${step.badge} · ${stepIdx + 1}/${player.totalSteps}</div>
      <p class="game-question">${step.prompt}</p>
      <pre class="cipher-display">${step.display}</pre>
      <div class="input-row">
        <input type="text" id="sidInput" class="text-input" placeholder="Enter code…" value="${st.input}" autocomplete="off" />
        <button class="btn primary" id="sidSubmit">${t(lang, "submitBtn")}</button>
      </div>
      ${st.err ? `<div class="error-banner">${st.err}</div>` : ""}
      ${
        st.showHint
          ? `<div class="hint-box">${step.hint}</div>`
          : `<button class="link-btn" id="sidHint">${t(lang, "hintBtn")}</button>`
      }
    </div>
  `;

  const input = host.querySelector("#sidInput");
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  const check = () => {
    const val = normalizeAnswer(input.value);
    if (step.answer.some((a) => normalizeAnswer(a) === val)) {
      st.input = "";
      st.showHint = false;
      st.err = "";
      completeStep(stepIdx);
    } else {
      st.input = input.value;
      st.err = t(lang, "tryAgain");
      renderSidGame(host, { player, lang, completed, completeStep });
    }
  };

  input.addEventListener("input", (e) => (st.input = e.target.value));
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
  host.querySelector("#sidSubmit").addEventListener("click", check);
  host.querySelector("#sidHint")?.addEventListener("click", () => {
    st.showHint = true;
    renderSidGame(host, { player, lang, completed, completeStep });
  });
}

// ============================================================================
// 7. ANI — 5 VISUAL REBUS PUZZLES
// ============================================================================

function renderRebusArt(step) {
  if (step.rebusType === "stack") {
    return `
      <div class="rebus-box">
        <div class="rebus-top">${step.top}</div>
        <div class="rebus-divider"></div>
        <div class="rebus-bottom">${step.bottom}</div>
      </div>
    `;
  }
  if (step.rebusType === "inside") {
    return `
      <div class="rebus-box rebus-inline">
        <span class="rebus-outer">${step.outerLeft}</span>
        <span class="rebus-inner-pill">${step.inner}</span>
        <span class="rebus-outer">${step.outerRight}</span>
      </div>
    `;
  }
  if (step.rebusType === "blueMoon") {
    return `
      <div class="rebus-box rebus-inline blue-moon">
        <span class="rebus-moon-text">MO</span>
        <span class="rebus-once-pill">ONCE</span>
        <span class="rebus-moon-text">ON</span>
      </div>
    `;
  }
  return "";
}

function renderAniGame(host, { player, lang, completed, completeStep }) {
  const stepIdx = nextPendingStep(player, completed);
  const step = GAME_DATA.ani.steps[stepIdx];
  const st = localUi.ani;

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${step.badge} · ${stepIdx + 1}/${player.totalSteps}</div>
      <p class="game-question">${step.prompt}</p>
      ${renderRebusArt(step)}

      ${
        st.showChoices
          ? `<div class="quiz-options">
              ${step.choices.map((c) => `<button class="quiz-opt-btn" data-choice="${c}">${c}</button>`).join("")}
            </div>`
          : `<div class="input-row">
              <input type="text" id="aniInput" class="text-input" placeholder="Type the phrase…" value="${st.input}" autocomplete="off" />
              <button class="btn primary" id="aniSubmit">${t(lang, "submitBtn")}</button>
            </div>`
      }

      ${st.err ? `<div class="error-banner">${st.err}</div>` : ""}

      <div class="helper-links">
        ${
          st.showHint
            ? `<div class="hint-box">${step.hint}</div>`
            : `<button class="link-btn" id="aniHint">${t(lang, "hintBtn")}</button>`
        }
        ${!st.showChoices ? `<button class="link-btn" id="aniChoicesBtn">Prefer multiple choice?</button>` : ""}
      </div>
    </div>
  `;

  const rerender = () => renderAniGame(host, { player, lang, completed, completeStep });

  const checkPhrase = (raw) => {
    const val = normalizeAnswer(raw);
    if (step.answer.some((a) => normalizeAnswer(a) === val)) {
      st.input = "";
      st.showChoices = false;
      st.showHint = false;
      st.err = "";
      completeStep(stepIdx);
    } else {
      st.input = raw;
      st.err = t(lang, "tryAgain");
      rerender();
    }
  };

  if (st.showChoices) {
    host.querySelectorAll(".quiz-opt-btn").forEach((btn) =>
      btn.addEventListener("click", () => checkPhrase(btn.dataset.choice))
    );
  } else {
    const input = host.querySelector("#aniInput");
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    input.addEventListener("input", (e) => (st.input = e.target.value));
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") checkPhrase(input.value); });
    host.querySelector("#aniSubmit").addEventListener("click", () => checkPhrase(input.value));
  }

  host.querySelector("#aniHint")?.addEventListener("click", () => { st.showHint = true; rerender(); });
  host.querySelector("#aniChoicesBtn")?.addEventListener("click", () => { st.showChoices = true; st.err = ""; rerender(); });
}

// ============================================================================
// 8 & 9. AJJA & AJJI — 7 KANNADA QUESTIONS (3 BJP Politics + 4 Flower Photos!)
// ============================================================================

function renderKannadaMix(host, { player, lang, completed, completeStep }) {
  const stepIdx = nextPendingStep(player, completed);
  const q = GAME_DATA[player.id].questions[stepIdx];
  const st = localUi[player.id];

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${localized(q.tag, lang)}</div>
      ${
        q.img
          ? `<div class="flower-photo-wrap">
              <img src="${q.img}" alt="Identify this flower" class="flower-photo" />
            </div>`
          : ""
      }
      <p class="game-question large-native">${localized(q.prompt, lang)}</p>
      <div class="quiz-options">
        ${q.options
          .map(
            (opt) => `
          <button class="quiz-opt-btn big-native ${st.wrongOpt === opt.id ? "wrong-shake" : ""}" data-opt="${opt.id}">
            ${localized(opt.label, lang)}
          </button>
        `
          )
          .join("")}
      </div>
      ${st.wrongOpt ? `<div class="error-banner">${t(lang, "tryAgain")}</div>` : ""}
    </div>
  `;

  host.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const opt = q.options.find((o) => o.id === btn.dataset.opt);
      if (opt && opt.correct) {
        st.wrongOpt = null;
        completeStep(stepIdx);
      } else {
        st.wrongOpt = btn.dataset.opt;
        renderKannadaMix(host, { player, lang, completed, completeStep });
      }
    });
  });
}

// ============================================================================
// ENCOURAGING MINI-DANCE FAMILY CAMEO TOAST (Pops up on every correct answer!)
// ============================================================================

const ENCOURAGE_LINES = {
  en: ["Way to go!", "Brilliant!", "You nailed it!", "Keep shining!", "So proud!", "Woohoo!"],
  ta: ["சூப்பர்!", "அருமை!", "கலக்குறீங்க!", "அசத்தல்!", "சபாஷ்!"],
  kn: ["ಭೇಷ್!", "ಅದ್ಭುತ!", "ಸೂಪರ್!", "ಬಹಳ ಚೆನ್ನಾಗಿದೆ!", "ಶಹಭಾಷ್!"]
};

function spawnEncouragementCameo(currentPlayerId, lang) {
  const others = PLAYERS.filter((p) => p.id !== currentPlayerId);
  const cheerer = others[Math.floor(Math.random() * others.length)] || PLAYERS[0];
  const lines = ENCOURAGE_LINES[lang] || ENCOURAGE_LINES.en;
  const msg = lines[Math.floor(Math.random() * lines.length)];

  // Remove any previous cameo toast
  document.querySelectorAll(".cameo-toast").forEach((el) => el.remove());

  const el = document.createElement("div");
  el.className = "cameo-toast";
  el.innerHTML = `
    ${renderMiniDancerHtml(cheerer.id, { size: "xs" })}
    <div class="cameo-text">
      <div class="cameo-who">${cheerer.name} cheers:</div>
      <div class="cameo-msg">“${msg}”</div>
    </div>
  `;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add("show"), 20);
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 350);
  }, 2400);
}
