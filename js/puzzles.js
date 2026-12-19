// ============================================================================
// VERIFIED 8-WORD INTERSECTING CROSSWORD + 14-LETTER DUAL CIPHER + ALL 8 GAMES
// ============================================================================
//
// Grid Dimensions: 9 rows x 11 cols (0-indexed)
//
//   Col: 0 1 2 3 4 5 6 7 8 9 10
//   R0:  . . . . . . . . S . .
//   R1:  . . . T . W . . H . .
//   R2:  S T A R . A . C I T Y
//   R3:  . . . U . R . . N . .
//   R4:  . . . S I M P L E . .
//   R5:  . . . T . . E . . . .
//   R6:  . . . . . M A G I C .
//   R7:  . . . . . . R . . . .
//   R8:  . . . . . . L . . . .
//
// CRITICAL ZERO-SPOILER DESIGN:
// All 8 words are 100% IDENTICAL for both paths ("alpha" = Little Prince,
// "omega" = Little Princess). Only the 14 golden cells extracted at the end
// differ — and BOTH paths extract EXACTLY 14 golden letters (no length clue!)
// with EVERY ONE of the 8 players contributing at least 1 golden letter!
// ============================================================================

export const GRID_ROWS = 9;
export const GRID_COLS = 11;

export const PLAYERS = [
  {
    id: "doddappa",
    name: "Doddappa",
    realName: "Harish",
    city: "Dubai",
    defaultLang: "en",
    tier: "tough",
    avatar: "🕶️",
    color: "#6366F1", // indigo
    softBg: "#EEF2FF",
    word: "SIMPLE",
    row: 4,
    col: 3,
    dir: "across",
    clueNumber: 6,
    gameType: "wordle_connections",
    gameTitle: {
      en: "2-Stage Gauntlet: Hard Wordle + Mini-Connections",
      ta: "இரட்டை சவால்: வேர்டில் + இணைப்புகள்",
      kn: "ಎರಡು ಹಂತದ ಸವಾಲು: ವರ್ಡಲ್ + ಕನೆಕ್ಷನ್ಸ್"
    }
  },
  {
    id: "doddamma",
    name: "Doddamma",
    realName: "Anu",
    city: "Dubai",
    defaultLang: "en",
    tier: "tough",
    avatar: "💎",
    color: "#EC4899", // rose-pink
    softBg: "#FDF2F8",
    word: "PEARL",
    row: 4,
    col: 6,
    dir: "down",
    clueNumber: 7,
    gameType: "ladder_anagram",
    gameTitle: {
      en: "Word Ladder + Cryptic Wordplay",
      ta: "வார்த்தை ஏணி + புதிர்கள்",
      kn: "ಪದಗಳ ಏಣಿ + ಒಗಟುಗಳು"
    }
  },
  {
    id: "paati",
    name: "Paati",
    realName: "Paati",
    city: "San Ramon",
    defaultLang: "ta",
    tier: "tough",
    avatar: "🪷",
    color: "#D97706", // amber
    softBg: "#FFFBEB",
    word: "TRUST",
    row: 1,
    col: 3,
    dir: "down",
    clueNumber: 2,
    gameType: "tamil_scramble",
    gameTitle: {
      en: "Riddle Scramble & Missing-Link Hunt",
      ta: "புதிர் வார்த்தை தேடல் & இணைப்பு விளையாட்டு",
      kn: "ಒಗಟು ಪದ ಜೋಡಣೆ ಆಟ"
    }
  },
  {
    id: "sid",
    name: "Sid",
    realName: "Sid",
    city: "San Ramon",
    defaultLang: "en",
    tier: "tough",
    avatar: "SID_SUIT_SVG",
    color: "#0F766E", // deep teal
    softBg: "#F0FDFA",
    word: "SHINE",
    row: 0,
    col: 8,
    dir: "down",
    clueNumber: 1,
    gameType: "logic_cipher",
    gameTitle: {
      en: "Logic & Mini-Cipher Vault",
      ta: "தர்க்கம் & ரகசிய குறியீடு",
      kn: "ತರ್ಕ ಮತ್ತು ರಹಸ್ಯ ಕೋಡ್"
    }
  },
  {
    id: "ani",
    name: "Ani",
    realName: "Ani",
    city: "San Ramon",
    defaultLang: "en",
    tier: "tough",
    avatar: "💃",
    color: "#9F1239", // crimson rose
    softBg: "#FFF1F2",
    word: "MAGIC",
    row: 6,
    col: 5,
    dir: "across",
    clueNumber: 8,
    gameType: "rebus",
    gameTitle: {
      en: "Visual Rebus Puzzles",
      ta: "பட வார்த்தை புதிர்கள்",
      kn: "ಚಿತ್ರ ಪದ ಒಗಟುಗಳು"
    }
  },
  {
    id: "thatha",
    name: "Thatha",
    realName: "Thatha",
    city: "San Ramon",
    defaultLang: "ta",
    tier: "easy",
    avatar: "🌟",
    color: "#10B981", // emerald
    softBg: "#ECFDF5",
    word: "CITY",
    row: 2,
    col: 7,
    dir: "across",
    clueNumber: 5,
    gameType: "easy_quiz_ta",
    gameTitle: {
      en: "Picture & Fun-Fact Quiz",
      ta: "வேடிக்கை பட வினாடி வினா",
      kn: "ತಮಾಷೆಯ ಚಿತ್ರ ರಸಪ್ರಶ್ನೆ"
    }
  },
  {
    id: "ajja",
    name: "Ajja",
    realName: "Ajja",
    city: "Sirsi",
    defaultLang: "kn",
    tier: "easy",
    avatar: "🎩",
    color: "#F97316", // orange
    softBg: "#FFF7ED",
    word: "WARM",
    row: 1,
    col: 5,
    dir: "down",
    clueNumber: 3,
    gameType: "easy_quiz_kn",
    gameTitle: {
      en: "Fill-in-the-Blank Picture Trivia",
      ta: "கோடிட்ட இடத்தை நிரப்புக",
      kn: "ಬಿಟ್ಟ ಸ್ಥಳ ತುಂಬಿ — ಚಿತ್ರ ರಸಪ್ರಶ್ನೆ"
    }
  },
  {
    id: "ajji",
    name: "Ajji",
    realName: "Ajji",
    city: "Sirsi",
    defaultLang: "kn",
    tier: "easy",
    avatar: "🌺",
    color: "#14B8A6", // teal
    softBg: "#F0FDFA",
    word: "STAR",
    row: 2,
    col: 0,
    dir: "across",
    clueNumber: 4,
    gameType: "emoji_match",
    gameTitle: {
      en: "Baby Emoji Card Match",
      ta: "குழந்தை படங்களைப் பொருத்துக",
      kn: "ಮುದ್ದಾದ ಚಿತ್ರ ಜೋಡಿ ಆಟ"
    }
  }
];

export const PLAYER_BY_ID = Object.fromEntries(PLAYERS.map((p) => [p.id, p]));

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
  if (player.avatar === "SID_SUIT_SVG") {
    return `<span class="avatar-svg-wrap ${sizeClass}">${SID_SUIT_SVG}</span>`;
  }
  return `<span class="avatar-emoji-wrap ${sizeClass}">${player.avatar}</span>`;
}

export function renderAvatarText(player) {
  if (!player) return "";
  return player.avatar === "SID_SUIT_SVG" ? "🕴️" : player.avatar;
}

// ============================================================================
// DUAL 14-LETTER CIPHER PATHS (Exact same 14-letter count!)
// ============================================================================
// "alpha" -> MY LITTLE PRINCE (Boy)
// "omega" -> LITTLE PRINCESS  (Girl)
// Each entry maps [row, col, letter] in the EXACT target phrase order (spaces omitted)
// plus a deterministic scrambled order so the Cipher Ring looks super engaging!
// ============================================================================

export const REVEAL_PATHS = {
  alpha: {
    gender: "boy",
    displayTitle: "LITTLE PRINCE",
    cipherWords: ["MY", "LITTLE", "PRINCE"],
    throneImg: "./assets/little-prince-throne.jpg",
    fifa: {
      ovr: "99",
      pos: "BOY",
      club: "HOUSE SID & ANI",
      tag: "HEIR TO THE THRONE",
      stats: [
        { val: "99", lbl: "ROY" },
        { val: "99", lbl: "JOY" },
        { val: "99", lbl: "LOV" },
        { val: "99", lbl: "CUT" },
        { val: "99", lbl: "SLP" },
        { val: "99", lbl: "KNG" }
      ]
    },
    // Exact coordinates in target order: M Y L I T T L E P R I N C E
    goldenCells: [
      { r: 4, c: 5, ch: "M" },
      { r: 2, c: 10, ch: "Y" },
      { r: 4, c: 7, ch: "L" },
      { r: 4, c: 4, ch: "I" },
      { r: 1, c: 3, ch: "T" },
      { r: 2, c: 1, ch: "T" },
      { r: 8, c: 6, ch: "L" },
      { r: 4, c: 8, ch: "E" },
      { r: 4, c: 6, ch: "P" },
      { r: 7, c: 6, ch: "R" },
      { r: 6, c: 8, ch: "I" },
      { r: 3, c: 8, ch: "N" },
      { r: 6, c: 9, ch: "C" },
      { r: 5, c: 6, ch: "E" }
    ],
    // Jumbled order indices (0..13) for the Cipher Ring (no obvious prefix!)
    scrambleOrder: [8, 2, 11, 5, 13, 0, 9, 3, 12, 6, 1, 10, 4, 7],
    theme: {
      primary: "#047857",
      secondary: "#D4AF37",
      accent: "#F59E0B",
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
    fifa: {
      ovr: "99",
      pos: "GIRL",
      club: "HOUSE SID & ANI",
      tag: "HEIR TO THE THRONE",
      stats: [
        { val: "99", lbl: "ROY" },
        { val: "99", lbl: "JOY" },
        { val: "99", lbl: "LOV" },
        { val: "99", lbl: "CUT" },
        { val: "99", lbl: "SLP" },
        { val: "99", lbl: "QUN" }
      ]
    },
    // Exact coordinates in target order: L I T T L E P R I N C E S S
    goldenCells: [
      { r: 4, c: 7, ch: "L" },
      { r: 4, c: 4, ch: "I" },
      { r: 2, c: 1, ch: "T" },
      { r: 2, c: 9, ch: "T" },
      { r: 8, c: 6, ch: "L" },
      { r: 4, c: 8, ch: "E" },
      { r: 4, c: 6, ch: "P" },
      { r: 3, c: 5, ch: "R" },
      { r: 6, c: 8, ch: "I" },
      { r: 3, c: 8, ch: "N" },
      { r: 6, c: 9, ch: "C" },
      { r: 5, c: 6, ch: "E" },
      { r: 0, c: 8, ch: "S" },
      { r: 4, c: 3, ch: "S" }
    ],
    scrambleOrder: [6, 0, 9, 3, 11, 12, 7, 1, 10, 4, 13, 8, 2, 5],
    theme: {
      primary: "#6D28D9",
      secondary: "#D4AF37",
      accent: "#F59E0B",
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
// ALL 8 PLAYER MINI-GAME DATA SETS
// ============================================================================

export const GAME_DATA = {
  // 1. DODDAPPA (Harish) — Stage 1: Hard-Mode 5-Letter Wordle -> unlocks S, I, M
  //                        Stage 2: Mini-Connections (3 groups) -> unlocks P, L, E
  doddappa: {
    wordle: {
      target: "PLUMB", // Tricky, fair, classic 5-letter English word!
      hint: "A carpenter's tool to check if a wall is perfectly straight — also means 'exact' or 'vertical' (starts with P, ends with B).",
      unlockIndices: [0, 1, 2] // unlocks S, I, M
    },
    connections: {
      groups: [
        {
          id: "g1",
          title: "Things That Have a 'Crown'",
          color: "#F59E0B",
          bg: "#FEF3C7",
          words: ["TOOTH", "KING", "TREE", "WATCH"],
          unlockIndex: 3 // unlocks P
        },
        {
          id: "g2",
          title: "Baby Animal Names",
          color: "#0EA5E9",
          bg: "#E0F2FE",
          words: ["FAWN", "JOEY", "CALF", "CUB"],
          unlockIndex: 4 // unlocks L
        },
        {
          id: "g3",
          title: "Words Before 'STAR'",
          color: "#8B5CF6",
          bg: "#EDE9FE",
          words: ["ROCK", "NORTH", "SHOOTING", "SUPER"],
          unlockIndex: 5 // unlocks E
        }
      ]
    }
  },

  // 2. DODDAMMA (Anu) — 2 Word Ladders + 3 Cryptic Wordplay Riddles -> P, E, A, R, L
  doddamma: {
    steps: [
      {
        type: "ladder",
        badge: "Word Ladder 1",
        start: "STAR",
        end: "SWAY",
        clue: "Change ONE letter from STAR to get the middle word ('to remain in place'), then change one letter to reach SWAY!",
        answer: "STAY",
        hint: "Rhymes with PLAY — 'Please ____ a little longer!'"
      },
      {
        type: "ladder",
        badge: "Word Ladder 2",
        start: "GOLD",
        end: "BOND",
        clue: "Change ONE letter from GOLD to get the middle word ('brave and daring'), then change one letter to reach BOND!",
        answer: "BOLD",
        hint: "Starts with B, ends with OLD."
      },
      {
        type: "text",
        badge: "Cryptic Anagram",
        clue: "Rearrange all 6 letters of the word SILENT to find the single skill every great detective needs!",
        answer: ["LISTEN"],
        hint: "What you do with your ears (6 letters, starts with L)."
      },
      {
        type: "text",
        badge: "Wordplay Riddle",
        clue: "What 5-letter English word actually becomes 'shorter' when you add two letters to the end of it?",
        answer: ["SHORT"],
        hint: "Add 'E-R' to the end of this 5-letter word!"
      },
      {
        type: "text",
        badge: "Classic Riddle",
        clue: "I have cities without houses, mountains without trees, and oceans without a single drop of water. What am I? (3 letters)",
        answer: ["MAP", "A MAP"],
        hint: "You look at this to find San Ramon, Sirsi, and Dubai!"
      }
    ]
  },

  // 3. PAATI (San Ramon — Tamil UI, Tough!) — 5 Tamil-guided Scrambles & Missing Link -> T, R, U, S, T
  paati: {
    steps: [
      {
        badge: { en: "Scramble 1", ta: "புதிர் 1 · எழுத்து ஜோடி", kn: "ಒಗಟು 1" },
        emoji: "🌙",
        clue: {
          en: "Unscramble the English word: The glowing silver circle we see in the night sky!",
          ta: "இரவு வானில் ஒளிரும் வெள்ளி நிலா! கீழே உள்ள ஆங்கில எழுத்துக்களைச் சரியாக அடுக்குங்கள்:",
          kn: "ರಾತ್ರಿ ಆಕಾಶದಲ್ಲಿ ಹೊಳೆಯುವ ಚಂದ್ರ (ಇಂಗ್ಲಿಷ್ ಪದ ಜೋಡಿಸಿ):"
        },
        answer: "MOON",
        scrambled: ["O", "N", "M", "O"],
        hint: {
          en: "Starts with M (4 letters)",
          ta: "M என்ற எழுத்தில் தொடங்கும் (4 எழுத்துக்கள்)",
          kn: "M ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುತ್ತದೆ"
        }
      },
      {
        badge: { en: "Scramble 2", ta: "புதிர் 2 · எழுத்து ஜோடி", kn: "ಒಗಟು 2" },
        emoji: "🍯",
        clue: {
          en: "Sweet golden nectar made by busy little bees!",
          ta: "சுறுசுறுப்பான தேனீக்கள் சேகரிக்கும் இனிப்பான தங்கத் தேன்! ஆங்கில வார்த்தையை அடுக்குங்கள்:",
          kn: "ಜೇನುನೊಣಗಳು ಮಾಡುವ ಸಿಹಿ ಜೇನುತುಪ್ಪ (ಇಂಗ್ಲಿಷ್ ಪದ):"
        },
        answer: "HONEY",
        scrambled: ["E", "H", "Y", "N", "O"],
        hint: {
          en: "Starts with H, ends with Y (5 letters)",
          ta: "H-ல் தொடங்கி Y-ல் முடியும் (5 எழுத்துக்கள்)",
          kn: "H ನಿಂದ ಶುರುವಾಗಿ Y ನಲ್ಲಿ ಮುಗಿಯುತ್ತದೆ"
        }
      },
      {
        badge: { en: "Scramble 3", ta: "புதிர் 3 · தென்னிந்திய ஸ்பெஷல்!", kn: "ಒಗಟು 3" },
        emoji: "☕",
        clue: {
          en: "The warm South Indian filter drink that kicks off every morning!",
          ta: "தென்னிந்தியாவில் ஒவ்வொரு காலையும் சுடச்சுடத் தொடங்கும் மணமான பானம்! ஆங்கில வார்த்தை:",
          kn: "ಪ್ರತಿ ಬೆಳಿಗ್ಗೆ ದಕ್ಷಿಣ ಭಾರತದಲ್ಲಿ ಕುಡಿಯುವ ಬಿಸಿ ಪಾನೀಯ:"
        },
        answer: "COFFEE",
        scrambled: ["F", "O", "E", "C", "E", "F"],
        hint: {
          en: "Starts with C (6 letters — filter ____!)",
          ta: "C-ல் தொடங்கும் (ஃபில்டர் _____!)",
          kn: "C ಇಂದ ಶುರುವಾಗುತ್ತದೆ (ಫಿಲ್ಟರ್ _____!)"
        }
      },
      {
        badge: { en: "Missing-Link Puzzle!", ta: "புதிர் 4 · இணைப்பு வார்த்தை!", kn: "ಒಗಟು 4" },
        emoji: "💡",
        clue: {
          en: "Find ONE English word that fits after all three: SUN____ · MOON____ · STAR____",
          ta: "மூன்று வார்த்தைகளுக்கும் பின்னால் பொருந்தும் ஒரே ஆங்கில வார்த்தை எது? SUN____ · MOON____ · STAR____",
          kn: "ಈ ಮೂರಕ್ಕೂ ಹೊಂದುವ ಒಂದೇ ಇಂಗ್ಲಿಷ್ ಪದ ಯಾವುದು? SUN____ · MOON____ · STAR____"
        },
        answer: "LIGHT",
        scrambled: ["G", "L", "T", "I", "H"],
        hint: {
          en: "Means 'bright glow' (வெளிச்சம்) — starts with L!",
          ta: "தமிழில் 'வெளிச்சம்' என்று அர்த்தம் — L-ல் தொடங்கும்!",
          kn: "ಕನ್ನಡದಲ್ಲಿ 'ಬೆಳಕು' — L ನಿಂದ ಶುರುವಾಗುತ್ತದೆ!"
        }
      },
      {
        badge: { en: "Final Baby Scramble!", ta: "கடைசி புதிர் 5 · குழந்தை சிறப்பு!", kn: "ಒಗಟು 5" },
        emoji: "🛏️",
        clue: {
          en: "A cozy little rocking bed for a newborn baby!",
          ta: "பிறந்த குழந்தையைத் தாலாட்டித் தூங்க வைக்கும் அழகான தொட்டில்! ஆங்கில வார்த்தையை அடுக்குங்கள்:",
          kn: "ಪುಟ್ಟ ಮಗುವನ್ನು ತೂಗಿ ಮಲಗಿಸುವ ತೊಟ್ಟಿಲು (ಇಂಗ್ಲಿಷ್ ಪದ):"
        },
        answer: "CRADLE",
        scrambled: ["A", "D", "C", "E", "R", "L"],
        hint: {
          en: "Starts with C-R (6 letters)",
          ta: "C-R என்ற எழுத்துக்களில் தொடங்கும் (6 எழுத்துக்கள்)",
          kn: "C-R ನಿಂದ ಶುರುವಾಗುತ್ತದೆ"
        }
      }
    ]
  },

  // 4. SID (San Ramon — EN, Tough) — 5 Logic & Mini-Cipher Locks -> S, H, I, N, E
  sid: {
    steps: [
      {
        badge: "Logic Lock 1 · Sequence",
        prompt: "What number comes next in this sequence?",
        display: "2,  6,  12,  20,  30,  ?",
        answer: ["42"],
        hint: "Look at the jump between consecutive numbers: +4, +6, +8, +10..."
      },
      {
        badge: "Cipher Lock 2 · Shift -1",
        prompt: "Each letter below was shifted FORWARD by 1 in the alphabet (A→B, B→C). Shift each letter BACK by 1 to decode the 4-letter word:",
        display: "C  B  C  Z",
        answer: ["BABY"],
        hint: "C goes back to B, B goes back to A..."
      },
      {
        badge: "Brain Teaser 3 · Classic Trap",
        prompt: "A stroller toy and a rattle cost $1.10 together. The toy costs $1.00 MORE than the rattle. How many CENTS does the rattle cost? (Enter just the number)",
        display: "Toy + Rattle = $1.10",
        answer: ["5", "05", "5 CENTS", "$0.05", ".05"],
        hint: "Careful—it's NOT 10 cents! If the rattle is 5¢, the toy is $1.05, total = $1.10!"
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
        hint: "Think of a British word for standing in a line (starts with Q)!"
      }
    ]
  },

  // 5. ANI (San Ramon — EN, Tough) — 5 Visual Rebus Puzzles -> M, A, G, I, C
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
        hint: "'I' is literally placed UNDER 'STAND'!"
      },
      {
        badge: "Visual Rebus 2",
        rebusType: "stack",
        top: "HEAD",
        bottom: "HEELS",
        prompt: "Decode this romantic 3-word phrase:",
        answer: ["HEAD OVER HEELS"],
        choices: ["HEAD OVER HEELS", "TOP TO BOTTOM", "HEELS ON HEAD", "HEAD FIRST"],
        hint: "HEAD is positioned right OVER HEELS!"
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
        hint: "Look closely — 'BUN' is literally sitting INSIDE the word 'OVEN'!"
      },
      {
        badge: "Visual Rebus 4",
        rebusType: "blueMoon",
        prompt: "Decode this 5-word idiom (look at the color & what's inside!):",
        answer: ["ONCE IN A BLUE MOON"],
        choices: ["ONCE IN A BLUE MOON", "FULL BLUE MOON", "MOONLIGHT ONCE", "BLUE SKY NIGHT"],
        hint: "'ONCE' is inside a blue 'MOON'!"
      },
      {
        badge: "Visual Rebus 5",
        rebusType: "stack",
        top: "WALKING",
        bottom: "A  I  R",
        prompt: "How Sid & Ani feel right now! (3-word phrase):",
        answer: ["WALKING ON AIR", "WALK ON AIR"],
        choices: ["WALKING ON AIR", "FLOATING HIGH", "AIR WALK", "UP IN THE AIR"],
        hint: "'WALKING' is right ON top of 'AIR'!"
      }
    ]
  },

  // 6. THATHA (San Ramon — Tamil UI, Easy) — 4 Cheerful Quiz Questions -> C, I, T, Y
  thatha: {
    questions: [
      {
        emoji: "🤰",
        prompt: {
          en: "How many months does a baby usually grow inside Amma's tummy before arriving?",
          ta: "குழந்தை பிறப்பதற்கு முன் அம்மாவின் வயிற்றில் பொதுவாக எத்தனை மாதங்கள் வளரும்?",
          kn: "ಮಗು ಹುಟ್ಟುವ ಮೊದಲು ಅಮ್ಮನ ಹೊಟ್ಟೆಯಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಎಷ್ಟು ತಿಂಗಳು ಬೆಳೆಯುತ್ತದೆ?"
        },
        options: [
          { id: "a", label: { en: "9 Months", ta: "9 மாதங்கள்", kn: "9 ತಿಂಗಳು" }, correct: true },
          { id: "b", label: { en: "3 Months", ta: "3 மாதங்கள்", kn: "3 ತಿಂಗಳು" }, correct: false },
          { id: "c", label: { en: "18 Months", ta: "18 மாதங்கள்", kn: "18 ತಿಂಗಳು" }, correct: false }
        ]
      },
      {
        emoji: "🦘",
        prompt: {
          en: "Which adorable animal carries its baby safely in a cozy front pouch?",
          ta: "தன் குட்டியை வயிற்றில் உள்ள பையில் பத்திரமாகச் சுமந்து செல்லும் விலங்கு எது?",
          kn: "ತನ್ನ ಮರಿಯನ್ನು ಹೊಟ್ಟೆಯ ಚೀಲದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಹೊತ್ತೊಯ್ಯುವ ಪ್ರಾಣಿ ಯಾವುದು?"
        },
        options: [
          { id: "a", label: { en: "🦁 Lion", ta: "🦁 சிங்கம்", kn: "🦁 ಸಿಂಹ" }, correct: false },
          { id: "b", label: { en: "🦘 Kangaroo", ta: "🦘 கங்காரு", kn: "🦘 ಕಾಂಗರೂ" }, correct: true },
          { id: "c", label: { en: "🐘 Elephant", ta: "🐘 யானை", kn: "🐘 ಆನೆ" }, correct: false }
        ]
      },
      {
        emoji: "🌉",
        prompt: {
          en: "Which world-famous red bridge is just a short drive from Sid & Ani's home in San Ramon?",
          ta: "சான் ரமோனில் உள்ள சித் & அனி வீட்டிற்கு அருகிலுள்ள உலகப் புகழ்பெற்ற பாலம் எது?",
          kn: "ಸ್ಯಾನ್ ರಾಮೋನ್ ಹತ್ತಿರವಿರುವ ವಿಶ್ವಪ್ರಸಿದ್ಧ ಸೇತುವೆ ಯಾವುದು?"
        },
        options: [
          { id: "a", label: { en: "🗼 Eiffel Tower", ta: "🗼 ஈபிள் கோபுரம்", kn: "🗼 ಐಫೆಲ್ ಟವರ್" }, correct: false },
          { id: "b", label: { en: "🌉 Golden Gate Bridge", ta: "🌉 கோல்டன் கேட் பாலம்", kn: "🌉 ಗೋಲ್ಡನ್ ಗೇಟ್ ಸೇತುವೆ" }, correct: true },
          { id: "c", label: { en: "🏛️ Taj Mahal", ta: "🏛️ தாஜ்மஹால்", kn: "🏛️ ತಾಜ್ ಮಹಲ್" }, correct: false }
        ]
      },
      {
        emoji: "👶",
        prompt: {
          en: "What is a newborn baby's #1 favorite hobby for most of the day?",
          ta: "புதிதாகப் பிறந்த குழந்தைக்கு நாள் முழுவதும் மிகவும் பிடித்த வேலை எது?",
          kn: "ನವಜಾತ ಶಿಶುವಿಗೆ ದಿನವಿಡೀ ಅತ್ಯಂತ ಇಷ್ಟವಾದ ಕೆಲಸ ಯಾವುದು?"
        },
        options: [
          { id: "a", label: { en: "🚗 Driving a Car", ta: "🚗 கார் ஓட்டுவது", kn: "🚗 ಕಾರು ಓಡಿಸುವುದು" }, correct: false },
          { id: "b", label: { en: "📰 Reading the News", ta: "📰 செய்தித்தாள் படிப்பது", kn: "📰 ಪತ್ರಿಕೆ ಓದುವುದು" }, correct: false },
          { id: "c", label: { en: "😴 Peaceful Sleeping", ta: "😴 நிம்மதியாகத் தூங்குவது", kn: "😴 ಹಾಯಾಗಿ ಮಲಗುವುದು" }, correct: true }
        ]
      }
    ]
  },

  // 7. AJJA (Sirsi — Kannada UI, Easy) — 4 Fill-in-the-Blank Picture Trivia -> W, A, R, M
  ajja: {
    questions: [
      {
        emoji: "✨",
        prompt: {
          en: "Fill in the classic rhyme: 'Twinkle, twinkle, little _____!'",
          ta: "பாடலை நிரப்புக: 'Twinkle, twinkle, little _____!'",
          kn: "ಪ್ರಸಿದ್ಧ ಪದ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ: 'ಟ್ವಿಂಕಲ್, ಟ್ವಿಂಕಲ್, ಲಿಟಲ್ _____!'"
        },
        options: [
          { id: "a", label: { en: "⭐ Star", ta: "⭐ நட்சத்திரம் (Star)", kn: "⭐ ನಕ್ಷತ್ರ (Star)" }, correct: true },
          { id: "b", label: { en: "🍎 Apple", ta: "🍎 ஆப்பிள்", kn: "🍎 ಸೇಬು (Apple)" }, correct: false },
          { id: "c", label: { en: "🚲 Bicycle", ta: "🚲 சைக்கிள்", kn: "🚲 ಸೈಕಲ್" }, correct: false }
        ]
      },
      {
        emoji: "🥭",
        prompt: {
          en: "Which delicious golden fruit is celebrated as the 'King of Fruits' in Karnataka?",
          ta: "கர்நாடகாவிலும் இந்தியாவிலும் 'பழங்களின் ராஜா' என்று அழைக்கப்படும் பழம் எது?",
          kn: "ಕರ್ನಾಟಕದಲ್ಲಿ 'ಹಣ್ಣುಗಳ ರಾಜ' ಎಂದು ಕರೆಯಲ್ಪಡುವ ಸಿಹಿಯಾದ ಹಣ್ಣು ಯಾವುದು?"
        },
        options: [
          { id: "a", label: { en: "🥕 Carrot", ta: "🥕 கேரட்", kn: "🥕 ಕ್ಯಾರೆಟ್" }, correct: false },
          { id: "b", label: { en: "🥭 Mango", ta: "🥭 மாம்பழம்", kn: "🥭 ಮಾವಿನ ಹಣ್ಣು (Mango)" }, correct: true },
          { id: "c", label: { en: "🧅 Onion", ta: "🧅 வெங்காயம்", kn: "🧅 ಈರುಳ್ಳಿ" }, correct: false }
        ]
      },
      {
        emoji: "🎵",
        prompt: {
          en: "What sweet, gentle song do grandparents sing to rock a baby to sleep?",
          ta: "குழந்தையைத் தூங்க வைக்க தாத்தா பாட்டி பாடும் இனிமையான பாடல் எது?",
          kn: "ಮಗುವನ್ನು ಮಲಗಿಸಲು ಅಜ್ಜ-ಅಜ್ಜಿ ಹಾಡುವ ಮಧುರವಾದ ಹಾಡು ಯಾವುದು?"
        },
        options: [
          { id: "a", label: { en: "🎵 Lullaby (Jo-Jo)", ta: "🎵 தாலாட்டு (Lullaby)", kn: "🎵 ಜೋಗುಳ (Lullaby)" }, correct: true },
          { id: "b", label: { en: "🥁 Marching Band", ta: "🥁 மேளதாளம்", kn: "🥁 ಬ್ಯಾಂಡ್ ಸೆಟ್" }, correct: false },
          { id: "c", label: { en: "📢 Alarm Clock", ta: "📢 அலாரம் சத்தம்", kn: "📢 ಅಲಾರಾಂ ಗಂಟೆ" }, correct: false }
        ]
      },
      {
        emoji: "🦢",
        prompt: {
          en: "In classic fairy tales, which gentle white bird delivers newborn babies?",
          ta: "கதைகளில் புதிதாகப் பிறந்த குழந்தையைக் கொண்டு வரும் அழகான பறவை எது?",
          kn: "ಕಥೆಗಳಲ್ಲಿ ಪುಟ್ಟ ಮಗುವನ್ನು ಹೊತ್ತು ತರುವ ಸುಂದರವಾದ ಹಕ್ಕಿ ಯಾವುದು?"
        },
        options: [
          { id: "a", label: { en: "🦈 Shark", ta: "🦈 சுறா", kn: "🦈 ಶಾರ್ಕ್" }, correct: false },
          { id: "b", label: { en: "🐊 Crocodile", ta: "🐊 முதலை", kn: "🐊 ಮೊಸಳೆ" }, correct: false },
          { id: "c", label: { en: "🦢 Stork", ta: "🦢 கொக்கு (Stork)", kn: "🦢 ಕೊಕ್ಕರೆ (Stork)" }, correct: true }
        ]
      }
    ]
  },

  // 8. AJJI (Sirsi — Kannada UI, Easy) — 4 Cheerful Emoji Pair Matches -> S, T, A, R
  ajji: {
    rounds: [
      {
        title: {
          en: "Match the 2 Baby Pairs!",
          ta: "2 ஜோடி படங்களைப் பொருத்துக!",
          kn: "2 ಜೋಡಿ ಚಿತ್ರಗಳನ್ನು ಹೊಂದಿಸಿ!"
        },
        pairs: [
          { id: "bottle", emoji: "🍼", label: { en: "Milk", ta: "பால்", kn: "ಹಾಲು" } },
          { id: "baby", emoji: "👶", label: { en: "Baby", ta: "குழந்தை", kn: "ಮಗು" } }
        ]
      },
      {
        title: {
          en: "Match the Night Sky Pairs!",
          ta: "வானத்து ஜோடிகளைப் பொருத்துக!",
          kn: "ಆಕಾಶದ ಜೋಡಿಗಳನ್ನು ಹೊಂದಿಸಿ!"
        },
        pairs: [
          { id: "moon", emoji: "🌙", label: { en: "Moon", ta: "நிலா", kn: "ಚಂದ್ರ" } },
          { id: "star", emoji: "⭐", label: { en: "Star", ta: "நட்சத்திரம்", kn: "ನಕ್ಷತ್ರ" } }
        ]
      },
      {
        title: {
          en: "Match the Playtime Pairs!",
          ta: "விளையாட்டு ஜோடிகளைப் பொருத்துக!",
          kn: "ಆಟಿಕೆ ಜೋಡಿಗಳನ್ನು ಹೊಂದಿಸಿ!"
        },
        pairs: [
          { id: "teddy", emoji: "🧸", label: { en: "Teddy", ta: "பொம்மை", kn: "ಗೊಂಬೆ" } },
          { id: "gift", emoji: "🎁", label: { en: "Gift", ta: "பரிசு", kn: "ಉಡುಗೊರೆ" } }
        ]
      },
      {
        title: {
          en: "Match the Royal Love Pairs!",
          ta: "அன்பு & மகுடம் ஜோடிகளைப் பொருத்துக!",
          kn: "ಪ್ರೀತಿ ಮತ್ತು ಕಿರೀಟ ಜೋಡಿ ಹೊಂದಿಸಿ!"
        },
        pairs: [
          { id: "crown", emoji: "👑", label: { en: "Crown", ta: "மகுடம்", kn: "ಕಿರೀಟ" } },
          { id: "heart", emoji: "❤️", label: { en: "Love", ta: "அன்பு", kn: "ಪ್ರೀತಿ" } }
        ]
      }
    ]
  }
};

// Build cell lookup map for rendering the 9x11 crossword cleanly
export function buildCrosswordMeta() {
  const cells = {};
  for (const p of PLAYERS) {
    for (let i = 0; i < p.word.length; i++) {
      const r = p.row + (p.dir === "down" ? i : 0);
      const c = p.col + (p.dir === "across" ? i : 0);
      const key = `${r},${c}`;
      if (!cells[key]) {
        cells[key] = {
          r,
          c,
          ch: p.word[i],
          owners: [],
          clueNumbers: []
        };
      }
      cells[key].owners.push({ playerId: p.id, index: i, color: p.color });
      if (i === 0) {
        cells[key].clueNumbers.push({ num: p.clueNumber, playerId: p.id, color: p.color });
      }
    }
  }
  return cells;
}

export const CROSSWORD_CELLS = buildCrosswordMeta();

// Sample simulation predictions & baby names (for quick 1-click Simulator preview!)
export const SIM_SAMPLE_DATA = {
  doddappa: { prediction: "boy", boyName: "Aarav", girlName: "Ananya" },
  doddamma: { prediction: "girl", boyName: "Vihaan", girlName: "Diya" },
  paati: { prediction: "boy", boyName: "Karthik", girlName: "Meenakshi" },
  thatha: { prediction: "girl", boyName: "Surya", girlName: "Kavya" },
  ajja: { prediction: "boy", boyName: "Rohan", girlName: "Nitya" },
  ajji: { prediction: "girl", boyName: "Pranav", girlName: "Saanvi" },
  sid: { prediction: "boy", boyName: "Advait", girlName: "Tara" },
  ani: { prediction: "girl", boyName: "Reyansh", girlName: "Maya" }
};
