import { create } from "zustand";

export const GRID = 20; // 20×20 board

export const LEVELS = [
    { name: "Very Easy", speed: 200, accent: "#10b981", gradient: "from-emerald-500 to-teal-400"     },
    { name: "Easy",      speed: 155, accent: "#06b6d4", gradient: "from-cyan-500 to-sky-400"         },
    { name: "Medium",    speed: 110, accent: "#eab308", gradient: "from-yellow-500 to-amber-400"     },
    { name: "Hard",      speed: 78,  accent: "#f97316", gradient: "from-orange-500 to-red-400"       },
    { name: "Very Hard", speed: 52,  accent: "#ef4444", gradient: "from-red-500 to-rose-500"         },
    { name: "Insane",    speed: 32,  accent: "#8b5cf6", gradient: "from-violet-500 to-fuchsia-500"   },
];

export const FRUITS = [
    { type: "apple",  label: "Apple",  points: 2, color: "#ef4444" },
    { type: "cherry", label: "Cherry", points: 5, color: "#e11d48" },
    { type: "orange", label: "Orange", points: 7, color: "#f97316" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

const INIT_SNAKE = [
    { x: 10, y: 10 },
    { x: 9,  y: 10 },
    { x: 8,  y: 10 },
];
const INIT_DIR = { x: 1, y: 0 };

// Place a fruit on a random empty cell with a random type
const pickFruit = (snake) => {
    const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
    const empty    = [];
    for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
            if (!occupied.has(`${x},${y}`)) empty.push({ x, y });
        }
    }
    if (!empty.length) return null;
    const pos  = empty[Math.floor(Math.random() * empty.length)];
    const kind = FRUITS[Math.floor(Math.random() * FRUITS.length)];
    return { x: pos.x, y: pos.y, type: kind.type, points: kind.points, color: kind.color };
};

// ── Zustand store ─────────────────────────────────────────────────────────────
export const useSnakeFruitStore = create((set, get) => ({
    diffIdx:   0,
    snake:     INIT_SNAKE,
    dir:       INIT_DIR,   // direction committed on last tick
    nextDir:   INIT_DIR,   // direction buffered from player input (applied next tick)
    fruit:     null,
    score:     0,
    highScore: 0,
    status:    "idle",     // "idle" | "playing" | "paused" | "over"
    isLoading: true,

    setIsLoading: (v) => set({ isLoading: v }),

    selectLevel: (idx) => set({ diffIdx: idx }),

    startGame: () => {
        const snake = [...INIT_SNAKE];
        set({
            snake,
            dir:     { ...INIT_DIR },
            nextDir: { ...INIT_DIR },
            fruit:   pickFruit(snake),
            score:   0,
            status:  "playing",
        });
    },

    restartGame: () => {
        const { highScore, score } = get();
        const snake = [...INIT_SNAKE];
        set({
            snake,
            dir:       { ...INIT_DIR },
            nextDir:   { ...INIT_DIR },
            fruit:     pickFruit(snake),
            score:     0,
            highScore: Math.max(highScore, score),
            status:    "playing",
        });
    },

    pauseGame:  () => { if (get().status === "playing") set({ status: "paused" });  },
    resumeGame: () => { if (get().status === "paused")  set({ status: "playing" }); },

    // Buffer next direction; reject illegal 180° reverse immediately
    changeDir: (newDir) => {
        const { dir, status } = get();
        if (status !== "playing") return;
        if (newDir.x + dir.x === 0 && newDir.y + dir.y === 0) return;
        set({ nextDir: newDir });
    },

    // One game step — called by setInterval in the component
    tick: () => {
        const { snake, nextDir, fruit, score, highScore } = get();

        const dir     = nextDir;
        const head    = snake[0];
        const newHead = { x: head.x + dir.x, y: head.y + dir.y };

        // Wall collision
        if (newHead.x < 0 || newHead.x >= GRID || newHead.y < 0 || newHead.y >= GRID) {
            set({ status: "over", dir, highScore: Math.max(highScore, score) });
            return;
        }

        // Self collision — exclude last tail segment (it vacates its cell this tick)
        if (snake.slice(0, -1).some((s) => s.x === newHead.x && s.y === newHead.y)) {
            set({ status: "over", dir, highScore: Math.max(highScore, score) });
            return;
        }

        const ateFruit = fruit && newHead.x === fruit.x && newHead.y === fruit.y;
        const newSnake = ateFruit
            ? [newHead, ...snake]               // grow: keep tail
            : [newHead, ...snake.slice(0, -1)]; // move: drop tail
        const newScore = score + (ateFruit ? fruit.points : 0);
        const newFruit = ateFruit ? pickFruit(newSnake) : fruit;

        set({ snake: newSnake, dir, score: newScore, fruit: newFruit });
    },
}));