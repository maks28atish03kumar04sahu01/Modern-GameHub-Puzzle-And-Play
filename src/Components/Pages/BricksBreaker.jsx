import { motion, AnimatePresence } from "framer-motion";
import { IoGameControllerSharp, IoRefreshSharp } from "react-icons/io5";
import { LEVELS, BRICK_COLORS, useBricksBreaker } from "../../States/BricksBreakerState";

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
        <div className="w-full max-w-xl space-y-5">
            <div className="text-center space-y-3">
                <Shimmer className="w-36 h-7 rounded-full mx-auto" />
                <Shimmer className="w-52 h-10 rounded-xl mx-auto" />
                <Shimmer className="w-64 h-4 rounded-lg mx-auto" />
            </div>
            <div className="rounded-2xl border border-slate-800/40 p-4 sm:p-5 space-y-4" style={{ backgroundColor: "rgba(14,16,28,0.7)" }}>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-10 rounded-xl" />)}
                </div>
                <div className="flex gap-2">
                    {Array.from({ length: 3 }).map((_, i) => <Shimmer key={i} className="h-12 flex-1 rounded-xl" />)}
                </div>
                <Shimmer className="w-full rounded-2xl mx-auto" style={{ aspectRatio: "3/4", maxWidth: "480px" }} />
                <Shimmer className="w-full h-11 rounded-xl" />
                <Shimmer className="w-full h-10 rounded-xl" />
            </div>
        </div>
    </div>
);

// ── Brick color dot ───────────────────────────────────────────────────────────
const ColorDot = ({ color }) => (
    <span
        style={{ background: color, boxShadow: `0 0 6px ${color}80`, width: "10px", height: "10px", borderRadius: "2px", display: "inline-block", flexShrink: 0 }}
    />
);

// ── Main component ────────────────────────────────────────────────────────────
const BricksBreaker = () => {
    const {
        canvasRef,
        diffIdx, status, score, remaining, isLoading,
        selectDiff, startGame, restartGame,
        handleMouseMove, handleTouchMove, handleTouchStart,
    } = useBricksBreaker();

    if (isLoading) return <GameSkeleton />;

    const level     = LEVELS[diffIdx];
    const isIdle    = status === "idle";
    const isPlaying = status === "playing";
    const isWon     = status === "won";
    const isOver    = status === "over";

    const statusLabel = { idle: "Ready", playing: "Playing", won: "You Win!", over: "Game Over" }[status];
    const statusColor = { idle: "text-slate-400", playing: "text-emerald-400", won: "text-emerald-400", over: "text-red-400" }[status];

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

            <div className="relative z-10 max-w-xl mx-auto">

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
                            Bricks Breaker
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm">Move the paddle to bounce the ball and smash all the bricks.</p>
                </motion.div>

                {/* ── Game card ── */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border backdrop-blur-sm p-4 sm:p-5 space-y-4 transition-colors duration-500 ${
                        isWon  ? "border-emerald-500/40 shadow-lg shadow-emerald-900/20" :
                        isOver ? "border-red-500/35 shadow-lg shadow-red-900/15"         :
                        "border-slate-700/40"
                    }`}
                    style={{ backgroundColor: "rgba(14,16,28,0.82)" }}
                >

                    {/* ── Difficulty selector ── */}
                    <div>
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-2.5">Difficulty</p>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {LEVELS.map((lvl, i) => (
                                <motion.button
                                    key={i}
                                    onClick={() => selectDiff(i)}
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
                                            layoutId="bb-diff-bg"
                                            className={`absolute inset-0 bg-gradient-to-r ${lvl.gradient}`}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10">{lvl.name}</span>
                                    <span className="relative z-10 text-[9px] opacity-70">{lvl.brickCount} bricks</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* ── Stats row ── */}
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { label: "Score",     value: score,     color: "text-violet-300", k: score     },
                            { label: "Remaining", value: remaining, color: "text-cyan-400",   k: remaining },
                            { label: "Status",    value: statusLabel, color: statusColor,     k: status    },
                        ].map(({ label, value, color, k }) => (
                            <div key={label} className={`flex flex-col items-center py-2.5 px-2 rounded-xl bg-slate-800/40 border transition-colors duration-300 ${
                                label === "Status"
                                    ? isWon    ? "border-emerald-500/30" :
                                      isOver   ? "border-red-500/25"     :
                                      isPlaying? "border-emerald-500/20" :
                                      "border-slate-700/30"
                                    : "border-slate-700/30"
                            }`}>
                                <span className="text-slate-500 text-[10px] uppercase tracking-wide">{label}</span>
                                <AnimatePresence mode="wait">
                                    <motion.span
                                        key={k}
                                        initial={{ scale: 1.2, opacity: 0.5 }}
                                        animate={{ scale: 1,   opacity: 1   }}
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
                    <div className="flex justify-center">
                        <div
                            style={{ position: "relative", width: "100%", maxWidth: "480px", aspectRatio: "3/4" }}
                        >
                            {/* Canvas — holds all game rendering */}
                            <canvas
                                ref={canvasRef}
                                onMouseMove={handleMouseMove}
                                onTouchMove={handleTouchMove}
                                onTouchStart={handleTouchStart}
                                style={{
                                    display:      "block",
                                    width:        "100%",
                                    height:       "100%",
                                    borderRadius: "14px",
                                    border:       "1px solid rgba(139,92,246,0.22)",
                                    boxShadow:    "0 0 40px rgba(139,92,246,0.08), inset 0 0 30px rgba(0,0,0,0.5)",
                                    cursor:       "none",
                                    touchAction:  "none",
                                }}
                            />

                            {/* ── Overlays for idle / won / over ── */}
                            <AnimatePresence>
                                {(isIdle || isWon || isOver) && (
                                    <motion.div
                                        key={status}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.22 }}
                                        style={{
                                            position: "absolute", inset: 0,
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            borderRadius: "14px",
                                            background: isIdle
                                                ? "rgba(6,8,18,0.55)"
                                                : "rgba(6,8,18,0.78)",
                                            backdropFilter: "blur(2px)",
                                        }}
                                    >
                                        <AnimatePresence mode="wait">
                                            {isIdle && (
                                                <motion.div
                                                    key="idle"
                                                    initial={{ opacity: 0, scale: 0.85 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-3 text-center px-8"
                                                >
                                                    <motion.span
                                                        animate={{ y: [0, -6, 0] }}
                                                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                                        className="text-5xl leading-none select-none"
                                                    >
                                                        🧱
                                                    </motion.span>
                                                    <span className="text-slate-200 font-bold text-lg">Ready to Break?</span>
                                                    <span className="text-slate-500 text-xs leading-relaxed">
                                                        Move your <strong className="text-slate-400">mouse</strong> (or <strong className="text-slate-400">finger</strong>) to position the paddle, then press <strong className="text-slate-300">Start Game</strong>
                                                    </span>
                                                </motion.div>
                                            )}
                                            {isWon && (
                                                <motion.div
                                                    key="won"
                                                    initial={{ opacity: 0, scale: 0.85 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-2.5 text-center px-8"
                                                >
                                                    <motion.span
                                                        animate={{ scale: [1, 1.3, 1], rotate: [0, 12, -12, 0] }}
                                                        transition={{ duration: 0.55, repeat: 3 }}
                                                        className="text-5xl leading-none select-none"
                                                    >
                                                        🎉
                                                    </motion.span>
                                                    <span className="text-emerald-400 font-black text-2xl">You Win!</span>
                                                    <span className="text-slate-400 text-sm">
                                                        All bricks cleared! Final score:{" "}
                                                        <strong className="text-violet-300">{score}</strong>
                                                    </span>
                                                    <span className="text-slate-600 text-xs">Press Restart to play again</span>
                                                </motion.div>
                                            )}
                                            {isOver && (
                                                <motion.div
                                                    key="over"
                                                    initial={{ opacity: 0, scale: 0.85 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-2.5 text-center px-8"
                                                >
                                                    <motion.span
                                                        animate={{ rotate: [0, -18, 18, -18, 0] }}
                                                        transition={{ duration: 0.5, repeat: 2 }}
                                                        className="text-5xl leading-none select-none"
                                                    >
                                                        😞
                                                    </motion.span>
                                                    <span className="text-red-400 font-black text-2xl">Game Over</span>
                                                    <span className="text-slate-400 text-sm">
                                                        Score: <strong className="text-violet-300">{score}</strong>{" "}
                                                        · {remaining} brick{remaining !== 1 ? "s" : ""} left
                                                    </span>
                                                    <span className="text-slate-600 text-xs">Press Restart to try again</span>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* ── Start / Restart button ── */}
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

                    {/* ── Brick legend ── */}
                    <div className="rounded-xl bg-slate-800/40 border border-slate-700/30 p-3.5">
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-2.5">Brick Points</p>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {BRICK_COLORS.map((bc) => (
                                <div key={bc.name} className="flex items-center gap-2">
                                    <ColorDot color={bc.color} />
                                    <span className="text-slate-300 text-xs font-semibold">{bc.name}</span>
                                    <span className="text-slate-500 text-xs">+{bc.points} pts</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Controls info ── */}
                    <div className="rounded-xl bg-slate-800/40 border border-slate-700/30 p-3.5">
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-2.5">Controls</p>
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                            <div className="flex items-center gap-2">
                                <span className="text-slate-600">🖱</span>
                                <span><strong className="text-slate-300">Mouse</strong> — move paddle</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-slate-600">👆</span>
                                <span><strong className="text-slate-300">Touch</strong> — slide to move</span>
                            </div>
                            <div className="col-span-2 flex items-center gap-2">
                                <span className="text-slate-600">⚡</span>
                                <span>Ball speeds up every 5 bricks destroyed</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-5"
                >
                    Don't let the ball fall — destroy every brick to win.
                </motion.p>
            </div>
        </div>
    );
};

export default BricksBreaker;
