// ============================================================================
// ALL 8 TAILORED PLAYER MINI-GAMES (Phone UI)
// ============================================================================
// Each game keeps local play state for the current step and calls
// `onUnlockLetter(index)` whenever a letter is earned — flying it up to the
// player's top word bar AND syncing it live to Sid's Google Meet crossword!
// ============================================================================

import { GAME_DATA, PLAYER_BY_ID, renderAvatarHtml } from "./puzzles.js";
import { t } from "./i18n.js";

// Simple cheerful Web Audio chime + EA FIFA Walkout cinematic sound FX
export function playChime(type = "letter") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window.__grAudioCtx) window.__grAudioCtx = new AudioCtx();
    const ctx = window.__grAudioCtx;
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;

    if (type === "walkout_build") {
      // Deep rising cinematic bass rumble + heartbeat pulses over ~2.6s
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = "sawtooth";
      bass.frequency.setValueAtTime(55, now);
      bass.frequency.exponentialRampToValueAtTime(110, now + 2.5);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.exponentialRampToValueAtTime(700, now + 2.5);
      bassGain.gain.setValueAtTime(0.01, now);
      bassGain.gain.linearRampToValueAtTime(0.14, now + 2.2);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.7);
      bass.connect(filter);
      filter.connect(bassGain);
      bassGain.connect(ctx.destination);
      bass.start(now);
      bass.stop(now + 2.75);
      return;
    }

    if (type === "walkout_flare") {
      // Dramatic FIFA flare hit
      [130.81, 261.63, 392.0].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14 / (i + 1), now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.75);
      });
      return;
    }

    if (type === "walkout_drop") {
      // Triumphant brassy stadium fanfare chord!
      const chord = [130.81, 261.63, 329.63, 392.0, 523.25, 659.25];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i < 2 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1600, now);
        gain.gain.setValueAtTime(0.001, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.04 + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + 2.1);
      });
      return;
    }

    const notes =
      type === "reveal"
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : type === "win"
        ? [523.25, 659.25, 783.99, 1046.5]
        : [587.33, 880];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "reveal" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.38);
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

// Persistent per-session UI scratchpad so re-renders from Firebase don't wipe typing!
const localUi = {
  doddappa: {
    guesses: [],
    current: "",
    showWordleHint: false,
    wordleErr: "",
    connSelected: [],
    connMistakes: 0,
    connMsg: "",
    connOrder: null
  },
  doddamma: { input: "", showHint: false, err: "" },
  paati: { pickedIndices: [], showHint: false, err: "" },
  sid: { input: "", showHint: false, err: "" },
  ani: { input: "", showChoices: false, showHint: false, err: "" },
  thatha: { wrongOpt: null },
  ajja: { wrongOpt: null },
  ajji: { deck: null, roundKey: -1, flipped: [], matched: [], busy: false }
};

export function resetLocalGameState(playerId) {
  if (!playerId || playerId === "doddappa") {
    localUi.doddappa = {
      guesses: [],
      current: "",
      showWordleHint: false,
      wordleErr: "",
      connSelected: [],
      connMistakes: 0,
      connMsg: "",
      connOrder: null
    };
  }
  if (!playerId || playerId === "doddamma") localUi.doddamma = { input: "", showHint: false, err: "" };
  if (!playerId || playerId === "paati") localUi.paati = { pickedIndices: [], showHint: false, err: "" };
  if (!playerId || playerId === "sid") localUi.sid = { input: "", showHint: false, err: "" };
  if (!playerId || playerId === "ani") localUi.ani = { input: "", showChoices: false, showHint: false, err: "" };
  if (!playerId || playerId === "thatha") localUi.thatha = { wrongOpt: null };
  if (!playerId || playerId === "ajja") localUi.ajja = { wrongOpt: null };
  if (!playerId || playerId === "ajji") localUi.ajji = { deck: null, roundKey: -1, flipped: [], matched: [], busy: false };
}

function getUnlockedSet(playerState) {
  const arr = (playerState && playerState.unlockedIndices) || [];
  return new Set(arr);
}

function nextLockedIndex(player, unlockedSet) {
  for (let i = 0; i < player.word.length; i++) {
    if (!unlockedSet.has(i)) return i;
  }
  return -1;
}

// ============================================================================
// MAIN RENDER DISPATCHER
// ============================================================================

export function renderPlayerGame(container, { playerId, lang, playerState, onUnlockIndices, onCheer }) {
  const player = PLAYER_BY_ID[playerId];
  const unlocked = getUnlockedSet(playerState);
  const allDone = unlocked.size >= player.word.length;

  // Top sticky Secret Word Bar
  const topBarHtml = `
    <div class="secret-word-bar" style="--accent:${player.color}; --soft:${player.softBg}">
      <div class="secret-word-meta">
        <span class="player-pill" style="background:${player.color}">
          ${renderAvatarHtml(player, "xs")} ${player.name}
        </span>
        <span class="secret-word-count">
          <strong>${unlocked.size}/${player.word.length}</strong> ${t(lang, "lettersUnlocked")}
        </span>
      </div>
      <div class="secret-word-title">${t(lang, "yourSecretWord")}</div>
      <div class="secret-slots">
        ${player.word
          .split("")
          .map((ch, idx) => {
            const isOpen = unlocked.has(idx);
            return `<div class="secret-slot ${isOpen ? "unlocked" : ""}" data-slot="${idx}">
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
        <div class="complete-emoji">🏆✨</div>
        <h2>${t(lang, "wordCompleteTitle")}</h2>
        <p class="muted">${t(lang, "wordCompleteSub")}</p>
        <div class="cheer-row">
          ${["🎉", "👏", "❤️", "🔥", "⭐", "👑"]
            .map(
              (em) => `<button class="cheer-btn" data-cheer="${em}">${em}</button>`
            )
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

  // Render active game stage
  container.innerHTML = `
    ${topBarHtml}
    <div class="game-stage-host" id="gameStageHost"></div>
  `;
  const host = container.querySelector("#gameStageHost");

  const unlockAndCelebrate = (indices) => {
    const arr = Array.isArray(indices) ? indices : [indices];
    playChime("letter");
    onUnlockIndices(arr);
  };

  switch (player.gameType) {
    case "wordle_connections":
      renderDoddappaGame(host, { player, lang, unlocked, unlockAndCelebrate });
      break;
    case "ladder_anagram":
      renderDoddammaGame(host, { player, lang, unlocked, unlockAndCelebrate });
      break;
    case "tamil_scramble":
      renderPaatiGame(host, { player, lang, unlocked, unlockAndCelebrate });
      break;
    case "logic_cipher":
      renderSidGame(host, { player, lang, unlocked, unlockAndCelebrate });
      break;
    case "rebus":
      renderAniGame(host, { player, lang, unlocked, unlockAndCelebrate });
      break;
    case "easy_quiz_ta":
      renderQuizGame(host, { player, lang, unlocked, unlockAndCelebrate, questions: GAME_DATA.thatha.questions, uiState: localUi.thatha });
      break;
    case "easy_quiz_kn":
      renderQuizGame(host, { player, lang, unlocked, unlockAndCelebrate, questions: GAME_DATA.ajja.questions, uiState: localUi.ajja });
      break;
    case "emoji_match":
      renderAjjiMatchGame(host, { player, lang, unlocked, unlockAndCelebrate });
      break;
  }
}

// ============================================================================
// 1. DODDAPPA (Harish) — Stage 1: Hard-Mode Wordle | Stage 2: Mini-Connections
// ============================================================================

function evaluateWordleGuess(guess, target) {
  const res = Array(5).fill("absent");
  const counts = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      res[i] = "correct";
    } else {
      counts[target[i]] = (counts[target[i]] || 0) + 1;
    }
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
  const evals = evaluateWordleGuess(last, target);
  for (let i = 0; i < 5; i++) {
    if (evals[i] === "correct" && guess[i] !== last[i]) {
      return `Hard Mode: Position ${i + 1} must be "${last[i]}"!`;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (evals[i] === "present" && !guess.includes(last[i])) {
      return `Hard Mode: Your guess must include "${last[i]}"!`;
    }
  }
  return null;
}

function renderDoddappaGame(host, { player, lang, unlocked, unlockAndCelebrate }) {
  const data = GAME_DATA.doddappa;
  const st = localUi.doddappa;
  const stage1Done = data.wordle.unlockIndices.every((i) => unlocked.has(i));

  if (!stage1Done) {
    // STAGE 1: HARD-MODE WORDLE
    const target = data.wordle.target;
    const keyStatus = {};
    const priority = { absent: 1, present: 2, correct: 3 };
    for (const g of st.guesses) {
      const ev = evaluateWordleGuess(g, target);
      for (let i = 0; i < 5; i++) {
        const ch = g[i];
        if (!keyStatus[ch] || priority[ev[i]] > priority[keyStatus[ch]]) {
          keyStatus[ch] = ev[i];
        }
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
        <div class="stage-badge">Stage 1 of 2 · Hard-Mode Wordle 🔥</div>
        <p class="game-sub">Crack this 5-letter word in <strong>Hard Mode</strong> (revealed hints must be reused!) to unlock your first <strong>3 crossword letters</strong>.</p>
        <div class="wordle-grid">${rowsHtml}</div>
        ${st.wordleErr ? `<div class="error-banner">${st.wordleErr}</div>` : ""}
        ${
          st.showWordleHint
            ? `<div class="hint-box">💡 ${data.wordle.hint}</div>`
            : st.guesses.length >= 2
            ? `<button class="link-btn" id="wHintBtn">💡 ${t(lang, "hintBtn")}</button>`
            : ""
        }
        ${
          outOfTries
            ? `<div class="rescue-box">
                <p>Tough word! The answer was <strong>${target}</strong>.</p>
                <button class="btn primary" id="wRescueBtn">Claim Letters & Continue to Stage 2 →</button>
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

    const rerender = () => renderDoddappaGame(host, { player, lang, unlocked, unlockAndCelebrate });

    const submitWordle = () => {
      st.wordleErr = "";
      if (st.current.length !== 5) {
        st.wordleErr = "Enter all 5 letters first!";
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
        unlockAndCelebrate(data.wordle.unlockIndices);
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

    host.querySelectorAll(".kbd-key").forEach((btn) => {
      btn.addEventListener("click", () => handleKey(btn.dataset.key));
    });
    const hBtn = host.querySelector("#wHintBtn");
    if (hBtn) {
      hBtn.addEventListener("click", () => {
        st.showWordleHint = true;
        rerender();
      });
    }
    const rBtn = host.querySelector("#wRescueBtn");
    if (rBtn) {
      rBtn.addEventListener("click", () => unlockAndCelebrate(data.wordle.unlockIndices));
    }

    // Physical keyboard listener (cleaned up on next render via singleton ref)
    if (window.__wordleKeyHandler) {
      window.removeEventListener("keydown", window.__wordleKeyHandler);
    }
    window.__wordleKeyHandler = (e) => {
      if (!document.body.contains(host)) {
        window.removeEventListener("keydown", window.__wordleKeyHandler);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) {
        handleKey(key);
      }
    };
    window.addEventListener("keydown", window.__wordleKeyHandler);
    return;
  }

  // STAGE 2: MINI-CONNECTIONS (3 Groups x 4 Words)
  if (window.__wordleKeyHandler) {
    window.removeEventListener("keydown", window.__wordleKeyHandler);
  }
  const groups = data.connections.groups;
  const solvedGroups = groups.filter((g) => unlocked.has(g.unlockIndex));
  const remainingGroups = groups.filter((g) => !unlocked.has(g.unlockIndex));

  // Deterministic shuffled word order for remaining words
  if (!st.connOrder) {
    const allW = groups.flatMap((g) => g.words);
    // Clever fixed shuffle mixing categories
    st.connOrder = [
      "TOOTH", "FAWN", "ROCK", "KING",
      "SUPER", "JOEY", "WATCH", "CALF",
      "NORTH", "TREE", "CUB", "SHOOTING"
    ].filter((w) => allW.includes(w));
  }

  const solvedWordSet = new Set(solvedGroups.flatMap((g) => g.words));
  const visibleWords = st.connOrder.filter((w) => !solvedWordSet.has(w));

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">Stage 2 of 2 · Mini-Connections 🧩</div>
      <p class="game-sub">Group these 12 words into <strong>3 hidden categories of 4</strong>. Each solved group unlocks <strong>1 more letter</strong>!</p>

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
          Submit 4 Words (${st.connSelected.length}/4)
        </button>
      </div>
      ${
        st.connMistakes >= 2 && remainingGroups.length > 0
          ? `<button class="link-btn" id="connHint">💡 Hint: Reveal one category name</button>`
          : ""
      }
    </div>
  `;

  const rerender = () => renderDoddappaGame(host, { player, lang, unlocked, unlockAndCelebrate });

  host.querySelectorAll(".conn-tile").forEach((btn) => {
    btn.addEventListener("click", () => {
      const w = btn.dataset.word;
      st.connMsg = "";
      if (st.connSelected.includes(w)) {
        st.connSelected = st.connSelected.filter((x) => x !== w);
      } else if (st.connSelected.length < 4) {
        st.connSelected.push(w);
      }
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
      st.connSelected = [];
      st.connMsg = "";
      unlockAndCelebrate([match.unlockIndex]);
      return;
    }
    // Check "One away!"
    const oneAway = remainingGroups.some(
      (g) => g.words.filter((w) => st.connSelected.includes(w)).length === 3
    );
    st.connMistakes++;
    st.connMsg = oneAway ? "Ooh, SO close — you're ONE word away! 👀" : "Not a matching group — try another combination!";
    rerender();
  });

  const hintBtn = host.querySelector("#connHint");
  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      st.connMsg = `💡 Category Hint: "${remainingGroups[0].title}"`;
      rerender();
    });
  }
}

// ============================================================================
// 2. DODDAMMA (Anu) — Word Ladders + Cryptic Wordplay Riddles
// ============================================================================

function renderDoddammaGame(host, { player, lang, unlocked, unlockAndCelebrate }) {
  const stepIdx = nextLockedIndex(player, unlocked);
  const step = GAME_DATA.doddamma.steps[stepIdx];
  const st = localUi.doddamma;

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${step.badge} · Clue ${stepIdx + 1} of ${player.word.length}</div>
      ${
        step.type === "ladder"
          ? `<div class="ladder-box">
              <div class="ladder-word fixed">${step.start}</div>
              <div class="ladder-arrow">↓ change 1 letter</div>
              <div class="ladder-word mystery">${st.input ? st.input.toUpperCase() : "? ? ? ?"}</div>
              <div class="ladder-arrow">↓ change 1 letter</div>
              <div class="ladder-word fixed">${step.end}</div>
            </div>`
          : ""
      }
      <p class="game-question">${step.clue}</p>
      <div class="input-row">
        <input type="text" id="anuInput" class="text-input" placeholder="Type your answer..." value="${st.input}" autocomplete="off" />
        <button class="btn primary" id="anuSubmit">${t(lang, "submitBtn")}</button>
      </div>
      ${st.err ? `<div class="error-banner">${st.err}</div>` : ""}
      ${
        st.showHint
          ? `<div class="hint-box">💡 ${step.hint}</div>`
          : `<button class="link-btn" id="anuHint">💡 ${t(lang, "hintBtn")}</button>`
      }
    </div>
  `;

  const input = host.querySelector("#anuInput");
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  const check = () => {
    const val = normalizeAnswer(input.value);
    const validList = Array.isArray(step.answer) ? step.answer : [step.answer];
    if (validList.some((a) => normalizeAnswer(a) === val)) {
      st.input = "";
      st.showHint = false;
      st.err = "";
      unlockAndCelebrate([stepIdx]);
    } else {
      st.input = input.value;
      st.err = t(lang, "tryAgain");
      renderDoddammaGame(host, { player, lang, unlocked, unlockAndCelebrate });
    }
  };

  input.addEventListener("input", (e) => {
    st.input = e.target.value;
    const myst = host.querySelector(".ladder-word.mystery");
    if (myst) myst.textContent = st.input ? st.input.toUpperCase() : "? ? ? ?";
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") check();
  });
  host.querySelector("#anuSubmit").addEventListener("click", check);
  const hBtn = host.querySelector("#anuHint");
  if (hBtn) {
    hBtn.addEventListener("click", () => {
      st.showHint = true;
      renderDoddammaGame(host, { player, lang, unlocked, unlockAndCelebrate });
    });
  }
}

// ============================================================================
// 3. PAATI (San Ramon — Tamil UI, Tough!) — Tappable Tile Scrambles
// ============================================================================

function renderPaatiGame(host, { player, lang, unlocked, unlockAndCelebrate }) {
  const stepIdx = nextLockedIndex(player, unlocked);
  const step = GAME_DATA.paati.steps[stepIdx];
  const st = localUi.paati;
  const built = st.pickedIndices.map((i) => step.scrambled[i]).join("");

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${localized(step.badge, lang)} · ${stepIdx + 1}/${player.word.length}</div>
      <div class="big-emoji">${step.emoji}</div>
      <p class="game-question large-native">${localized(step.clue, lang)}</p>

      <div class="scramble-answer-slots">
        ${step.answer
          .split("")
          .map((_, i) => {
            const ch = built[i] || "";
            return `<button class="ans-slot ${ch ? "filled" : ""}" data-pos="${i}">${ch}</button>`;
          })
          .join("")}
      </div>

      <div class="scramble-pool">
        ${step.scrambled
          .map((ch, idx) => {
            const used = st.pickedIndices.includes(idx);
            return `<button class="tile-btn ${used ? "used" : ""}" data-idx="${idx}" ${used ? "disabled" : ""}>${ch}</button>`;
          })
          .join("")}
      </div>

      ${st.err ? `<div class="error-banner">${st.err}</div>` : ""}

      <div class="conn-actions">
        <button class="btn ghost" id="paatiClear">↺ Clear</button>
        <button class="btn primary" id="paatiCheck" ${built.length !== step.answer.length ? "disabled" : ""}>
          ${t(lang, "submitBtn")}
        </button>
      </div>

      ${
        st.showHint
          ? `<div class="hint-box">💡 ${localized(step.hint, lang)}</div>`
          : `<button class="link-btn" id="paatiHint">💡 ${t(lang, "hintBtn")}</button>`
      }
    </div>
  `;

  const rerender = () => renderPaatiGame(host, { player, lang, unlocked, unlockAndCelebrate });

  host.querySelectorAll(".tile-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.idx);
      if (!st.pickedIndices.includes(idx) && st.pickedIndices.length < step.answer.length) {
        st.pickedIndices.push(idx);
        st.err = "";
        rerender();
      }
    });
  });

  host.querySelectorAll(".ans-slot.filled").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pos = Number(btn.dataset.pos);
      st.pickedIndices.splice(pos, 1);
      st.err = "";
      rerender();
    });
  });

  host.querySelector("#paatiClear").addEventListener("click", () => {
    st.pickedIndices = [];
    st.err = "";
    rerender();
  });

  host.querySelector("#paatiCheck").addEventListener("click", () => {
    if (built === step.answer) {
      st.pickedIndices = [];
      st.showHint = false;
      st.err = "";
      unlockAndCelebrate([stepIdx]);
    } else {
      st.err = t(lang, "tryAgain");
      st.pickedIndices = [];
      rerender();
    }
  });

  const hBtn = host.querySelector("#paatiHint");
  if (hBtn) {
    hBtn.addEventListener("click", () => {
      st.showHint = true;
      rerender();
    });
  }
}

// ============================================================================
// 4. SID — Logic & Mini-Cipher Vault
// ============================================================================

function renderSidGame(host, { player, lang, unlocked, unlockAndCelebrate }) {
  const stepIdx = nextLockedIndex(player, unlocked);
  const step = GAME_DATA.sid.steps[stepIdx];
  const st = localUi.sid;

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${step.badge} · ${stepIdx + 1}/${player.word.length}</div>
      <p class="game-question">${step.prompt}</p>
      <pre class="cipher-display">${step.display}</pre>
      <div class="input-row">
        <input type="text" id="sidInput" class="text-input" placeholder="Enter code..." value="${st.input}" autocomplete="off" />
        <button class="btn primary" id="sidSubmit">${t(lang, "submitBtn")}</button>
      </div>
      ${st.err ? `<div class="error-banner">${st.err}</div>` : ""}
      ${
        st.showHint
          ? `<div class="hint-box">💡 ${step.hint}</div>`
          : `<button class="link-btn" id="sidHint">💡 ${t(lang, "hintBtn")}</button>`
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
      unlockAndCelebrate([stepIdx]);
    } else {
      st.input = input.value;
      st.err = t(lang, "tryAgain");
      renderSidGame(host, { player, lang, unlocked, unlockAndCelebrate });
    }
  };

  input.addEventListener("input", (e) => (st.input = e.target.value));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") check();
  });
  host.querySelector("#sidSubmit").addEventListener("click", check);
  const hBtn = host.querySelector("#sidHint");
  if (hBtn) {
    hBtn.addEventListener("click", () => {
      st.showHint = true;
      renderSidGame(host, { player, lang, unlocked, unlockAndCelebrate });
    });
  }
}

// ============================================================================
// 5. ANI — Visual Rebus Puzzles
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

function renderAniGame(host, { player, lang, unlocked, unlockAndCelebrate }) {
  const stepIdx = nextLockedIndex(player, unlocked);
  const step = GAME_DATA.ani.steps[stepIdx];
  const st = localUi.ani;

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${step.badge} · ${stepIdx + 1}/${player.word.length}</div>
      <p class="game-question">${step.prompt}</p>
      ${renderRebusArt(step)}

      ${
        st.showChoices
          ? `<div class="quiz-options">
              ${step.choices
                .map((c) => `<button class="quiz-opt-btn" data-choice="${c}">${c}</button>`)
                .join("")}
            </div>`
          : `<div class="input-row">
              <input type="text" id="aniInput" class="text-input" placeholder="Type the phrase..." value="${st.input}" autocomplete="off" />
              <button class="btn primary" id="aniSubmit">${t(lang, "submitBtn")}</button>
            </div>`
      }

      ${st.err ? `<div class="error-banner">${st.err}</div>` : ""}

      <div class="helper-links">
        ${
          st.showHint
            ? `<div class="hint-box">💡 ${step.hint}</div>`
            : `<button class="link-btn" id="aniHint">💡 ${t(lang, "hintBtn")}</button>`
        }
        ${
          !st.showChoices
            ? `<button class="link-btn" id="aniChoicesBtn">🎯 Prefer multiple choice?</button>`
            : ""
        }
      </div>
    </div>
  `;

  const rerender = () => renderAniGame(host, { player, lang, unlocked, unlockAndCelebrate });

  const checkPhrase = (raw) => {
    const val = normalizeAnswer(raw);
    if (step.answer.some((a) => normalizeAnswer(a) === val)) {
      st.input = "";
      st.showChoices = false;
      st.showHint = false;
      st.err = "";
      unlockAndCelebrate([stepIdx]);
    } else {
      st.input = raw;
      st.err = t(lang, "tryAgain");
      rerender();
    }
  };

  if (st.showChoices) {
    host.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => checkPhrase(btn.dataset.choice));
    });
  } else {
    const input = host.querySelector("#aniInput");
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    input.addEventListener("input", (e) => (st.input = e.target.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") checkPhrase(input.value);
    });
    host.querySelector("#aniSubmit").addEventListener("click", () => checkPhrase(input.value));
  }

  const hBtn = host.querySelector("#aniHint");
  if (hBtn) hBtn.addEventListener("click", () => { st.showHint = true; rerender(); });
  const cBtn = host.querySelector("#aniChoicesBtn");
  if (cBtn) cBtn.addEventListener("click", () => { st.showChoices = true; st.err = ""; rerender(); });
}

// ============================================================================
// 6 & 7. THATHA (Tamil) & AJJA (Kannada) — Big-Button Picture Trivia
// ============================================================================

function renderQuizGame(host, { player, lang, unlocked, unlockAndCelebrate, questions, uiState }) {
  const stepIdx = nextLockedIndex(player, unlocked);
  const q = questions[stepIdx];

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${stepIdx + 1} / ${player.word.length}</div>
      <div class="big-emoji">${q.emoji}</div>
      <p class="game-question large-native">${localized(q.prompt, lang)}</p>
      <div class="quiz-options">
        ${q.options
          .map(
            (opt) => `
          <button class="quiz-opt-btn big-native ${uiState.wrongOpt === opt.id ? "wrong-shake" : ""}" data-opt="${opt.id}">
            ${localized(opt.label, lang)}
          </button>
        `
          )
          .join("")}
      </div>
      ${uiState.wrongOpt ? `<div class="error-banner">${t(lang, "tryAgain")}</div>` : ""}
    </div>
  `;

  host.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const opt = q.options.find((o) => o.id === btn.dataset.opt);
      if (opt && opt.correct) {
        uiState.wrongOpt = null;
        unlockAndCelebrate([stepIdx]);
      } else {
        uiState.wrongOpt = btn.dataset.opt;
        renderQuizGame(host, { player, lang, unlocked, unlockAndCelebrate, questions, uiState });
      }
    });
  });
}

// ============================================================================
// 8. AJJI (Sirsi — Kannada UI, Easy) — Baby Emoji Card Match
// ============================================================================

function renderAjjiMatchGame(host, { player, lang, unlocked, unlockAndCelebrate }) {
  const stepIdx = nextLockedIndex(player, unlocked);
  const round = GAME_DATA.ajji.rounds[stepIdx];
  const st = localUi.ajji;

  if (st.roundKey !== stepIdx || !st.deck) {
    // 4 cards (2 cheerful pairs) arranged in a clean 2x2 grid — fun, simple, fast!
    const cards = [
      { uid: 0, pairId: round.pairs[0].id, emoji: round.pairs[0].emoji, label: round.pairs[0].label },
      { uid: 1, pairId: round.pairs[1].id, emoji: round.pairs[1].emoji, label: round.pairs[1].label },
      { uid: 2, pairId: round.pairs[1].id, emoji: round.pairs[1].emoji, label: round.pairs[1].label },
      { uid: 3, pairId: round.pairs[0].id, emoji: round.pairs[0].emoji, label: round.pairs[0].label }
    ];
    // Alternate layout per round so positions aren't identical
    if (stepIdx % 2 === 1) {
      [cards[0], cards[1]] = [cards[1], cards[0]];
    }
    st.deck = cards;
    st.roundKey = stepIdx;
    st.flipped = [];
    st.matched = [];
    st.busy = false;
  }

  host.innerHTML = `
    <div class="card game-card">
      <div class="stage-badge">${stepIdx + 1} / ${player.word.length}</div>
      <p class="game-question large-native">${localized(round.title, lang)}</p>
      <div class="match-grid">
        ${st.deck
          .map((card, i) => {
            const isOpen = st.flipped.includes(i) || st.matched.includes(card.pairId);
            const isMatched = st.matched.includes(card.pairId);
            return `
              <button class="match-card ${isOpen ? "open" : ""} ${isMatched ? "matched" : ""}" data-idx="${i}" ${isOpen ? "disabled" : ""}>
                <div class="match-card-inner">
                  <div class="match-front">✨</div>
                  <div class="match-back">
                    <span class="match-emoji">${card.emoji}</span>
                    <span class="match-label">${localized(card.label, lang)}</span>
                  </div>
                </div>
              </button>
            `;
          })
          .join("")}
      </div>
    </div>
  `;

  const rerender = () => renderAjjiMatchGame(host, { player, lang, unlocked, unlockAndCelebrate });

  host.querySelectorAll(".match-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (st.busy) return;
      const idx = Number(btn.dataset.idx);
      if (st.flipped.includes(idx)) return;
      st.flipped.push(idx);
      rerender();

      if (st.flipped.length === 2) {
        const [a, b] = st.flipped;
        if (st.deck[a].pairId === st.deck[b].pairId) {
          st.matched.push(st.deck[a].pairId);
          st.flipped = [];
          playChime("letter");
          if (st.matched.length === round.pairs.length) {
            st.busy = true;
            setTimeout(() => {
              st.roundKey = -1;
              st.busy = false;
              unlockAndCelebrate([stepIdx]);
            }, 500);
          } else {
            rerender();
          }
        } else {
          st.busy = true;
          setTimeout(() => {
            st.flipped = [];
            st.busy = false;
            rerender();
          }, 700);
        }
      }
    });
  });
}
