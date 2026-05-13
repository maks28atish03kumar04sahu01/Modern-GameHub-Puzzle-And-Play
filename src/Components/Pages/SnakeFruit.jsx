import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoGameControllerSharp, IoRefreshSharp } from "react-icons/io5";
import { FaAppleAlt, FaArrowUp, FaArrowDown, FaArrowLeft, FaArrowRight, FaPause, FaPlay } from "react-icons/fa";
import { TbCherryFilled } from "react-icons/tb";
import { PiOrangeFill } from "react-icons/pi";
import { GRID, LEVELS, FRUITS, useSnakeFruitStore } from "../../States/SnakeFruitState";

// ── Fruit icon map ────────────────────────────────────────────────────────────
const FRUIT_ICONS = { apple: FaAppleAlt, cherry: TbCherryFilled, orange: PiOrangeFill };

// ── Canvas helper: rounded rect (browser-safe) ────────────────────────────────
const fillRoundRect = (ctx, x, y, w, h, r) => {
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

// ── Shimmer skeleton ──────────────────────────────────────────────────────────
const Shimmer = ({ className = "" }) => (
    <div className={`relative overflow-hidden bg-slate-800/40 rounded-xl ${className}`}>
        <motion.div
            className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-slate-500/10 to-transparent"
            animate={{ x: ["-120%", "220%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "linear", repeatDelay: 0.4 }}
        />
    </div>
);

const GameSkeleton = () => (
    <div className="min-h-screen bg-[#0c0e1a] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg space-y-5">
            <div className="text-center space-y-3">
                <Shimmer className="w-36 h-7 rounded-full mx-auto" />
                <Shimmer className="w-44 h-10 rounded-xl mx-auto" />
                <Shimmer className="w-60 h-4 rounded-lg mx-auto" />
            </div>
            <div className="rounded-2xl border border-slate-800/40 p-4 sm:p-5 space-y-4" style={{ backgroundColor: "rgba(14,16,28,0.7)" }}>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-10 rounded-xl" />)}
                </div>
                <div className="flex gap-2">
                    {Array.from({ length: 4 }).map((_, i) => <Shimmer key={i} className="h-12 flex-1 rounded-xl" />)}
                </div>
                <Shimmer className="w-full aspect-square max-w-[440px] mx-auto rounded-2xl" />
                <Shimmer className="w-[160px] h-36 rounded-2xl mx-auto" />
                <Shimmer className="w-full h-11 rounded-xl" />
                <Shimmer className="w-full h-16 rounded-xl" />
            </div>
        </div>
    </div>
);

// ── Mobile control button ─────────────────────────────────────────────────────
const CtrlBtn = ({ onClick, children, disabled }) => (
    <motion.button
        onClick={onClick}
        disabled={disabled}
        whileHover={!disabled ? { scale: 1.1 } : {}}
        whileTap={!disabled ? { scale: 0.86 } : {}}
        className={`h-12 w-12 flex items-center justify-center rounded-xl border transition-colors duration-150 ${
            disabled
                ? "opacity-25 cursor-default bg-slate-800/25 border-slate-700/25"
                : "bg-slate-800/70 border-slate-700/50 hover:bg-slate-700/80 hover:border-slate-600/70 cursor-pointer text-slate-300"
        }`}
    >
        {children}
    </motion.button>
);

// ── Main component ────────────────────────────────────────────────────────────
const SnakeFruit = () => {
    const {
        diffIdx, snake, dir, fruit, score, highScore, status, isLoading,
        setIsLoading, selectLevel, startGame, restartGame, pauseGame, resumeGame, changeDir, tick,
    } = useSnakeFruitStore();

    const canvasRef = useRef(null);

    // Skeleton timeout
    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, [setIsLoading]);

    // Game loop — interval restarts when speed or play-state changes
    useEffect(() => {
        if (status !== "playing") return;
        const id = setInterval(tick, LEVELS[diffIdx].speed);
        return () => clearInterval(id);
    }, [status, diffIdx, tick]);

    // Keyboard controls
    useEffect(() => {
        const handler = (e) => {
            switch (e.key) {
                case "w": case "W": case "8": e.preventDefault(); changeDir({ x: 0,  y: -1 }); break;
                case "s": case "S": case "2": e.preventDefault(); changeDir({ x: 0,  y:  1 }); break;
                case "a": case "A": case "4": e.preventDefault(); changeDir({ x: -1, y:  0 }); break;
                case "d": case "D": case "6": e.preventDefault(); changeDir({ x:  1, y:  0 }); break;
                case "p": case "P": pauseGame(); break;
                case " ":           e.preventDefault(); resumeGame(); break;
                case "r": case "R": restartGame(); break;
                default: break;
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [changeDir, pauseGame, resumeGame, restartGame]);

    // ── Canvas draw — runs every time game state changes ──────────────────────
    // Uses requestAnimationFrame so draws are always aligned to the display
    // refresh cycle. This replaces the 400-div React grid and eliminates lag.
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const rafId = requestAnimationFrame(() => {
            const dpr   = window.devicePixelRatio || 1;
            const cssW  = canvas.offsetWidth;
            if (cssW === 0) return;

            // Resize backing store only when the CSS size actually changed
            const targetPx = Math.round(cssW * dpr);
            if (canvas.width !== targetPx) {
                canvas.width  = targetPx;
                canvas.height = targetPx;
            }

            const ctx  = canvas.getContext("2d");
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // apply DPR scaling
            const W    = cssW;
            const cell = W / GRID;

            // ── 1. Background ────────────────────────────────────────────────
            ctx.fillStyle = "rgb(6, 8, 18)";
            ctx.fillRect(0, 0, W, W);

            // ── 2. Subtle grid lines ─────────────────────────────────────────
            ctx.strokeStyle = "rgba(22, 30, 58, 1)";
            ctx.lineWidth   = 0.5;
            for (let i = 1; i < GRID; i++) {
                ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, W); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(W, i * cell); ctx.stroke();
            }

            // ── 3. Fruit glow halo (drawn before the icon overlay) ───────────
            if (fruit) {
                const fx  = fruit.x * cell + cell / 2;
                const fy  = fruit.y * cell + cell / 2;
                const rad = ctx.createRadialGradient(fx, fy, 0, fx, fy, cell * 0.82);
                rad.addColorStop(0, fruit.color + "40");
                rad.addColorStop(1, fruit.color + "00");
                ctx.fillStyle = rad;
                ctx.beginPath();
                ctx.arc(fx, fy, cell * 0.82, 0, Math.PI * 2);
                ctx.fill();
            }

            // ── 4. Snake body (tail → neck, so head renders on top) ──────────
            const snakeLen = snake.length;
            for (let i = snakeLen - 1; i >= 1; i--) {
                const s     = snake[i];
                const alpha = Math.max(0.22, 1 - (i / snakeLen) * 0.76);
                ctx.fillStyle = `rgba(124, 58, 237, ${alpha})`;
                const pad = 1.5, r = 3;
                fillRoundRect(ctx, s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2, r);
            }

            // ── 5. Snake head ────────────────────────────────────────────────
            const h   = snake[0];
            const grd = ctx.createLinearGradient(h.x * cell, h.y * cell, (h.x + 1) * cell, (h.y + 1) * cell);
            grd.addColorStop(0, "#06b6d4");
            grd.addColorStop(1, "#8b5cf6");
            ctx.fillStyle   = grd;
            ctx.shadowColor = "rgba(6, 182, 212, 0.9)";
            ctx.shadowBlur  = 14;
            fillRoundRect(ctx, h.x * cell + 1, h.y * cell + 1, cell - 2, cell - 2, 4);
            ctx.shadowBlur  = 0;

            // ── 6. Snake eyes (direction-aware) ──────────────────────────────
            const eyeR = Math.max(1.5, cell * 0.13);
            const eyeD = cell * 0.26;
            const hcx  = h.x * cell + cell / 2;
            const hcy  = h.y * cell + cell / 2;
            const eyePairs = {
                "1,0":  [[hcx + eyeD, hcy - eyeD], [hcx + eyeD, hcy + eyeD]],
                "-1,0": [[hcx - eyeD, hcy - eyeD], [hcx - eyeD, hcy + eyeD]],
                "0,-1": [[hcx - eyeD, hcy - eyeD], [hcx + eyeD, hcy - eyeD]],
                "0,1":  [[hcx - eyeD, hcy + eyeD], [hcx + eyeD, hcy + eyeD]],
            };
            const dk = `${dir.x},${dir.y}`;
            ctx.fillStyle = "#ffffff";
            (eyePairs[dk] || eyePairs["1,0"]).forEach(([ex, ey]) => {
                ctx.beginPath();
                ctx.arc(ex, ey, eyeR, 0, Math.PI * 2);
                ctx.fill();
            });
        });

        return () => cancelAnimationFrame(rafId);
    }, [snake, fruit, dir]);

    if (isLoading) return <GameSkeleton />;

    const level      = LEVELS[diffIdx];
    const isIdle     = status === "idle";
    const isPlaying  = status === "playing";
    const isPaused   = status === "paused";
    const isOver     = status === "over";
    const snakeLen   = snake.length;
    const FruitIcon  = fruit ? FRUIT_ICONS[fruit.type] : null;
    const bestScore  = Math.max(highScore, score);

    const statusLabel = { idle: "Ready", playing: "Playing", paused: "Paused", over: "Game Over" }[status];
    const statusColor = { idle: "text-slate-400", playing: "text-emerald-400", paused: "text-amber-400", over: "text-red-400" }[status];

    // Fruit icon overlay position (percentage-based, aligns with canvas grid)
    const fruitPct = fruit
        ? { left: `${(fruit.x / GRID) * 100}%`, top: `${(fruit.y / GRID) * 100}%`, width: `${100 / GRID}%`, height: `${100 / GRID}%` }
        : null;

    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 px-4 py-8 overflow-x-hidden">

            {/* ── Ambient blobs ── */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <motion.div
                    className="absolute -top-20 left-1/4 w-[500px] h-[500px] rounded-full bg-violet-700/12 blur-3xl"
                    animate={{ scale: [1, 1.12, 1], opacity: [0.12, 0.2, 0.12] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-cyan-600/8 blur-3xl"
                    animate={{ scale: [1, 1.15, 1], opacity: [0.08, 0.16, 0.08] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                />
                <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, rgba(148,163,184,0.04) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
            </div>

            <div className="relative z-10 max-w-lg mx-auto">

                {/* ── Page header ── */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center mb-6"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-3 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm font-medium">
                        <motion.span animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} className="inline-block">
                            <IoGameControllerSharp />
                        </motion.span>
                        Arcade Game
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold mb-1.5">
                        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                            Snake Fruit
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm">Eat fruits to grow — avoid walls and your own body.</p>
                </motion.div>

                {/* ── Game card ── */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border backdrop-blur-sm p-4 sm:p-5 space-y-4 transition-colors duration-500 ${
                        isOver   ? "border-red-500/35 shadow-lg shadow-red-900/15" :
                        isPaused ? "border-amber-500/30"                           :
                        "border-slate-700/40"
                    }`}
                    style={{ backgroundColor: "rgba(14,16,28,0.82)" }}
                >

                    {/* ── Difficulty ── */}
                    <div>
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-2.5">Difficulty</p>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {LEVELS.map((lvl, i) => (
                                <motion.button
                                    key={i}
                                    onClick={() => selectLevel(i)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`relative overflow-hidden py-2 px-1 rounded-xl text-[11px] font-semibold transition-colors duration-200 flex flex-col items-center gap-0.5 ${
                                        diffIdx === i
                                            ? "text-white"
                                            : "text-slate-500 bg-slate-800/40 border border-slate-700/40 hover:text-slate-300 hover:border-slate-600/60"
                                    }`}
                                >
                                    {diffIdx === i && (
                                        <motion.div
                                            layoutId="sf-diff-bg"
                                            className={`absolute inset-0 bg-gradient-to-r ${lvl.gradient}`}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10">{lvl.name}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* ── Stats row ── */}
                    <div className="grid grid-cols-4 gap-2">
                        {[
                            { label: "Score",  value: score,       color: "text-violet-300", k: score      },
                            { label: "Best",   value: bestScore,   color: "text-amber-400",  k: `b${bestScore}` },
                            { label: "Length", value: snakeLen,    color: "text-cyan-400",   k: `l${snakeLen}`  },
                            { label: "Status", value: statusLabel, color: statusColor,        k: status     },
                        ].map(({ label, value, color, k }) => (
                            <div key={label} className={`flex flex-col items-center py-2 px-1 rounded-xl bg-slate-800/40 border transition-colors duration-300 ${
                                label === "Status"
                                    ? isOver    ? "border-red-500/25"     :
                                      isPaused  ? "border-amber-500/20"   :
                                      isPlaying ? "border-emerald-500/20" :
                                      "border-slate-700/30"
                                    : "border-slate-700/30"
                            }`}>
                                <span className="text-slate-500 text-[10px] uppercase tracking-wide">{label}</span>
                                <AnimatePresence mode="wait">
                                    <motion.span
                                        key={k}
                                        initial={{ scale: 1.25, opacity: 0.5 }}
                                        animate={{ scale: 1,    opacity: 1   }}
                                        transition={{ type: "spring", stiffness: 500, damping: 22 }}
                                        className={`font-black text-base leading-none mt-0.5 tabular-nums ${color}`}
                                    >
                                        {value}
                                    </motion.span>
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>

                    {/* ── Game board ── */}
                    <div className="relative flex justify-center">
                        {/* Outer border/shadow wrapper */}
                        <div
                            style={{
                                position: "relative",
                                width: "100%",
                                maxWidth: "440px",
                                aspectRatio: "1",
                                borderRadius: "14px",
                                border: "1px solid rgba(139, 92, 246, 0.22)",
                                overflow: "hidden",
                                boxShadow: "0 0 40px rgba(139,92,246,0.08), inset 0 0 40px rgba(0,0,0,0.5)",
                            }}
                        >
                            {/* Canvas — draws background, grid lines, snake, eyes, fruit halo */}
                            <canvas
                                ref={canvasRef}
                                style={{ display: "block", width: "100%", height: "100%" }}
                            />

                            {/* Fruit icon — single React element overlaid at the correct grid cell */}
                            {fruit && FruitIcon && fruitPct && (
                                <div
                                    style={{
                                        position: "absolute",
                                        pointerEvents: "none",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        ...fruitPct,
                                    }}
                                >
                                    <FruitIcon style={{
                                        width: "60%",
                                        height: "60%",
                                        color: fruit.color,
                                        filter: `drop-shadow(0 0 3px ${fruit.color}cc)`,
                                        flexShrink: 0,
                                        animation: "pulse 1.5s cubic-bezier(0.4,0,0.6,1) infinite",
                                    }} />
                                </div>
                            )}

                            {/* ── Board overlays: idle / paused / game over ── */}
                            <AnimatePresence>
                                {!isPlaying && (
                                    <motion.div
                                        key={status}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.22 }}
                                        style={{
                                            position: "absolute",
                                            inset: 0,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            background: "rgba(6, 8, 18, 0.82)",
                                            backdropFilter: "blur(3px)",
                                        }}
                                    >
                                        <AnimatePresence mode="wait">
                                            {isIdle && (
                                                <motion.div
                                                    key="idle"
                                                    initial={{ opacity: 0, scale: 0.82 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-3 text-center px-8"
                                                >
                                                    <motion.span
                                                        animate={{ y: [0, -8, 0] }}
                                                        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                                                        className="text-6xl leading-none select-none"
                                                    >
                                                        🐍
                                                    </motion.span>
                                                    <span className="text-slate-200 font-bold text-xl">Ready to Play?</span>
                                                    <span className="text-slate-500 text-xs leading-relaxed">
                                                        Choose a difficulty above, then press <strong className="text-slate-400">Start Game</strong>
                                                    </span>
                                                </motion.div>
                                            )}
                                            {isPaused && (
                                                <motion.div
                                                    key="paused"
                                                    initial={{ opacity: 0, scale: 0.82 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-3 text-center"
                                                >
                                                    <motion.div
                                                        animate={{ scale: [1, 1.15, 1], opacity: [1, 0.6, 1] }}
                                                        transition={{ duration: 1.2, repeat: Infinity }}
                                                        className="text-5xl text-amber-400 leading-none select-none"
                                                    >
                                                        ⏸
                                                    </motion.div>
                                                    <span className="text-amber-300 font-black text-2xl">Paused</span>
                                                    <span className="text-slate-500 text-xs">
                                                        Press <kbd className="px-1.5 py-0.5 rounded bg-slate-700/60 border border-slate-600/40 text-slate-300 text-[10px] font-mono">Space</kbd> or tap Resume
                                                    </span>
                                                </motion.div>
                                            )}
                                            {isOver && (
                                                <motion.div
                                                    key="over"
                                                    initial={{ opacity: 0, scale: 0.82 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-2.5 text-center px-8"
                                                >
                                                    <motion.span
                                                        animate={{ rotate: [0, -18, 18, -18, 18, 0] }}
                                                        transition={{ duration: 0.6, repeat: 2 }}
                                                        className="text-5xl leading-none select-none"
                                                    >
                                                        💀
                                                    </motion.span>
                                                    <span className="text-red-400 font-black text-2xl">Game Over</span>
                                                    <div className="flex items-center gap-3 text-sm">
                                                        <span className="text-slate-400">Score: <strong className="text-violet-300">{score}</strong></span>
                                                        <span className="text-slate-700">·</span>
                                                        <span className="text-slate-400">Length: <strong className="text-cyan-300">{snakeLen}</strong></span>
                                                    </div>
                                                    <span className="text-slate-600 text-xs">
                                                        Press <kbd className="px-1.5 py-0.5 rounded bg-slate-700/60 border border-slate-600/40 text-slate-300 text-[10px] font-mono">R</kbd> or tap Restart
                                                    </span>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* ── Mobile D-pad (hidden on md+ screens) ── */}
                    <div className="space-y-3 md:hidden">
                        <div className="grid grid-cols-3 gap-2 w-[168px] mx-auto">
                            <div />
                            <CtrlBtn onClick={() => changeDir({ x: 0, y: -1 })} disabled={!isPlaying}>
                                <FaArrowUp className="text-sm" />
                            </CtrlBtn>
                            <div />
                            <CtrlBtn onClick={() => changeDir({ x: -1, y: 0 })} disabled={!isPlaying}>
                                <FaArrowLeft className="text-sm" />
                            </CtrlBtn>
                            <CtrlBtn onClick={isPlaying ? pauseGame : resumeGame} disabled={isIdle || isOver}>
                                {isPaused
                                    ? <FaPlay  className="text-xs text-amber-400" />
                                    : <FaPause className="text-xs text-amber-400" />}
                            </CtrlBtn>
                            <CtrlBtn onClick={() => changeDir({ x: 1, y: 0 })} disabled={!isPlaying}>
                                <FaArrowRight className="text-sm" />
                            </CtrlBtn>
                            <div />
                            <CtrlBtn onClick={() => changeDir({ x: 0, y: 1 })} disabled={!isPlaying}>
                                <FaArrowDown className="text-sm" />
                            </CtrlBtn>
                            <div />
                        </div>
                    </div>

                    {/* ── Start / Restart (always visible) ── */}
                    {isIdle ? (
                        <motion.button
                            onClick={startGame}
                            whileHover={{ scale: 1.03, boxShadow: "0 0 24px rgba(139,92,246,0.45)" }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-violet-900/30"
                        >
                            <motion.span animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} className="inline-block">
                                <IoGameControllerSharp className="text-base" />
                            </motion.span>
                            Start Game
                        </motion.button>
                    ) : (
                        <motion.button
                            onClick={restartGame}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-800/50 border border-slate-700/40 text-slate-300 font-semibold text-sm hover:border-slate-600/60 hover:text-white transition-all duration-200"
                        >
                            <motion.span whileHover={{ rotate: -180 }} transition={{ duration: 0.35 }} className="inline-block">
                                <IoRefreshSharp className="text-base" />
                            </motion.span>
                            Restart
                        </motion.button>
                    )}

                    {/* ── Fruit legend ── */}
                    <div className="flex flex-wrap items-center justify-center gap-5 px-4 py-3 rounded-xl bg-slate-800/40 border border-slate-700/30">
                        {FRUITS.map((f) => {
                            const Icon = FRUIT_ICONS[f.type];
                            return (
                                <div key={f.type} className="flex items-center gap-2">
                                    <Icon style={{ color: f.color, width: "1.1rem", height: "1.1rem", filter: `drop-shadow(0 0 4px ${f.color}80)` }} />
                                    <span className="text-slate-300 text-xs font-bold">+{f.points}</span>
                                    <span className="text-slate-500 text-xs">{f.label}</span>
                                </div>
                            );
                        })}
                    </div>

                    {/* ── Keyboard shortcuts (desktop only) ── */}
                    <div className="hidden sm:block rounded-xl bg-slate-800/40 border border-slate-700/30 p-3.5">
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-3">Keyboard Controls</p>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs text-slate-400">
                            {[
                                { keys: ["W", "8"], label: "Move Up"    },
                                { keys: ["S", "2"], label: "Move Down"  },
                                { keys: ["A", "4"], label: "Move Left"  },
                                { keys: ["D", "6"], label: "Move Right" },
                                { keys: ["P"],      label: "Pause"      },
                                { keys: ["Space"],  label: "Resume"     },
                                { keys: ["R"],      label: "Restart"    },
                            ].map(({ keys, label }) => (
                                <div key={label} className="flex items-center gap-1.5">
                                    {keys.map((k) => (
                                        <kbd key={k} className="px-1.5 py-0.5 rounded bg-slate-700/60 border border-slate-600/40 text-slate-300 text-[10px] font-mono">
                                            {k}
                                        </kbd>
                                    ))}
                                    {keys.length > 1 && <span className="text-slate-600 text-[10px]">/</span>}
                                    <span className="ml-0.5">{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-5"
                >
                    Use keyboard or the D-pad to control the snake.
                </motion.p>
            </div>
        </div>
    );
};

export default SnakeFruit;
