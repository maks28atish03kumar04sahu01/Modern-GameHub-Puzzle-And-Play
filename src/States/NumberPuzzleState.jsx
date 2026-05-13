import { create } from "zustand";

export const LEVELS = [
    { name: "Very Easy", size: 3, accent: "#10b981", gradient: "from-emerald-500 to-teal-400",     glow: "shadow-emerald-900/30"  },
    { name: "Easy",      size: 4, accent: "#06b6d4", gradient: "from-cyan-500 to-sky-400",         glow: "shadow-cyan-900/30"     },
    { name: "Medium",    size: 5, accent: "#eab308", gradient: "from-yellow-500 to-amber-400",     glow: "shadow-yellow-900/30"   },
    { name: "Hard",      size: 6, accent: "#f97316", gradient: "from-orange-500 to-red-400",       glow: "shadow-orange-900/30"   },
    { name: "Very Hard", size: 7, accent: "#ef4444", gradient: "from-red-500 to-rose-500",         glow: "shadow-red-900/30"      },
    { name: "Insane",    size: 8, accent: "#8b5cf6", gradient: "from-violet-500 to-fuchsia-500",   glow: "shadow-violet-900/30"   },
];

// ── Board helpers ─────────────────────────────────────────────────────────────

const solvedBoard = (size) =>
    Array.from({ length: size * size - 1 }, (_, i) => i + 1).concat(0);

// Returns all indices reachable in one slide from idx (not crossing row/col boundaries)
const getAdjacent = (idx, size) => {
    const r = Math.floor(idx / size);
    const c = idx % size;
    const adj = [];
    if (r > 0)        adj.push(idx - size);
    if (r < size - 1) adj.push(idx + size);
    if (c > 0)        adj.push(idx - 1);
    if (c < size - 1) adj.push(idx + 1);
    return adj;
};

// True when tileIdx is directly adjacent (not diagonal) to blankIdx
export const isAdjacentToBlank = (tileIdx, blankIdx, size) => {
    const tr = Math.floor(tileIdx / size), tc = tileIdx % size;
    const br = Math.floor(blankIdx / size), bc = blankIdx % size;
    return (tr === br && Math.abs(tc - bc) === 1)
        || (tc === bc && Math.abs(tr - br) === 1);
};

// Win when tiles read 1, 2, 3, …, N-1, 0 (blank last)
export const isSolved = (board) => {
    const n = board.length;
    for (let i = 0; i < n - 1; i++) {
        if (board[i] !== i + 1) return false;
    }
    return board[n - 1] === 0;
};

// ── Shuffle ───────────────────────────────────────────────────────────────────
// Start from the solved state and apply many random valid slides.
// This guarantees a solvable board without inversion-count logic.
const shuffleBoard = (size) => {
    const board   = solvedBoard(size);
    let blankIdx  = size * size - 1;
    let prevBlank = -1;                      // avoid immediately undoing last move
    const iters   = size * size * 280;       // enough passes for any grid size

    for (let i = 0; i < iters; i++) {
        const adj  = getAdjacent(blankIdx, size).filter((j) => j !== prevBlank);
        const next = adj[Math.floor(Math.random() * adj.length)];
        board[blankIdx] = board[next];
        board[next]     = 0;
        prevBlank       = blankIdx;
        blankIdx        = next;
    }

    return { board, blankIdx };
};

// ── Zustand store ─────────────────────────────────────────────────────────────
export const useNumberPuzzleStore = create((set, get) => ({
    diffIdx:   0,
    size:      3,
    board:     solvedBoard(3),   // preview the solved state before first Start
    blankIdx:  8,
    moves:     0,
    status:    "idle",           // "idle" | "playing" | "solved"
    isLoading: true,

    setIsLoading: (v) => set({ isLoading: v }),

    // Change difficulty — show solved preview and reset counters
    selectLevel: (idx) => {
        const size = LEVELS[idx].size;
        set({
            diffIdx: idx,
            size,
            board:    solvedBoard(size),
            blankIdx: size * size - 1,
            moves:    0,
            status:   "idle",
        });
    },

    // Shuffle and begin
    startGame: () => {
        const { size } = get();
        const { board, blankIdx } = shuffleBoard(size);
        set({ board, blankIdx, moves: 0, status: "playing" });
    },

    // Re-shuffle the current difficulty (works from any game state)
    resetGame: () => {
        const { size } = get();
        const { board, blankIdx } = shuffleBoard(size);
        set({ board, blankIdx, moves: 0, status: "playing" });
    },

    // Slide the tile at tileIdx into the blank space (if adjacent)
    handleTileClick: (tileIdx) => {
        const { board, blankIdx, size, status, moves } = get();
        if (status !== "playing") return;
        if (!isAdjacentToBlank(tileIdx, blankIdx, size)) return;

        const newBoard     = board.slice();
        newBoard[blankIdx] = newBoard[tileIdx];
        newBoard[tileIdx]  = 0;
        const newMoves     = moves + 1;
        const solved       = isSolved(newBoard);

        set({
            board:    newBoard,
            blankIdx: tileIdx,
            moves:    newMoves,
            status:   solved ? "solved" : "playing",
        });
    },
}));
