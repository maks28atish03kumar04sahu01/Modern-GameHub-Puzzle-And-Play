import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoGameControllerSharp, IoEyeSharp, IoEyeOffSharp, IoRefreshSharp } from "react-icons/io5";
import { FaCheck, FaTimes, FaLock, FaCopy, FaShieldAlt } from "react-icons/fa";
import {
    LEVELS,
    buildConditions,
    computeResults,
    usePasswordGameStore,
} from "../../States/PasswordGameState";

// ─────────────────────────────────────────────────────────────────────────────
// LEVELS, buildConditions, computeResults  →  imported from PasswordGameState
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// SHIMMER SKELETON BOX  (matches site-wide Skleton.jsx style)
// ─────────────────────────────────────────────────────────────────────────────
const Shimmer = ({ className = "" }) => (
    <div className={`relative overflow-hidden bg-slate-800/40 rounded-xl ${className}`}>
        <motion.div
            className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-slate-500/10 to-transparent"
            animate={{ x: ["-120%", "220%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "linear", repeatDelay: 0.4 }}
        />
    </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// GAME SKELETON  (shown during initial load)
// ─────────────────────────────────────────────────────────────────────────────
const GameSkeleton = () => (
    <div className="min-h-screen bg-[#0c0e1a] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-2xl">
            {/* Page title area */}
            <div className="text-center mb-8 space-y-3">
                <Shimmer className="w-40 h-7 rounded-full mx-auto" />
                <Shimmer className="w-64 h-9 rounded-xl mx-auto" />
                <Shimmer className="w-52 h-4 rounded-lg mx-auto" />
            </div>
            {/* Card */}
            <div
                className="rounded-2xl border border-slate-800/40 p-5 sm:p-6 space-y-5"
                style={{ backgroundColor: "rgba(14,16,28,0.7)" }}
            >
                {/* Difficulty buttons */}
                <div>
                    <Shimmer className="w-20 h-3.5 rounded-lg mb-3" />
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Shimmer key={i} className="h-9 rounded-xl" />
                        ))}
                    </div>
                </div>
                {/* Info bar */}
                <Shimmer className="w-full h-10 rounded-xl" />
                {/* Input */}
                <div className="space-y-1.5">
                    <Shimmer className="w-28 h-3.5 rounded-lg" />
                    <Shimmer className="w-full h-12 rounded-xl" />
                </div>
                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between">
                        <Shimmer className="w-32 h-3.5 rounded-lg" />
                        <Shimmer className="w-10 h-3.5 rounded-lg" />
                    </div>
                    <Shimmer className="w-full h-2.5 rounded-full" />
                </div>
                {/* Checklist */}
                <div className="space-y-2">
                    <Shimmer className="w-36 h-3.5 rounded-lg mb-2.5" />
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <Shimmer className="w-5 h-5 rounded-full flex-shrink-0" />
                            <Shimmer className="h-4 rounded-lg flex-1" />
                        </div>
                    ))}
                </div>
                {/* Buttons */}
                <div className="flex gap-3 pt-1">
                    <Shimmer className="h-11 flex-1 rounded-xl" />
                    <Shimmer className="h-11 w-28 rounded-xl" />
                </div>
            </div>
        </div>
    </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// MOTION VARIANTS
// ─────────────────────────────────────────────────────────────────────────────
const fadeInUp = {
    hidden:  { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = {
    hidden:  {},
    visible: { transition: { staggerChildren: 0.045, delayChildren: 0.05 } },
};
const condItem = {
    hidden:  { opacity: 0, x: -14 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const PasswordGame = () => {
    // ── Zustand store ─────────────────────────────────────────────────────────
    const {
        diffIdx,
        password,
        showPassword,
        checked,
        copied,
        isLoading,
        setIsLoading,
        setPassword,
        toggleShowPassword,
        handleDifficultyChange,
        handleCheck,
        handleCopy,
        handleReset,
    } = usePasswordGameStore();

    // Skeleton: clear after 750ms on mount (action comes from store)
    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 750);
        return () => clearTimeout(t);
    }, [setIsLoading]);

    // ── Derived values (computed from store state, not stored) ────────────────
    const level            = LEVELS[diffIdx];
    const activeConditions = buildConditions(level.minLength).slice(0, level.conditionCount);
    // Empty password must never satisfy any condition (negative rules trivially pass on "")
    const results = password.length === 0
        ? activeConditions.map(() => false)
        : computeResults(password, activeConditions);
    const passedCount = results.filter(Boolean).length;
    const totalCount  = activeConditions.length;

    const isValid =
        level.conditionCount === 0
            ? password.length >= level.minLength
            : totalCount > 0 && passedCount === totalCount;

    const progress =
        level.conditionCount === 0
            ? Math.min((password.length / level.minLength) * 100, 100)
            : totalCount === 0 ? 0 : (passedCount / totalCount) * 100;

    const progressGradient =
        progress < 35 ? "from-red-500 to-rose-400"
        : progress < 70 ? "from-yellow-500 to-amber-400"
        : "from-violet-500 to-cyan-400";

    // ── Render skeleton ────────────────────────────────────────────────────────
    if (isLoading) return <GameSkeleton />;

    // ── Render game ────────────────────────────────────────────────────────────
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
                        Password Challenge
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                            Password Game
                        </span>
                    </h1>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Craft a password that satisfies every condition for your chosen difficulty.
                    </p>
                </motion.div>

                {/* ── Game card ── */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeInUp}
                    className={`rounded-2xl border backdrop-blur-sm p-5 sm:p-6 space-y-5 transition-colors duration-500 ${
                        checked && isValid
                            ? "border-emerald-500/50 shadow-lg shadow-emerald-900/20"
                            : checked && !isValid
                            ? "border-red-500/35 shadow-lg shadow-red-900/15"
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
                                    onClick={() => handleDifficultyChange(i)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`relative overflow-hidden py-2 px-1 rounded-xl text-[11px] font-semibold transition-colors duration-200 ${
                                        diffIdx === i
                                            ? "text-white"
                                            : "text-slate-500 bg-slate-800/40 border border-slate-700/40 hover:text-slate-300 hover:border-slate-600/60"
                                    }`}
                                >
                                    {diffIdx === i && (
                                        <motion.div
                                            layoutId="diff-bg"
                                            className={`absolute inset-0 bg-gradient-to-r ${lvl.gradient}`}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10">{lvl.name}</span>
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
                            transition={{ duration: 0.25 }}
                            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/30"
                        >
                            <FaShieldAlt style={{ color: level.accent }} className="text-sm flex-shrink-0" />
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5">
                                <span className="text-xs text-slate-400">
                                    Min length:{" "}
                                    <span className="font-semibold" style={{ color: level.accent }}>
                                        {level.minLength} chars
                                    </span>
                                </span>
                                <span className="text-xs text-slate-400">
                                    Conditions:{" "}
                                    <span className="font-semibold" style={{ color: level.accent }}>
                                        {level.conditionCount}
                                    </span>
                                </span>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* ── Password input ── */}
                    <div className="space-y-1.5">
                        <label className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase">
                            Your Password
                        </label>
                        <div
                            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border transition-all duration-300 ${
                                checked && isValid
                                    ? "border-emerald-500/50 bg-emerald-900/10"
                                    : checked && !isValid && password
                                    ? "border-red-500/40 bg-red-900/10"
                                    : "border-slate-700/50 bg-slate-800/40 focus-within:border-violet-500/50 focus-within:bg-slate-800/60"
                            }`}
                        >
                            <FaLock
                                className={`text-xs flex-shrink-0 transition-colors duration-300 ${
                                    checked && isValid
                                        ? "text-emerald-400"
                                        : checked && !isValid && password
                                        ? "text-red-400"
                                        : "text-slate-600"
                                }`}
                            />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={`Min ${level.minLength} characters…`}
                                className="flex-1 bg-transparent text-slate-100 placeholder-slate-700 text-sm outline-none min-w-0"
                            />
                            <span className="text-slate-600 text-xs font-mono flex-shrink-0">
                                {password.length}
                            </span>
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={toggleShowPassword}
                                className="text-slate-500 hover:text-slate-300 transition-colors duration-200 flex-shrink-0 ml-1"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword
                                    ? <IoEyeOffSharp className="text-base" />
                                    : <IoEyeSharp className="text-base" />}
                            </motion.button>
                        </div>
                    </div>

                    {/* ── Progress bar ── */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500 text-xs">
                                {level.conditionCount === 0
                                    ? "Length progress"
                                    : `${passedCount} / ${totalCount} conditions met`}
                            </span>
                            <motion.span
                                animate={{ color: isValid ? "#10b981" : level.accent }}
                                className="text-xs font-semibold"
                            >
                                {Math.round(progress)}%
                            </motion.span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-700/50 overflow-hidden">
                            <motion.div
                                className={`h-full rounded-full bg-gradient-to-r ${progressGradient}`}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.45, ease: "easeOut" }}
                            />
                        </div>
                    </div>

                    {/* ── Conditions checklist ── */}
                    <AnimatePresence mode="wait">
                        {level.conditionCount === 0 ? (
                            /* Very Easy — no checklist */
                            <motion.div
                                key="no-conds"
                                initial={{ opacity: 0, scale: 0.97 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.97 }}
                                className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-emerald-900/15 border border-emerald-500/25 text-emerald-300 text-sm"
                            >
                                <FaCheck className="flex-shrink-0" />
                                <span>
                                    No extra rules — just reach{" "}
                                    <strong>{level.minLength} characters</strong>!
                                </span>
                            </motion.div>
                        ) : (
                            /* All other difficulties — show checklist */
                            <motion.div
                                key={`cond-list-${diffIdx}`}
                                initial="hidden"
                                animate="visible"
                                variants={stagger}
                            >
                                <p className="text-slate-500 text-[10px] font-semibold tracking-[0.18em] uppercase mb-2.5">
                                    Conditions Checklist
                                </p>
                                <div
                                    className="max-h-60 overflow-y-auto space-y-1.5 pr-0.5"
                                    style={{ scrollbarWidth: "thin", scrollbarColor: "#4c1d95 transparent" }}
                                >
                                    {activeConditions.map((cond, i) => {
                                        const passed     = results[i];
                                        const showResult = password.length > 0;
                                        return (
                                            <motion.div
                                                key={cond.id}
                                                variants={condItem}
                                                className={`flex items-start gap-3 px-3 py-2 rounded-xl text-xs transition-all duration-300 ${
                                                    !showResult
                                                        ? "bg-slate-800/30 text-slate-400"
                                                        : passed
                                                        ? "bg-emerald-900/20 text-emerald-300 border border-emerald-500/20"
                                                        : "bg-red-900/20 text-red-300 border border-red-500/20"
                                                }`}
                                            >
                                                {/* Status icon — circle with tick or cross */}
                                                <span className="flex-shrink-0 mt-0.5">
                                                    {!showResult ? (
                                                        /* Neutral — gray outlined circle */
                                                        <span className="w-5 h-5 rounded-full border-2 border-slate-600 inline-flex items-center justify-center" />
                                                    ) : passed ? (
                                                        /* Passed — green filled circle + white tick */
                                                        <motion.span
                                                            initial={{ scale: 0 }}
                                                            animate={{ scale: 1 }}
                                                            transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                                            className="w-5 h-5 rounded-full bg-emerald-500 inline-flex items-center justify-center flex-shrink-0"
                                                        >
                                                            <FaCheck className="text-white" style={{ fontSize: "9px" }} />
                                                        </motion.span>
                                                    ) : (
                                                        /* Failed — red filled circle + white X */
                                                        <motion.span
                                                            initial={{ scale: 0 }}
                                                            animate={{ scale: 1 }}
                                                            transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                                            className="w-5 h-5 rounded-full bg-red-500 inline-flex items-center justify-center flex-shrink-0"
                                                        >
                                                            <FaTimes className="text-white" style={{ fontSize: "9px" }} />
                                                        </motion.span>
                                                    )}
                                                </span>
                                                {/* Label */}
                                                <span className="leading-relaxed">
                                                    <span className="text-slate-600 font-mono mr-1.5 text-[10px]">
                                                        {String(cond.id).padStart(2, "0")}.
                                                    </span>
                                                    {cond.label}
                                                </span>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* ── Action buttons ── */}
                    <div className="flex flex-wrap gap-3 pt-1">

                        {/* Check button */}
                        <motion.button
                            onClick={handleCheck}
                            whileHover={password ? { scale: 1.03, boxShadow: "0 0 22px rgba(139,92,246,0.4)" } : {}}
                            whileTap={password ? { scale: 0.97 } : {}}
                            disabled={!password}
                            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-violet-900/30 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-200"
                        >
                            <FaShieldAlt className="text-xs" />
                            Check Password
                        </motion.button>

                        {/* Copy button — passes isValid since it's derived in the component */}
                        <motion.button
                            onClick={() => handleCopy(isValid)}
                            whileHover={isValid ? { scale: 1.04, boxShadow: "0 0 20px rgba(16,185,129,0.35)" } : {}}
                            whileTap={isValid ? { scale: 0.97 } : {}}
                            disabled={!isValid}
                            className={`w-28 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm tracking-wide border transition-all duration-300 ${
                                isValid
                                    ? copied
                                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                                        : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
                                    : "bg-slate-800/40 border-slate-700/40 text-slate-600 cursor-not-allowed"
                            }`}
                        >
                            <AnimatePresence mode="wait">
                                {copied ? (
                                    <motion.span
                                        key="copied"
                                        initial={{ opacity: 0, y: -6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        transition={{ duration: 0.2 }}
                                        className="flex items-center gap-2"
                                    >
                                        <FaCheck className="text-xs" />
                                        Copied!
                                    </motion.span>
                                ) : (
                                    <motion.span
                                        key="copy"
                                        initial={{ opacity: 0, y: -6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        transition={{ duration: 0.2 }}
                                        className="flex items-center gap-2"
                                    >
                                        <FaCopy className="text-xs" />
                                        Copy
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </motion.button>

                        {/* Reset button */}
                        <motion.button
                            onClick={handleReset}
                            whileHover={
                                password || checked
                                    ? { scale: 1.04, boxShadow: "0 0 18px rgba(148,163,184,0.15)" }
                                    : {}
                            }
                            whileTap={password || checked ? { scale: 0.97 } : {}}
                            disabled={!password && !checked}
                            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm tracking-wide border transition-all duration-200 bg-slate-800/40 border-slate-700/40 text-slate-400 hover:text-slate-200 hover:border-slate-600/70 disabled:opacity-35 disabled:cursor-not-allowed"
                        >
                            <motion.span
                                animate={password || checked ? { rotate: [0, 0] } : {}}
                                whileHover={{ rotate: -180 }}
                                transition={{ duration: 0.35, ease: "easeInOut" }}
                                className="inline-block"
                            >
                                <IoRefreshSharp className="text-sm" />
                            </motion.span>
                            Reset
                        </motion.button>
                    </div>

                    {/* ── Feedback message ── */}
                    <AnimatePresence>
                        {checked && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                className={`flex items-start gap-3 px-4 py-3.5 rounded-xl text-sm font-medium ${
                                    isValid
                                        ? "bg-emerald-900/20 border border-emerald-500/30 text-emerald-300"
                                        : "bg-red-900/20 border border-red-500/30 text-red-300"
                                }`}
                            >
                                {isValid ? (
                                    <>
                                        <motion.span
                                            animate={{ scale: [1, 1.35, 1] }}
                                            transition={{ duration: 0.4, repeat: 2 }}
                                            className="flex-shrink-0 mt-0.5"
                                        >
                                            <FaCheck className="text-emerald-400" />
                                        </motion.span>
                                        <span>
                                            <strong>Password accepted!</strong>{" "}
                                            {level.conditionCount === 0
                                                ? "Minimum length reached."
                                                : `All ${totalCount} condition${totalCount !== 1 ? "s" : ""} satisfied.`}{" "}
                                            The Copy button is now active.
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <FaTimes className="text-red-400 flex-shrink-0 mt-0.5" />
                                        <span>
                                            {level.conditionCount === 0 ? (
                                                <>
                                                    <strong>Too short.</strong> Need at least{" "}
                                                    <strong>{level.minLength}</strong> characters — currently{" "}
                                                    <strong>{password.length}</strong>.
                                                </>
                                            ) : (
                                                <>
                                                    <strong>
                                                        {totalCount - passedCount} condition
                                                        {totalCount - passedCount !== 1 ? "s" : ""} failed.
                                                    </strong>{" "}
                                                    Review the checklist and fix the highlighted rules.
                                                </>
                                            )}
                                        </span>
                                    </>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* ── Footer note ── */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-center text-slate-700 text-xs mt-6"
                >
                    Passwords are never stored or sent anywhere.
                </motion.p>
            </div>
        </div>
    );
};

export default PasswordGame;
