import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoGameControllerSharp, IoRefreshSharp } from "react-icons/io5";
import { LEVELS, useTicTacToeStore } from "../../States/TicTacToeState";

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
                <Shimmer className="w-64 h-4 rounded-lg mx-auto" />
            </div>
            <div className="rounded-2xl border border-slate-800/40 p-5 sm:p-6 space-y-5" style={{ backgroundColor: "rgba(14,16,28,0.7)" }}>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-14 rounded-xl" />)}
                </div>
                <Shimmer className="w-full h-12 rounded-xl" />
                <Shimmer className="w-10 h-5 rounded-lg mx-auto" />
                <Shimmer className="w-72 h-72 rounded-2xl mx-auto" />
                <Shimmer className="w-full h-11 rounded-xl" />
            </div>
        </div>
    </div>
);

// ── Board cell ────────────────────────────────────────────────────────────────
const cellFontSize = (size) =>
    size <= 3 ? "text-3xl" : size <= 4 ? "text-2xl" : size <= 5 ? "text-xl" : size <= 6 ? "text-lg" : "text-sm";

const Cell = ({ value, idx, size, isWinCell, isHover, onClick, disabled }) => {
    const clickable = !value && !disabled;

    return (
        <motion.button
            onClick={() => onClick(idx)}
            disabled={!clickable}
            whileHover={clickable ? { scale: 1.07 } : {}}
            whileTap={clickable   ? { scale: 0.93 } : {}}
            className={`
                relative flex items-center justify-center rounded-xl border transition-all duration-200 select-none
                ${isWinCell
                    ? "bg-violet-500/25 border-violet-400/70 shadow-lg shadow-violet-900/40"
                    : clickable
                    ? "bg-slate-800/40 border-slate-700/40 hover:bg-violet-500/10 hover:border-violet-500/35 cursor-pointer"
                    : "bg-slate-800/30 border-slate-700/30 cursor-default"}
            `}
            style={{ aspectRatio: "1" }}
        >
            <AnimatePresence mode="wait">
                {value === "X" && (
                    <motion.span
                        key="x"
                        initial={{ scale: 0, rotate: -45, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 520, damping: 22 }}
                        className={`font-black ${cellFontSize(size)} ${isWinCell ? "text-violet-300" : "text-cyan-400"}`}
                    >
                        X
                    </motion.span>
                )}
                {value === "O" && (
                    <motion.span
                        key="o"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 520, damping: 22 }}
                        className={`font-black ${cellFontSize(size)} ${isWinCell ? "text-violet-300" : "text-fuchsia-400"}`}
                    >
                        O
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    );
};

// ── Status badge config ───────────────────────────────────────────────────────
const STATUS_CONFIG = {
    idle:    { text: "Select a level and press Start",   color: "text-slate-400",   border: "border-slate-700/30",    bg: "bg-slate-800/40"       },
    playing: { text: null,                               color: "",                 border: "border-slate-700/30",    bg: "bg-slate-800/40"       },
    win:     { text: "You Win!",                         color: "text-emerald-400", border: "border-emerald-500/35",  bg: "bg-emerald-900/20"     },
    lose:    { text: "You Lose!",                        color: "text-red-400",     border: "border-red-500/35",      bg: "bg-red-900/20"         },
    draw:    { text: "It's a Draw!",                     color: "text-amber-400",   border: "border-amber-500/35",    bg: "bg-amber-900/15"       },
};

// ── Main component ────────────────────────────────────────────────────────────
const TicTacToe = () => {
    const {
        diffIdx, board, size, isUserTurn, status, winLine, isLoading,
        setIsLoading, selectLevel, startGame, resetGame, handleCellClick,
    } = useTicTacToeStore();

    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, [setIsLoading]);

    if (isLoading) return <GameSkeleton />;

    const level      = LEVELS[diffIdx];
    const isPlaying  = status === "playing";
    const isFinished = status === "win" || status === "lose" || status === "draw";
    const cfg        = STATUS_CONFIG[status];

    const statusText =
        status === "playing"
            ? isUserTurn ? "Your Turn" : "AI Thinking…"
            : cfg.text;

    const statusColor =
        status === "playing"
            ? isUserTurn ? "text-cyan-400" : "text-fuchsia-400"
            : cfg.color;

    // Board container width scales with grid size
    const boardMaxPx = Math.min(440, 260 + (size - 3) * 45);
    const cellGap    = size <= 4 ? 8 : size <= 6 ? 6 : 4;

    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 px-4 py-16 overflow-x-hidden">

            {/* Ambient blobs */}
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
                    style={{ backgroundImage: "radial-gradient(circle, rgba(148,163,184,0.04) 1px, transparent 1px)", backgroundSize: "32px 32px" }}
                />
            </div>

            <div className="relative z-10 max-w-2xl mx-auto">

                {/* Page header */}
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
                        Strategy Game
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                            Tic-Tac-Toe
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        You are <span className="text-cyan-400 font-semibold">X</span>. Beat the AI by filling a full row, column, or diagonal.
                    </p>
                </motion.div>

                {/* Game card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border backdrop-blur-sm p-5 sm:p-6 space-y-5 transition-colors duration-500 ${
                        status === "win"  ? "border-emerald-500/40 shadow-lg shadow-emerald-900/20" :
                        status === "lose" ? "border-red-500/35 shadow-lg shadow-red-900/15" :
                        status === "draw" ? "border-amber-500/30" :
                        "border-slate-700/40"
                    }`}
                    style={{ backgroundColor: "rgba(14,16,28,0.75)" }}
                >

                    {/* Difficulty selector */}
                    <div>
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-3">Difficulty</p>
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
                                            layoutId="ttt-diff-bg"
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

                    {/* Level info strip */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={diffIdx}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.22 }}
                            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/30 text-xs"
                        >
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: level.accent }} />
                            <span className="text-slate-400">
                                {level.name} · <span className="font-semibold" style={{ color: level.accent }}>{size}×{size}</span> grid ·{" "}
                                Win by filling a full <span className="font-semibold" style={{ color: level.accent }}>row / column / diagonal</span>
                            </span>
                        </motion.div>
                    </AnimatePresence>

                    {/* Status bar */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${status}-${isUserTurn}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.22 }}
                            className={`flex items-center justify-center gap-3 px-4 py-3 rounded-xl border text-sm font-semibold ${cfg.bg} ${cfg.border}`}
                        >
                            {/* Pulsing dot while AI is thinking */}
                            {isPlaying && !isUserTurn && (
                                <motion.span
                                    animate={{ opacity: [1, 0.3, 1] }}
                                    transition={{ duration: 0.75, repeat: Infinity }}
                                    className="w-2 h-2 rounded-full bg-fuchsia-400 flex-shrink-0"
                                />
                            )}
                            <span className={statusText === "Your Turn" ? "text-cyan-400" : statusText === "AI Thinking…" ? "text-fuchsia-400" : cfg.color}>
                                {statusText}
                            </span>
                            {isPlaying && isUserTurn && (
                                <span className="text-xs text-slate-600 font-normal">— click an empty cell</span>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Players indicator */}
                    <div className="flex items-center justify-center gap-6 text-xs">
                        <motion.div
                            animate={isPlaying && isUserTurn ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                            transition={{ duration: 0.6, repeat: isPlaying && isUserTurn ? Infinity : 0 }}
                            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all duration-300 ${
                                isPlaying && isUserTurn
                                    ? "border-cyan-500/50 bg-cyan-900/20 text-cyan-300"
                                    : "border-slate-700/30 text-slate-500"
                            }`}
                        >
                            <span className="font-black text-cyan-400 text-base">X</span>
                            <span>You</span>
                        </motion.div>
                        <span className="text-slate-700">vs</span>
                        <motion.div
                            animate={isPlaying && !isUserTurn ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                            transition={{ duration: 0.6, repeat: isPlaying && !isUserTurn ? Infinity : 0 }}
                            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all duration-300 ${
                                isPlaying && !isUserTurn
                                    ? "border-fuchsia-500/50 bg-fuchsia-900/20 text-fuchsia-300"
                                    : "border-slate-700/30 text-slate-500"
                            }`}
                        >
                            <span className="font-black text-fuchsia-400 text-base">O</span>
                            <span>AI</span>
                        </motion.div>
                    </div>

                    {/* Game board */}
                    <div className="flex justify-center">
                        <motion.div
                            key={`board-${size}-${status}`}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                                display: "grid",
                                gridTemplateColumns: `repeat(${size}, 1fr)`,
                                gap: `${cellGap}px`,
                                width: "100%",
                                maxWidth: `${boardMaxPx}px`,
                            }}
                        >
                            {board.map((cell, idx) => (
                                <Cell
                                    key={idx}
                                    value={cell}
                                    idx={idx}
                                    size={size}
                                    isWinCell={winLine ? winLine.includes(idx) : false}
                                    onClick={handleCellClick}
                                    disabled={!isPlaying || !isUserTurn || isFinished}
                                />
                            ))}
                        </motion.div>
                    </div>

                    {/* Result overlay banner */}
                    <AnimatePresence>
                        {isFinished && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                className={`flex flex-col items-center gap-1.5 px-5 py-4 rounded-2xl border text-center ${
                                    status === "win"  ? "bg-emerald-900/25 border-emerald-500/40"  :
                                    status === "lose" ? "bg-red-900/25 border-red-500/35"           :
                                    "bg-amber-900/20 border-amber-500/30"
                                }`}
                            >
                                <span className={`text-2xl font-black ${
                                    status === "win"  ? "text-emerald-400" :
                                    status === "lose" ? "text-red-400"     :
                                    "text-amber-400"
                                }`}>
                                    {status === "win" ? "🎉 You Win!" : status === "lose" ? "AI Wins!" : "Draw!"}
                                </span>
                                <span className="text-slate-400 text-xs">
                                    {status === "win"  ? "You filled a complete line before the AI." :
                                     status === "lose" ? "The AI completed a line. Try a different strategy!" :
                                     "Neither player completed a full line."}
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Action button */}
                    <div>
                        {status === "idle" ? (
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
                                Start Game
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
                                {isFinished ? "Play Again" : "Restart"}
                            </motion.button>
                        )}
                    </div>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-6"
                >
                    Fill an entire row, column, or diagonal to win.
                </motion.p>
            </div>
        </div>
    );
};

export default TicTacToe;
