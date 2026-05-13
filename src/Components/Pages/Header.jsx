import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { IoGameControllerSharp } from "react-icons/io5";

const BASE = "/atish/api/gamehub/puzzle/play/v1";
const HOME = `${BASE}/home`;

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

// ── Variants ──────────────────────────────────────────────────────────────────
const mobileMenuVariants = {
    hidden:  { opacity: 0, height: 0 },
    visible: { opacity: 1, height: "auto", transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
    exit:    { opacity: 0, height: 0,      transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
};

const itemVariant = {
    hidden:  { opacity: 0, x: -10 },
    visible: (i) => ({ opacity: 1, x: 0, transition: { delay: i * 0.04, duration: 0.3 } }),
};

// ── Component ─────────────────────────────────────────────────────────────────
const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();
    const navigate  = useNavigate();

    const isHome = location.pathname === HOME;

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 55);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const closeAll  = () => setIsMenuOpen(false);
    const goRandom  = () => {
        const random = games[Math.floor(Math.random() * games.length)];
        closeAll();
        navigate(random.path);
    };

    return (
        <motion.header
            initial={{ y: -72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="sticky top-0 z-40"
        >
            {/* ── Main bar ── */}
            <div
                style={{ backgroundColor: scrolled ? "rgba(12,14,26,0.98)" : "rgba(12,14,26,0.92)" }}
                className={`transition-colors duration-300 backdrop-blur-xl border-b ${
                    scrolled
                        ? "border-slate-700/30 shadow-lg shadow-black/30"
                        : "border-transparent"
                }`}
            >
                {/* Scrolled glow line */}
                {scrolled && (
                    <motion.div
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        style={{ originX: 0.5 }}
                        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/25 to-transparent"
                    />
                )}

                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

                    {/* ── Logo ── */}
                    <Link to={HOME} onClick={closeAll}>
                        <motion.div
                            className="flex items-center gap-2.5 flex-shrink-0"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                        >
                            <motion.span
                                animate={{ rotate: [-10, 10, -10] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                className="text-violet-400 text-xl flex-shrink-0"
                            >
                                <IoGameControllerSharp />
                            </motion.span>
                            <span className="font-bold text-base sm:text-lg bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent whitespace-nowrap">
                                GameHub: Puzzle & Play
                            </span>
                        </motion.div>
                    </Link>

                    {/* ── Desktop CTA ── */}
                    <div className="hidden md:block flex-shrink-0">
                        <motion.button
                            onClick={goRandom}
                            whileHover={{ scale: 1.04, boxShadow: "0 0 22px rgba(139,92,246,0.4)" }}
                            whileTap={{ scale: 0.96 }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600/15 border border-violet-500/30 text-violet-300 text-sm font-medium hover:bg-violet-600/25 transition-colors duration-200 cursor-pointer"
                        >
                            <motion.span
                                animate={{ rotate: [-8, 8, -8] }}
                                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                className="inline-block"
                            >
                                <IoGameControllerSharp />
                            </motion.span>
                            Play Now
                        </motion.button>
                    </div>

                    {/* ── Mobile hamburger ── */}
                    <motion.button
                        whileTap={{ scale: 0.88 }}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="md:hidden flex flex-col justify-center items-center w-9 h-9 rounded-xl hover:bg-slate-800/50 transition-colors duration-200 gap-0"
                        aria-label="Toggle menu"
                    >
                        <motion.span
                            animate={{ rotate: isMenuOpen ? 45 : 0, y: isMenuOpen ? 7 : 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="block w-5 h-[2px] bg-slate-300 rounded-full"
                        />
                        <motion.span
                            animate={{ opacity: isMenuOpen ? 0 : 1, scaleX: isMenuOpen ? 0 : 1 }}
                            transition={{ duration: 0.2 }}
                            className="block w-5 h-[2px] bg-slate-300 rounded-full my-[5px]"
                        />
                        <motion.span
                            animate={{ rotate: isMenuOpen ? -45 : 0, y: isMenuOpen ? -7 : 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="block w-5 h-[2px] bg-slate-300 rounded-full"
                        />
                    </motion.button>
                </div>
            </div>

            {/* ── Mobile menu ── */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        variants={mobileMenuVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="overflow-hidden border-b border-slate-700/35"
                        style={{ backgroundColor: "rgba(12,14,26,0.98)" }}
                    >
                        <div className="max-w-7xl mx-auto px-5 py-4 space-y-1">

                            {/* Home */}
                            <Link to={HOME} onClick={closeAll}>
                                <motion.div
                                    initial={{ opacity: 0, x: -15 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3 }}
                                    whileHover={{ x: 4 }}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
                                        isHome
                                            ? "text-violet-300 bg-violet-500/10"
                                            : "text-slate-400 hover:text-violet-300 hover:bg-violet-500/10"
                                    }`}
                                >
                                    Home
                                </motion.div>
                            </Link>

                            {/* Games section */}
                            <div className="pt-2">
                                <p className="px-4 text-violet-400 text-[10px] font-semibold tracking-[0.2em] uppercase mb-2.5">
                                    Games
                                </p>
                                <div className="grid grid-cols-2 gap-0.5">
                                    {games.map((game, i) => (
                                        <Link key={i} to={game.path} onClick={closeAll}>
                                            <motion.div
                                                custom={i}
                                                variants={itemVariant}
                                                initial="hidden"
                                                animate="visible"
                                                whileHover={{ x: 3 }}
                                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-400 hover:text-violet-300 hover:bg-violet-500/10 text-xs font-medium transition-colors duration-150"
                                            >
                                                <IoGameControllerSharp className="text-violet-500/60 flex-shrink-0" />
                                                {game.name}
                                            </motion.div>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Mobile CTA */}
                            <div className="pt-2 pb-1">
                                <motion.button
                                    onClick={goRandom}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.35 }}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-violet-600/15 border border-violet-500/30 text-violet-300 text-sm font-medium hover:bg-violet-600/25 transition-colors duration-200"
                                >
                                    <motion.span
                                        animate={{ rotate: [-8, 8, -8] }}
                                        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                        className="inline-block"
                                    >
                                        <IoGameControllerSharp />
                                    </motion.span>
                                    Start Playing
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
};

export default Header;
