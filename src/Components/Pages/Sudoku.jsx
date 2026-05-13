import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoGameControllerSharp, IoRefreshSharp } from "react-icons/io5";
import { useSudoku } from "../../States/SudokuState";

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
                <Shimmer className="w-32 h-7 rounded-full mx-auto" />
                <Shimmer className="w-44 h-10 rounded-xl mx-auto" />
                <Shimmer className="w-72 h-4 rounded-lg mx-auto" />
            </div>
            <div className="rounded-2xl border border-slate-800/40 p-5 sm:p-6 space-y-5" style={{ backgroundColor: "rgba(14,16,28,0.7)" }}>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-14 rounded-xl" />)}
                </div>
                <Shimmer className="w-full h-10 rounded-xl" />
                <div className="grid grid-cols-3 gap-3">
                    {Array.from({ length: 3 }).map((_, i) => <Shimmer key={i} className="h-16 rounded-xl" />)}
                </div>
                <Shimmer className="w-full rounded-2xl mx-auto" style={{ aspectRatio: "1", maxWidth: "432px" }} />
                <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 9 }).map((_, i) => <Shimmer key={i} className="h-12 rounded-xl" />)}
                </div>
                <Shimmer className="w-full h-12 rounded-xl" />
                <Shimmer className="w-full h-12 rounded-xl" />
            </div>
        </div>
    </div>
);

// ── Difficulty configuration ──────────────────────────────────────────────────
const DIFF_CONFIG = {
    "Very Easy": { gradient: "from-emerald-500 to-teal-500",   accent: "#34d399", clues: "51 clues" },
    "Easy":      { gradient: "from-green-500 to-emerald-400",  accent: "#86efac", clues: "45 clues" },
    "Medium":    { gradient: "from-amber-500 to-yellow-400",   accent: "#fbbf24", clues: "35 clues" },
    "Hard":      { gradient: "from-orange-500 to-amber-400",   accent: "#f97316", clues: "30 clues" },
    "Very Hard": { gradient: "from-red-500 to-rose-400",       accent: "#f87171", clues: "25 clues" },
    "Insane":    { gradient: "from-purple-500 to-violet-400",  accent: "#c084fc", clues: "19 clues" },
};

// ── Board border helper ───────────────────────────────────────────────────────
const getCellBorderStyle = (r, c) => ({
    borderRight:  c === 8 ? "none" : (c + 1) % 3 === 0 ? "2px solid rgba(255,255,255,0.2)"  : "1px solid rgba(255,255,255,0.07)",
    borderBottom: r === 8 ? "none" : (r + 1) % 3 === 0 ? "2px solid rgba(255,255,255,0.2)"  : "1px solid rgba(255,255,255,0.07)",
});

// ── Main component ────────────────────────────────────────────────────────────
const Sudoku = () => {
    const {
        board, fixed, selected, conflicts, won, difficulty, difficulties,
        selectCell, inputNumber, clearCell, setDifficulty, newGame, resetGame,
    } = useSudoku();

    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, []);

    // Keyboard support via stable ref
    const actRef = useRef({ inputNumber, clearCell });
    useEffect(() => { actRef.current = { inputNumber, clearCell }; });
    useEffect(() => {
        const h = (e) => {
            if (e.key >= "1" && e.key <= "9") actRef.current.inputNumber(+e.key);
            if (e.key === "Backspace" || e.key === "Delete") actRef.current.clearCell();
        };
        window.addEventListener("keydown", h);
        return () => window.removeEventListener("keydown", h);
    }, []);

    if (isLoading) return <GameSkeleton />;

    const cfg = DIFF_CONFIG[difficulty];
    const sel = selected;

    // Cell highlight helpers
    const isSel    = (r, c) => sel?.r === r && sel?.c === c;
    const inRegion = (r, c) => sel && (
        r === sel.r || c === sel.c ||
        (Math.floor(r / 3) === Math.floor(sel.r / 3) && Math.floor(c / 3) === Math.floor(sel.c / 3))
    );
    const sameNum  = (r, c) => sel && board[sel.r][sel.c] !== 0 && board[r][c] === board[sel.r][sel.c];

    const getCellBg = (r, c) => {
        if (isSel(r, c))      return "rgba(99,102,241,0.42)";
        if (conflicts[r][c])  return "rgba(239,68,68,0.18)";
        if (sameNum(r, c))    return "rgba(99,102,241,0.2)";
        if (inRegion(r, c))   return "rgba(255,255,255,0.035)";
        return "transparent";
    };

    // Stats
    let userFilled = 0, remaining = 0, errorCells = 0;
    for (let r = 0; r < 9; r++)
        for (let c = 0; c < 9; c++) {
            if (!fixed[r][c]) { if (board[r][c]) userFilled++; else remaining++; }
            if (conflicts[r][c]) errorCells++;
        }
    const totalEmpty = userFilled + remaining || 1;
    const progressPct = (userFilled / totalEmpty) * 100;

    const statsConfig = [
        { label: "Filled",    value: userFilled },
        { label: "Remaining", value: remaining  },
        { label: "Conflicts", value: errorCells },
    ];

    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 px-4 py-16 overflow-x-hidden">

            {/* ── Ambient blobs ── */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <motion.div
                    className="absolute -top-20 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-700/12 blur-3xl"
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
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-medium">
                        <motion.span
                            animate={{ rotate: [-8, 8, -8] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                            className="inline-block"
                        >
                            <IoGameControllerSharp />
                        </motion.span>
                        Logic Puzzle
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                            Sudoku
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Fill every row, column, and 3×3 box with{" "}
                        <span className="text-cyan-400 font-semibold">1–9</span> without repeating.
                    </p>
                </motion.div>

                {/* ── Game card ── */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border backdrop-blur-sm p-5 sm:p-6 space-y-5 transition-colors duration-500 ${
                        won ? "border-emerald-500/40 shadow-lg shadow-emerald-900/20" : "border-slate-700/40"
                    }`}
                    style={{ backgroundColor: "rgba(14,16,28,0.75)" }}
                >

                    {/* ── Difficulty selector ── */}
                    <div>
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-3">
                            Difficulty
                        </p>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {difficulties.map((d) => (
                                <motion.button
                                    key={d}
                                    onClick={() => setDifficulty(d)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`relative overflow-hidden py-2.5 px-1 rounded-xl text-[11px] font-semibold transition-colors duration-200 flex flex-col items-center gap-0.5 ${
                                        difficulty === d
                                            ? "text-white"
                                            : "text-slate-500 bg-slate-800/40 border border-slate-700/40 hover:text-slate-300 hover:border-slate-600/60"
                                    }`}
                                >
                                    {difficulty === d && (
                                        <motion.div
                                            layoutId="sudoku-diff-bg"
                                            className={`absolute inset-0 bg-gradient-to-r ${DIFF_CONFIG[d].gradient}`}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10">{d}</span>
                                    <span className="relative z-10 text-[9px] opacity-70">{DIFF_CONFIG[d].clues}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* ── Difficulty info strip ── */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={difficulty}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.22 }}
                            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/30 text-xs"
                        >
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.accent }} />
                            <span className="text-slate-400">
                                {difficulty} ·{" "}
                                <span className="font-semibold" style={{ color: cfg.accent }}>
                                    {cfg.clues}
                                </span>{" "}
                                · Select a cell, then tap or type a number
                            </span>
                        </motion.div>
                    </AnimatePresence>

                    {/* ── Stats row ── */}
                    <div className="grid grid-cols-3 gap-3">
                        {statsConfig.map(({ label, value }) => (
                            <div
                                key={label}
                                className="flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/30"
                            >
                                <span className="text-slate-500 text-[10px] uppercase tracking-wide">{label}</span>
                                <motion.span
                                    key={value}
                                    initial={{ scale: 1.3, opacity: 0.5 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 22 }}
                                    className={`font-bold text-lg leading-none tabular-nums ${
                                        label === "Conflicts" && value > 0 ? "text-red-400" : "text-slate-100"
                                    }`}
                                >
                                    {value}
                                </motion.span>
                            </div>
                        ))}
                    </div>

                    {/* ── Progress bar ── */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between items-center px-0.5">
                            <span className="text-slate-500 text-xs font-medium">Progress</span>
                            <span className="text-slate-400 text-xs font-semibold tabular-nums">
                                {userFilled} / {totalEmpty}
                            </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-700/50 overflow-hidden">
                            <motion.div
                                className="h-full rounded-full"
                                style={{ background: `linear-gradient(to right, ${cfg.accent}88, ${cfg.accent})` }}
                                animate={{ width: `${progressPct}%` }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                            />
                        </div>
                    </div>

                    {/* ── Board ── */}
                    <div className="flex justify-center">
                        <motion.div
                            key={`board-${difficulty}`}
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="rounded-xl overflow-hidden w-full"
                            style={{
                                border: "2px solid rgba(255,255,255,0.18)",
                                maxWidth: "432px",
                                aspectRatio: "1",
                            }}
                        >
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(9, 1fr)",
                                    gridTemplateRows: "repeat(9, 1fr)",
                                    width: "100%",
                                    height: "100%",
                                    backgroundColor: "rgba(7,9,19,0.97)",
                                }}
                            >
                                {board.map((row, r) =>
                                    row.map((val, c) => (
                                        <div
                                            key={`${r}-${c}`}
                                            onClick={() => selectCell(r, c)}
                                            className="flex items-center justify-center cursor-pointer select-none"
                                            style={{
                                                ...getCellBorderStyle(r, c),
                                                background: getCellBg(r, c),
                                                transition: "background 0.1s",
                                                fontSize: "min(4.5vw, 18px)",
                                                fontWeight: 700,
                                            }}
                                        >
                                            {val !== 0 && (
                                                <motion.span
                                                    key={`${r}-${c}-${val}`}
                                                    initial={{ scale: 0.5, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                                    style={{
                                                        color: conflicts[r][c]
                                                            ? "#f87171"
                                                            : fixed[r][c]
                                                            ? "#e2e8f0"
                                                            : "#a5b4fc",
                                                    }}
                                                >
                                                    {val}
                                                </motion.span>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </div>

                    {/* ── Number pad ── */}
                    <div>
                        <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-3">
                            Number Pad
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                                <motion.button
                                    key={n}
                                    onClick={() => inputNumber(n)}
                                    whileHover={{ scale: 1.06, boxShadow: "0 0 16px rgba(99,102,241,0.3)" }}
                                    whileTap={{ scale: 0.92 }}
                                    className="py-3 rounded-xl text-slate-200 font-bold text-xl bg-slate-800/50 border border-slate-700/40 hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-300 transition-colors duration-150"
                                >
                                    {n}
                                </motion.button>
                            ))}
                        </div>
                        <motion.button
                            onClick={clearCell}
                            whileHover={{ scale: 1.03, boxShadow: "0 0 16px rgba(239,68,68,0.2)" }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full mt-2 py-3 rounded-xl font-semibold text-sm bg-slate-800/50 border border-red-500/25 text-red-400 hover:bg-red-500/10 hover:border-red-500/50 transition-colors duration-150"
                        >
                            Clear Cell
                        </motion.button>
                    </div>

                    {/* ── Win banner ── */}
                    <AnimatePresence>
                        {won && (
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
                                <span className="text-emerald-400 font-black text-2xl">Solved!</span>
                                <span className="text-slate-400 text-sm">
                                    You completed the{" "}
                                    <strong className="text-emerald-300">{difficulty}</strong> puzzle
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* ── Action buttons ── */}
                    <div className="flex gap-3">
                        <motion.button
                            onClick={newGame}
                            whileHover={{ scale: 1.03, boxShadow: "0 0 24px rgba(99,102,241,0.45)" }}
                            whileTap={{ scale: 0.97 }}
                            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-indigo-900/30"
                        >
                            <motion.span
                                animate={{ rotate: [-8, 8, -8] }}
                                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                className="inline-block"
                            >
                                <IoGameControllerSharp className="text-base" />
                            </motion.span>
                            New Game
                        </motion.button>
                        <motion.button
                            onClick={resetGame}
                            whileHover={{ scale: 1.03, boxShadow: "0 0 18px rgba(148,163,184,0.15)" }}
                            whileTap={{ scale: 0.97 }}
                            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-800/50 border border-slate-700/40 text-slate-300 font-semibold text-sm tracking-wide hover:border-slate-600/60 hover:text-white transition-all duration-200"
                        >
                            <motion.span
                                whileHover={{ rotate: -180 }}
                                transition={{ duration: 0.35, ease: "easeInOut" }}
                                className="inline-block"
                            >
                                <IoRefreshSharp className="text-base" />
                            </motion.span>
                            Reset
                        </motion.button>
                    </div>

                </motion.div>

                {/* ── Footer ── */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-6"
                >
                    Every row, column, and 3×3 box must contain 1–9 exactly once.
                </motion.p>

            </div>
        </div>
    );
};

export default Sudoku;
