import { create } from "zustand";

export const LEVELS = [
    { name: "Very Easy", size: 3, accent: "#10b981", gradient: "from-emerald-500 to-teal-400",     glow: "shadow-emerald-900/30"  },
    { name: "Easy",      size: 4, accent: "#06b6d4", gradient: "from-cyan-500 to-sky-400",         glow: "shadow-cyan-900/30"     },
    { name: "Medium",    size: 5, accent: "#eab308", gradient: "from-yellow-500 to-amber-400",     glow: "shadow-yellow-900/30"   },
    { name: "Hard",      size: 6, accent: "#f97316", gradient: "from-orange-500 to-red-400",       glow: "shadow-orange-900/30"   },
    { name: "Very Hard", size: 7, accent: "#ef4444", gradient: "from-red-500 to-rose-500",         glow: "shadow-red-900/30"      },
    { name: "Insane",    size: 8, accent: "#8b5cf6", gradient: "from-violet-500 to-fuchsia-500",   glow: "shadow-violet-900/30"   },
];

const USER = "X";
const AI   = "O";

const emptyBoard = (size) => Array(size * size).fill(null);

// ── Win detection ─────────────────────────────────────────────────────────────
// Win = fill an entire row, column, or diagonal with the same symbol.
export const checkWinner = (board, size) => {
    // Rows
    for (let r = 0; r < size; r++) {
        const start = r * size;
        const row   = board.slice(start, start + size);
        if (row[0] && row.every((c) => c === row[0]))
            return { winner: row[0], line: Array.from({ length: size }, (_, i) => start + i) };
    }
    // Columns
    for (let c = 0; c < size; c++) {
        const col = Array.from({ length: size }, (_, r) => board[r * size + c]);
        if (col[0] && col.every((v) => v === col[0]))
            return { winner: col[0], line: Array.from({ length: size }, (_, r) => r * size + c) };
    }
    // Main diagonal (top-left → bottom-right)
    const d1 = Array.from({ length: size }, (_, i) => board[i * size + i]);
    if (d1[0] && d1.every((v) => v === d1[0]))
        return { winner: d1[0], line: Array.from({ length: size }, (_, i) => i * size + i) };
    // Anti-diagonal (top-right → bottom-left)
    const d2 = Array.from({ length: size }, (_, i) => board[i * size + (size - 1 - i)]);
    if (d2[0] && d2.every((v) => v === d2[0]))
        return { winner: d2[0], line: Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)) };

    return null;
};

export const checkDraw = (board) => board.every((c) => c !== null);

// ── AI helpers ────────────────────────────────────────────────────────────────

// Pre-compute all winning lines for a board of given size
const buildLines = (size) => {
    const lines = [];
    for (let r = 0; r < size; r++)
        lines.push(Array.from({ length: size }, (_, c) => r * size + c));
    for (let c = 0; c < size; c++)
        lines.push(Array.from({ length: size }, (_, r) => r * size + c));
    lines.push(Array.from({ length: size }, (_, i) => i * size + i));
    lines.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));
    return lines;
};

// Find the single empty cell that completes a line for the given player
const findWinMove = (board, lines, size, player) => {
    for (const line of lines) {
        let playerCount = 0;
        let emptyIdx    = -1;
        for (const idx of line) {
            if (board[idx] === player) playerCount++;
            else if (board[idx] === null) emptyIdx = idx;
            else { emptyIdx = -1; break; }  // opponent cell – line blocked
        }
        if (playerCount === size - 1 && emptyIdx !== -1) return emptyIdx;
    }
    return -1;
};

// Heuristic score for an empty cell: evaluate placing `player` there
const scoreMove = (board, idx, size, lines, player, opponent, diffIdx) => {
    const newBoard  = board.slice();
    newBoard[idx]   = player;
    let score       = 0;

    for (const line of lines) {
        let pCount = 0, oCount = 0;
        for (const i of line) {
            if (newBoard[i] === player)   pCount++;
            else if (newBoard[i] === opponent) oCount++;
        }
        if (oCount === 0 && pCount > 0) score += 3 ** pCount;
        if (pCount === 0 && oCount > 0) score -= 3 ** oCount * 0.9;
    }

    // Positional bonus — center area is stronger
    const r      = Math.floor(idx / size);
    const c      = idx % size;
    const center = (size - 1) / 2;
    const dist   = Math.hypot(r - center, c - center);
    score += (size - dist) * (diffIdx >= 4 ? 5 : 2.5);

    // Controlled randomness — higher difficulty = less noise
    score += Math.random() * Math.max(0, (4 - diffIdx) * 18);

    return score;
};

// Main AI move selector
export const getAIMove = (board, size, diffIdx) => {
    const empty = board.reduce((acc, v, i) => (v === null ? [...acc, i] : acc), []);
    if (empty.length === 0) return -1;

    const lines = buildLines(size);

    // Very Easy: mostly random with occasional win/block
    if (diffIdx === 0) {
        const win   = findWinMove(board, lines, size, AI);
        if (win !== -1 && Math.random() > 0.45) return win;
        const block = findWinMove(board, lines, size, USER);
        if (block !== -1 && Math.random() > 0.55) return block;
        return empty[Math.floor(Math.random() * empty.length)];
    }

    // Always take the win if available
    const winMove = findWinMove(board, lines, size, AI);
    if (winMove !== -1) return winMove;

    // Always block the user from winning
    const blockMove = findWinMove(board, lines, size, USER);
    if (blockMove !== -1) return blockMove;

    // Easy: prefer center → corners → random
    if (diffIdx === 1) {
        const mid     = Math.floor(size / 2);
        const centerI = mid * size + mid;
        if (board[centerI] === null) return centerI;
        const corners = [0, size - 1, (size - 1) * size, size * size - 1].filter((i) => board[i] === null);
        if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
        return empty[Math.floor(Math.random() * empty.length)];
    }

    // Medium → Insane: heuristic scoring
    let best      = -Infinity;
    let bestMoves = [];
    for (const idx of empty) {
        const s = scoreMove(board, idx, size, lines, AI, USER, diffIdx);
        if (s > best)       { best = s; bestMoves = [idx]; }
        else if (s === best) bestMoves.push(idx);
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
};

// ── Zustand store ─────────────────────────────────────────────────────────────
export const useTicTacToeStore = create((set, get) => ({
    diffIdx:    0,
    board:      emptyBoard(3),
    size:       3,
    isUserTurn: true,
    // "idle" | "playing" | "win" | "lose" | "draw"
    status:     "idle",
    winLine:    null,
    isLoading:  true,

    setIsLoading: (v) => set({ isLoading: v }),

    selectLevel: (idx) => {
        const size = LEVELS[idx].size;
        set({ diffIdx: idx, board: emptyBoard(size), size, isUserTurn: true, status: "idle", winLine: null });
    },

    startGame: () => {
        const { size } = get();
        set({ board: emptyBoard(size), isUserTurn: true, status: "playing", winLine: null });
    },

    resetGame: () => {
        const { size } = get();
        set({ board: emptyBoard(size), isUserTurn: true, status: "idle", winLine: null });
    },

    handleCellClick: (idx) => {
        const { board, size, isUserTurn, status, diffIdx } = get();
        if (!isUserTurn || status !== "playing" || board[idx] !== null) return;

        // Place user symbol
        const next = board.slice();
        next[idx]  = USER;

        const result = checkWinner(next, size);
        if (result) { set({ board: next, isUserTurn: false, status: "win",  winLine: result.line }); return; }
        if (checkDraw(next)) { set({ board: next, isUserTurn: false, status: "draw", winLine: null }); return; }

        set({ board: next, isUserTurn: false });

        // AI responds after a short thinking delay
        setTimeout(() => {
            const { board: current, size: s, diffIdx: d } = get();
            const aiIdx = getAIMove(current, s, d);
            if (aiIdx === -1) return;

            const aiBoard  = current.slice();
            aiBoard[aiIdx] = AI;

            const aiResult = checkWinner(aiBoard, s);
            if (aiResult) { set({ board: aiBoard, isUserTurn: false, status: "lose", winLine: aiResult.line }); return; }
            if (checkDraw(aiBoard)) { set({ board: aiBoard, isUserTurn: true, status: "draw", winLine: null }); return; }

            set({ board: aiBoard, isUserTurn: true });
        }, 420);
    },
}));
