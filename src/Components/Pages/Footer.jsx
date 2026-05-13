import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { IoGameControllerSharp, IoArrowUp } from "react-icons/io5";
import { FaReact } from "react-icons/fa";
import { RiTailwindCssFill } from "react-icons/ri";
import { TbCircleLetterMFilled } from "react-icons/tb";
import { SiVite, SiJavascript } from "react-icons/si";

const BASE = "/atish/api/gamehub/puzzle/play/v1";

const games = [
    { name: "Snake Fruit",    path: `${BASE}/snakefruit`    },
    { name: "Tic-Tac-Toe",   path: `${BASE}/tictactoe`     },
    { name: "Bricks Breaker", path: `${BASE}/bricksbreaker` },
    { name: "Sudoku",         path: `${BASE}/sudoku`        },
    { name: "Tetris",         path: `${BASE}/tetris`        },
    { name: "Number Puzzle",  path: `${BASE}/numberpuzzle`  },
    { name: "Memory Game",    path: `${BASE}/memorygame`    },
    { name: "Password Game",  path: `${BASE}/passwordgame`  },
];

const techStack = [
    { name: "React.js",       Icon: FaReact,               color: "#61dafb" },
    { name: "Tailwind CSS",   Icon: RiTailwindCssFill,     color: "#38bdf8" },
    { name: "Framer Motion",  Icon: TbCircleLetterMFilled, color: "#8b5cf6" },
    { name: "Vite",           Icon: SiVite,                color: "#646cff" },
    { name: "JavaScript",     Icon: SiJavascript,          color: "#f7df1e" },
];

// ── Variants ──────────────────────────────────────────────────────────────────
const fadeInUp = {
    hidden:  { opacity: 0, y: 22 },
    visible: { opacity: 1, y: 0,  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
    hidden:  {},
    visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const scaleIn = {
    hidden:  { opacity: 0, scale: 0.88 },
    visible: { opacity: 1, scale: 1,    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// ── Component ─────────────────────────────────────────────────────────────────
const Footer = () => {
    const scrollToTop = () => {
        const start = window.scrollY;
        const duration = 900;
        const startTime = performance.now();
        const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const step = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            window.scrollTo(0, start * (1 - ease(progress)));
            if (progress < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
    };

    return (
        <footer className="relative overflow-hidden border-t border-slate-800/50"
            style={{ backgroundColor: "#080a14" }}
        >
            {/* ── Ambient top glow ── */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[180px] bg-violet-700/7 blur-3xl pointer-events-none" />
            <div className="absolute top-0 left-1/4 w-[300px] h-[100px] bg-cyan-700/5 blur-3xl pointer-events-none" />

            {/* ── Gradient top border ── */}
            <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                whileInView={{ scaleX: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ originX: 0 }}
                className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-violet-500/30 via-fuchsia-500/20 to-cyan-500/30"
            />

            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-8">

                {/* ═══════════════════ MAIN GRID ═══════════════════ */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-14">

                    {/* ── Brand column ── */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={stagger}
                    >
                        {/* Logo — links to home */}
                        <motion.div variants={fadeInUp} className="mb-5">
                            <Link to="/atish/api/gamehub/puzzle/play/v1/home">
                                <motion.div
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="flex items-center gap-2.5 w-fit"
                                >
                                    <motion.span
                                        animate={{ y: [0, -6, 0], rotate: [-5, 5, -5] }}
                                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                                        className="text-violet-400 text-2xl flex-shrink-0"
                                    >
                                        <IoGameControllerSharp />
                                    </motion.span>
                                    <span className="font-bold text-base bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                                        GameHub: Puzzle & Play
                                    </span>
                                </motion.div>
                            </Link>
                        </motion.div>

                        {/* Tagline */}
                        <motion.p variants={fadeInUp} className="text-slate-500 text-sm leading-relaxed mb-6">
                            A pure frontend React.js gaming platform featuring 8 unique arcade and puzzle games — built to entertain, challenge, and showcase modern web development.
                        </motion.p>

                        {/* Subtle divider */}
                        <motion.div
                            variants={fadeInUp}
                            className="w-16 h-px bg-gradient-to-r from-violet-500/40 to-cyan-500/20 rounded-full mb-5"
                        />

                        {/* Platform tag */}
                        <motion.div
                            variants={fadeInUp}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-700/40 bg-slate-800/30 text-slate-500 text-xs"
                        >
                            <motion.span
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"
                            />
                            All games — Free to Play
                        </motion.div>
                    </motion.div>

                    {/* ── Games column ── */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={stagger}
                    >
                        <motion.h4
                            variants={fadeInUp}
                            className="flex items-center gap-2.5 text-slate-200 font-semibold text-sm mb-5"
                        >
                            <span className="w-5 h-px bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full inline-block" />
                            Play Games
                        </motion.h4>

                        <motion.div variants={stagger} className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                            {games.map((game, i) => (
                                <motion.div key={i} variants={scaleIn}>
                                    <Link to={game.path}>
                                        <motion.div
                                            whileHover={{ x: 4 }}
                                            className="flex items-center gap-1.5 py-1.5 text-slate-500 hover:text-violet-400 text-xs font-medium transition-colors duration-200 group"
                                        >
                                            <motion.span
                                                className="text-violet-600/50 group-hover:text-violet-400 flex-shrink-0 transition-colors duration-200"
                                                whileHover={{ rotate: [-5, 5, 0] }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <IoGameControllerSharp />
                                            </motion.span>
                                            {game.name}
                                        </motion.div>
                                    </Link>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>

                    {/* ── Tech stack column ── */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={stagger}
                    >
                        <motion.h4
                            variants={fadeInUp}
                            className="flex items-center gap-2.5 text-slate-200 font-semibold text-sm mb-5"
                        >
                            <span className="w-5 h-px bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full inline-block" />
                            Built With
                        </motion.h4>

                        <motion.div variants={stagger} className="space-y-3">
                            {techStack.map((tech, i) => (
                                <motion.div
                                    key={i}
                                    variants={fadeInUp}
                                    whileHover={{ x: 5 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                    className="flex items-center gap-3 group cursor-default"
                                >
                                    <motion.span
                                        whileHover={{ scale: 1.2, filter: `drop-shadow(0 0 6px ${tech.color})` }}
                                        style={{ color: tech.color }}
                                        className="text-base flex-shrink-0 transition-all duration-200"
                                    >
                                        <tech.Icon />
                                    </motion.span>
                                    <span className="text-slate-500 group-hover:text-slate-300 text-xs font-medium transition-colors duration-200">
                                        {tech.name}
                                    </span>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>
                </div>

                {/* ═══════════════════ DIVIDER ═══════════════════════ */}
                <motion.div
                    initial={{ scaleX: 0, opacity: 0 }}
                    whileInView={{ scaleX: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                    style={{ originX: 0 }}
                    className="w-full h-px bg-gradient-to-r from-violet-500/15 via-slate-700/40 to-cyan-500/15 mb-7"
                />

                {/* ═══════════════════ BOTTOM BAR ════════════════════ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={stagger}
                    className="flex flex-col sm:flex-row items-center justify-between gap-5"
                >
                    {/* Copyright */}
                    <motion.p
                        variants={fadeInUp}
                        className="text-slate-600 text-xs text-center sm:text-left leading-relaxed"
                    >
                        © 2026 Athis Kumar Sahu &nbsp;|&nbsp; GameHub-Puzzle-And-Play — Built with React.js & Creativity.
                    </motion.p>

                    {/* Back to top */}
                    <motion.button
                        variants={fadeInUp}
                        onClick={scrollToTop}
                        whileHover={{ y: -3, scale: 1.05, boxShadow: "0 0 18px rgba(139,92,246,0.3)" }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/40 border border-slate-700/40 text-slate-400 text-xs font-medium hover:text-violet-300 hover:border-violet-500/30 transition-colors duration-200 flex-shrink-0"
                    >
                        <motion.span
                            animate={{ y: [0, -3, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                            className="inline-block"
                        >
                            <IoArrowUp className="text-sm" />
                        </motion.span>
                        Back to Top
                    </motion.button>
                </motion.div>
            </div>
        </footer>
    );
};

export default Footer;
