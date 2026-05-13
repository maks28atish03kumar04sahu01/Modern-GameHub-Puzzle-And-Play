import { useEffect } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { IoGameControllerSharp, IoRefreshSharp } from "react-icons/io5";
import { LEVELS, isAdjacentToBlank, useNumberPuzzleStore } from "../../States/NumberPuzzleState";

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
    <div className="min-h-screen bg-[#0c0e1a] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-2xl space-y-6">
            <div className="text-center space-y-3">
                <Shimmer className="w-36 h-7 rounded-full mx-auto" />
                <Shimmer className="w-52 h-10 rounded-xl mx-auto" />
                <Shimmer className="w-72 h-4 rounded-lg mx-auto" />
            </div>
            <div
                className="rounded-2xl border border-slate-800/40 p-5 sm:p-6 space-y-5"
                style={{ backgroundColor: "rgba(14,16,28,0.7)" }}
            >
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-14 rounded-xl" />)}
                </div>
                <Shimmer className="w-full h-10 rounded-xl" />
                <div className="flex gap-3">
                    <Shimmer className="h-10 flex-1 rounded-xl" />
                    <Shimmer className="h-10 flex-1 rounded-xl" />
                </div>
                <Shimmer className="w-72 h-72 rounded-2xl mx-auto" />
                <Shimmer className="w-full h-12 rounded-xl" />
            </div>
        </div>
    </div>
);

// ── Tile font size by grid size ────────────────────────────────────────────────
const tileFontSize = (size) =>
    size <= 3 ? "text-2xl" :
    size <= 4 ? "text-xl"  :
    size <= 5 ? "text-base":
    size <= 6 ? "text-sm"  : "text-xs";

// ── Main component ────────────────────────────────────────────────────────────
const NumberPuzzle = () => {
    const {
        diffIdx, size, board, blankIdx, moves, status, isLoading,
        setIsLoading, selectLevel, startGame, resetGame, handleTileClick,
    } = useNumberPuzzleStore();

    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, [setIsLoading]);

    if (isLoading) return <GameSkeleton />;

    const level          = LEVELS[diffIdx];
    const isIdle         = status === "idle";
    const isPlaying      = status === "playing";
    const isSolvedStatus = status === "solved";

    // Board container max-width scales with grid size
    const boardMaxPx = Math.min(480, 240 + (size - 3) * 48);
    const tileGap    = size <= 4 ? 8 : size <= 6 ? 6 : 4;
    const fontSz     = tileFontSize(size);

    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 px-4 py-16 overflow-x-hidden">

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
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: "radial-gradient(circle, rgba(148,163,184,0.04) 1px, transparent 1px)",
                        backgroundSize: "32px 32px",
                    }}
                />
            </div>

            <div className="relative z-10 max-w-2xl mx-auto">

                {/* ── Page header ── */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center mb-8"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm font-medium">
                        <motion.span
                            animate={{ rotate: [-8, 8, -8] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                            className="inline-block"
                        >
                            <IoGameControllerSharp />
                        </motion.span>
                        Sliding Puzzle
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                            Number Puzzle
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Slide the tiles into ascending order — leave the empty space last.
                    </p>
                </motion.div>

                {/* ── Game card ── */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border backdrop-blur-sm p-5 sm:p-6 space-y-5 transition-colors duration-500 ${
                        isSolvedStatus
                            ? "border-emerald-500/40 shadow-lg shadow-emerald-900/20"
                            : "border-slate-700/40"
                    }`}
                    style={{ backgroundColor: "rgba(14,16,28,0.75)" }}
                >

                    {/* ── Difficulty selector ── */}
                    <div>
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-3">
                            Difficulty
                        </p>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {LEVELS.map((lvl, i) => (
                                <motion.button
                                    key={i}
                                    onClick={() => selectLevel(i)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`relative overflow-hidden py-2.5 px-1 rounded-xl text-[11px] font-semibold transition-colors duration-200 flex flex-col items-center gap-0.5 ${
                                        diffIdx === i
                                            ? "text-white"
                                            : "text-slate-500 bg-slate-800/40 border border-slate-700/40 hover:text-slate-300 hover:border-slate-600/60"
                                    }`}
                                >
                                    {diffIdx === i && (
                                        <motion.div
                                            layoutId="np-diff-bg"
                                            className={`absolute inset-0 bg-gradient-to-r ${lvl.gradient}`}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10">{lvl.name}</span>
                                    <span className="relative z-10 text-[9px] opacity-70">{lvl.size}×{lvl.size}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* ── Level info strip ── */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={diffIdx}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.22 }}
                            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/30 text-xs"
                        >
                            <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{ backgroundColor: level.accent }}
                            />
                            <span className="text-slate-400">
                                {level.name} ·{" "}
                                <span className="font-semibold" style={{ color: level.accent }}>
                                    {size}×{size}
                                </span>{" "}
                                grid · Arrange{" "}
                                <span className="font-semibold" style={{ color: level.accent }}>
                                    1 – {size * size - 1}
                                </span>{" "}
                                in order, empty tile last
                            </span>
                        </motion.div>
                    </AnimatePresence>

                    {/* ── Stats bar ── */}
                    <div className="flex items-stretch gap-3">
                        {/* Move counter */}
                        <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/30">
                            <span className="text-slate-500 text-xs">Moves</span>
                            <motion.span
                                key={moves}
                                initial={{ scale: 1.3, opacity: 0.6 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                                className="text-slate-100 font-bold text-xl leading-none tabular-nums"
                            >
                                {moves}
                            </motion.span>
                        </div>
                        {/* Status badge */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={status}
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.2 }}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold ${
                                    isSolvedStatus
                                        ? "bg-emerald-900/25 border-emerald-500/40 text-emerald-400"
                                        : isPlaying
                                        ? "bg-slate-800/40 border-slate-700/30 text-cyan-400"
                                        : "bg-slate-800/40 border-slate-700/30 text-slate-500"
                                }`}
                            >
                                {isSolvedStatus && (
                                    <motion.span
                                        animate={{ scale: [1, 1.25, 1] }}
                                        transition={{ duration: 0.5, repeat: 2 }}
                                    >
                                        ✓
                                    </motion.span>
                                )}
                                {isSolvedStatus ? "Solved!" : isPlaying ? "In Progress" : "Not Started"}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* ── Board ── */}
                    <div className="flex justify-center">
                        <LayoutGroup id={`np-board-${diffIdx}`}>
                            <motion.div
                                key={`grid-${diffIdx}`}
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: `repeat(${size}, 1fr)`,
                                    gap: `${tileGap}px`,
                                    width: "100%",
                                    maxWidth: `${boardMaxPx}px`,
                                }}
                            >
                                {board.map((tile, idx) => {
                                    if (tile === 0) {
                                        return (
                                            <div
                                                key="blank"
                                                style={{ aspectRatio: "1" }}
                                                className="rounded-xl bg-slate-900/60 border border-dashed border-slate-800/50"
                                            />
                                        );
                                    }

                                    const canMove = isPlaying && isAdjacentToBlank(idx, blankIdx, size);

                                    return (
                                        <motion.button
                                            key={tile}
                                            layout
                                            transition={{ type: "spring", stiffness: 420, damping: 36 }}
                                            onClick={() => handleTileClick(idx)}
                                            whileHover={canMove ? { scale: 1.07, zIndex: 20 } : {}}
                                            whileTap={canMove ? { scale: 0.92 } : {}}
                                            style={{ aspectRatio: "1", position: "relative", zIndex: 1 }}
                                            className={`
                                                flex items-center justify-center rounded-xl border font-bold select-none
                                                transition-colors duration-150
                                                ${fontSz}
                                                ${isSolvedStatus
                                                    ? "bg-emerald-900/30 border-emerald-500/40 text-emerald-300 cursor-default"
                                                    : canMove
                                                    ? "bg-slate-700/90 border-slate-500/55 text-white cursor-pointer shadow-md shadow-black/30"
                                                    : isIdle
                                                    ? "bg-slate-800/50 border-slate-800/30 text-slate-600 cursor-default"
                                                    : "bg-slate-800/70 border-slate-700/40 text-slate-400 cursor-default"}
                                            `}
                                        >
                                            {tile}

                                            {/* Pulsing accent glow on moveable tiles */}
                                            {canMove && (
                                                <motion.span
                                                    className="absolute inset-0 rounded-xl pointer-events-none"
                                                    style={{
                                                        border: `2px solid ${level.accent}`,
                                                        boxShadow: `0 0 8px ${level.accent}55`,
                                                    }}
                                                    animate={{ opacity: [0.25, 0.7, 0.25] }}
                                                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                                                />
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </motion.div>
                        </LayoutGroup>
                    </div>

                    {/* ── Win banner ── */}
                    <AnimatePresence>
                        {isSolvedStatus && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.88, y: 12 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -8 }}
                                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                                className="flex flex-col items-center gap-2 px-5 py-5 rounded-2xl bg-emerald-900/25 border border-emerald-500/40 text-center"
                            >
                                <motion.span
                                    animate={{ scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] }}
                                    transition={{ duration: 0.55, repeat: 3 }}
                                    className="text-4xl leading-none"
                                >
                                    🎉
                                </motion.span>
                                <span className="text-emerald-400 font-black text-2xl">Puzzle Solved!</span>
                                <span className="text-slate-400 text-sm">
                                    Completed in{" "}
                                    <strong className="text-emerald-300">{moves}</strong>{" "}
                                    move{moves !== 1 ? "s" : ""}
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* ── Action button ── */}
                    {isIdle ? (
                        <motion.button
                            onClick={startGame}
                            whileHover={{ scale: 1.03, boxShadow: "0 0 24px rgba(139,92,246,0.45)" }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-violet-900/30"
                        >
                            <motion.span
                                animate={{ rotate: [-8, 8, -8] }}
                                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                className="inline-block"
                            >
                                <IoGameControllerSharp className="text-base" />
                            </motion.span>
                            Start Puzzle
                        </motion.button>
                    ) : (
                        <motion.button
                            onClick={resetGame}
                            whileHover={{ scale: 1.03, boxShadow: "0 0 18px rgba(148,163,184,0.15)" }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-800/50 border border-slate-700/40 text-slate-300 font-semibold text-sm tracking-wide hover:border-slate-600/60 hover:text-white transition-all duration-200"
                        >
                            <motion.span
                                whileHover={{ rotate: -180 }}
                                transition={{ duration: 0.35, ease: "easeInOut" }}
                                className="inline-block"
                            >
                                <IoRefreshSharp className="text-base" />
                            </motion.span>
                            {isSolvedStatus ? "Play Again" : "New Shuffle"}
                        </motion.button>
                    )}
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-6"
                >
                    Glowing tiles are adjacent to the empty space and can be slid.
                </motion.p>
            </div>
        </div>
    );
};

export default NumberPuzzle;
