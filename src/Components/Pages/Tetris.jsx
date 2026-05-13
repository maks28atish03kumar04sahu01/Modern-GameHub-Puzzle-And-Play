import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoGameControllerSharp, IoRefreshSharp } from "react-icons/io5";
import { FaArrowLeft, FaArrowRight, FaArrowDown, FaUndo, FaPlay, FaPause, FaInfoCircle } from "react-icons/fa";
import { DIFFICULTIES, TETROMINOES, useTetris } from "../../States/TetrisState";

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
    <div className="min-h-screen bg-[#0c0e1a] flex items-center justify-center px-3 py-6">
        <div className="w-full max-w-sm space-y-4">
            <div className="text-center space-y-2">
                <Shimmer className="w-32 h-6 rounded-full mx-auto" />
                <Shimmer className="w-40 h-9 rounded-xl mx-auto" />
            </div>
            <div className="rounded-2xl border border-slate-800/40 p-4 space-y-4" style={{ backgroundColor: "rgba(14,16,28,0.7)" }}>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-9 rounded-xl" />)}
                </div>
                <div className="flex gap-2">
                    {Array.from({ length: 4 }).map((_, i) => <Shimmer key={i} className="h-12 flex-1 rounded-xl" />)}
                </div>
                <div className="flex gap-3 justify-center">
                    <Shimmer className="w-48 rounded-xl" style={{ aspectRatio: "1/2" }} />
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-12 rounded-xl" />)}
                </div>
            </div>
        </div>
    </div>
);

// ── Next piece preview ────────────────────────────────────────────────────────
const NextPreview = ({ type }) => {
    if (!type) return (
        <div className="flex items-center justify-center w-full h-full">
            <span className="text-slate-700 text-xs">—</span>
        </div>
    );

    const { shapes, color } = TETROMINOES[type];
    const shape = shapes[0];

    // Trim empty rows / cols
    const rows = shape.filter(r => r.some(Boolean));
    const colUsed = rows[0]?.map((_, ci) => rows.some(r => r[ci])) ?? [];
    const trimmed = rows.map(r => r.filter((_, ci) => colUsed[ci]));

    return (
        <div className="flex items-center justify-center w-full h-full">
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${trimmed[0]?.length ?? 2}, 1fr)`,
                    gap: "3px",
                }}
            >
                {trimmed.map((row, r) =>
                    row.map((cell, c) => (
                        <div
                            key={`${r}-${c}`}
                            style={{
                                width: "14px", height: "14px",
                                borderRadius: "2px",
                                background: cell ? color : "transparent",
                                boxShadow: cell ? `0 0 6px ${color}90` : "none",
                            }}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

// ── Touch-friendly control button ─────────────────────────────────────────────
const CtrlBtn = ({ onClick, children, label, accent, disabled = false }) => (
    <motion.button
        onPointerDown={(e) => { e.preventDefault(); if (!disabled) onClick(); }}
        whileTap={!disabled ? { scale: 0.85, opacity: 0.7 } : {}}
        whileHover={!disabled ? { scale: 1.08 } : {}}
        className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border select-none
            h-14 w-full transition-colors duration-150 ${
            disabled
                ? "opacity-25 cursor-default bg-slate-800/25 border-slate-700/25"
                : "bg-slate-800/70 border-slate-700/50 hover:bg-slate-700/70 hover:border-slate-600/60 cursor-pointer text-slate-300"
        }`}
        style={{ touchAction: "none" }}
    >
        <span className="text-lg leading-none">{children}</span>
        {label && <span className="text-[9px] font-semibold text-slate-500 leading-none tracking-wide uppercase">{label}</span>}
    </motion.button>
);

// ── Main component ────────────────────────────────────────────────────────────
const Tetris = () => {
    const {
        canvasRef,
        diffIdx, status, score, level, lines, nextType, isLoading,
        selectDiff, startGame, resetGame, pauseGame, resumeGame,
        moveLeft, moveRight, rotate, softDrop, hardDrop,
    } = useTetris();

    const [tooltipOpen, setTooltipOpen] = useState(false);

    if (isLoading) return <GameSkeleton />;

    const level_    = DIFFICULTIES[diffIdx];
    const isIdle    = status === "idle";
    const isPlaying = status === "playing";
    const isPaused  = status === "paused";
    const isOver    = status === "over";

    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 px-3 py-6 overflow-x-hidden">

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

            <div className="relative z-10 max-w-sm mx-auto">

                {/* ── Page header ── */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center mb-4"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 mb-2 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs font-medium">
                        <motion.span animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} className="inline-block">
                            <IoGameControllerSharp />
                        </motion.span>
                        Arcade Game
                    </div>
                    <br />
                    <div
                        className="relative inline-block"
                        onMouseEnter={() => setTooltipOpen(true)}
                        onMouseLeave={() => setTooltipOpen(false)}
                        onClick={() => setTooltipOpen(v => !v)}
                    >
                        <h1 className="text-3xl font-bold cursor-help select-none flex items-center justify-center gap-2">
                            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                                Tetris Game
                            </span>
                            <FaInfoCircle className="text-slate-600 text-base shrink-0" />
                        </h1>

                        <AnimatePresence>
                            {tooltipOpen && (
                                <motion.div
                                    key="tooltip"
                                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                    transition={{ type: "spring", stiffness: 380, damping: 26 }}
                                    className="absolute top-full left-1/2 -translate-x-1/2 mt-1 z-50 w-72"
                                >
                                    {/* Caret */}
                                    <div className="flex justify-center">
                                        <div
                                            style={{
                                                width: 0, height: 0,
                                                borderLeft: "7px solid transparent",
                                                borderRight: "7px solid transparent",
                                                borderBottom: "7px solid rgba(51,65,85,0.5)",
                                            }}
                                        />
                                    </div>
                                    {/* Body */}
                                    <div className="rounded-xl bg-slate-800/95 border border-slate-700/50 backdrop-blur-md p-3.5 space-y-3 text-xs text-slate-400 shadow-2xl shadow-black/60">
                                        <p className="text-slate-500 text-[9px] font-semibold tracking-[0.18em] uppercase">How to Play</p>

                                        <div className="space-y-1.5">
                                            <p><strong className="text-slate-300">What is Tetris?</strong> Tetrominoes (7 shaped blocks) fall from the top. Fit them together to fill complete horizontal lines.</p>
                                            <p><strong className="text-slate-300">Gameplay:</strong> Use Left / Right to move, Rotate to spin, Soft Drop to fall faster, Hard Drop to instantly place.</p>
                                        </div>

                                        <div className="space-y-1">
                                            <p className="text-slate-300 font-semibold">Scoring</p>
                                            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                                                {[
                                                    ["1 line (Single)",  "100 × level"],
                                                    ["2 lines (Double)", "300 × level"],
                                                    ["3 lines (Triple)", "500 × level"],
                                                    ["4 lines (Tetris)", "800 × level"],
                                                    ["Soft drop",        "+1 per row"  ],
                                                    ["Hard drop",        "+2 per row"  ],
                                                ].map(([k, v]) => (
                                                    <p key={k}><span className="text-slate-500">{k}:</span> <strong className="text-violet-300">{v}</strong></p>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <p className="text-slate-300 font-semibold">Difficulty & Speed</p>
                                            <p>Every <strong className="text-cyan-300">10 lines</strong> cleared increases your level. Each level makes pieces fall faster. Higher starting difficulty = faster from the start.</p>
                                        </div>

                                        <div>
                                            <p className="text-slate-300 font-semibold">Game Over</p>
                                            <p>When a new piece cannot spawn because the stack reaches the top of the board — the game ends.</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>

                {/* ── Game card ── */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border backdrop-blur-sm p-3.5 space-y-3 transition-colors duration-500 ${
                        isOver   ? "border-red-500/35 shadow-lg shadow-red-900/15"         :
                        isPaused ? "border-amber-500/30"                                    :
                        "border-slate-700/40"
                    }`}
                    style={{ backgroundColor: "rgba(14,16,28,0.82)" }}
                >

                    {/* ── Difficulty selector ── */}
                    <div>
                        <p className="text-slate-500 text-[9px] font-semibold tracking-[0.18em] uppercase mb-2">Difficulty</p>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                            {DIFFICULTIES.map((lvl, i) => (
                                <motion.button
                                    key={i}
                                    onClick={() => selectDiff(i)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`relative overflow-hidden py-1.5 px-1 rounded-xl text-[10px] font-semibold flex items-center justify-center transition-colors duration-200 ${
                                        diffIdx === i
                                            ? "text-white"
                                            : "text-slate-500 bg-slate-800/40 border border-slate-700/40 hover:text-slate-300 hover:border-slate-600/60"
                                    }`}
                                >
                                    {diffIdx === i && (
                                        <motion.div
                                            layoutId="tet-diff-bg"
                                            className={`absolute inset-0 bg-gradient-to-r ${lvl.gradient}`}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10">{lvl.name}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* ── Stats strip + Next preview ── */}
                    <div className="grid grid-cols-4 gap-2">
                        {[
                            { label: "Score", value: score,  color: "text-violet-300", k: score       },
                            { label: "Level", value: level,  color: "text-cyan-400",   k: `L${level}` },
                            { label: "Lines", value: lines,  color: "text-emerald-400",k: `Li${lines}` },
                        ].map(({ label, value, color, k }) => (
                            <div key={label} className="flex flex-col items-center py-2 px-1 rounded-xl bg-slate-800/40 border border-slate-700/30">
                                <span className="text-slate-500 text-[9px] uppercase tracking-wide">{label}</span>
                                <AnimatePresence mode="wait">
                                    <motion.span
                                        key={k}
                                        initial={{ scale: 1.3, opacity: 0.5 }}
                                        animate={{ scale: 1,   opacity: 1   }}
                                        transition={{ type: "spring", stiffness: 500, damping: 22 }}
                                        className={`font-black text-base leading-none mt-0.5 tabular-nums ${color}`}
                                    >
                                        {value}
                                    </motion.span>
                                </AnimatePresence>
                            </div>
                        ))}
                        {/* Next piece */}
                        <div className="flex flex-col items-center py-2 px-1 rounded-xl bg-slate-800/40 border border-slate-700/30">
                            <span className="text-slate-500 text-[9px] uppercase tracking-wide mb-1">Next</span>
                            <div style={{ height: "36px", width: "100%" }}>
                                <NextPreview type={nextType} />
                            </div>
                        </div>
                    </div>

                    {/* ── Game board ── */}
                    <div className="flex justify-center">
                        <div
                            style={{
                                position:    "relative",
                                width:       "100%",
                                maxWidth:    "240px",
                                aspectRatio: "1/2",
                            }}
                        >
                            <canvas
                                ref={canvasRef}
                                style={{
                                    display:      "block",
                                    width:        "100%",
                                    height:       "100%",
                                    borderRadius: "10px",
                                    border:       "1px solid rgba(139,92,246,0.22)",
                                    boxShadow:    "0 0 30px rgba(139,92,246,0.08), inset 0 0 20px rgba(0,0,0,0.5)",
                                    touchAction:  "none",
                                }}
                            />

                            {/* ── Overlays ── */}
                            <AnimatePresence>
                                {(isIdle || isPaused || isOver) && (
                                    <motion.div
                                        key={status}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        style={{
                                            position: "absolute", inset: 0,
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            borderRadius: "10px",
                                            background: isIdle ? "rgba(6,8,18,0.6)" : "rgba(6,8,18,0.8)",
                                            backdropFilter: "blur(2px)",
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
                                                    className="flex flex-col items-center gap-3 text-center px-6"
                                                >
                                                    <motion.div
                                                        animate={{ y: [0, -6, 0] }}
                                                        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                                                        className="text-5xl select-none"
                                                    >
                                                        🧩
                                                    </motion.div>
                                                    <span className="text-slate-200 font-bold text-base">Ready to play?</span>
                                                    <span className="text-slate-500 text-xs">Select difficulty above, then press Start</span>
                                                </motion.div>
                                            )}
                                            {isPaused && (
                                                <motion.div
                                                    key="paused"
                                                    initial={{ opacity: 0, scale: 0.82 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-2.5 text-center"
                                                >
                                                    <motion.div
                                                        animate={{ scale: [1, 1.15, 1], opacity: [1, 0.6, 1] }}
                                                        transition={{ duration: 1.1, repeat: Infinity }}
                                                        className="text-5xl text-amber-400 select-none"
                                                    >
                                                        ⏸
                                                    </motion.div>
                                                    <span className="text-amber-300 font-black text-xl">Paused</span>
                                                    <span className="text-slate-500 text-xs">Tap Resume to continue</span>
                                                </motion.div>
                                            )}
                                            {isOver && (
                                                <motion.div
                                                    key="over"
                                                    initial={{ opacity: 0, scale: 0.82 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                                                    className="flex flex-col items-center gap-2 text-center px-6"
                                                >
                                                    <motion.span
                                                        animate={{ rotate: [0, -15, 15, -15, 0] }}
                                                        transition={{ duration: 0.5, repeat: 2 }}
                                                        className="text-5xl select-none"
                                                    >
                                                        💥
                                                    </motion.span>
                                                    <span className="text-red-400 font-black text-xl">Game Over</span>
                                                    <span className="text-slate-400 text-sm">
                                                        Score: <strong className="text-violet-300">{score}</strong>
                                                        {" · "}Lines: <strong className="text-cyan-300">{lines}</strong>
                                                    </span>
                                                    <span className="text-slate-600 text-xs">Tap Restart to play again</span>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* ── Controls ── */}
                    <div className="space-y-2">
                        {/* Row 1: Left · Rotate · Right */}
                        <div className="grid grid-cols-3 gap-2">
                            <CtrlBtn onClick={moveLeft}  label="Left"   disabled={!isPlaying}><FaArrowLeft  /></CtrlBtn>
                            <CtrlBtn onClick={rotate}    label="Rotate" disabled={!isPlaying}><FaUndo /></CtrlBtn>
                            <CtrlBtn onClick={moveRight} label="Right"  disabled={!isPlaying}><FaArrowRight /></CtrlBtn>
                        </div>
                        {/* Row 2: Soft Drop · Hard Drop · Pause/Resume */}
                        <div className="grid grid-cols-3 gap-2">
                            <CtrlBtn onClick={softDrop}  label="Soft"   disabled={!isPlaying}><FaArrowDown /></CtrlBtn>
                            <CtrlBtn
                                onClick={hardDrop}
                                label="Drop"
                                disabled={!isPlaying}
                            >
                                <span className="text-base font-black leading-none">⇩</span>
                            </CtrlBtn>
                            <CtrlBtn
                                onClick={isPlaying ? pauseGame : resumeGame}
                                label={isPaused ? "Resume" : "Pause"}
                                disabled={isIdle || isOver}
                            >
                                {isPaused
                                    ? <FaPlay  className="text-amber-400" />
                                    : <FaPause className="text-amber-400" />}
                            </CtrlBtn>
                        </div>
                        {/* Start / Restart */}
                        {isIdle ? (
                            <motion.button
                                onClick={startGame}
                                whileHover={{ scale: 1.03, boxShadow: "0 0 22px rgba(139,92,246,0.45)" }}
                                whileTap={{ scale: 0.97 }}
                                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-violet-900/30"
                            >
                                <motion.span animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 2.5, repeat: Infinity }} className="inline-block">
                                    <IoGameControllerSharp />
                                </motion.span>
                                Start Game
                            </motion.button>
                        ) : (
                            <motion.button
                                onClick={resetGame}
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800/50 border border-slate-700/40 text-slate-300 font-semibold text-sm hover:border-slate-600/60 hover:text-white transition-all duration-200"
                            >
                                <motion.span whileHover={{ rotate: -180 }} transition={{ duration: 0.35 }} className="inline-block">
                                    <IoRefreshSharp />
                                </motion.span>
                                Restart
                            </motion.button>
                        )}
                    </div>

                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-4 pb-4"
                >
                    Clear lines to score — the higher the level, the faster they fall.
                </motion.p>
            </div>
        </div>
    );
};

export default Tetris;
