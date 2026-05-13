import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { IoGameControllerSharp } from "react-icons/io5";

// ── Variants (matching Home.jsx style) ────────────────────────────────────────
const wordItem = {
    hidden:  { opacity: 0, y: 18, filter: "blur(4px)" },
    visible: { opacity: 1, y: 0,  filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};
const wordContainer = {
    hidden:  {},
    visible: { transition: { staggerChildren: 0.1, delayChildren: 1.1 } },
};
const fadeInUp = {
    hidden:  { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0,  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

// ── Component ─────────────────────────────────────────────────────────────────
const Error = () => {
    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 flex items-center justify-center overflow-hidden relative">

            {/* ── Ambient blobs ── */}
            <div className="absolute inset-0 pointer-events-none">
                <motion.div
                    className="absolute -top-20 left-1/4 w-[520px] h-[520px] rounded-full bg-violet-700/15 blur-3xl"
                    animate={{ scale: [1, 1.12, 1], opacity: [0.15, 0.26, 0.15] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute bottom-10 right-1/4 w-[420px] h-[420px] rounded-full bg-cyan-600/10 blur-3xl"
                    animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                />
                <motion.div
                    className="absolute top-1/3 left-[65%] w-[260px] h-[260px] rounded-full bg-fuchsia-700/8 blur-3xl"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.06, 0.14, 0.06] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
                />
                {/* Dot grid */}
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: "radial-gradient(circle, rgba(148,163,184,0.07) 1px, transparent 1px)",
                        backgroundSize: "32px 32px",
                    }}
                />
            </div>

            {/* ── Main content ── */}
            <div className="relative z-10 text-center px-6 max-w-2xl mx-auto py-16">

                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center gap-2.5 px-4 py-1.5 mb-5 rounded-full border border-red-500/30 bg-red-500/10 text-red-300 text-sm font-medium"
                >
                    <motion.span
                        animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0"
                    />
                    Level Not Found
                </motion.div>

                {/* Terminal line */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.15 }}
                    className="flex items-center justify-center gap-2 mb-6 font-mono text-xs text-slate-600"
                >
                    <motion.span
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="text-violet-500"
                    >
                        ▮
                    </motion.span>
                    <span>ERR_LEVEL_NOT_FOUND — status: 404</span>
                </motion.div>

                {/* ── 404 — clip-path reveal + periodic glitch ── */}
                <motion.div
                    initial={{ clipPath: "inset(0 100% 0 0)" }}
                    animate={{ clipPath: "inset(0 0% 0 0)" }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                    className="mb-2 select-none"
                >
                    <motion.span
                        animate={{
                            x:       [0, -4, 4, -2, 2, 0],
                            opacity: [1, 0.88, 1, 0.93, 1],
                            skewX:   [0, -1, 1, 0],
                        }}
                        transition={{ duration: 0.2, repeat: Infinity, repeatDelay: 4 }}
                        className="block text-[110px] sm:text-[155px] md:text-[190px] font-black leading-none bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent"
                    >
                        404
                    </motion.span>
                </motion.div>

                {/* ── Heading — word by word ── */}
                <motion.h1
                    variants={wordContainer}
                    initial="hidden"
                    animate="visible"
                    className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-5 flex flex-wrap justify-center gap-x-3"
                >
                    {"Oops! Game Over.".split(" ").map((word, i) => (
                        <motion.span key={i} variants={wordItem} className="inline-block">
                            {word}
                        </motion.span>
                    ))}
                </motion.h1>

                {/* ── Description — blur fade ── */}
                <motion.p
                    initial={{ opacity: 0, y: 20, filter: "blur(5px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.8, delay: 1.45, ease: [0.22, 1, 0.36, 1] }}
                    className="text-slate-400 text-base sm:text-lg leading-relaxed mb-10 max-w-md mx-auto"
                >
                    The page you are looking for does not exist or has been moved.
                    Looks like this level is unavailable right now.
                </motion.p>

                {/* ── Floating controller with pulse rings ── */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.55 }}
                    className="flex justify-center mb-10"
                >
                    <motion.div
                        animate={{ y: [0, -13, 0], rotate: [-4, 4, -4] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                        className="relative"
                    >
                        {/* Pulse rings */}
                        <motion.div
                            className="absolute inset-[-12px] rounded-full border border-violet-400/22"
                            animate={{ scale: [1, 1.75], opacity: [0.45, 0] }}
                            transition={{ duration: 2.3, repeat: Infinity, ease: "easeOut" }}
                        />
                        <motion.div
                            className="absolute inset-[-12px] rounded-full border border-violet-400/15"
                            animate={{ scale: [1, 1.75], opacity: [0.3, 0] }}
                            transition={{ duration: 2.3, repeat: Infinity, ease: "easeOut", delay: 0.9 }}
                        />
                        <IoGameControllerSharp className="text-violet-400/30 text-6xl relative z-10" />
                    </motion.div>
                </motion.div>

                {/* ── Buttons — staggered ── */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden:  {},
                        visible: { transition: { staggerChildren: 0.16, delayChildren: 1.65 } },
                    }}
                    className="flex flex-wrap items-center justify-center gap-4"
                >
                    {/* Primary */}
                    <motion.div variants={fadeInUp}>
                        <Link to="/">
                            <motion.div
                                whileHover={{ scale: 1.05, boxShadow: "0 0 28px rgba(139,92,246,0.5)" }}
                                whileTap={{ scale: 0.97 }}
                                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-violet-900/40 cursor-pointer"
                            >
                                <motion.span
                                    animate={{ rotate: [-8, 8, -8] }}
                                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                    className="inline-block"
                                >
                                    <IoGameControllerSharp />
                                </motion.span>
                                Back To GameHub
                            </motion.div>
                        </Link>
                    </motion.div>

                </motion.div>
            </div>
        </div>
    );
};

export default Error;
