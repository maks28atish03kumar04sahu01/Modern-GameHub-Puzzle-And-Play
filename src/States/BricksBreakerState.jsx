import { useState, useRef, useCallback, useEffect } from "react";

export const GAME_W = 480;
export const GAME_H = 640;

const BALL_R   = 9;
const PADDLE_H = 14;
const PADDLE_Y = 600;
const BRICK_H  = 18;
const GAP      = 5;

export const LEVELS = [
    { name: "Very Easy", brickCount: 20, speed: 4.0, paddleW: 120, gradient: "from-emerald-500 to-teal-400",     accent: "#10b981" },
    { name: "Easy",      brickCount: 30, speed: 4.8, paddleW: 100, gradient: "from-cyan-500 to-sky-400",         accent: "#06b6d4" },
    { name: "Medium",    brickCount: 40, speed: 5.8, paddleW: 90,  gradient: "from-yellow-500 to-amber-400",     accent: "#eab308" },
    { name: "Hard",      brickCount: 50, speed: 6.8, paddleW: 80,  gradient: "from-orange-500 to-red-400",       accent: "#f97316" },
    { name: "Very Hard", brickCount: 50, speed: 8.0, paddleW: 70,  gradient: "from-red-500 to-rose-500",         accent: "#ef4444" },
    { name: "Insane",    brickCount: 50, speed: 9.5, paddleW: 55,  gradient: "from-violet-500 to-fuchsia-500",   accent: "#8b5cf6" },
];

export const BRICK_COLORS = [
    { color: "#ef4444", points: 5, name: "Red"    },
    { color: "#3b82f6", points: 4, name: "Blue"   },
    { color: "#eab308", points: 3, name: "Yellow" },
    { color: "#e2e8f0", points: 2, name: "White"  },
    { color: "#f97316", points: 1, name: "Orange" },
];

const [RED, BLUE, YELLOW, WHITE, ORANGE] = BRICK_COLORS;

// ── Brick helpers ─────────────────────────────────────────────────────────────

// Maximum brick width that fits n bricks across the board (10px total margin)
const bwFor = (n) => Math.floor((GAME_W - 20 - (n - 1) * GAP) / n);

// Create a centered row of n bricks at vertical position y
const brickRow = (n, y, colorObj, bw, xOff = 0) => {
    const w      = bw ?? bwFor(n);
    const totalW = n * w + (n - 1) * GAP;
    const x0     = (GAME_W - totalW) / 2 + xOff;
    return Array.from({ length: n }, (_, c) => ({
        x: x0 + c * (w + GAP),
        y, w, h: BRICK_H,
        color:  colorObj.color,
        points: colorObj.points,
        alive:  true,
    }));
};

// ── Brick patterns for each difficulty ───────────────────────────────────────
const PATTERNS = [
    // Very Easy (20): simple 5×4 grid
    () => {
        const bw = bwFor(5), dy = 27, y0 = 82;
        return [
            ...brickRow(5, y0,       RED,    bw),
            ...brickRow(5, y0 + dy,  BLUE,   bw),
            ...brickRow(5, y0+dy*2,  YELLOW, bw),
            ...brickRow(5, y0+dy*3,  ORANGE, bw),
        ];
    },

    // Easy (30): staggered 6×5 grid
    () => {
        const bw = bwFor(6), dy = 27, y0 = 70;
        return [
            ...brickRow(6, y0,       BLUE,   bw),
            ...brickRow(6, y0+dy,    RED,    bw),
            ...brickRow(6, y0+dy*2,  YELLOW, bw),
            ...brickRow(6, y0+dy*3,  WHITE,  bw),
            ...brickRow(6, y0+dy*4,  ORANGE, bw),
        ];
    },

    // Medium (40): diamond  4+6+8+8+6+4+4 = 40
    () => {
        const dy = 26, y0 = 52;
        return [
            ...brickRow(4,  y0,       RED,    bwFor(4)),
            ...brickRow(6,  y0+dy,    BLUE,   bwFor(6)),
            ...brickRow(8,  y0+dy*2,  YELLOW, bwFor(8)),
            ...brickRow(8,  y0+dy*3,  WHITE,  bwFor(8)),
            ...brickRow(6,  y0+dy*4,  RED,    bwFor(6)),
            ...brickRow(4,  y0+dy*5,  BLUE,   bwFor(4)),
            ...brickRow(4,  y0+dy*6,  YELLOW, bwFor(4)),
        ];
    },

    // Hard (50): inverted funnel  4+6+8+8+8+8+8 = 50
    () => {
        const dy = 26, y0 = 52;
        const bw8 = bwFor(8);
        return [
            ...brickRow(4, y0,       RED,    bwFor(4)),
            ...brickRow(6, y0+dy,    BLUE,   bwFor(6)),
            ...brickRow(8, y0+dy*2,  YELLOW, bw8),
            ...brickRow(8, y0+dy*3,  WHITE,  bw8),
            ...brickRow(8, y0+dy*4,  RED,    bw8),
            ...brickRow(8, y0+dy*5,  BLUE,   bw8),
            ...brickRow(8, y0+dy*6,  ORANGE, bw8),
        ];
    },

    // Very Hard (50): zig-zag  8+6+8+6+8+6+8 = 50
    () => {
        const bw8 = bwFor(8), bw6 = bwFor(6), dy = 26, y0 = 52, shift = 22;
        return [
            ...brickRow(8, y0,       RED,    bw8, 0),
            ...brickRow(6, y0+dy,    YELLOW, bw6, shift),
            ...brickRow(8, y0+dy*2,  BLUE,   bw8, 0),
            ...brickRow(6, y0+dy*3,  WHITE,  bw6, -shift),
            ...brickRow(8, y0+dy*4,  ORANGE, bw8, 0),
            ...brickRow(6, y0+dy*5,  RED,    bw6, shift),
            ...brickRow(8, y0+dy*6,  BLUE,   bw8, 0),
        ];
    },

    // Insane (50): mixed density  10+8+10+4+8+10 = 50
    () => {
        const dy = 24, y0 = 46;
        return [
            ...brickRow(10, y0,       RED,    bwFor(10)),
            ...brickRow(8,  y0+dy,    BLUE,   bwFor(8)),
            ...brickRow(10, y0+dy*2,  YELLOW, bwFor(10)),
            ...brickRow(4,  y0+dy*3,  WHITE,  bwFor(4)),
            ...brickRow(8,  y0+dy*4,  ORANGE, bwFor(8)),
            ...brickRow(10, y0+dy*5,  RED,    bwFor(10)),
        ];
    },
];

// ── Canvas draw helper ────────────────────────────────────────────────────────
const roundFill = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
};

// ── Main hook ─────────────────────────────────────────────────────────────────
export const useBricksBreaker = () => {
    // UI state (triggers re-renders for score panel / overlay)
    const [diffIdx,   setDiffIdx]   = useState(0);
    const [status,    setStatus]    = useState("idle");   // idle|playing|won|over
    const [score,     setScore]     = useState(0);
    const [remaining, setRemaining] = useState(20);
    const [isLoading, setIsLoading] = useState(true);

    // Game refs — updated every frame without React re-renders
    const canvasRef    = useRef(null);
    const ballRef      = useRef(null);
    const paddleRef    = useRef(null);
    const bricksRef    = useRef([]);
    const rafRef       = useRef(null);
    const statusRef    = useRef("idle");
    const scoreRef     = useRef(0);
    const remainRef    = useRef(0);
    const speedRef     = useRef(4);
    const bricksHitRef = useRef(0);
    const diffIdxRef   = useRef(0);

    // ── Draw one canvas frame ─────────────────────────────────────────────
    const drawFrame = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr  = window.devicePixelRatio || 1;
        const cssW = canvas.offsetWidth;
        const cssH = canvas.offsetHeight;
        if (cssW === 0 || cssH === 0) return;

        // Resize backing store only when needed
        const tw = Math.round(cssW * dpr);
        const th = Math.round(cssH * dpr);
        if (canvas.width !== tw || canvas.height !== th) {
            canvas.width  = tw;
            canvas.height = th;
        }

        const ctx = canvas.getContext("2d");
        // Map logical game coords → physical canvas pixels
        ctx.setTransform(dpr * cssW / GAME_W, 0, 0, dpr * cssH / GAME_H, 0, 0);

        const ball   = ballRef.current;
        const paddle = paddleRef.current;
        const bricks = bricksRef.current;

        // Background
        ctx.fillStyle = "rgb(6, 8, 18)";
        ctx.fillRect(0, 0, GAME_W, GAME_H);

        // Subtle grid lines
        ctx.strokeStyle = "rgba(20, 28, 55, 1)";
        ctx.lineWidth   = 0.5;
        for (let i = 1; i < 20; i++) {
            const x = i * GAME_W / 20;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GAME_H); ctx.stroke();
        }
        for (let i = 1; i < 27; i++) {
            const y = i * GAME_H / 27;
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(GAME_W, y); ctx.stroke();
        }

        // Bricks
        for (const b of bricks) {
            if (!b.alive) continue;
            ctx.fillStyle   = b.color;
            ctx.shadowColor = b.color;
            ctx.shadowBlur  = 9;
            roundFill(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 3);
            ctx.shadowBlur  = 0;
            // Inner top-edge highlight
            ctx.fillStyle   = "rgba(255,255,255,0.2)";
            roundFill(ctx, b.x + 3, b.y + 2, b.w - 6, 5, 2);
        }

        // Paddle
        if (paddle) {
            ctx.fillStyle   = "#7c3aed";
            ctx.shadowColor = "rgba(139,92,246,0.9)";
            ctx.shadowBlur  = 24;
            roundFill(ctx, paddle.x, PADDLE_Y, paddle.w, PADDLE_H, 7);
            ctx.shadowBlur  = 0;
            ctx.fillStyle   = "rgba(255,255,255,0.28)";
            roundFill(ctx, paddle.x + 5, PADDLE_Y + 3, paddle.w - 10, 4, 2);
        }

        // Ball — in idle state, park it on the paddle center
        if (ball) {
            const idle = ball.dx === 0 && ball.dy === 0;
            const bx   = idle && paddle ? paddle.x + paddle.w / 2 : ball.x;
            const by   = idle ? PADDLE_Y - BALL_R - 2                : ball.y;

            ctx.beginPath();
            ctx.arc(bx, by, BALL_R + 5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(6,182,212,0.12)";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(bx, by, BALL_R, 0, Math.PI * 2);
            ctx.fillStyle   = "#06b6d4";
            ctx.shadowColor = "rgba(6,182,212,0.95)";
            ctx.shadowBlur  = 20;
            ctx.fill();
            ctx.shadowBlur  = 0;

            ctx.beginPath();
            ctx.arc(bx - 2.5, by - 2.5, BALL_R * 0.38, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,255,255,0.55)";
            ctx.fill();
        }
    }, []);

    // ── Game loop (runs every rAF frame while playing) ────────────────────
    const gameLoop = useCallback(() => {
        if (statusRef.current !== "playing") return;

        const ball   = ballRef.current;
        const paddle = paddleRef.current;
        const bricks = bricksRef.current;
        if (!ball || !paddle) return;

        // Move ball
        ball.x += ball.dx;
        ball.y += ball.dy;

        // Wall collisions
        if (ball.x - BALL_R < 0)      { ball.x = BALL_R;           ball.dx =  Math.abs(ball.dx); }
        if (ball.x + BALL_R > GAME_W)  { ball.x = GAME_W - BALL_R;  ball.dx = -Math.abs(ball.dx); }
        if (ball.y - BALL_R < 0)       { ball.y = BALL_R;           ball.dy =  Math.abs(ball.dy); }

        // Ball lost — fell below the screen
        if (ball.y - BALL_R > GAME_H) {
            statusRef.current = "over";
            setStatus("over");
            drawFrame();
            return;
        }

        // Paddle collision — only when ball is moving downward
        if (
            ball.dy > 0 &&
            ball.y + BALL_R >= PADDLE_Y &&
            ball.y - BALL_R <= PADDLE_Y + PADDLE_H &&
            ball.x >= paddle.x - BALL_R * 0.4 &&
            ball.x <= paddle.x + paddle.w + BALL_R * 0.4
        ) {
            // Angle depends on where the ball hit the paddle (-1 to +1)
            const rel   = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
            const angle = rel * (Math.PI / 3); // max ±60°
            const sp    = speedRef.current;
            ball.dx = Math.sin(angle) * sp;
            ball.dy = -Math.abs(Math.cos(angle) * sp);
            ball.y  = PADDLE_Y - BALL_R - 1; // avoid sticking
        }

        // Brick collisions (circle–AABB)
        let scoreChanged = false;
        let newScore     = scoreRef.current;
        let newRemain    = remainRef.current;

        for (let i = 0; i < bricks.length; i++) {
            const b = bricks[i];
            if (!b.alive) continue;

            // Closest point on brick to ball center
            const nearX = Math.max(b.x, Math.min(ball.x, b.x + b.w));
            const nearY = Math.max(b.y, Math.min(ball.y, b.y + b.h));
            const dxN   = ball.x - nearX;
            const dyN   = ball.y - nearY;

            if (dxN * dxN + dyN * dyN < BALL_R * BALL_R) {
                b.alive     = false;
                newScore   += b.points;
                newRemain  -= 1;
                scoreChanged = true;

                // Determine hit side by normalising offsets against half-extents
                const bcx = b.x + b.w / 2;
                const bcy = b.y + b.h / 2;
                if (Math.abs(ball.x - bcx) / (b.w / 2) > Math.abs(ball.y - bcy) / (b.h / 2)) {
                    ball.dx = -ball.dx; // left/right face
                } else {
                    ball.dy = -ball.dy; // top/bottom face
                }

                // Gradually speed up every 5 bricks
                bricksHitRef.current++;
                if (bricksHitRef.current % 5 === 0) {
                    const maxSp = LEVELS[diffIdxRef.current].speed * 1.65;
                    speedRef.current = Math.min(maxSp, speedRef.current * 1.06);
                    const curSp = Math.hypot(ball.dx, ball.dy);
                    if (curSp > 0) {
                        const scale = speedRef.current / curSp;
                        ball.dx *= scale;
                        ball.dy *= scale;
                    }
                }

                break; // one brick per frame to avoid multi-collision bugs
            }
        }

        if (scoreChanged) {
            scoreRef.current = newScore;
            remainRef.current = newRemain;
            setScore(newScore);
            setRemaining(newRemain);

            if (newRemain <= 0) {
                statusRef.current = "won";
                setStatus("won");
                drawFrame();
                return;
            }
        }

        drawFrame();
        rafRef.current = requestAnimationFrame(gameLoop);
    }, [drawFrame]);

    // ── Init / reset game state ───────────────────────────────────────────
    const initGame = useCallback((idx) => {
        cancelAnimationFrame(rafRef.current);
        statusRef.current = "idle";

        const level  = LEVELS[idx];
        const bricks = PATTERNS[idx]();

        diffIdxRef.current   = idx;
        bricksRef.current    = bricks;
        speedRef.current     = level.speed;
        bricksHitRef.current = 0;
        scoreRef.current     = 0;
        remainRef.current    = bricks.length;

        paddleRef.current = { x: (GAME_W - level.paddleW) / 2, w: level.paddleW };
        ballRef.current   = { x: GAME_W / 2, y: PADDLE_Y - BALL_R - 2, dx: 0, dy: 0 };

        setStatus("idle");
        setScore(0);
        setRemaining(bricks.length);
    }, []);

    // ── Start / launch ball ───────────────────────────────────────────────
    const startGame = useCallback(() => {
        const sp    = speedRef.current;
        const angle = -(Math.PI / 2) + (Math.random() * 0.72 - 0.36); // ≈ -90° ±20°
        ballRef.current.dx = Math.cos(angle) * sp;
        ballRef.current.dy = Math.sin(angle) * sp;

        statusRef.current = "playing";
        setStatus("playing");

        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(gameLoop);
    }, [gameLoop]);

    // ── Difficulty change ─────────────────────────────────────────────────
    const selectDiff = useCallback((idx) => {
        diffIdxRef.current = idx;
        setDiffIdx(idx);
        initGame(idx);
        requestAnimationFrame(() => drawFrame());
    }, [initGame, drawFrame]);

    // ── Restart ───────────────────────────────────────────────────────────
    const restartGame = useCallback(() => {
        initGame(diffIdxRef.current);
        requestAnimationFrame(() => drawFrame());
    }, [initGame, drawFrame]);

    // ── Paddle movement (mouse + touch) ───────────────────────────────────
    const movePaddle = useCallback((clientX) => {
        const canvas = canvasRef.current;
        const paddle = paddleRef.current;
        if (!canvas || !paddle) return;
        const rect   = canvas.getBoundingClientRect();
        const scaleX = GAME_W / rect.width;
        const x      = (clientX - rect.left) * scaleX;
        paddle.x = Math.max(0, Math.min(GAME_W - paddle.w, x - paddle.w / 2));
        // Redraw in idle so the user sees paddle move before clicking Start
        if (statusRef.current === "idle") requestAnimationFrame(() => drawFrame());
    }, [drawFrame]);

    const handleMouseMove  = useCallback((e) => movePaddle(e.clientX), [movePaddle]);
    const handleTouchMove  = useCallback((e) => { e.preventDefault(); movePaddle(e.touches[0].clientX); }, [movePaddle]);
    const handleTouchStart = useCallback((e) => { e.preventDefault(); movePaddle(e.touches[0].clientX); }, [movePaddle]);

    // ── Lifecycle ─────────────────────────────────────────────────────────
    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, []);

    // After skeleton, initialise and draw the board
    useEffect(() => {
        if (!isLoading) {
            initGame(0);
            requestAnimationFrame(() => drawFrame());
        }
    }, [isLoading, initGame, drawFrame]);

    // Redraw whenever the game state changes while not playing
    useEffect(() => {
        if (status !== "playing") {
            const id = requestAnimationFrame(() => drawFrame());
            return () => cancelAnimationFrame(id);
        }
    }, [status, drawFrame]);

    // Cancel rAF on unmount
    useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

    return {
        canvasRef,
        diffIdx, status, score, remaining, isLoading,
        selectDiff, startGame, restartGame,
        handleMouseMove, handleTouchMove, handleTouchStart,
    };
};
