// ============================================================================
// 60FPS HTML5 CANVAS CINEMATIC PALACE VAULT + SLOW LETTER RESHUFFLE REVEAL
// ============================================================================
// Sequence (~14.5 seconds):
//   0.0s - 2.8s : Swirling golden vortex + trembling ornate palace vault doors
//   2.8s - 5.2s : Palace doors swing wide open + volumetric golden god-rays +
//                 "HOUSE ANI & SID · 14 WEEKS"
//   5.2s - 9.0s : All 14 golden letter tiles appear jumbled and SLOWLY GLIDE
//                 & RESHUFFLE in smooth parabolic arcs right before everyone's
//                 eyes into "MY LITTLE PRINCE" or "LITTLE PRINCESS"!
//   9.0s - 14.5s: Golden flash -> silky slow-motion Ken Burns zoom onto the
//                 smiling Little Prince / Little Princess on the Golden Throne
//                 with foreground golden bokeh + crisp "IT'S A BABY BOY/GIRL"
// ============================================================================

import { playChime } from "./games.js";

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function launchCinematicReveal(overlayRoot, cfg, { onFireConfetti, onComplete }) {
  overlayRoot.innerHTML = `
    <div class="cinematic-overlay" id="cinematicOverlay">
      <canvas id="cinematicCanvas"></canvas>
      <button class="wo-skip-btn" id="skipCinematicBtn">Skip →</button>
    </div>
  `;

  const canvas = overlayRoot.querySelector("#cinematicCanvas");
  const ctx = canvas.getContext("2d");
  let stopped = false;
  let rafId = null;

  const img = new Image();
  img.src = cfg.throneImg;

  let W = window.innerWidth;
  let H = window.innerHeight;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  // Build the 14 letter tile animation descriptors:
  // Start scrambled in a single jumbled arc -> slowly glide & reshuffle into target words!
  const targetLetters = cfg.cipherWords.join("").split("");
  // Map each target index -> where it starts in the scrambled order
  const startSlotByTarget = Array(14).fill(0);
  cfg.scrambleOrder.forEach((origIdx, scrPos) => {
    startSlotByTarget[origIdx] = scrPos;
  });

  // Compute word/col positions for target layout (e.g. ["MY", "LITTLE", "PRINCE"] or ["LITTLE", "PRINCESS"])
  const targetMeta = [];
  let gIdx = 0;
  cfg.cipherWords.forEach((word, wIdx) => {
    for (let c = 0; c < word.length; c++) {
      targetMeta.push({
        idx: gIdx,
        ch: word[c],
        wordIdx: wIdx,
        charInWord: c,
        wordLen: word.length,
        scrSlot: startSlotByTarget[gIdx],
        arcSign: (gIdx % 2 === 0 ? -1 : 1) * (50 + (gIdx % 4) * 26)
      });
      gIdx++;
    }
  });

  const vortexParticles = Array.from({ length: 180 }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: 0.12 + Math.random() * 0.55,
    speed: 0.5 + Math.random() * 1.4,
    size: 1.2 + Math.random() * 2.8,
    alpha: 0.35 + Math.random() * 0.65
  }));

  const burstEmbers = Array.from({ length: 140 }, () => {
    const a = Math.random() * Math.PI * 2;
    const spd = 120 + Math.random() * 480;
    return {
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 60,
      size: 1.5 + Math.random() * 4,
      gold: Math.random() > 0.25
    };
  });

  const bokehOrbs = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vy: 0.03 + Math.random() * 0.06,
    r: 6 + Math.random() * 24,
    alpha: 0.08 + Math.random() * 0.22
  }));

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    overlayRoot.innerHTML = "";
  };

  overlayRoot.querySelector("#skipCinematicBtn").addEventListener("click", () => {
    cleanup();
    playChime("vault_reveal");
    if (onFireConfetti) onFireConfetti();
    if (onComplete) onComplete();
  });

  let cueOpen = false;
  let cueShuffle = false;
  let cueLock = false;
  let cueReveal = false;
  playChime("vault_rumble");

  const startTime = performance.now();
  const TOTAL_SEC = 14.4;

  function drawOrnateDoor(x, y, w, h, crackGlow) {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "#1c1710");
    g.addColorStop(0.5, "#0d0f15");
    g.addColorStop(1, "#261e12");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
    ctx.strokeStyle = "rgba(253, 224, 71, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 26, y + 26, w - 52, h - 52);

    ctx.strokeStyle = "rgba(212, 175, 55, 0.24)";
    ctx.lineWidth = 1.2;
    const rows = 5;
    const cellH = (h - 60) / rows;
    for (let r = 0; r < rows; r++) {
      const cy = y + 30 + r * cellH + cellH / 2;
      const cx = x + w / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - cellH * 0.36);
      ctx.lineTo(cx + w * 0.28, cy);
      ctx.lineTo(cx, cy + cellH * 0.36);
      ctx.lineTo(cx - w * 0.28, cy);
      ctx.closePath();
      ctx.stroke();
    }

    if (crackGlow > 0) {
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 24 * crackGlow;
      ctx.strokeStyle = `rgba(254, 240, 138, ${crackGlow})`;
      ctx.lineWidth = 2 + 5 * crackGlow;
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGodRays(cx, cy, t, intensity) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.14);
    const numRays = 18;
    const maxR = Math.max(W, H) * 0.95;
    for (let i = 0; i < numRays; i++) {
      const a0 = (i / numRays) * Math.PI * 2;
      const a1 = a0 + (Math.PI / numRays) * 0.65;
      const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, maxR);
      rg.addColorStop(0, `rgba(254, 243, 199, ${0.42 * intensity})`);
      rg.addColorStop(0.45, `rgba(212, 175, 55, ${0.16 * intensity})`);
      rg.addColorStop(1, "rgba(212, 175, 55, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGoldTile(x, y, size, ch, glowAmount, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const half = size / 2;
    const r = Math.max(8, size * 0.18);

    ctx.shadowColor = `rgba(253, 224, 71, ${0.45 + glowAmount * 0.5})`;
    ctx.shadowBlur = 14 + glowAmount * 22;

    const grad = ctx.createLinearGradient(-half, -half, half, half);
    grad.addColorStop(0, "#fef9c3");
    grad.addColorStop(0.45, "#facc15");
    grad.addColorStop(1, "#b45309");

    ctx.beginPath();
    ctx.moveTo(-half + r, -half);
    ctx.arcTo(half, -half, half, half, r);
    ctx.arcTo(half, half, -half, half, r);
    ctx.arcTo(-half, half, -half, -half, r);
    ctx.arcTo(-half, -half, half, -half, r);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#fefce8";
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#1c1917";
    ctx.font = `900 ${Math.round(size * 0.56)}px "Oswald", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ch, 0, 2);
    ctx.restore();
  }

  function frame(now) {
    if (stopped) return;
    const elapsed = (now - startTime) / 1000;
    const cx = W / 2;
    const cy = H / 2;

    if (elapsed >= 2.8 && !cueOpen) {
      cueOpen = true;
      playChime("vault_open");
    }
    if (elapsed >= 5.2 && !cueShuffle) {
      cueShuffle = true;
      playChime("letter");
    }
    if (elapsed >= 8.1 && !cueLock) {
      cueLock = true;
      playChime("win");
    }
    if (elapsed >= 9.0 && !cueReveal) {
      cueReveal = true;
      playChime("vault_reveal");
      if (onFireConfetti) onFireConfetti();
    }

    // Background obsidian hall
    const bg = ctx.createRadialGradient(cx, cy * 0.85, 20, cx, cy, Math.max(W, H) * 0.78);
    bg.addColorStop(0, "#241d11");
    bg.addColorStop(0.55, "#0b0d13");
    bg.addColorStop(1, "#030406");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ======================================================================
    // ACT 1 & 2 (0.0s - 5.2s): PALACE DOORS SWING OPEN + HOUSE ANI & SID
    // ======================================================================
    if (elapsed < 5.2) {
      const openProg = elapsed < 2.8 ? 0 : easeInOutCubic(clamp01((elapsed - 2.8) / 2.0));
      const crackGlow = clamp01((elapsed - 0.6) / 2.0);

      if (openProg > 0.01) {
        drawGodRays(cx, cy, elapsed, openProg);
      }

      if (elapsed > 3.1) {
        const textAlpha =
          elapsed < 3.7
            ? easeOutCubic((elapsed - 3.1) / 0.6)
            : elapsed > 4.7
            ? clamp01(1 - (elapsed - 4.7) / 0.45)
            : 1;
        const scale = 0.9 + 0.12 * clamp01((elapsed - 3.1) / 1.8);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.globalAlpha = textAlpha;
        ctx.textAlign = "center";

        ctx.fillStyle = "#d4af37";
        ctx.font = `700 ${Math.min(20, W * 0.025)}px "Oswald", sans-serif`;
        ctx.fillText("14 WEEKS · ALL 9 VAULT TILES UNLOCKED", 0, -48);

        ctx.shadowColor = "rgba(253, 224, 71, 0.7)";
        ctx.shadowBlur = 24;
        ctx.fillStyle = "#fefce8";
        ctx.font = `900 ${Math.min(66, W * 0.072)}px "Cinzel", Georgia, serif`;
        ctx.fillText("HOUSE ANI & SID", 0, 14);

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fde047";
        ctx.font = `700 ${Math.min(21, W * 0.027)}px "Oswald", sans-serif`;
        ctx.fillText("ASSEMBLING THE 14 MAGIC LETTERS…", 0, 62);
        ctx.restore();
      }

      let shakeX = 0;
      let shakeY = 0;
      if (elapsed > 0.8 && elapsed < 2.85) {
        const power = clamp01((elapsed - 0.8) / 2.0) * 9;
        shakeX = (Math.random() - 0.5) * power * 2;
        shakeY = (Math.random() - 0.5) * power * 2;
      }

      const doorHalfW = Math.min(340, W * 0.44);
      const doorH = Math.min(540, H * 0.76);
      const topY = cy - doorH / 2 + shakeY;
      const slideOut = openProg * (W * 0.46);
      const perspScaleX = Math.max(0.18, 1 - openProg * 0.72);

      ctx.save();
      ctx.translate(cx - doorHalfW - slideOut + shakeX, topY);
      ctx.scale(perspScaleX, 1);
      drawOrnateDoor(0, 0, doorHalfW, doorH, crackGlow);
      ctx.restore();

      ctx.save();
      ctx.translate(cx + doorHalfW + slideOut + shakeX, topY);
      ctx.scale(-perspScaleX, 1);
      drawOrnateDoor(0, 0, doorHalfW, doorH, crackGlow);
      ctx.restore();

      if (openProg < 0.35) {
        const sealAlpha = 1 - openProg / 0.35;
        ctx.save();
        ctx.globalAlpha = sealAlpha;
        ctx.translate(cx + shakeX, cy + shakeY);
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fillStyle = "#14110b";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#fde047";
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 18 + crackGlow * 28;
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fef08a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `900 28px "Cinzel", Georgia, serif`;
        ctx.fillText("A & S", 0, 2);
        ctx.restore();
      }

      if (elapsed < 3.0) {
        const pull = clamp01(elapsed / 2.7);
        for (const p of vortexParticles) {
          const r = p.radius * Math.min(W, H) * (1 - pull * 0.78);
          const a = p.angle + elapsed * p.speed * (1 + pull * 2.2);
          ctx.fillStyle = `rgba(253, 224, 71, ${p.alpha * (1 - openProg)})`;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (elapsed >= 2.8) {
        const dt = elapsed - 2.8;
        for (const e of burstEmbers) {
          const ea = clamp01(1 - dt / 2.2);
          ctx.fillStyle = e.gold ? `rgba(253, 224, 71, ${ea})` : `rgba(255, 255, 255, ${ea * 0.85})`;
          ctx.beginPath();
          ctx.arc(cx + e.vx * dt, cy + e.vy * dt + 140 * dt * dt, e.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // ======================================================================
    // ACT 2.5 (5.1s - 9.05s): SLOW MAGICAL RESHUFFLING OF ALL 14 LETTERS!
    // ======================================================================
    if (elapsed >= 5.1 && elapsed < 9.1) {
      const st = elapsed - 5.1; // 0.0 -> 4.0s
      drawGodRays(cx, cy, elapsed, 0.55);

      const tileSize = Math.min(58, Math.max(34, (W - 90) / 12));
      const gap = Math.round(tileSize * 0.16);
      const step = tileSize + gap;

      // Subtitle above tiles
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#fde047";
      ctx.font = `700 ${Math.min(22, W * 0.026)}px "Oswald", sans-serif`;
      const headerTxt = st < 2.8 ? "THE 14 MAGIC LETTERS ARE REASSEMBLING…" : "THE ROYAL SECRET IS UNLOCKED!";
      ctx.fillText(headerTxt, cx, Math.max(56, cy - 210));
      ctx.restore();

      // Starting layout: 2 tidy jumbled rows of 7 tiles
      // Target layout: stacked word rows (e.g. "MY" + "LITTLE" + "PRINCE" or "LITTLE" + "PRINCESS")
      const numWords = cfg.cipherWords.length;
      const rowHeight = tileSize + 18;
      const totalTargetH = numWords * rowHeight;

      for (const item of targetMeta) {
        // Start pos (2 jumbled rows of 7)
        const sRow = Math.floor(item.scrSlot / 7);
        const sCol = item.scrSlot % 7;
        const sx = cx + (sCol - 3) * step;
        const sy = cy + (sRow - 0.5) * (tileSize + 24);

        // Target pos (organized by word rows!)
        const tx = cx + (item.charInWord - (item.wordLen - 1) / 2) * step;
        const ty = cy - totalTargetH / 2 + item.wordIdx * rowHeight + tileSize / 2 + 10;

        // Staggered slow reshuffle between st=0.45s and st=3.05s!
        const tileDelay = 0.35 + item.idx * 0.095;
        const rawT = clamp01((st - tileDelay) / 1.45);
        const p = easeInOutCubic(rawT);

        // Smooth parabolic arc while reshuffling so letters visibly weave across each other
        const arcLift = Math.sin(p * Math.PI) * item.arcSign;
        const curX = sx + (tx - sx) * p;
        const curY = sy + (ty - sy) * p + arcLift;

        // Subtle celebratory lock pulse once settled
        const settledPulse = rawT >= 1 ? 1 + Math.sin(st * 8) * 0.04 : 1 + Math.sin(p * Math.PI) * 0.14;
        drawGoldTile(curX, curY, tileSize, item.ch, rawT, settledPulse);
      }
    }

    // ======================================================================
    // ACT 3 (8.95s - 14.4s): SLOW-MOTION KEN BURNS GOLDEN THRONE REVEAL!
    // ======================================================================
    if (elapsed >= 8.95) {
      const rt = elapsed - 8.95;
      const revealEase = easeOutCubic(clamp01(rt / 1.3));

      drawGodRays(cx, cy * 0.88, elapsed, 0.75 * revealEase);

      const cardH = Math.min(H * 0.58, 490);
      const cardW = cardH * 0.75;
      const cardX = cx - cardW / 2;
      const cardY = Math.max(44, cy - cardH / 2 - 52);

      ctx.save();
      ctx.shadowColor = "rgba(212, 175, 55, 0.75)";
      ctx.shadowBlur = 45;

      ctx.beginPath();
      ctx.moveTo(cardX, cardY + cardH);
      ctx.lineTo(cardX, cardY + cardW * 0.45);
      ctx.quadraticCurveTo(cardX, cardY, cx, cardY);
      ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + cardW * 0.45);
      ctx.lineTo(cardX + cardW, cardY + cardH);
      ctx.closePath();

      ctx.save();
      ctx.clip();
      ctx.globalAlpha = revealEase;

      if (img.complete && img.naturalWidth > 0) {
        const zoom = 1.24 - 0.22 * easeOutCubic(clamp01(rt / 5.0));
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = cardW / cardH;
        let dw, dh;
        if (imgAspect > boxAspect) {
          dh = cardH * zoom;
          dw = dh * imgAspect;
        } else {
          dw = cardW * zoom;
          dh = dw / imgAspect;
        }
        ctx.drawImage(img, cx - dw / 2, cardY + cardH / 2 - dh / 2, dw, dh);
      }

      const sheenX = ((rt * 0.55) % 2.2) - 0.6;
      const sheenGrad = ctx.createLinearGradient(
        cardX + sheenX * cardW,
        cardY,
        cardX + (sheenX + 0.35) * cardW,
        cardY + cardH
      );
      sheenGrad.addColorStop(0, "rgba(255,255,255,0)");
      sheenGrad.addColorStop(0.5, "rgba(254, 240, 138, 0.28)");
      sheenGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();

      ctx.lineWidth = 5;
      ctx.strokeStyle = "#fde047";
      ctx.stroke();
      ctx.restore();

      for (const b of bokehOrbs) {
        const bx = b.x * W;
        const by = (((b.y - rt * b.vy) % 1) + 1) % 1 * H;
        const bgGrad = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
        bgGrad.addColorStop(0, `rgba(254, 240, 138, ${b.alpha * revealEase})`);
        bgGrad.addColorStop(1, "rgba(212, 175, 55, 0)");
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clean English-only Royal Title Reveal!
      if (rt > 0.6) {
        const titleAlpha = easeOutCubic(clamp01((rt - 0.6) / 0.85));
        const slideY = (1 - titleAlpha) * 22;
        const baseY = cardY + cardH + 56 + slideY;

        ctx.save();
        ctx.globalAlpha = titleAlpha;
        ctx.textAlign = "center";

        ctx.fillStyle = "#d4af37";
        ctx.font = `700 ${Math.min(22, W * 0.026)}px "Oswald", sans-serif`;
        ctx.fillText(cfg.banner.en, cx, baseY - 12);

        ctx.shadowColor = "rgba(212, 175, 55, 0.65)";
        ctx.shadowBlur = 24;
        ctx.fillStyle = "#fefce8";
        ctx.font = `900 ${Math.min(58, W * 0.068)}px "Cinzel", Georgia, serif`;
        ctx.fillText(cfg.displayTitle, cx, baseY + 42);

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fef08a";
        ctx.font = `600 ${Math.min(18, W * 0.022)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(cfg.subtitle.en, cx, baseY + 76);
        ctx.restore();
      }
    }

    // Golden transition flash right at 9.0s (between reshuffle lock & throne zoom!)
    if (elapsed > 8.75 && elapsed < 9.75) {
      const flashAlpha =
        elapsed < 9.0
          ? clamp01((elapsed - 8.75) / 0.25)
          : clamp01(1 - (elapsed - 9.0) / 0.75);
      ctx.fillStyle = `rgba(254, 249, 195, ${flashAlpha * 0.92})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (elapsed >= TOTAL_SEC) {
      cleanup();
      if (onComplete) onComplete();
      return;
    }

    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);
  return cleanup;
}
