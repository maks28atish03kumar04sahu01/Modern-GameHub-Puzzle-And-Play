import { useState, useRef, useCallback, useEffect } from "react";

// ── Board constants ───────────────────────────────────────────────────────────
const COLS = 10;
const ROWS = 20;

// ── Difficulty settings ───────────────────────────────────────────────────────
export const DIFFICULTIES = [
    { name: "Very Easy", interval: 1000, gradient: "from-emerald-500 to-teal-400",     accent: "#10b981" },
    { name: "Easy",      interval: 720,  gradient: "from-cyan-500 to-sky-400",         accent: "#06b6d4" },
    { name: "Medium",    interval: 480,  gradient: "from-yellow-500 to-amber-400",     accent: "#eab308" },
    { name: "Hard",      interval: 300,  gradient: "from-orange-500 to-red-400",       accent: "#f97316" },
    { name: "Very Hard", interval: 160,  gradient: "from-red-500 to-rose-500",         accent: "#ef4444" },
    { name: "Insane",    interval: 70,   gradient: "from-violet-500 to-fuchsia-500",   accent: "#8b5cf6" },
];

// ── Tetromino definitions (SRS rotation states) ───────────────────────────────
export const TETROMINOES = {
    I: {
        color: "#06b6d4",
        shapes: [
            [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
            [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
            [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
            [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
        ],
    },
    O: {
        color: "#eab308",
        shapes: [
            [[1,1],[1,1]],
            [[1,1],[1,1]],
            [[1,1],[1,1]],
            [[1,1],[1,1]],
        ],
    },
    T: {
        color: "#8b5cf6",
        shapes: [
            [[0,1,0],[1,1,1],[0,0,0]],
            [[0,1,0],[0,1,1],[0,1,0]],
            [[0,0,0],[1,1,1],[0,1,0]],
            [[0,1,0],[1,1,0],[0,1,0]],
        ],
    },
    S: {
        color: "#10b981",
        shapes: [
            [[0,1,1],[1,1,0],[0,0,0]],
            [[0,1,0],[0,1,1],[0,0,1]],
            [[0,0,0],[0,1,1],[1,1,0]],
            [[1,0,0],[1,1,0],[0,1,0]],
        ],
    },
    Z: {
        color: "#ef4444",
        shapes: [
            [[1,1,0],[0,1,1],[0,0,0]],
            [[0,0,1],[0,1,1],[0,1,0]],
            [[0,0,0],[1,1,0],[0,1,1]],
            [[0,1,0],[1,1,0],[1,0,0]],
        ],
    },
    J: {
        color: "#3b82f6",
        shapes: [
            [[1,0,0],[1,1,1],[0,0,0]],
            [[0,1,1],[0,1,0],[0,1,0]],
            [[0,0,0],[1,1,1],[0,0,1]],
            [[0,1,0],[0,1,0],[1,1,0]],
        ],
    },
    L: {
        color: "#f97316",
        shapes: [
            [[0,0,1],[1,1,1],[0,0,0]],
            [[0,1,0],[0,1,0],[0,1,1]],
            [[0,0,0],[1,1,1],[1,0,0]],
            [[1,1,0],[0,1,0],[0,1,0]],
        ],
    },
};

const PIECE_TYPES  = Object.keys(TETROMINOES);
// Points for 1-4 line clears, multiplied by current level
const SCORE_TABLE  = [0, 100, 300, 500, 800];

// ── Pure helpers ──────────────────────────────────────────────────────────────

const createBoard = () =>
    Array.from({ length: ROWS }, () => Array(COLS).fill(null));

const randomType = () =>
    PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];

// Returns true if the shape at (px, py) fits on the board without overlap
const isValidPos = (board, shape, px, py) => {
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (!shape[r][c]) continue;
            const col = px + c;
            const row = py + r;
            if (col < 0 || col >= COLS || row >= ROWS) return false;
            if (row >= 0 && board[row][col] !== null) return false;
        }
    }
    return true;
};

// Returns the lowest y where the piece can rest (ghost piece position)
const getGhostY = (board, shape, px, py) => {
    let gy = py;
    while (isValidPos(board, shape, px, gy + 1)) gy++;
    return gy;
};

// ── Canvas cell drawing ───────────────────────────────────────────────────────
const drawCell = (ctx, x, y, w, h, color, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle   = color;
    ctx.shadowColor = color;
    ctx.shadowBlur  = alpha === 1 ? 10 : 0;
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.shadowBlur  = 0;
    if (alpha === 1) {
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(x + 2, y + 2, w - 4, 4);
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
    }
    ctx.globalAlpha = 1;
};

// ── Main hook ─────────────────────────────────────────────────────────────────
export const useTetris = () => {
    // ── UI state (triggers React re-renders for overlay / score panel) ────
    const [diffIdx,   setDiffIdx]   = useState(0);
    const [status,    setStatus]    = useState("idle");  // idle|playing|paused|over
    const [score,     setScore]     = useState(0);
    const [level,     setLevel]     = useState(1);
    const [lines,     setLines]     = useState(0);
    const [nextType,  setNextType]  = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // ── Game refs (mutated every frame — never cause re-renders) ──────────
    const canvasRef    = useRef(null);
    const boardRef     = useRef(createBoard());
    const pieceRef     = useRef(null);
    const nextTypeRef  = useRef(null);
    const statusRef    = useRef("idle");
    const scoreRef     = useRef(0);
    const linesRef     = useRef(0);
    const levelRef     = useRef(1);
    const diffIdxRef   = useRef(0);
    const intervalRef  = useRef(null);
    const flashRef     = useRef([]);      // row indices currently flashing (line clear)
    const clearingRef  = useRef(false);  // true while line-clear animation plays

    // gravityTickRef holds the latest gravity step fn so setInterval never goes stale
    const gravityTickRef = useRef(null);

    // ── Canvas draw ───────────────────────────────────────────────────────
    const drawCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr  = window.devicePixelRatio || 1;
        const cssW = canvas.offsetWidth;
        const cssH = canvas.offsetHeight;
        if (cssW === 0 || cssH === 0) return;

        const tw = Math.round(cssW * dpr);
        const th = Math.round(cssH * dpr);
        if (canvas.width !== tw || canvas.height !== th) {
            canvas.width  = tw;
            canvas.height = th;
        }

        const ctx   = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const cellW = cssW / COLS;
        const cellH = cssH / ROWS;
        const board = boardRef.current;
        const piece = pieceRef.current;

        // Background
        ctx.fillStyle = "rgb(6, 8, 18)";
        ctx.fillRect(0, 0, cssW, cssH);

        // Grid lines
        ctx.strokeStyle = "rgba(20, 30, 58, 1)";
        ctx.lineWidth   = 0.5;
        for (let c = 1; c < COLS; c++) {
            ctx.beginPath(); ctx.moveTo(c * cellW, 0); ctx.lineTo(c * cellW, cssH); ctx.stroke();
        }
        for (let r = 1; r < ROWS; r++) {
            ctx.beginPath(); ctx.moveTo(0, r * cellH); ctx.lineTo(cssW, r * cellH); ctx.stroke();
        }

        // Line-clear flash rows
        for (const fr of flashRef.current) {
            ctx.fillStyle = "rgba(255,255,255,0.88)";
            ctx.fillRect(0, fr * cellH, cssW, cellH);
        }

        // Landed board cells
        for (let r = 0; r < ROWS; r++) {
            if (flashRef.current.includes(r)) continue;
            for (let c = 0; c < COLS; c++) {
                if (board[r][c]) drawCell(ctx, c * cellW, r * cellH, cellW, cellH, board[r][c]);
            }
        }

        // Ghost piece
        if (piece && statusRef.current === "playing" && !clearingRef.current) {
            const shape = TETROMINOES[piece.type].shapes[piece.rotation];
            const gy    = getGhostY(board, shape, piece.x, piece.y);
            if (gy !== piece.y) {
                for (let r = 0; r < shape.length; r++) {
                    for (let c = 0; c < shape[r].length; c++) {
                        if (!shape[r][c]) continue;
                        const row = gy + r;
                        if (row >= 0) drawCell(ctx, (piece.x + c) * cellW, row * cellH, cellW, cellH, TETROMINOES[piece.type].color, 0.16);
                    }
                }
            }
        }

        // Active piece
        if (piece && !clearingRef.current) {
            const shape = TETROMINOES[piece.type].shapes[piece.rotation];
            for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                    if (!shape[r][c]) continue;
                    const row = piece.y + r;
                    if (row >= 0) drawCell(ctx, (piece.x + c) * cellW, row * cellH, cellW, cellH, TETROMINOES[piece.type].color);
                }
            }
        }
    }, []);

    // ── Drop interval based on difficulty + current level ─────────────────
    const getDropInterval = useCallback(() => {
        const base = DIFFICULTIES[diffIdxRef.current].interval;
        const lvl  = levelRef.current;
        return Math.max(40, Math.round(base * Math.pow(0.87, lvl - 1)));
    }, []);

    // ── Spawn a new piece ─────────────────────────────────────────────────
    const spawnPiece = useCallback(() => {
        const board = boardRef.current;
        const type  = nextTypeRef.current || randomType();
        const next  = randomType();
        nextTypeRef.current = next;
        setNextType(next);

        const shape  = TETROMINOES[type].shapes[0];
        const startX = Math.floor((COLS - shape[0].length) / 2);
        const startY = 0;

        // Top-out: any filled cell at spawn position → game over
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (!shape[r][c]) continue;
                const row = startY + r;
                if (row >= 0 && board[row]?.[startX + c] !== null) {
                    statusRef.current = "over";
                    setStatus("over");
                    clearInterval(intervalRef.current);
                    drawCanvas();
                    return;
                }
            }
        }

        pieceRef.current = { type, rotation: 0, x: startX, y: startY };
        drawCanvas();
    }, [drawCanvas]);

    // ── Lock piece + clear lines ──────────────────────────────────────────
    const lockAndProcess = useCallback(() => {
        if (clearingRef.current) return;

        const piece = pieceRef.current;
        if (!piece) return;

        const board    = boardRef.current;
        const shape    = TETROMINOES[piece.type].shapes[piece.rotation];
        const color    = TETROMINOES[piece.type].color;
        const newBoard = board.map(row => [...row]);

        let topOut = false;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (!shape[r][c]) continue;
                const row = piece.y + r;
                if (row < 0) { topOut = true; continue; } // above board = top-out
                newBoard[row][piece.x + c] = color;
            }
        }

        boardRef.current = newBoard;
        pieceRef.current = null;

        if (topOut) {
            statusRef.current = "over";
            setStatus("over");
            clearInterval(intervalRef.current);
            drawCanvas();
            return;
        }

        // Find completed lines
        const cleared = newBoard.reduce((acc, row, i) => {
            if (row.every(cell => cell !== null)) acc.push(i);
            return acc;
        }, []);

        if (cleared.length > 0) {
            // Flash animation before clearing
            clearingRef.current = true;
            clearInterval(intervalRef.current);
            flashRef.current = cleared;
            drawCanvas();

            setTimeout(() => {
                flashRef.current = [];
                const after = boardRef.current.filter((_, i) => !cleared.includes(i));
                while (after.length < ROWS) after.unshift(Array(COLS).fill(null));
                boardRef.current = after;

                const newLines  = linesRef.current + cleared.length;
                const points    = SCORE_TABLE[Math.min(cleared.length, 4)] * levelRef.current;
                const newScore  = scoreRef.current + points;
                const newLevel  = Math.floor(newLines / 10) + 1;

                linesRef.current = newLines;
                scoreRef.current = newScore;
                setLines(newLines);
                setScore(newScore);
                if (newLevel !== levelRef.current) {
                    levelRef.current = newLevel;
                    setLevel(newLevel);
                }

                clearingRef.current = false;
                if (statusRef.current === "playing") {
                    spawnPiece();
                    clearInterval(intervalRef.current);
                    intervalRef.current = setInterval(() => gravityTickRef.current?.(), getDropInterval());
                }
            }, 140);
        } else {
            spawnPiece();
        }
    }, [drawCanvas, spawnPiece, getDropInterval]);

    // ── Keep gravityTickRef fresh every render (latest-ref pattern) ────────
    // No deps array: this runs after every render, always updating the closure
    useEffect(() => {
        gravityTickRef.current = () => {
            if (statusRef.current !== "playing" || clearingRef.current) return;
            const piece = pieceRef.current;
            if (!piece) return;
            const shape = TETROMINOES[piece.type].shapes[piece.rotation];
            if (isValidPos(boardRef.current, shape, piece.x, piece.y + 1)) {
                pieceRef.current = { ...piece, y: piece.y + 1 };
                drawCanvas();
            } else {
                lockAndProcess();
            }
        };
    });

    // ── Start/restart gravity interval ────────────────────────────────────
    const startGravity = useCallback(() => {
        clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => gravityTickRef.current?.(), getDropInterval());
    }, [getDropInterval]);

    // ── Player actions ────────────────────────────────────────────────────

    const moveLeft = useCallback(() => {
        if (statusRef.current !== "playing" || clearingRef.current) return;
        const piece = pieceRef.current;
        if (!piece) return;
        const shape = TETROMINOES[piece.type].shapes[piece.rotation];
        if (isValidPos(boardRef.current, shape, piece.x - 1, piece.y)) {
            pieceRef.current = { ...piece, x: piece.x - 1 };
            drawCanvas();
        }
    }, [drawCanvas]);

    const moveRight = useCallback(() => {
        if (statusRef.current !== "playing" || clearingRef.current) return;
        const piece = pieceRef.current;
        if (!piece) return;
        const shape = TETROMINOES[piece.type].shapes[piece.rotation];
        if (isValidPos(boardRef.current, shape, piece.x + 1, piece.y)) {
            pieceRef.current = { ...piece, x: piece.x + 1 };
            drawCanvas();
        }
    }, [drawCanvas]);

    const rotate = useCallback(() => {
        if (statusRef.current !== "playing" || clearingRef.current) return;
        const piece = pieceRef.current;
        if (!piece) return;
        const nextRot = (piece.rotation + 1) % 4;
        const shape   = TETROMINOES[piece.type].shapes[nextRot];
        const board   = boardRef.current;
        // Try with wall kicks: center, left, right, further left, further right
        for (const dx of [0, -1, 1, -2, 2]) {
            if (isValidPos(board, shape, piece.x + dx, piece.y)) {
                pieceRef.current = { ...piece, rotation: nextRot, x: piece.x + dx };
                drawCanvas();
                return;
            }
        }
    }, [drawCanvas]);

    const softDrop = useCallback(() => {
        if (statusRef.current !== "playing" || clearingRef.current) return;
        const piece = pieceRef.current;
        if (!piece) return;
        const shape = TETROMINOES[piece.type].shapes[piece.rotation];
        if (isValidPos(boardRef.current, shape, piece.x, piece.y + 1)) {
            pieceRef.current = { ...piece, y: piece.y + 1 };
            scoreRef.current += 1;
            setScore(scoreRef.current);
            drawCanvas();
        } else {
            lockAndProcess();
        }
    }, [drawCanvas, lockAndProcess]);

    const hardDrop = useCallback(() => {
        if (statusRef.current !== "playing" || clearingRef.current) return;
        const piece = pieceRef.current;
        if (!piece) return;
        const shape = TETROMINOES[piece.type].shapes[piece.rotation];
        let dropY = piece.y;
        while (isValidPos(boardRef.current, shape, piece.x, dropY + 1)) dropY++;
        scoreRef.current += (dropY - piece.y) * 2;
        setScore(scoreRef.current);
        pieceRef.current = { ...piece, y: dropY };
        lockAndProcess();
    }, [lockAndProcess]);

    const pauseGame = useCallback(() => {
        if (statusRef.current !== "playing") return;
        statusRef.current = "paused";
        setStatus("paused");
        clearInterval(intervalRef.current);
    }, []);

    const resumeGame = useCallback(() => {
        if (statusRef.current !== "paused") return;
        statusRef.current = "playing";
        setStatus("playing");
        startGravity();
    }, [startGravity]);

    const startGame = useCallback(() => {
        clearInterval(intervalRef.current);
        boardRef.current    = createBoard();
        pieceRef.current    = null;
        flashRef.current    = [];
        clearingRef.current = false;
        scoreRef.current    = 0;
        linesRef.current    = 0;
        levelRef.current    = 1;
        statusRef.current   = "playing";

        const firstNext = randomType();
        nextTypeRef.current = firstNext;

        setScore(0);
        setLevel(1);
        setLines(0);
        setNextType(firstNext);
        setStatus("playing");

        spawnPiece();
        startGravity();
    }, [spawnPiece, startGravity]);

    const resetGame = useCallback(() => {
        clearInterval(intervalRef.current);
        boardRef.current    = createBoard();
        pieceRef.current    = null;
        nextTypeRef.current = null;
        flashRef.current    = [];
        clearingRef.current = false;
        scoreRef.current    = 0;
        linesRef.current    = 0;
        levelRef.current    = 1;
        statusRef.current   = "idle";

        setScore(0);
        setLevel(1);
        setLines(0);
        setNextType(null);
        setStatus("idle");
        requestAnimationFrame(() => drawCanvas());
    }, [drawCanvas]);

    const selectDiff = useCallback((idx) => {
        diffIdxRef.current = idx;
        setDiffIdx(idx);
        resetGame();
    }, [resetGame]);

    // ── Lifecycle ─────────────────────────────────────────────────────────
    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        if (!isLoading) requestAnimationFrame(() => drawCanvas());
    }, [isLoading, drawCanvas]);

    // Redraw board when game is not running (after status change)
    useEffect(() => {
        if (status !== "playing") {
            const id = requestAnimationFrame(() => drawCanvas());
            return () => cancelAnimationFrame(id);
        }
    }, [status, drawCanvas]);

    // Cleanup on unmount
    useEffect(() => () => clearInterval(intervalRef.current), []);

    return {
        canvasRef,
        diffIdx, status, score, level, lines, nextType, isLoading,
        selectDiff, startGame, resetGame, pauseGame, resumeGame,
        moveLeft, moveRight, rotate, softDrop, hardDrop,
    };
};
