// ============================================================================
// 9-PLAYER 3x3 ROYAL VAULT + 9-WORD SECRET PROPHECY + DUAL 14-LETTER CIPHER
// ============================================================================
//
// 9-Word Royal Prophecy (100% IDENTICAL for both Boy & Girl — ZERO spoilers!):
//   [0] NINE    (Rev Aunty)
//   [1] LOVING  (Doddappa)
//   [2] HEARTS  (Doddamma)
//   [3] ACROSS  (Paati)
//   [4] THE     (Thatha)
//   [5] PLANET  (Sid)
//   [6] SMILE   (Ani)
//   [7] FOR     (Ajja)
//   [8] ROYALTY (Ajji)
//
// Both MY LITTLE PRINCE (14 letters) and LITTLE PRINCESS (14 letters) extract
// 14 distinct golden letters covering EVERY ONE of the 9 players' words!
// ============================================================================

export const PLAYERS = [
  {
    id: "ajja",
    name: "Ajja",
    realName: "Ajja",
    city: "Sirsi",
    defaultLang: "kn",
    tier: "fun",
    avatar: "🎩",
    avatarImg: "./assets/avatars/ajja.jpg",
    color: "#EA580C",
    softBg: "#FFF7ED",
    word: "FOR",
    wordIdx: 7,
    totalSteps: 7,
    gameType: "kannada_mix"
  },
  {
    id: "ajji",
    name: "Ajji",
    realName: "Ajji",
    city: "Sirsi",
    defaultLang: "kn",
    tier: "fun",
    avatar: "🌺",
    avatarImg: "./assets/avatars/ajji.jpg",
    color: "#0D9488",
    softBg: "#F0FDFA",
    word: "ROYALTY",
    wordIdx: 8,
    totalSteps: 7,
    gameType: "kannada_mix"
  },
  {
    id: "thatha",
    name: "Thatha",
    realName: "Thatha",
    city: "Coimbatore",
    defaultLang: "ta",
    tier: "fun",
    avatar: "🌟",
    avatarImg: "./assets/avatars/thatha.jpg?v=2",
    color: "#059669",
    softBg: "#ECFDF5",
    word: "THE",
    wordIdx: 4,
    totalSteps: 10,
    gameType: "tamil_songs"
  },
  {
    id: "paati",
    name: "Paati",
    realName: "Paati",
    city: "Coimbatore",
    defaultLang: "ta",
    tier: "tough",
    avatar: "🪷",
    avatarImg: "./assets/avatars/paati.jpg",
    color: "#D97706",
    softBg: "#FFFBEB",
    word: "ACROSS",
    wordIdx: 3,
    totalSteps: 10,
    gameType: "tamil_proverbs"
  },
  {
    id: "doddamma",
    name: "Doddamma",
    realName: "Anu",
    city: "Dubai",
    defaultLang: "en",
    tier: "tough",
    avatar: "💎",
    avatarImg: "./assets/avatars/doddamma.jpg",
    color: "#BE185D",
    softBg: "#FDF2F8",
    word: "HEARTS",
    wordIdx: 2,
    totalSteps: 3,
    gameType: "baby_gauntlet"
  },
  {
    id: "doddappa",
    name: "Doddappa",
    realName: "Harish",
    city: "Dubai",
    defaultLang: "en",
    tier: "tough",
    avatar: "🕶️",
    avatarImg: "./assets/avatars/doddappa.jpg",
    color: "#4F46E5",
    softBg: "#EEF2FF",
    word: "LOVING",
    wordIdx: 1,
    totalSteps: 3,
    gameType: "baby_gauntlet"
  },
  {
    id: "sid",
    name: "Appa",
    realName: "Appa",
    city: "San Ramon",
    defaultLang: "en",
    tier: "tough",
    avatar: "SID_SUIT_SVG",
    avatarImg: "./assets/avatars/appa.jpg?v=2",
    color: "#0F766E",
    softBg: "#F0FDFA",
    word: "PLANET",
    wordIdx: 5,
    totalSteps: 5,
    gameType: "logic_cipher"
  },
  {
    id: "ani",
    name: "Mommy",
    realName: "Mommy",
    city: "San Ramon",
    defaultLang: "en",
    tier: "tough",
    avatar: "💃",
    avatarImg: "./assets/avatars/mommy.jpg",
    color: "#9F1239",
    softBg: "#FFF1F2",
    word: "SMILE",
    wordIdx: 6,
    totalSteps: 5,
    gameType: "rebus"
  },
  {
    id: "revati",
    name: "Rev Aunty",
    realName: "Revati",
    city: "Manchester",
    defaultLang: "en",
    tier: "tough",
    avatar: "🦋",
    avatarImg: "./assets/avatars/revati.jpg",
    color: "#7C3AED",
    softBg: "#F5F3FF",
    word: "NINE",
    wordIdx: 0,
    totalSteps: 3,
    gameType: "baby_gauntlet"
  }
];

export const PROPHECY_PLAYERS = [...PLAYERS].sort((a, b) => a.wordIdx - b.wordIdx);

export const PLAYER_BY_ID = Object.fromEntries(PLAYERS.map((p) => [p.id, p]));

export function revealedLetterCount(player, completedCount) {
  if (!player) return 0;
  if (completedCount >= player.totalSteps) return player.word.length;
  return Math.floor((completedCount / player.totalSteps) * player.word.length);
}

// Crisp standing guy with glasses & tailored suit SVG for Sid
export const SID_SUIT_SVG = `<svg class="custom-avatar-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Sid in suit and glasses">
  <circle cx="32" cy="17" r="10.5" fill="#D4956A"/>
  <path d="M21.5 16C21.5 9.5 26 6 32 6C38 6 42.5 9.5 42.5 16C40.5 12.5 36.8 11 32 11C27.2 11 23.5 12.5 21.5 16Z" fill="#1E293B"/>
  <rect x="23.5" y="15" width="7.2" height="5" rx="1.6" stroke="#0F172A" stroke-width="1.8" fill="#E2E8F0" fill-opacity="0.35"/>
  <rect x="33.3" y="15" width="7.2" height="5" rx="1.6" stroke="#0F172A" stroke-width="1.8" fill="#E2E8F0" fill-opacity="0.35"/>
  <line x1="30.7" y1="17.2" x2="33.3" y2="17.2" stroke="#0F172A" stroke-width="1.8"/>
  <path d="M29 23.2C30.4 24.4 33.6 24.4 35 23.2" stroke="#7C2D12" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M19 32C19 28.5 23.5 27 32 27C40.5 27 45 28.5 45 32L47 49H17L19 32Z" fill="#0F172A"/>
  <path d="M27.5 27.5L32 39L36.5 27.5Z" fill="#F8FAFC"/>
  <path d="M30.8 29L33.2 29L34 38.5L32 42L30 38.5L30.8 29Z" fill="#D97706"/>
  <rect x="21" y="48.5" width="9" height="12.5" rx="2.5" fill="#1E293B"/>
  <rect x="34" y="48.5" width="9" height="12.5" rx="2.5" fill="#1E293B"/>
</svg>`;

export function renderAvatarHtml(player, sizeClass = "") {
  if (!player) return "";
  if (player.avatarImg) {
    return `<span class="avatar-img-wrap ${sizeClass}"><img src="${player.avatarImg}" alt="${player.name}" /></span>`;
  }
  if (player.avatar === "SID_SUIT_SVG") {
    return `<span class="avatar-svg-wrap ${sizeClass}">${SID_SUIT_SVG}</span>`;
  }
  return `<span class="avatar-emoji-wrap ${sizeClass}">${player.avatar}</span>`;
}

export function renderAvatarText(player) {
  if (!player) return "";
  return player.avatar === "SID_SUIT_SVG" ? "🕴️" : player.avatar;
}

// Reusable 2-step full-body Pixar dancer metadata (sprinkled across the whole app!)
export const DANCER_META = {
  ajja: { imgA: "./assets/dancers/ajja.jpg", imgB: "./assets/dancers/ajja_b.jpg", groove: "groove-bhangra", cheer: "Hurray!" },
  ajji: { imgA: "./assets/dancers/ajji.jpg", imgB: "./assets/dancers/ajji_b.jpg", groove: "groove-sway", cheer: "Blessed!" },
  thatha: { imgA: "./assets/dancers/thatha.jpg", imgB: "./assets/dancers/thatha_b.jpg", groove: "groove-disco", cheer: "Woohoo!" },
  paati: { imgA: "./assets/dancers/paati.jpg", imgB: "./assets/dancers/paati_b.jpg", groove: "groove-sway", cheer: "So happy!" },
  doddamma: { imgA: "./assets/dancers/doddamma.jpg", imgB: "./assets/dancers/doddamma_b.jpg", groove: "groove-hop", cheer: "Yay!!" },
  doddappa: { imgA: "./assets/dancers/doddappa.jpg", imgB: "./assets/dancers/doddappa_b.jpg", groove: "groove-bhangra", cheer: "Let's go!" },
  sid: { imgA: "./assets/dancers/appa.jpg", imgB: "./assets/dancers/appa_b.jpg", groove: "groove-hop", cheer: "We did it!" },
  ani: { imgA: "./assets/dancers/mommy.jpg?v=2", imgB: "./assets/dancers/mommy_b.jpg?v=2", groove: "groove-disco", cheer: "Love you!" },
  revati: { imgA: "./assets/dancers/revati.jpg", imgB: "./assets/dancers/revati_b.jpg", groove: "groove-bhangra", cheer: "Party time!" }
};

export const SITTING_IMG = {
  ajja: "./assets/sitting/ajja.jpg",
  ajji: "./assets/sitting/ajji.jpg",
  thatha: "./assets/sitting/thatha.jpg",
  paati: "./assets/sitting/paati.jpg",
  doddamma: "./assets/sitting/doddamma.jpg",
  doddappa: "./assets/sitting/doddappa.jpg",
  sid: "./assets/sitting/appa.jpg",
  ani: "./assets/sitting/mommy.jpg",
  revati: "./assets/sitting/revati.jpg"
};

export function renderMiniDancerHtml(playerId, { size = "sm", delayMs = 0, bubble = "" } = {}) {
  const m = DANCER_META[playerId] || DANCER_META.sid;
  const p = PLAYER_BY_ID[playerId] || PLAYERS[0];
  return `
    <div class="mini-dancer-wrap size-${size}" style="--delay:${delayMs}ms">
      ${bubble ? `<span class="speech-bubble gold dancer-bubble">${bubble}</span>` : ""}
      <div class="pixar-dancer-frame mini-${size} ${m.groove}">
        <img src="${m.imgA}" alt="${p.name} dancing" class="pixar-dancer-img step-a" />
        <img src="${m.imgB}" alt="${p.name} dancing step 2" class="pixar-dancer-img step-b" />
      </div>
    </div>
  `;
}

// ============================================================================
// DUAL 14-LETTER CIPHER PATHS (Extracted from the 9-Word Prophecy!)
// ============================================================================
// Every entry is { w: wordIdx (0..8), i: charIdx, ch: letter }
// ============================================================================

export const REVEAL_PATHS = {
  alpha: {
    gender: "boy",
    displayTitle: "LITTLE PRINCE",
    cipherWords: ["MY", "LITTLE", "PRINCE"],
    throneImg: "./assets/little-prince-throne.jpg",
    videoUrl: "./assets/reveal-boy.mp4",
    // Exact coordinates in target order: M Y L I T T L E P R I N C E
    goldenPositions: [
      { w: 6, i: 1, ch: "M" },
      { w: 8, i: 2, ch: "Y" },
      { w: 1, i: 0, ch: "L" },
      { w: 0, i: 1, ch: "I" },
      { w: 2, i: 4, ch: "T" },
      { w: 4, i: 0, ch: "T" },
      { w: 5, i: 1, ch: "L" },
      { w: 0, i: 3, ch: "E" },
      { w: 5, i: 0, ch: "P" },
      { w: 7, i: 2, ch: "R" },
      { w: 1, i: 3, ch: "I" },
      { w: 0, i: 0, ch: "N" },
      { w: 3, i: 1, ch: "C" },
      { w: 2, i: 1, ch: "E" }
    ],
    scrambleOrder: [8, 2, 11, 5, 13, 0, 9, 3, 12, 6, 1, 10, 4, 7],
    theme: {
      primary: "#047857",
      secondary: "#D4AF37",
      bgGradient: "radial-gradient(circle at 50% 25%, #27221A 0%, #0D0F14 65%, #050608 100%)",
      confettiColors: ["#FDE047", "#D4AF37", "#F59E0B", "#FFFFFF", "#FEF3C7"]
    },
    banner: {
      en: "IT'S A BABY BOY",
      ta: "ஆண் குழந்தை பிறக்கப் போகிறது",
      kn: "ಗಂಡು ಮಗು ಬರುತ್ತಿದೆ"
    },
    subtitle: {
      en: "All Hail Sid & Ani's Little Prince",
      ta: "வரவேற்கிறோம், சித் & அனியின் குட்டி இளவரசனே",
      kn: "ಸ್ವಾಗತ, ಸಿದ್ & ಅನಿಯ ಪುಟ್ಟ ರಾಜಕುಮಾರನೇ"
    }
  },
  omega: {
    gender: "girl",
    displayTitle: "LITTLE PRINCESS",
    cipherWords: ["LITTLE", "PRINCESS"],
    throneImg: "./assets/little-princess-throne.jpg",
    videoUrl: "./assets/reveal-girl.mp4",
    // Exact coordinates in target order: L I T T L E P R I N C E S S
    goldenPositions: [
      { w: 1, i: 0, ch: "L" },
      { w: 0, i: 1, ch: "I" },
      { w: 2, i: 4, ch: "T" },
      { w: 4, i: 0, ch: "T" },
      { w: 8, i: 4, ch: "L" },
      { w: 0, i: 3, ch: "E" },
      { w: 5, i: 0, ch: "P" },
      { w: 7, i: 2, ch: "R" },
      { w: 1, i: 3, ch: "I" },
      { w: 0, i: 0, ch: "N" },
      { w: 3, i: 1, ch: "C" },
      { w: 2, i: 1, ch: "E" },
      { w: 2, i: 5, ch: "S" },
      { w: 6, i: 0, ch: "S" }
    ],
    scrambleOrder: [6, 0, 9, 3, 11, 12, 7, 1, 10, 4, 13, 8, 2, 5],
    theme: {
      primary: "#6D28D9",
      secondary: "#D4AF37",
      bgGradient: "radial-gradient(circle at 50% 25%, #271E1A 0%, #0D0F14 65%, #050608 100%)",
      confettiColors: ["#FDE047", "#D4AF37", "#F59E0B", "#FFFFFF", "#FEF3C7"]
    },
    banner: {
      en: "IT'S A BABY GIRL",
      ta: "பெண் குழந்தை பிறக்கப் போகிறது",
      kn: "ಹೆಣ್ಣು ಮಗು ಬರುತ್ತಿದೆ"
    },
    subtitle: {
      en: "All Hail Sid & Ani's Little Princess",
      ta: "வரவேற்கிறோம், சித் & அனியின் குட்டி இளவரசியே",
      kn: "ಸ್ವಾಗತ, ಸಿದ್ & ಅನಿಯ ಪುಟ್ಟ ರಾಜಕುಮಾರಿಯೇ"
    }
  }
};

// ============================================================================
// ALL 9 PLAYER MINI-GAME DATA SETS
// ============================================================================

export const GAME_DATA = {
  // 1. DODDAPPA (Harish) — 3-Stage Baby Gauntlet: Wordle + Clever Connections + Open Word Ladder
  doddappa: {
    wordle: {
      target: "STORK",
      hint: "In classic fairy tales, this tall white bird delivers newborn babies! (Starts with S, ends with K)"
    },
    connections: {
      order: [
        "KID", "CRIB", "STAR", "ROCKER",
        "JOEY", "CRADLE", "SWING", "CUB",
        "ROCK", "MOBILE", "FAWN", "BOUGH"
      ],
      groups: [
        {
          id: "d1",
          title: "Baby Animal Names",
          color: "#047857",
          bg: "#ECFDF5",
          words: ["KID", "CUB", "JOEY", "FAWN"]
        },
        {
          id: "d2",
          title: "Nursery Gear & Furniture",
          color: "#B45309",
          bg: "#FEF3C7",
          words: ["CRIB", "SWING", "MOBILE", "ROCKER"]
        },
        {
          id: "d3",
          title: "Classic Lullaby Words",
          color: "#6D28D9",
          bg: "#F5F3FF",
          words: ["STAR", "CRADLE", "BOUGH", "ROCK"]
        }
      ]
    },
    ladder: {
      start: "BABY",
      end: "LOVE",
      prompt: "Transform BABY into LOVE! Change ONE letter at a time using any valid 4-letter English words — take as many steps as you need!",
      hintPath: "One possible path: BABY → BABE → BARE → BORE → LORE → LOVE"
    }
  },

  // 2. DODDAMMA (Anu) — 3-Stage Baby Gauntlet (Different Words!)
  doddamma: {
    wordle: {
      target: "CHILD",
      hint: "A precious little one growing up fast — rhymes with WILD!"
    },
    connections: {
      order: [
        "CRY", "BANANA", "COOS", "SUGAR",
        "PEAS", "NAPS", "FUR", "PUREE",
        "GIGGLES", "WATER", "CEREAL", "CRAWLS"
      ],
      groups: [
        {
          id: "a1",
          title: "Words Before 'BABY'",
          color: "#6D28D9",
          bg: "#F5F3FF",
          words: ["CRY", "FUR", "SUGAR", "WATER"]
        },
        {
          id: "a2",
          title: "Baby's First Foods",
          color: "#047857",
          bg: "#ECFDF5",
          words: ["BANANA", "PUREE", "PEAS", "CEREAL"]
        },
        {
          id: "a3",
          title: "Things a Baby Does",
          color: "#B45309",
          bg: "#FEF3C7",
          words: ["COOS", "CRAWLS", "GIGGLES", "NAPS"]
        }
      ]
    },
    ladder: {
      start: "CRIB",
      end: "GROW",
      prompt: "Transform CRIB into GROW! Change ONE letter at a time using any valid 4-letter English words — take as many steps as you need!",
      hintPath: "One possible path: CRIB → CRAB → CRAW → CROW → GROW"
    }
  },

  // 3. REV AUNTY (Revati) — 3-Stage Baby Gauntlet (Different Words!)
  revati: {
    wordle: {
      target: "BIRTH",
      hint: "The unforgettable day a newborn enters the world! (Starts with B, ends with H)"
    },
    connections: {
      order: [
        "DUCK", "PUMPKIN", "SHOWER", "TOWEL",
        "PEANUT", "STEPS", "BUBBLE", "BUG",
        "BOOM", "LOTION", "MUFFIN", "SITTER"
      ],
      groups: [
        {
          id: "r1",
          title: "Baby Bath Time",
          color: "#047857",
          bg: "#ECFDF5",
          words: ["DUCK", "BUBBLE", "TOWEL", "LOTION"]
        },
        {
          id: "r2",
          title: "Sweet Baby Pet Names",
          color: "#B45309",
          bg: "#FEF3C7",
          words: ["PUMPKIN", "PEANUT", "MUFFIN", "BUG"]
        },
        {
          id: "r3",
          title: "Words After 'BABY'",
          color: "#6D28D9",
          bg: "#F5F3FF",
          words: ["SHOWER", "BOOM", "SITTER", "STEPS"]
        }
      ]
    },
    ladder: {
      start: "COLD",
      end: "WARM",
      prompt: "Warm up the baby's milk bottle! Transform COLD into WARM by changing ONE letter at a time — take as many valid 4-letter steps as you need!",
      hintPath: "One possible path: COLD → CORD → WORD → WORM → WARM"
    }
  },

  // 4. PAATI — 10 Visual Tamil Proverb Rebus Puzzles (பழமொழிகள்) + Voice Mic + Tap Cards
  paati: {
    proverbs: [
      {
        visual: "💧 + 💧 + 💧  ➔  🌊",
        sub: { en: "Tiny drops become a flood", ta: "படத்தைப் பார்த்து பழமொழியைக் கண்டுபிடியுங்கள்!" },
        answer: "சிறுதுளி பெருவெள்ளம்",
        keywords: ["சிறுதுளி", "பெருவெள்ளம்", "siruthuli", "peruvellam"],
        options: [
          "சிறுதுளி பெருவெள்ளம்",
          "ஆழம் தெரியாமல் காலை விடாதே",
          "நெருப்பில்லாமல் புகையாது"
        ]
      },
      {
        visual: "🔥 ❌  ➔  💨 ❌",
        sub: { en: "No fire, no smoke", ta: "இந்தப் படப் புதிர் எந்தப் பழமொழியைக் குறிக்கிறது?" },
        answer: "நெருப்பில்லாமல் புகையாது",
        keywords: ["நெருப்பில்லாமல்", "புகையாது", "neruppu", "pugaiyathu"],
        options: [
          "காற்றுள்ள போதே தூற்றிக்கொள்",
          "நெருப்பில்லாமல் புகையாது",
          "குரைக்கிற நாய் கடிக்காது"
        ]
      },
      {
        visual: "🐘  +  👣 ⤵️",
        sub: { en: "Even the mightiest can slip", ta: "படத்தை வைத்து தமிழ் பழமொழியைச் சொல்லுங்கள்!" },
        answer: "யானைக்கும் அடி சறுக்கும்",
        keywords: ["யானைக்கும்", "சறுக்கும்", "yaanai", "sarukkum"],
        options: [
          "யானைக்கும் அடி சறுக்கும்",
          "ஆனை வரும் பின்னே மணியோசை வரும் முன்னே",
          "பூனை கண்ணை மூடிக்கொண்டால்"
        ]
      },
      {
        visual: "🌬️ 🌾  ➔  🧺 ⏰",
        sub: { en: "Act while the wind blows", ta: "சரியான பழமொழியைத் தேர்ந்தெடுங்கள்!" },
        answer: "காற்றுள்ள போதே தூற்றிக்கொள்",
        keywords: ["காற்றுள்ள", "தூற்றிக்கொள்", "kaatru", "thootri"],
        options: [
          "சிறுதுளி பெருவெள்ளம்",
          "பொறுத்தார் பூமி ஆள்வார்",
          "காற்றுள்ள போதே தூற்றிக்கொள்"
        ]
      },
      {
        visual: "🐢 ⏳  ➔  🌍 👑",
        sub: { en: "Patience rules the world", ta: "படத்தைப் பார்த்து பழமொழியைக் கண்டுபிடியுங்கள்!" },
        answer: "பொறுத்தார் பூமி ஆள்வார்",
        keywords: ["பொறுத்தார்", "பூமி", "poruthar", "bhoomi"],
        options: [
          "பொறுத்தார் பூமி ஆள்வார்",
          "ஒரு கை தட்டினால் ஓசை எழாது",
          "அளவுக்கு மிஞ்சினால் அமுதமும் நஞ்சு"
        ]
      },
      {
        visual: "✋ ❌ 🔊  |  ✋ + ✋ ➔ 👏",
        sub: { en: "It takes two hands to clap", ta: "இந்தப் படப் புதிருக்கான பழமொழி எது?" },
        answer: "ஒரு கை தட்டினால் ஓசை எழாது",
        keywords: ["ஒரு கை", "ஓசை", "oru kai", "osai"],
        options: [
          "ஒரு பானை சோற்றுக்கு ஒரு சோறு பதம்",
          "ஒரு கை தட்டினால் ஓசை எழாது",
          "யானைக்கும் அடி சறுக்கும்"
        ]
      },
      {
        visual: "🍲  ➔  1️⃣ 🍚 ✅",
        sub: { en: "One grain tests the whole pot", ta: "சமையல் பழமொழியைக் கண்டுபிடியுங்கள்!" },
        answer: "ஒரு பானை சோற்றுக்கு ஒரு சோறு பதம்",
        keywords: ["ஒரு பானை", "சோறு", "paanai", "soru"],
        options: [
          "ஒரு பானை சோற்றுக்கு ஒரு சோறு பதம்",
          "உப்பிட்டவரை உள்ளளவும் நினை",
          "அளவுக்கு மிஞ்சினால் அமுதமும் நஞ்சு"
        ]
      },
      {
        visual: "🍯 ⬆️⬆️  ➔  ☠️",
        sub: { en: "Too much nectar turns to poison", ta: "படப் புதிரைக் கண்டுபிடியுங்கள்!" },
        answer: "அளவுக்கு மிஞ்சினால் அமுதமும் நஞ்சு",
        keywords: ["அளவுக்கு", "அமுதமும்", "நஞ்சு", "alavukku", "amudham"],
        options: [
          "நெருப்பில்லாமல் புகையாது",
          "அளவுக்கு மிஞ்சினால் அமுதமும் நஞ்சு",
          "சிறுதுளி பெருவெள்ளம்"
        ]
      },
      {
        visual: "🐱 👀 ❌  ➔  🌍 🌑 ?",
        sub: { en: "Cat closes its eyes — does the world go dark?", ta: "இந்த வேடிக்கை பழமொழி எது?" },
        answer: "பூனை கண்ணை மூடிக்கொண்டால் உலகம் இருண்டு விடுமா?",
        keywords: ["பூனை", "இருண்டு", "poonai", "irundu"],
        options: [
          "பூனை கண்ணை மூடிக்கொண்டால் உலகம் இருண்டு விடுமா?",
          "குரைக்கிற நாய் கடிக்காது",
          "யானைக்கும் அடி சறுக்கும்"
        ]
      },
      {
        visual: "🐕 📢 🔊  ➔  🦷 ❌",
        sub: { en: "All bark, no bite", ta: "கடைசிப் பழமொழி!" },
        answer: "குரைக்கிற நாய் கடிக்காது",
        keywords: ["குரைக்கிற", "நாய்", "கடிக்காது", "naai", "kadikkathu"],
        options: [
          "காற்றுள்ள போதே தூற்றிக்கொள்",
          "பொறுத்தார் பூமி ஆள்வார்",
          "குரைக்கிற நாய் கடிக்காது"
        ]
      }
    ]
  },

  // 5. THATHA — 10 Classic Tamil Cinema Lyric Trivia Questions (SPB & TMS Mix!)
  thatha: {
    questions: [
      {
        lyricTa: "“காதலின் தீபம் ஒன்று, ஏற்றினாளே என் நெஞ்சில்…”",
        lyricEn: "Kadhalin Deepam Ondru — (SPB Classic)",
        prompt: {
          en: "Who is the HERO of this classic movie (Thambikku Entha Ooru)?",
          ta: "இந்தப் புகழ்பெற்ற பாடல் இடம்பெற்ற படத்தில் நடித்த கதாநாயகன் (Hero) யார்?"
        },
        options: [
          { id: "a", label: { en: "Rajinikanth", ta: "ரஜினிகாந்த் (Rajinikanth)" }, correct: true },
          { id: "b", label: { en: "Kamal Haasan", ta: "கமல்ஹாசன் (Kamal Haasan)" }, correct: false },
          { id: "c", label: { en: "Mohan", ta: "மோகன் (Mohan)" }, correct: false }
        ]
      },
      {
        lyricTa: "“நான் ஆணையிட்டால், அது நடந்துவிட்டால்…”",
        lyricEn: "Naan Aanaiyittal — (Enga Veettu Pillai)",
        prompt: {
          en: "Who SANG this legendary evergreen MGR song?",
          ta: "எம்.ஜி.ஆர் நடித்த இந்தப் புகழ்பெற்ற பாடலைப் பாடியவர் யார்?"
        },
        options: [
          { id: "a", label: { en: "S.P. Balasubrahmanyam (SPB)", ta: "எஸ்.பி. பாலசுப்பிரமணியம் (SPB)" }, correct: false },
          { id: "b", label: { en: "T.M. Soundararajan (TMS)", ta: "டி.எம். சௌந்தரராஜன் (TMS)" }, correct: true },
          { id: "c", label: { en: "K.J. Yesudas", ta: "கே.ஜே. யேசுதாஸ் (Yesudas)" }, correct: false }
        ]
      },
      {
        lyricTa: "“இளைய நிலா பொழிகிறதே, இதயம் வரை நனைகிறதே…”",
        lyricEn: "Ilayaa Nilaa Pozhigirathe — (SPB & Ilaiyaraaja)",
        prompt: {
          en: "Who is the HERO holding the guitar in this classic song?",
          ta: "இந்தப் பாடலில் கிட்டார் வாசித்து நடித்த கதாநாயகன் (Hero) யார்?"
        },
        options: [
          { id: "a", label: { en: "Mohan", ta: "மோகன் (Mohan)" }, correct: true },
          { id: "b", label: { en: "Sivakumar", ta: "சிவகுமார் (Sivakumar)" }, correct: false },
          { id: "c", label: { en: "Vijayakanth", ta: "விஜயகாந்த் (Vijayakanth)" }, correct: false }
        ]
      },
      {
        lyricTa: "“போனால் போகட்டும் போடா, இந்த பூமியில் நிலையாய் வாழ்ந்தவர் யாரடா…”",
        lyricEn: "Ponaal Pogattum Poda — (TMS Classic)",
        prompt: {
          en: "Which legendary actor is the HERO in this immortal TMS song?",
          ta: "டி.எம்.எஸ் பாடிய இந்த அழியாத பாடலில் நடித்த மகா நடிகர் யார்?"
        },
        options: [
          { id: "a", label: { en: "M.G. Ramachandran (MGR)", ta: "எம்.ஜி.ஆர் (MGR)" }, correct: false },
          { id: "b", label: { en: "Sivaji Ganesan", ta: "சிவாஜி கணேசன் (Sivaji Ganesan)" }, correct: true },
          { id: "c", label: { en: "Gemini Ganesan", ta: "ஜெமினி கணேசன் (Gemini Ganesan)" }, correct: false }
        ]
      },
      {
        lyricTa: "“மண்ணில் இந்தக் காதலன்றி யாரும் வாழ்தல் கூடுமோ…”",
        lyricEn: "Mannil Indha Kadhalandri — (Keladi Kanmani — Breathless Hit!)",
        prompt: {
          en: "Who BOTH sang AND acted as the HERO in this movie?",
          ta: "மூச்சு விடாமல் பாடியதோடு, இந்தப் படத்தில் கதாநாயகனாகவும் நடித்தவர் யார்?"
        },
        options: [
          { id: "a", label: { en: "S.P. Balasubrahmanyam (SPB)", ta: "எஸ்.பி. பாலசுப்பிரமணியம் (SPB)" }, correct: true },
          { id: "b", label: { en: "Karthik", ta: "கார்த்திக் (Karthik)" }, correct: false },
          { id: "c", label: { en: "Prabhu", ta: "பிரபு (Prabhu)" }, correct: false }
        ]
      },
      {
        lyricTa: "“அதோ அந்தப் பறவை போல வாழ வேண்டும்…”",
        lyricEn: "Atho Antha Paravai Pola — (TMS & MGR)",
        prompt: {
          en: "Which classic MGR movie is this famous TMS song from?",
          ta: "டி.எம்.எஸ் பாடிய இந்தப் புகழ்பெற்ற பாடல் எந்தப் படத்தில் இடம்பெற்றது?"
        },
        options: [
          { id: "a", label: { en: "Aayirathil Oruvan", ta: "ஆயிரத்தில் ஒருவன் (Aayirathil Oruvan)" }, correct: true },
          { id: "b", label: { en: "Nadodi Mannan", ta: "நாடோடி மன்னன் (Nadodi Mannan)" }, correct: false },
          { id: "c", label: { en: "Ulagam Sutrum Valiban", ta: "உலகம் சுற்றும் வாலிபன்" }, correct: false }
        ]
      },
      {
        lyricTa: "“நிலாவே வா, செல்லாதே வா…”",
        lyricEn: "Nilave Vaa, Sellathe Vaa — (SPB & Ilaiyaraaja)",
        prompt: {
          en: "Which beloved Mani Ratnam movie is this SPB masterpiece from?",
          ta: "எஸ்.பி.பி பாடிய இந்த இனிமையான பாடல் எந்தப் படத்தில் இடம்பெற்றது?"
        },
        options: [
          { id: "a", label: { en: "Nayakan", ta: "நாயகன் (Nayakan)" }, correct: false },
          { id: "b", label: { en: "Mouna Ragam", ta: "மௌன ராகம் (Mouna Ragam)" }, correct: true },
          { id: "c", label: { en: "Roja", ta: "ரோஜா (Roja)" }, correct: false }
        ]
      },
      {
        lyricTa: "“உலகம் பிறந்தது எனக்காக, ஓடும் நதிகளும் எனக்காக…”",
        lyricEn: "Ulagam Piranthathu Enakkaga — (Paasam)",
        prompt: {
          en: "Who SANG this timeless golden classic?",
          ta: "இந்தப் பொன்விழா காலத்துப் பாடலைப் பாடிய பின்னணிப் பாடகர் யார்?"
        },
        options: [
          { id: "a", label: { en: "T.M. Soundararajan (TMS)", ta: "டி.எம். சௌந்தரராஜன் (TMS)" }, correct: true },
          { id: "b", label: { en: "P.B. Sreenivas", ta: "பி.பி. ஸ்ரீனிவாஸ் (PBS)" }, correct: false },
          { id: "c", label: { en: "S.P. Balasubrahmanyam (SPB)", ta: "எஸ்.பி. பாலசுப்பிரமணியம் (SPB)" }, correct: false }
        ]
      },
      {
        lyricTa: "“கல்யாண மாலை கொண்டாடும் பெண்ணே…”",
        lyricEn: "Kalyana Maalai — (Pudhu Pudhu Arthangal)",
        prompt: {
          en: "Who SANG this unforgettable Ilaiyaraaja hit?",
          ta: "இளையராஜா இசையில் இந்த மறக்க முடியாத பாடலைப் பாடியவர் யார்?"
        },
        options: [
          { id: "a", label: { en: "Mano", ta: "மனோ (Mano)" }, correct: false },
          { id: "b", label: { en: "S.P. Balasubrahmanyam (SPB)", ta: "எஸ்.பி. பாலசுப்பிரமணியம் (SPB)" }, correct: true },
          { id: "c", label: { en: "T.M. Soundararajan (TMS)", ta: "டி.எம். சௌந்தரராஜன் (TMS)" }, correct: false }
        ]
      },
      {
        lyricTa: "“சிப்பி இருக்குது முத்தும் இருக்குது, திறந்து பார்க்க நேரம் இல்லடி ராஜாத்தி…”",
        lyricEn: "Sippi Irukkuthu — (Varumayin Niram Sivappu — SPB & S. Janaki)",
        prompt: {
          en: "Who is the HERO dancing in this joyful classic song?",
          ta: "இந்தக் கொண்டாட்டமான பாடலில் நடித்த கதாநாயகன் (Hero) யார்?"
        },
        options: [
          { id: "a", label: { en: "Rajinikanth", ta: "ரஜினிகாந்த் (Rajinikanth)" }, correct: false },
          { id: "b", label: { en: "Sivaji Ganesan", ta: "சிவாஜி கணேசன் (Sivaji Ganesan)" }, correct: false },
          { id: "c", label: { en: "Kamal Haasan", ta: "கமல்ஹாசன் (Kamal Haasan)" }, correct: true }
        ]
      }
    ]
  },

  // 6. SID — 5 Logic & Mini-Cipher Locks -> PLANET
  sid: {
    steps: [
      {
        badge: "Logic Lock 1 · Sequence",
        prompt: "What number comes next in this sequence?",
        display: "2,  6,  12,  20,  30,  ?",
        answer: ["42"],
        hint: "Look at the differences between consecutive numbers: +4, +6, +8, +10..."
      },
      {
        badge: "Cipher Lock 2 · Shift -1",
        prompt: "Each letter below was shifted FORWARD by 1 (A→B, B→C). Shift each letter BACK by 1 to decode the 4-letter word:",
        display: "C  B  C  Z",
        answer: ["BABY"],
        hint: "C goes back to B, B goes back to A..."
      },
      {
        badge: "Brain Teaser 3 · Classic Trap",
        prompt: "A stroller toy and a rattle cost $1.10 together. The toy costs $1.00 MORE than the rattle. How many CENTS does the rattle cost?",
        display: "Toy + Rattle = $1.10",
        answer: ["5", "05", "5 CENTS", "$0.05", ".05"],
        hint: "Careful — not 10¢! If the rattle is 5¢, the toy is $1.05, total = $1.10."
      },
      {
        badge: "Symbol Lock 4 · Equation",
        prompt: "Solve for the value of the Crown (👑):",
        display: "🍼 + 🍼 + 🍼 = 18\n🍼 + ⭐ + ⭐ = 14\n⭐ + 👑 = 9\n👑 = ?",
        answer: ["5"],
        hint: "🍼 = 6, so ⭐ = 4. Now find 👑!"
      },
      {
        badge: "Wordplay Lock 5 · Phonetics",
        prompt: "Which 5-letter English word is pronounced the EXACT same way even if you remove its last 4 letters?",
        display: "_ _ _ _ _",
        answer: ["QUEUE"],
        hint: "A British word for standing in a line (starts with Q)."
      }
    ]
  },

  // 7. ANI — 5 Visual Rebus Puzzles -> SMILE
  ani: {
    steps: [
      {
        badge: "Visual Rebus 1",
        rebusType: "stack",
        top: "STAND",
        bottom: "I",
        prompt: "Decode this classic 2-word phrase:",
        answer: ["I UNDERSTAND", "UNDERSTAND"],
        choices: ["I UNDERSTAND", "STAND UP", "OVERSTAND", "I STAND BY"],
        hint: "'I' is placed UNDER 'STAND'."
      },
      {
        badge: "Visual Rebus 2",
        rebusType: "stack",
        top: "HEAD",
        bottom: "HEELS",
        prompt: "Decode this romantic 3-word phrase:",
        answer: ["HEAD OVER HEELS"],
        choices: ["HEAD OVER HEELS", "TOP TO BOTTOM", "HEELS ON HEAD", "HEAD FIRST"],
        hint: "HEAD is right OVER HEELS."
      },
      {
        badge: "Visual Rebus 3",
        rebusType: "inside",
        outerLeft: "OV",
        inner: "BUN",
        outerRight: "EN",
        prompt: "Decode this very fitting pregnancy phrase! (4 words)",
        answer: ["BUN IN THE OVEN", "A BUN IN THE OVEN"],
        choices: ["BUN IN THE OVEN", "HOT CROSS BUN", "BAKING BREAD", "WARM OVEN"],
        hint: "'BUN' is literally sitting INSIDE 'OVEN'!"
      },
      {
        badge: "Visual Rebus 4",
        rebusType: "blueMoon",
        prompt: "Decode this 5-word idiom (look at the color & what's inside!):",
        answer: ["ONCE IN A BLUE MOON"],
        choices: ["ONCE IN A BLUE MOON", "FULL BLUE MOON", "MOONLIGHT ONCE", "BLUE SKY NIGHT"],
        hint: "'ONCE' is inside a blue 'MOON'."
      },
      {
        badge: "Visual Rebus 5",
        rebusType: "stack",
        top: "WALKING",
        bottom: "A  I  R",
        prompt: "How Sid & Ani feel right now! (3-word phrase):",
        answer: ["WALKING ON AIR", "WALK ON AIR"],
        choices: ["WALKING ON AIR", "FLOATING HIGH", "AIR WALK", "UP IN THE AIR"],
        hint: "'WALKING' is right ON top of 'AIR'."
      }
    ]
  },

  // 8. AJJA (Sirsi — Kannada) — 7 Questions: 3 BJP Politics + 4 Rare/Exotic Flowers, Fruit & Veg!
  ajja: {
    questions: [
      {
        tag: { en: "Indian Politics · 1/7", kn: "ಭಾರತೀಯ ರಾಜಕೀಯ · 1/7", ta: "அரசியல் · 1/7" },
        prompt: {
          en: "Who is celebrated as the Chief Architect of the Indian Constitution?",
          kn: "ಭಾರತದ ಸಂವಿಧಾನದ ಶಿಲ್ಪಿ (Architect of the Constitution) ಎಂದು ಯಾರನ್ನು ಕರೆಯಲಾಗುತ್ತದೆ?",
          ta: "இந்திய அரசியலமைப்பின் சிற்பி என்று அழைக்கப்படுபவர் யார்?"
        },
        options: [
          { id: "a", label: { en: "Dr. B.R. Ambedkar", kn: "ಡಾ. ಬಿ.ಆರ್. ಅಂಬೇಡ್ಕರ್ (Dr. B.R. Ambedkar)", ta: "டாக்டர் பி.ஆர். அம்பேத்கர்" }, correct: true },
          { id: "b", label: { en: "Dr. Rajendra Prasad", kn: "ಡಾ. ರಾಜೇಂದ್ರ ಪ್ರಸಾದ್ (Dr. Rajendra Prasad)", ta: "டாக்டர் ராஜேந்திர பிரசாத்" }, correct: false },
          { id: "c", label: { en: "C. Rajagopalachari", kn: "ಸಿ. ರಾಜಗೋಪಾಲಾಚಾರಿ", ta: "சி. ராஜகோபாலாச்சாரி" }, correct: false }
        ]
      },
      {
        tag: { en: "Exotic Flower · 2/7", kn: "ಅಪರೂಪದ ಹೂವು · 2/7", ta: "அரிய பூ · 2/7" },
        img: "./assets/exotic/bird-of-paradise.jpg",
        prompt: {
          en: "Identify this striking exotic flower shaped like a tropical bird:",
          kn: "ಪಕ್ಷಿಯ ಆಕಾರದಲ್ಲಿರುವ ಈ ಅಪರೂಪದ ಹೂವಿನ ಹೆಸರೇನು?",
          ta: "பறவை வடிவில் இருக்கும் இந்த அரிய பூவின் பெயர் என்ன?"
        },
        options: [
          { id: "a", label: { en: "Bird of Paradise", kn: "ಬರ್ಡ್ ಆಫ್ ಪ್ಯಾರಡೈಸ್ (Bird of Paradise)", ta: "பேர்ட் ஆஃப் பாரடைஸ் (Bird of Paradise)" }, correct: true },
          { id: "b", label: { en: "Bleeding Heart", kn: "ಬ್ಲೀಡಿಂಗ್ ಹಾರ್ಟ್ (Bleeding Heart)", ta: "ப்ளீடிங் ஹார்ட்" }, correct: false },
          { id: "c", label: { en: "Orchid", kn: "ಆರ್ಕಿಡ್ (Orchid)", ta: "ஆர்க்கிட் (Orchid)" }, correct: false }
        ]
      },
      {
        tag: { en: "Indian Politics · 3/7", kn: "ಭಾರತೀಯ ರಾಜಕೀಯ · 3/7", ta: "அரசியல் · 3/7" },
        prompt: {
          en: "Which beloved former President of India is famously known as the 'Missile Man of India'?",
          kn: "ಭಾರತದ 'ಮಿಸೈಲ್ ಮ್ಯಾನ್' (Missile Man) ಎಂದು ಪ್ರಸಿದ್ಧರಾದ ಮಾಜಿ ರಾಷ್ಟ್ರಪತಿ ಯಾರು?",
          ta: "'இந்தியாவின் ஏவுகணை நாயகன்' என்று அழைக்கப்படும் முன்னாள் குடியரசுத் தலைவர் யார்?"
        },
        options: [
          { id: "a", label: { en: "Dr. S. Radhakrishnan", kn: "ಡಾ. ಎಸ್. ರಾಧಾಕೃಷ್ಣನ್", ta: "டாக்டர் எஸ். ராதாகிருஷ்ணன்" }, correct: false },
          { id: "b", label: { en: "Dr. A.P.J. Abdul Kalam", kn: "ಡಾ. ಎ.ಪಿ.ಜೆ. ಅಬ್ದುಲ್ ಕಲಾಂ (Abdul Kalam)", ta: "டாக்டர் ஏ.பி.ஜே. அப்துல் கலாம்" }, correct: true },
          { id: "c", label: { en: "Pranab Mukherjee", kn: "ಪ್ರಣಬ್ ಮುಖರ್ಜಿ", ta: "பிரணாப் முகர்ஜி" }, correct: false }
        ]
      },
      {
        tag: { en: "Exotic Fruit · 4/7", kn: "ಅಪರೂಪದ ಹಣ್ಣು · 4/7", ta: "அரிய பழம் · 4/7" },
        img: "./assets/exotic/mangosteen.jpg",
        prompt: {
          en: "Known as the 'Queen of Tropical Fruits' — identify this purple fruit with snowy-white segments:",
          kn: "'ಉಷ್ಣವಲಯದ ಹಣ್ಣುಗಳ ರಾಣಿ' ಎನಿಸಿಕೊಂಡ ಈ ನೇರಳೆ ಹಣ್ಣು ಯಾವುದು?",
          ta: "'பழங்களின் ராணி' என்று அழைக்கப்படும் இந்த ஊதா பழம் எது?"
        },
        options: [
          { id: "a", label: { en: "Passion Fruit", kn: "ಪ್ಯಾಶನ್ ಫ್ರೂಟ್ (Passion Fruit)", ta: "பேஷன் ஃப்ரூட்" }, correct: false },
          { id: "b", label: { en: "Mangosteen", kn: "ಮ್ಯಾಂಗೋಸ್ಟೀನ್ (Mangosteen)", ta: "மங்குஸ்தான் (Mangosteen)" }, correct: true },
          { id: "c", label: { en: "Star Apple", kn: "ಸ್ಟಾರ್ ಆ್ಯಪಲ್ (Star Apple)", ta: "ஸ்டார் ஆப்பிள்" }, correct: false }
        ]
      },
      {
        tag: { en: "Indian Politics · 5/7", kn: "ಭಾರತೀಯ ರಾಜಕೀಯ · 5/7", ta: "அரசியல் · 5/7" },
        prompt: {
          en: "What is the Upper House of the Parliament of India called?",
          kn: "ಭಾರತದ ಸಂಸತ್ತಿನ ಮೇಲ್ಮನೆ (Upper House of Parliament) ಯಾವುದು?",
          ta: "இந்திய நாடாளுமன்றத்தின் மேலவை எது?"
        },
        options: [
          { id: "a", label: { en: "Rajya Sabha", kn: "ರಾಜ್ಯಸಭೆ (Rajya Sabha)", ta: "மாநிலங்களவை (Rajya Sabha)" }, correct: true },
          { id: "b", label: { en: "Lok Sabha", kn: "ಲೋಕಸಭೆ (Lok Sabha)", ta: "மக்களவை (Lok Sabha)" }, correct: false },
          { id: "c", label: { en: "Vidhana Parishad", kn: "ವಿಧಾನ ಪರಿಷತ್", ta: "சட்ட மேலவை" }, correct: false }
        ]
      },
      {
        tag: { en: "Exotic Vegetable · 6/7", kn: "ಅಪರೂಪದ ತರಕಾರಿ · 6/7", ta: "அரிய காய்கறி · 6/7" },
        img: "./assets/exotic/romanesco.jpg",
        prompt: {
          en: "Identify this stunning spiral-patterned exotic green vegetable:",
          kn: "ವಿಶಿಷ್ಟ ಸುರುಳಿ ಆಕಾರದಲ್ಲಿರುವ ಈ ಅಪರೂಪದ ಹಸಿರು ತರಕಾರಿ ಯಾವುದು?",
          ta: "சுருள் வடிவில் இருக்கும் இந்த அரிய பச்சை காய்கறி எது?"
        },
        options: [
          { id: "a", label: { en: "Kohlrabi (Navilkosu)", kn: "ನವಿಲುಕೋಸು (Kohlrabi)", ta: "நூல்கோல் (Kohlrabi)" }, correct: false },
          { id: "b", label: { en: "Romanesco Broccoli", kn: "ರೋಮನೆಸ್ಕೋ ಬ್ರೊಕೊಲಿ (Romanesco)", ta: "ரோமனெஸ்கோ ப்ரோக்கோலி" }, correct: true },
          { id: "c", label: { en: "Brussels Sprouts", kn: "ಬ್ರಸೆಲ್ಸ್ ಸ್ಪ್ರೌಟ್ಸ್ (Brussels Sprouts)", ta: "பிரஸ்ஸல்ஸ் முளைகள்" }, correct: false }
        ]
      },
      {
        tag: { en: "Rare Sacred Flower · 7/7", kn: "ಅಪರೂಪದ ಪವಿತ್ರ ಹೂವು · 7/7", ta: "அரிய புனித மலர் · 7/7" },
        img: "./assets/exotic/brahma-kamala.jpg",
        prompt: {
          en: "This rare white flower blooms only at night — identify it:",
          kn: "ರಾತ್ರಿ ವೇಳೆ ಮಾತ್ರ ಅರಳುವ ಈ ಅಪರೂಪದ ಪವಿತ್ರ ಬಿಳಿ ಹೂವು ಯಾವುದು?",
          ta: "இரவில் மட்டும் மலரும் இந்த அரிய புனித வெள்ளை மலர் எது?"
        },
        options: [
          { id: "a", label: { en: "Brahma Kamala", kn: "ಬ್ರಹ್ಮ ಕಮಲ (Brahma Kamala)", ta: "பிரம்ம கமலம் (Brahma Kamala)" }, correct: true },
          { id: "b", label: { en: "Parijata (Night Jasmine)", kn: "ಪಾರಿಜಾತ (Parijata)", ta: "பாரிஜாதம் (Parijata)" }, correct: false },
          { id: "c", label: { en: "Tuberose (Sugandharaja)", kn: "ಸುಗಂಧರಾಜ (Tuberose)", ta: "சம்பங்கி (Tuberose)" }, correct: false }
        ]
      }
    ]
  },

  // 9. AJJI (Sirsi — Kannada) — 7 Questions: 3 BJP Politics + 4 Different Rare Flowers, Fruit & Veg!
  ajji: {
    questions: [
      {
        tag: { en: "Karnataka Governance · 1/7", kn: "ಕರ್ನಾಟಕ ಆಡಳಿತ · 1/7", ta: "அரசியல் · 1/7" },
        prompt: {
          en: "What is the iconic granite building in Bengaluru that houses the Karnataka State Legislature?",
          kn: "ಕರ್ನಾಟಕದ ವಿಧಾನಸಭೆ ಇರುವ ಬೆಂಗಳೂರಿನ ಭವ್ಯ ಐತಿಹಾಸಿಕ ಕಟ್ಟಡ ಯಾವುದು?",
          ta: "கர்நாடக சட்டமன்றம் அமைந்துள்ள பெங்களூரின் புகழ்பெற்ற கட்டிடம் எது?"
        },
        options: [
          { id: "a", label: { en: "Vidhana Soudha", kn: "ವಿಧಾನ ಸೌಧ (Vidhana Soudha)", ta: "விதான சவுதா (Vidhana Soudha)" }, correct: true },
          { id: "b", label: { en: "Mysuru Palace", kn: "ಮೈಸೂರು ಅರಮನೆ (Mysuru Palace)", ta: "மைசூர் அரண்மனை" }, correct: false },
          { id: "c", label: { en: "Lalbagh Glass House", kn: "ಲಾಲ್‌ಬಾಗ್ ಗಾಜಿನ ಮನೆ", ta: "லால்பாக் கண்ணாடி மாளிகை" }, correct: false }
        ]
      },
      {
        tag: { en: "Rare Flower · 2/7", kn: "ಅಪರೂಪದ ಹೂವು · 2/7", ta: "அரிய பூ · 2/7" },
        img: "./assets/exotic/krishna-kamala.jpg",
        prompt: {
          en: "Identify this intricate purple crown-shaped vine flower:",
          kn: "ವಿಶಿಷ್ಟ ನೇರಳೆ ಕಿರೀಟದಂತಿರುವ ಈ ಬಳ್ಳಿ ಹೂವಿನ ಹೆಸರೇನು?",
          ta: "ஊதா கிரீடம் போல் தோன்றும் இந்த அரிய கொடி மலர் எது?"
        },
        options: [
          { id: "a", label: { en: "Blue Pea (Shankhapushpa)", kn: "ಶಂಖಪುಷ್ಪ (Shankhapushpa)", ta: "சங்குப்பூ (Shankhapushpa)" }, correct: false },
          { id: "b", label: { en: "Krishna Kamala (Passion Flower)", kn: "ಕೃಷ್ಣ ಕಮಲ (Passion Flower)", ta: "கிருஷ்ண கமலம் (Passion Flower)" }, correct: true },
          { id: "c", label: { en: "Bluebell", kn: "ಬ್ಲೂಬೆಲ್ (Bluebell)", ta: "ப்ளூபெல்" }, correct: false }
        ]
      },
      {
        tag: { en: "Indian Politics · 3/7", kn: "ಭಾರತೀಯ ರಾಜಕೀಯ · 3/7", ta: "அரசியல் · 3/7" },
        prompt: {
          en: "Who is famously honored as the 'Iron Man of India' for uniting over 560 princely states?",
          kn: "560ಕ್ಕೂ ಹೆಚ್ಚು ಸಂಸ್ಥಾನಗಳನ್ನು ಒಗ್ಗೂಡಿಸಿದ 'ಭಾರತದ ಉಕ್ಕಿನ ಮನುಷ್ಯ' (Iron Man of India) ಯಾರು?",
          ta: "'இந்தியாவின் இரும்பு மனிதர்' என்று போற்றப்படுபவர் யார்?"
        },
        options: [
          { id: "a", label: { en: "Sardar Vallabhbhai Patel", kn: "ಸರ್ದಾರ್ ವಲ್ಲಭಭಾಯಿ ಪಟೇಲ್ (Sardar Patel)", ta: "சர்தார் வல்லபபாய் படேல்" }, correct: true },
          { id: "b", label: { en: "Subhas Chandra Bose", kn: "ಸುಭಾಷ್ ಚಂದ್ರ ಬೋಸ್", ta: "சுபாஷ் சந்திர போஸ்" }, correct: false },
          { id: "c", label: { en: "Lal Bahadur Shastri", kn: "ಲಾಲ್ ಬಹದ್ದೂರ್ ಶಾಸ್ತ್ರಿ", ta: "லால் பகதூர் சாஸ்திரி" }, correct: false }
        ]
      },
      {
        tag: { en: "Exotic Fruit · 4/7", kn: "ಅಪರೂಪದ ಹಣ್ಣು · 4/7", ta: "அரிய பழம் · 4/7" },
        img: "./assets/exotic/rambutan.jpg",
        prompt: {
          en: "Careful — don't confuse it with Lychee! Identify this spiky red exotic fruit:",
          kn: "ಲಿಚಿ ಹಣ್ಣಿನಂತೆ ಕಾಣುವ, ಹೊರಗೆ ಮೃದು ಮುಳ್ಳುಗಳಿರುವ ಈ ಅಪರೂಪದ ಹಣ್ಣು ಯಾವುದು?",
          ta: "லிச்சி போல் தோன்றும் இந்த மென்மையான முட்கள் கொண்ட பழம் எது?"
        },
        options: [
          { id: "a", label: { en: "Lychee", kn: "ಲಿಚಿ (Lychee)", ta: "லிச்சி (Lychee)" }, correct: false },
          { id: "b", label: { en: "Rambutan", kn: "ರಂಬುಟಾನ್ (Rambutan)", ta: "ரம்புட்டான் (Rambutan)" }, correct: true },
          { id: "c", label: { en: "Dragon Fruit", kn: "ಡ್ರ್ಯಾಗನ್ ಫ್ರೂಟ್ (Dragon Fruit)", ta: "டிராகன் பழம்" }, correct: false }
        ]
      },
      {
        tag: { en: "Indian Politics · 5/7", kn: "ಭಾರತೀಯ ರಾಜಕೀಯ · 5/7", ta: "அரசியல் · 5/7" },
        prompt: {
          en: "Which historic Lok Sabha constituency does Prime Minister Narendra Modi represent?",
          kn: "ಪ್ರಧಾನಿ ನರೇಂದ್ರ ಮೋದಿ ಅವರು ಲೋಕಸಭೆಯಲ್ಲಿ ಯಾವ ಪ್ರಸಿದ್ಧ ಕ್ಷೇತ್ರವನ್ನು ಪ್ರತಿನಿಧಿಸುತ್ತಾರೆ?",
          ta: "பிரதமர் நரேந்திர மோடி மக்களவையில் எந்தத் தொகுதியைப் பிரதிநிதித்துவப்படுத்துகிறார்?"
        },
        options: [
          { id: "a", label: { en: "Jaipur", kn: "ಜೈಪುರ (Jaipur)", ta: "ஜெய்ப்பூர்" }, correct: false },
          { id: "b", label: { en: "Varanasi", kn: "ವಾರಾಣಸಿ (Varanasi)", ta: "வாரணாசி (Varanasi)" }, correct: true },
          { id: "c", label: { en: "Lucknow", kn: "ಲಕ್ನೋ (Lucknow)", ta: "லக்னோ" }, correct: false }
        ]
      },
      {
        tag: { en: "Exotic Vegetable · 6/7", kn: "ಅಪರೂಪದ ತರಕಾರಿ · 6/7", ta: "அரிய காய்கறி · 6/7" },
        img: "./assets/exotic/artichoke.jpg",
        prompt: {
          en: "Identify this sculpted Mediterranean edible flower-bud vegetable:",
          kn: "ಹೂವಿನ ಮೊಗ್ಗಿನಂತಿರುವ ಈ ಅಪರೂಪದ ವಿದೇಶಿ ತರಕಾರಿಯ ಹೆಸರೇನು?",
          ta: "மொட்டு வடிவில் உள்ள இந்த அரிய காய்கறியின் பெயர் என்ன?"
        },
        options: [
          { id: "a", label: { en: "Globe Artichoke", kn: "ಆರ್ಟಿಚೋಕ್ (Artichoke)", ta: "ஆர்டிசோக் (Artichoke)" }, correct: true },
          { id: "b", label: { en: "Fennel Bulb", kn: "ಸೋಂಪು ಗೆಡ್ಡೆ (Fennel Bulb)", ta: "பெருஞ்சீரகக் கிழங்கு" }, correct: false },
          { id: "c", label: { en: "Asparagus", kn: "ಆಸ್ಪ್ಯಾರಗಸ್ (Asparagus)", ta: "அஸ்பாரகஸ்" }, correct: false }
        ]
      },
      {
        tag: { en: "Rare Sacred Flower · 7/7", kn: "ಅಪರೂಪದ ಪವಿತ್ರ ಹೂವು · 7/7", ta: "அரிய புனித மலர் · 7/7" },
        img: "./assets/exotic/nagalinga.jpg",
        prompt: {
          en: "Famous in South Indian Shiva temples for its cobra-hood shape — identify this rare flower:",
          kn: "ನಾಗರಹಾವಿನ ಹೆಡೆಯ ಆಕಾರದಂತಿದ್ದು ಶಿವನ ದೇವಾಲಯಗಳಲ್ಲಿ ಪ್ರಸಿದ್ಧವಾದ ಈ ಹೂವು ಯಾವುದು?",
          ta: "நாகப் பாம்பு படம் எடுப்பது போல் இருக்கும் இந்த சிவாலயப் புனித மலர் எது?"
        },
        options: [
          { id: "a", label: { en: "Flame of the Forest (Muttuga)", kn: "ಮುತ್ತುಗ (Flame of the Forest)", ta: "புரசம் பூ" }, correct: false },
          { id: "b", label: { en: "Nagalinga Pushpa (Cannonball Flower)", kn: "ನಾಗಲಿಂಗ ಪುಷ್ಪ (Nagalinga Pushpa)", ta: "நாகலிங்கப் பூ (Nagalinga Pushpa)" }, correct: true },
          { id: "c", label: { en: "Parijata", kn: "ಪಾರಿಜಾತ (Parijata)", ta: "பாரிஜாதம்" }, correct: false }
        ]
      }
    ]
  }
};

// Sample simulation predictions & baby names (all 9 players!)
export const SIM_SAMPLE_DATA = {
  revati: { prediction: "girl", boyName: "Kabir", girlName: "Aadhya" },
  doddappa: { prediction: "boy", boyName: "Aarav", girlName: "Ananya" },
  doddamma: { prediction: "girl", boyName: "Vihaan", girlName: "Diya" },
  paati: { prediction: "boy", boyName: "Karthik", girlName: "Meenakshi" },
  thatha: { prediction: "girl", boyName: "Surya", girlName: "Kavya" },
  ajja: { prediction: "boy", boyName: "Rohan", girlName: "Nitya" },
  ajji: { prediction: "girl", boyName: "Pranav", girlName: "Saanvi" },
  sid: { prediction: "boy", boyName: "Advait", girlName: "Tara" },
  ani: { prediction: "girl", boyName: "Reyansh", girlName: "Maya" }
};
