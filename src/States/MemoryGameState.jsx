import { create } from "zustand";

export const LEVELS = [
    { name: "Very Easy", rows: 3, cols: 4, totalTime: 120,  accent: "#10b981", gradient: "from-emerald-500 to-teal-400",     glow: "shadow-emerald-900/30"  },
    { name: "Easy",      rows: 4, cols: 4, totalTime: 300,  accent: "#06b6d4", gradient: "from-cyan-500 to-sky-400",         glow: "shadow-cyan-900/30"     },
    { name: "Medium",    rows: 5, cols: 4, totalTime: 600,  accent: "#eab308", gradient: "from-yellow-500 to-amber-400",     glow: "shadow-yellow-900/30"   },
    { name: "Hard",      rows: 6, cols: 4, totalTime: 720,  accent: "#f97316", gradient: "from-orange-500 to-red-400",       glow: "shadow-orange-900/30"   },
    { name: "Very Hard", rows: 6, cols: 5, totalTime: 900,  accent: "#ef4444", gradient: "from-red-500 to-rose-500",         glow: "shadow-red-900/30"      },
    { name: "Insane",    rows: 8, cols: 4, totalTime: 1200, accent: "#8b5cf6", gradient: "from-violet-500 to-fuchsia-500",   glow: "shadow-violet-900/30"   },
];

// 46 visually distinct characters — enough for any difficulty (Insane needs 16 pairs)
const CHAR_POOL = [
    "A","B","C","D","E","F","G","H","I","J","K","L","M",
    "N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
    "0","1","2","3","4","5","6","7","8","9",
    "!","@","#","$","%","&","*","?","+","=",
];

// ── Helpers ───────────────────────────────────────────────────────────────────

const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

// Build a shuffled board: every character appears exactly twice (one pair)
const generateCards = (rows, cols) => {
    const pairsNeeded = (rows * cols) / 2;
    const chars       = shuffle([...CHAR_POOL]).slice(0, pairsNeeded);
    return shuffle([...chars, ...chars]).map((char, id) => ({
        id,
        char,
        isFlipped: false,
        isMatched: false,
    }));
};

export const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

// ── Zustand store ─────────────────────────────────────────────────────────────
export const useMemoryGameStore = create((set, get) => ({
    diffIdx:      0,
    rows:         3,
    cols:         4,
    cards:        [],       // [{id, char, isFlipped, isMatched}]
    flipped:      [],       // [id] or [id, id] — currently face-up, being evaluated
    steps:        0,        // incremented each time the player completes a pair attempt
    matchedCount: 0,
    gameId:       0,        // bumped on every new game to key fresh board animation
    status:       "idle",   // "idle" | "playing" | "won" | "lost"
    timeLeft:     120,
    isLoading:    true,
    isChecking:   false,    // true while a mismatch flip-back delay is in progress

    setIsLoading: (v) => set({ isLoading: v }),

    selectLevel: (idx) => {
        const { rows, cols, totalTime } = LEVELS[idx];
        set({
            diffIdx: idx, rows, cols,
            cards: [], flipped: [],
            steps: 0, matchedCount: 0,
            status: "idle",
            timeLeft: totalTime,
            isChecking: false,
        });
    },

    startGame: () => {
        const { diffIdx, rows, cols, gameId } = get();
        const { totalTime } = LEVELS[diffIdx];
        set({
            cards:        generateCards(rows, cols),
            flipped:      [],
            steps:        0,
            matchedCount: 0,
            gameId:       gameId + 1,
            status:       "playing",
            timeLeft:     totalTime,
            isChecking:   false,
        });
    },

    resetGame: () => {
        const { diffIdx, rows, cols, gameId } = get();
        const { totalTime } = LEVELS[diffIdx];
        set({
            cards:        generateCards(rows, cols),
            flipped:      [],
            steps:        0,
            matchedCount: 0,
            gameId:       gameId + 1,
            status:       "playing",
            timeLeft:     totalTime,
            isChecking:   false,
        });
    },

    // Called by a setInterval in the component every second while status === "playing"
    tick: () => {
        const { timeLeft, status } = get();
        if (status !== "playing") return;
        if (timeLeft <= 1) {
            set({ timeLeft: 0, status: "lost" });
        } else {
            set({ timeLeft: timeLeft - 1 });
        }
    },

    handleCardClick: (id) => {
        const { cards, flipped, isChecking, status, steps } = get();
        if (status !== "playing" || isChecking) return;

        const card = cards[id];
        if (!card || card.isFlipped || card.isMatched) return;
        if (flipped.includes(id)) return;

        // Flip this card face-up
        const newCards   = cards.map((c) => c.id === id ? { ...c, isFlipped: true } : c);
        const newFlipped = [...flipped, id];

        if (newFlipped.length === 1) {
            // First of the pair — wait for the second flip
            set({ cards: newCards, flipped: newFlipped });
            return;
        }

        // Second card — lock clicks and check match after animation delay
        set({ cards: newCards, flipped: newFlipped, isChecking: true, steps: steps + 1 });

        const [id1, id2] = newFlipped;

        setTimeout(() => {
            const { cards: latest, matchedCount, rows, cols, status: curStatus } = get();
            // Bail if the timer hit zero while we were waiting
            if (curStatus !== "playing") return;

            const c1 = latest[id1];
            const c2 = latest[id2];

            if (c1.char === c2.char) {
                // Pair matched — keep permanently face-up
                const updatedCards    = latest.map((c) =>
                    c.id === id1 || c.id === id2
                        ? { ...c, isMatched: true, isFlipped: false }
                        : c
                );
                const newMatchedCount = matchedCount + 1;
                const totalPairs      = (rows * cols) / 2;

                set({
                    cards:        updatedCards,
                    flipped:      [],
                    isChecking:   false,
                    matchedCount: newMatchedCount,
                    status:       newMatchedCount === totalPairs ? "won" : "playing",
                });
            } else {
                // No match — flip both back face-down
                set({
                    cards:      latest.map((c) =>
                        c.id === id1 || c.id === id2 ? { ...c, isFlipped: false } : c
                    ),
                    flipped:    [],
                    isChecking: false,
                });
            }
        }, 900);
    },
}));