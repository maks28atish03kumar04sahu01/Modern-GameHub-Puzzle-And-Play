import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoGameControllerSharp, IoRefreshSharp } from "react-icons/io5";
import { LEVELS, formatTime, useMemoryGameStore } from "../../States/MemoryGameState";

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
                <Shimmer className="w-48 h-10 rounded-xl mx-auto" />
                <Shimmer className="w-64 h-4 rounded-lg mx-auto" />
            </div>
            <div className="rounded-2xl border border-slate-800/40 p-5 sm:p-6 space-y-5" style={{ backgroundColor: "rgba(14,16,28,0.7)" }}>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-14 rounded-xl" />)}
                </div>
                <Shimmer className="w-full h-10 rounded-xl" />
                <Shimmer className="w-52 h-14 rounded-xl mx-auto" />
                <div className="grid grid-cols-3 gap-3">
                    {Array.from({ length: 3 }).map((_, i) => <Shimmer key={i} className="h-16 rounded-xl" />)}
                </div>
                <Shimmer className="w-full h-64 rounded-2xl" />
                <Shimmer className="w-full h-12 rounded-xl" />
            </div>
        </div>
    </div>
);

// ── Card component ─────────────────────────────────────────────────────────────
const MemoryCard = ({ card, canClick, accentColor, textSize, onFlip }) => {
    const isRevealed    = card.isFlipped || card.isMatched;
    const isInteractive = canClick && !isRevealed;

    return (
        <div style={{ perspective: "700px", aspectRatio: "1" }} className="relative w-full">
            <motion.div
                whileHover={isInteractive ? { scale: 1.07, y: -3 } : {}}
                whileTap={isInteractive ? { scale: 0.93 } : {}}
                onClick={isInteractive ? () => onFlip(card.id) : undefined}
                style={{ width: "100%", height: "100%", cursor: isInteractive ? "pointer" : "default" }}
            >
                {/* 3-D flip wrapper */}
                <motion.div
                    animate={{ rotateY: isRevealed ? 180 : 0 }}
                    transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                        transformStyle: "preserve-3d",
                        width: "100%",
                        height: "100%",
                        position: "relative",
                    }}
                >
                    {/* ── Card back (face-down) ── */}
                    <div
                        style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}
                        className={`flex items-center justify-center rounded-xl border overflow-hidden transition-colors duration-150 ${
                            isInteractive
                                ? "bg-gradient-to-br from-slate-700/90 to-slate-800/90 border-slate-600/55"
                                : "bg-gradient-to-br from-slate-800/70 to-slate-900/80 border-slate-700/40"
                        }`}
                    >
                        {/* Diagonal line pattern */}
                        <div
                            className="absolute inset-0 opacity-[0.06]"
                            style={{
                                backgroundImage:
                                    "repeating-linear-gradient(45deg, rgba(139,92,246,1) 0, rgba(139,92,246,1) 1px, transparent 0, transparent 50%)",
                                backgroundSize: "10px 10px",
                            }}
                        />
                        <motion.span
                            className="text-slate-600 text-sm select-none relative z-10"
                            animate={isInteractive ? { scale: [1, 1.08, 1], opacity: [0.6, 1, 0.6] } : {}}
                            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                        >
                            ✦
                        </motion.span>
                        {/* Hover glow ring */}
                        {isInteractive && (
                            <motion.div
                                className="absolute inset-0 rounded-xl pointer-events-none"
                                initial={{ opacity: 0 }}
                                whileHover={{ opacity: 1 }}
                                style={{
                                    border: "1.5px solid rgba(139,92,246,0.4)",
                                    boxShadow: "0 0 10px rgba(139,92,246,0.12)",
                                }}
                            />
                        )}
                    </div>

                    {/* ── Card front (face-up) ── */}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                        }}
                        className={`flex items-center justify-center rounded-xl border font-black select-none ${textSize} ${
                            card.isMatched
                                ? "bg-gradient-to-br from-emerald-900/50 to-emerald-800/30 border-emerald-500/50 text-emerald-300"
                                : "bg-gradient-to-br from-slate-600/90 to-slate-700/90 border-slate-400/45 text-white"
                        }`}
                    >
                        {card.char}

                        {/* Matched pair — pulsing glow ring */}
                        {card.isMatched && (
                            <motion.div
                                className="absolute inset-0 rounded-xl pointer-events-none"
                                style={{ border: "1.5px solid #10b981", boxShadow: "0 0 12px #10b98130" }}
                                animate={{ opacity: [0.4, 0.9, 0.4] }}
                                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                            />
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
};

// ── Board stagger variants ────────────────────────────────────────────────────
const boardVariants = {
    hidden:  {},
    visible: { transition: { staggerChildren: 0.022, delayChildren: 0.05 } },
};
const cardVariants = {
    hidden:  { opacity: 0, scale: 0.55, rotateZ: -8 },
    visible: { opacity: 1, scale: 1,    rotateZ:  0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
};

// ── Main component ────────────────────────────────────────────────────────────
const MemoryGame = () => {
    const {
        diffIdx, rows, cols, cards, steps, matchedCount, gameId,
        status, timeLeft, isLoading, isChecking,
        setIsLoading, selectLevel, startGame, resetGame, handleCardClick, tick,
    } = useMemoryGameStore();

    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, [setIsLoading]);

    // Countdown — one tick per second while the game is running
    useEffect(() => {
        if (status !== "playing") return;
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [status, tick]);

    if (isLoading) return <GameSkeleton />;

    const level      = LEVELS[diffIdx];
    const isIdle     = status === "idle";
    const isPlaying  = status === "playing";
    const isWon      = status === "won";
    const isLost     = status === "lost";
    const isFinished = isWon || isLost;

    const totalPairs   = (rows * cols) / 2;
    const timerPct     = level.totalTime > 0 ? (timeLeft / level.totalTime) * 100 : 0;
    const timerColor   =
        timerPct > 60 ? "text-emerald-400" :
        timerPct > 30 ? "text-amber-400"   : "text-red-400";
    const timerBarGrad =
        timerPct > 60 ? "from-emerald-500 to-teal-400" :
        timerPct > 30 ? "from-amber-500 to-yellow-400"  : "from-red-500 to-rose-400";

    // Card sizing — keep board height ≤ ~480 px on all grid sizes
    const maxCardSz  = Math.min(88, Math.max(46, Math.floor(476 / rows)));
    const tileGap    = maxCardSz >= 72 ? 8 : 6;
    const boardMaxPx = Math.min(480, cols * maxCardSz + (cols - 1) * tileGap);
    const cardTextSz =
        maxCardSz >= 72 ? "text-2xl" :
        maxCardSz >= 58 ? "text-xl"  : "text-base";

    // Disallow clicks when: not playing, a mismatch delay is running, or game finished
    const clickDisabled = !isPlaying || isChecking || isFinished;

    const statsConfig = [
        { label: "Attempts",  value: steps },
        { label: "Matched",   value: `${matchedCount} / ${totalPairs}` },
        { label: "Remaining", value: totalPairs - matchedCount },
    ];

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
                        Card Memory
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                            Memory Game
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Flip cards to find matching pairs — match them all before the clock runs out.
                    </p>
                </motion.div>

                {/* ── Game card ── */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border backdrop-blur-sm p-5 sm:p-6 space-y-5 transition-colors duration-500 ${
                        isWon  ? "border-emerald-500/40 shadow-lg shadow-emerald-900/20" :
                        isLost ? "border-red-500/35 shadow-lg shadow-red-900/15"         :
                        "border-slate-700/40"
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
                                            layoutId="mg-diff-bg"
                                            className={`absolute inset-0 bg-gradient-to-r ${lvl.gradient}`}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10">{lvl.name}</span>
                                    <span className="relative z-10 text-[9px] opacity-70">{lvl.rows}×{lvl.cols}</span>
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
                                    {rows}×{cols}
                                </span>{" "}
                                grid ·{" "}
                                <span className="font-semibold" style={{ color: level.accent }}>
                                    {totalPairs} pairs
                                </span>{" "}
                                · Time limit:{" "}
                                <span className="font-semibold" style={{ color: level.accent }}>
                                    {formatTime(level.totalTime)}
                                </span>
                            </span>
                        </motion.div>
                    </AnimatePresence>

                    {/* ── Timer ── */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between px-0.5">
                            <span className="text-slate-500 text-xs font-medium">Time Remaining</span>
                            <motion.span
                                className={`text-3xl font-black tabular-nums tracking-wider transition-colors duration-500 ${timerColor}`}
                                animate={timeLeft <= 10 && isPlaying ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                                transition={{ duration: 0.4, repeat: timeLeft <= 10 && isPlaying ? Infinity : 0 }}
                            >
                                {formatTime(timeLeft)}
                            </motion.span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-700/50 overflow-hidden">
                            <motion.div
                                className={`h-full rounded-full bg-gradient-to-r ${timerBarGrad}`}
                                animate={{ width: `${timerPct}%` }}
                                transition={{ duration: 0.95, ease: "linear" }}
                            />
                        </div>
                    </div>

                    {/* ── Stats row ── */}
                    <div className="grid grid-cols-3 gap-3">
                        {statsConfig.map(({ label, value }) => (
                            <div
                                key={label}
                                className="flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/30"
                            >
                                <span className="text-slate-500 text-[10px] uppercase tracking-wide">{label}</span>
                                <motion.span
                                    key={String(value)}
                                    initial={{ scale: 1.3, opacity: 0.5 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 22 }}
                                    className="text-slate-100 font-bold text-lg leading-none tabular-nums"
                                >
                                    {value}
                                </motion.span>
                            </div>
                        ))}
                    </div>

                    {/* ── Card board ── */}
                    <div className="flex justify-center">
                        <AnimatePresence mode="wait">
                            {(isPlaying || isFinished) && cards.length > 0 ? (
                                <motion.div
                                    key={`board-${diffIdx}-${gameId}`}
                                    variants={boardVariants}
                                    initial="hidden"
                                    animate="visible"
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: `repeat(${cols}, 1fr)`,
                                        gap: `${tileGap}px`,
                                        width: "100%",
                                        maxWidth: `${boardMaxPx}px`,
                                    }}
                                >
                                    {cards.map((card) => (
                                        <motion.div key={card.id} variants={cardVariants}>
                                            <MemoryCard
                                                card={card}
                                                canClick={!clickDisabled}
                                                accentColor={level.accent}
                                                textSize={cardTextSz}
                                                onFlip={handleCardClick}
                                            />
                                        </motion.div>
                                    ))}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="idle-placeholder"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex flex-col items-center gap-3 py-14 text-slate-600"
                                >
                                    <motion.span
                                        className="text-5xl select-none"
                                        animate={{ rotateY: [0, 360] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
                                    >
                                        🃏
                                    </motion.span>
                                    <span className="text-sm">Choose a difficulty and start the game</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* ── Win / Lose banners ── */}
                    <AnimatePresence>
                        {isWon && (
                            <motion.div
                                key="win-banner"
                                initial={{ opacity: 0, scale: 0.88, y: 12 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -8 }}
                                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                                className="flex flex-col items-center gap-2 px-5 py-5 rounded-2xl bg-emerald-900/25 border border-emerald-500/40 text-center"
                            >
                                <motion.span
                                    animate={{ scale: [1, 1.35, 1], rotate: [0, 12, -12, 0] }}
                                    transition={{ duration: 0.55, repeat: 3 }}
                                    className="text-4xl leading-none"
                                >
                                    🎉
                                </motion.span>
                                <span className="text-emerald-400 font-black text-2xl">You Win!</span>
                                <span className="text-slate-400 text-sm">
                                    Matched all{" "}
                                    <strong className="text-emerald-300">{totalPairs} pairs</strong>
                                    {" "}in{" "}
                                    <strong className="text-emerald-300">{steps} attempts</strong>
                                </span>
                                <span className="text-slate-500 text-xs">
                                    Time remaining:{" "}
                                    <span className="text-emerald-400 font-semibold">{formatTime(timeLeft)}</span>
                                </span>
                            </motion.div>
                        )}

                        {isLost && (
                            <motion.div
                                key="lose-banner"
                                initial={{ opacity: 0, scale: 0.88, y: 12 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -8 }}
                                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                                className="flex flex-col items-center gap-2 px-5 py-5 rounded-2xl bg-red-900/20 border border-red-500/35 text-center"
                            >
                                <motion.span
                                    animate={{ rotate: [0, -15, 15, -15, 15, 0] }}
                                    transition={{ duration: 0.6, repeat: 2 }}
                                    className="text-4xl leading-none"
                                >
                                    ⏰
                                </motion.span>
                                <span className="text-red-400 font-black text-2xl">Time's Up!</span>
                                <span className="text-slate-400 text-sm">
                                    You matched{" "}
                                    <strong className="text-red-300">{matchedCount} of {totalPairs} pairs</strong>
                                    {" "}in{" "}
                                    <strong className="text-red-300">{steps} attempts</strong>
                                </span>
                                <span className="text-slate-500 text-xs">Shuffle again and beat the clock!</span>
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
                            {isFinished ? "Play Again" : "New Game"}
                        </motion.button>
                    )}
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-6"
                >
                    Flip two cards at a time — matching pairs stay revealed.
                </motion.p>
            </div>
        </div>
    );
};

export default MemoryGame;
