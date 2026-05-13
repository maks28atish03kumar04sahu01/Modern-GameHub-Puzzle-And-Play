import { useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { FaHtml5, FaCss3Alt, FaReact, FaGithub } from "react-icons/fa";
import { RiTailwindCssFill } from "react-icons/ri";
import { TbCircleLetterMFilled } from "react-icons/tb";
import { SiNetlify, SiJavascript } from "react-icons/si";
import { MdGames, MdDevices, MdPsychology, MdAutoAwesome } from "react-icons/md";
import { IoGameControllerSharp } from "react-icons/io5";
import { HomeData as Data } from "../Data/HomeData";
import { gameRoutes, ALL_GAME_PATHS, stats, useHomeStore } from "../../States/HomeState";

// ── Variants ─────────────────────────────────────────────────────────────────
const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};
const scaleIn = {
    hidden: { opacity: 0, scale: 0.88 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const wordItem = {
    hidden: { opacity: 0, y: 18, filter: "blur(4px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};
// heroWordContainer delay is applied dynamically in the component (see Home)
const heroWordContainer = (skip) => ({
    hidden: {},
    visible: { transition: { staggerChildren: 0.06, delayChildren: skip ? 0 : 0.85 } },
});
const sectionWordContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.09 } },
};
const slideInLeft = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};
const slideInRight = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};
const flipIn = {
    hidden: { opacity: 0, rotateX: -20, scale: 0.94 },
    visible: { opacity: 1, rotateX: 0, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

// ── Icon Map & Config ─────────────────────────────────────────────────────────
const iconMap = {
    FaHtml5,
    FaCss3: FaCss3Alt,
    FaJs: SiJavascript,
    FaReact,
    RiTailwindCssFill,
    TbCircleLetterMFilled,
    FaGithub,
    SiNetlify,
};
const iconColors = {
    FaHtml5: "#e34c26",
    FaCss3: "#264de4",
    FaJs: "#f7df1e",
    FaReact: "#61dafb",
    RiTailwindCssFill: "#38bdf8",
    TbCircleLetterMFilled: "#8b5cf6",
    FaGithub: "#e2e8f0",
    SiNetlify: "#2dd4bf",
};
const techIconIdleAnim = {
    FaHtml5:             { animate: { y: [0, -6, 0] },                          transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" } },
    FaCss3:              { animate: { rotate: [-6, 6, -6] },                     transition: { duration: 3.0, repeat: Infinity, ease: "easeInOut" } },
    FaJs:                { animate: { scale: [1, 1.13, 1] },                     transition: { duration: 2.0, repeat: Infinity, ease: "easeInOut" } },
    FaReact:             { animate: { rotate: 360 },                             transition: { duration: 6,   repeat: Infinity, ease: "linear"    } },
    RiTailwindCssFill:   { animate: { y: [0, -7, 0] },                          transition: { duration: 3.0, repeat: Infinity, ease: "easeInOut", delay: 0.5 } },
    TbCircleLetterMFilled:{ animate: { scale: [1, 1.15, 1], opacity: [0.8,1,0.8] }, transition: { duration: 2.5, repeat: Infinity } },
    FaGithub:            { animate: { y: [0, -5, 0] },                          transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 } },
    SiNetlify:           { animate: { y: [0, -6, 0] },                          transition: { duration: 3.0, repeat: Infinity, ease: "easeInOut", delay: 1.2 } },
};

const featureIcons = { 1: MdGames, 2: MdPsychology, 3: MdDevices, 4: MdAutoAwesome };

// ── Static Data (now lives in HomeState — imported above) ────────────────────
const heroTagline = "A collection of arcade and puzzle games built with React.js — designed to entertain, challenge your thinking, and showcase clean frontend development.";

const smoothScroll = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };

// ── Reusable: Animated section divider ───────────────────────────────────────
const AnimatedDivider = ({ delay = 0.35, from = "from-violet-500", to = "to-cyan-500" }) => (
    <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay }}
        style={{ originX: 0.5 }}
        className={`mt-5 mx-auto w-20 h-0.5 bg-gradient-to-r ${from} ${to} rounded-full`}
    />
);

// ── Reusable: Word-by-word heading ────────────────────────────────────────────
const WordHeading = ({ text, className = "" }) => (
    <motion.h2
        variants={sectionWordContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className={`flex flex-wrap justify-center gap-x-3 ${className}`}
    >
        {text.split(" ").map((w, i) => (
            <motion.span key={i} variants={wordItem} className="inline-block">{w}</motion.span>
        ))}
    </motion.h2>
);

// ── Component ─────────────────────────────────────────────────────────────────
const Home = () => {
    const { scrollYProgress } = useScroll();
    const scaleX   = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
    const navigate = useNavigate();
    const goRandom = () => navigate(ALL_GAME_PATHS[Math.floor(Math.random() * ALL_GAME_PATHS.length)]);

    // Zustand store — hero animation state
    const { heroAnimated, markHeroAnimated } = useHomeStore();

    // Mark hero as animated after entrance completes so revisits skip the intro
    useEffect(() => {
        if (heroAnimated) return;
        const t = setTimeout(markHeroAnimated, 1600);
        return () => clearTimeout(t);
    }, [heroAnimated, markHeroAnimated]);

    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 overflow-x-hidden">

            {/* ── Scroll progress bar ── */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 origin-left z-50"
                style={{ scaleX }}
            />

            {/* ═══════════════════════════ HERO ════════════════════════════ */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden">

                {/* Ambient blobs */}
                <div className="absolute inset-0 pointer-events-none">
                    <motion.div
                        className="absolute -top-16 left-1/4 w-[520px] h-[520px] rounded-full bg-violet-700/15 blur-3xl"
                        animate={{ scale: [1, 1.12, 1], opacity: [0.15, 0.25, 0.15] }}
                        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <motion.div
                        className="absolute bottom-0 right-1/4 w-[420px] h-[420px] rounded-full bg-cyan-600/10 blur-3xl"
                        animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.2, 0.1] }}
                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    />
                    <motion.div
                        className="absolute top-1/3 left-[60%] w-[300px] h-[300px] rounded-full bg-fuchsia-700/8 blur-3xl"
                        animate={{ scale: [1, 1.2, 1], opacity: [0.06, 0.14, 0.06] }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
                    />
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage: "radial-gradient(circle, rgba(148,163,184,0.07) 1px, transparent 1px)",
                            backgroundSize: "32px 32px",
                        }}
                    />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">

                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm font-medium"
                    >
                        <motion.span
                            animate={{ rotate: [-12, 12, -12] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                            className="inline-block"
                        >
                            <IoGameControllerSharp />
                        </motion.span>
                        <span>Interactive Gaming Platform</span>
                    </motion.div>

                    {/* H1 — clip-path reveal (skipped on revisit via heroAnimated) */}
                    <motion.h1
                        initial={{ clipPath: heroAnimated ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
                        animate={{ clipPath: "inset(0 0% 0 0)" }}
                        transition={{ duration: heroAnimated ? 0 : 1.05, ease: [0.22, 1, 0.36, 1], delay: heroAnimated ? 0 : 0.25 }}
                        className="text-5xl sm:text-6xl md:text-7xl font-bold leading-tight mb-6"
                    >
                        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                            {Data.h1data1}
                        </span>
                    </motion.h1>

                    {/* Tagline — word by word (delay skipped on revisit) */}
                    <motion.p
                        variants={heroWordContainer(heroAnimated)}
                        initial="hidden"
                        animate="visible"
                        className="max-w-2xl mx-auto text-slate-400 text-base sm:text-lg leading-relaxed mb-10"
                    >
                        {heroTagline.split(" ").map((word, i) => (
                            <motion.span key={i} variants={wordItem} className="inline-block">
                                {word}&nbsp;
                            </motion.span>
                        ))}
                    </motion.p>

                    {/* CTA Buttons — staggered entrance */}
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.18, delayChildren: 1.3 } } }}
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        <motion.a
                            variants={fadeInUp}
                            href="#games"
                            onClick={smoothScroll("games")}
                            whileHover={{ scale: 1.05, boxShadow: "0 0 28px rgba(139,92,246,0.5)" }}
                            whileTap={{ scale: 0.96 }}
                            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-violet-900/40 cursor-pointer"
                        >
                            Explore Games
                        </motion.a>
                        <motion.a
                            variants={fadeInUp}
                            href="#about"
                            onClick={smoothScroll("about")}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.96 }}
                            className="px-8 py-3.5 rounded-xl border border-slate-600/80 text-slate-300 font-semibold text-sm tracking-wide hover:border-violet-500/60 hover:text-violet-300 transition-all duration-300 cursor-pointer"
                        >
                            Learn More
                        </motion.a>
                    </motion.div>

                    {/* Floating controller icon with pulse rings */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.1, duration: 0.7 }}
                        className="mt-16 flex justify-center"
                    >
                        <motion.div
                            animate={{ y: [0, -13, 0], rotate: [-4, 4, -4] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.8 }}
                            className="relative"
                        >
                            <motion.div
                                className="absolute inset-[-10px] rounded-full border border-violet-400/20"
                                animate={{ scale: [1, 1.7], opacity: [0.45, 0] }}
                                transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                            />
                            <motion.div
                                className="absolute inset-[-10px] rounded-full border border-violet-400/15"
                                animate={{ scale: [1, 1.7], opacity: [0.3, 0] }}
                                transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 0.9 }}
                            />
                            <IoGameControllerSharp className="text-violet-400/30 text-7xl relative z-10" />
                        </motion.div>
                    </motion.div>
                </div>

                {/* Scroll cue */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2 }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-slate-600 text-xs tracking-[0.15em] uppercase select-none"
                >
                    <span>Scroll</span>
                    <motion.div
                        className="w-px h-8 bg-gradient-to-b from-slate-600 to-transparent"
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                </motion.div>
            </section>

            {/* ════════════════════════════ STATS ══════════════════════════ */}
            <section className="py-20 px-6 border-y border-slate-800/50 bg-slate-900/30">
                <div className="max-w-5xl mx-auto" style={{ perspective: 900 }}>
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.25 }}
                        variants={stagger}
                        className="grid grid-cols-2 md:grid-cols-4 gap-5"
                    >
                        {stats.map((s, i) => (
                            <motion.div
                                key={i}
                                variants={flipIn}
                                whileHover={{ y: -6, scale: 1.04 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                className="text-center p-6 rounded-2xl bg-slate-800/30 border border-slate-700/30 hover:border-violet-500/35 transition-colors duration-300"
                            >
                                <motion.p
                                    initial={{ scale: 0.4, opacity: 0 }}
                                    whileInView={{ scale: 1, opacity: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ type: "spring", stiffness: 240, damping: 14, delay: i * 0.1 + 0.25 }}
                                    className="text-3xl md:text-4xl font-bold bg-gradient-to-br from-violet-400 to-cyan-400 bg-clip-text text-transparent mb-1.5"
                                >
                                    {s.value}
                                </motion.p>
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 + 0.45 }}
                                    className="text-slate-400 text-sm"
                                >
                                    {s.label}
                                </motion.p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ══════════════════════ FEATURED GAMES ═══════════════════════ */}
            <section id="games" className="py-24 px-6">
                <div className="max-w-7xl mx-auto">

                    <div className="text-center mb-14">
                        <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                            className="text-violet-400 text-xs font-semibold tracking-[0.2em] uppercase mb-3"
                        >
                            Game Collection
                        </motion.p>
                        <WordHeading
                            text={Data.h2data1}
                            className="text-3xl sm:text-4xl font-bold text-white"
                        />
                        <AnimatedDivider />
                    </div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.05 }}
                        variants={stagger}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                    >
                        {Data.featuredgames.map((game) => (
                            <motion.article
                                key={game.id}
                                variants={scaleIn}
                                whileHover={{ y: -7 }}
                                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                                className="group relative flex flex-col rounded-2xl overflow-hidden border border-slate-700/40 bg-slate-800/40 backdrop-blur-sm hover:border-violet-500/45 hover:shadow-xl hover:shadow-violet-900/20 transition-all duration-300"
                            >
                                {/* Hover shimmer */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-10 bg-[linear-gradient(135deg,transparent_30%,rgba(139,92,246,0.07)_50%,transparent_70%)]" />

                                {/* Thumbnail */}
                                <div className="relative overflow-hidden">
                                    <img
                                        src={game.image}
                                        alt={game.name}
                                        loading="lazy"
                                        className="w-full aspect-video object-cover transition-transform duration-500 group-hover:scale-106"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent opacity-70" />
                                </div>

                                {/* Body */}
                                <div className="flex flex-col flex-1 p-5 gap-3">
                                    <motion.h3
                                        className="text-white font-semibold text-sm group-hover:text-violet-300 transition-colors duration-200"
                                    >
                                        {game.name}
                                    </motion.h3>
                                    <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 flex-1">
                                        {game.description}
                                    </p>
                                    <Link to={gameRoutes[game.name]}>
                                        <motion.div
                                            whileHover={{ scale: 1.04, boxShadow: "0 0 18px rgba(139,92,246,0.35)" }}
                                            whileTap={{ scale: 0.97 }}
                                            className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600/15 border border-violet-500/25 text-violet-300 text-xs font-medium hover:bg-violet-600/28 transition-colors duration-200 cursor-pointer"
                                        >
                                            <motion.span
                                                whileHover={{ rotate: [-8, 8, -5, 5, 0] }}
                                                transition={{ duration: 0.35, type: "tween" }}
                                                className="inline-block"
                                            >
                                                <IoGameControllerSharp className="flex-shrink-0" />
                                            </motion.span>
                                            Play Now
                                        </motion.div>
                                    </Link>
                                </div>
                            </motion.article>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ══════════════════════════ ABOUT ════════════════════════════ */}
            <section id="about" className="py-24 px-6 bg-slate-900/40 border-y border-slate-800/40">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-cyan-400 text-xs font-semibold tracking-[0.2em] uppercase mb-3"
                    >
                        About The Project
                    </motion.p>
                    <WordHeading
                        text="What is GameHub?"
                        className="text-3xl sm:text-4xl font-bold text-white mb-2"
                    />
                    <AnimatedDivider from="from-cyan-500" to="to-violet-500" />
                    <motion.p
                        initial={{ opacity: 0, y: 25, filter: "blur(5px)" }}
                        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="text-slate-400 text-base leading-8 mt-8"
                    >
                        {Data.description1}
                    </motion.p>
                </div>
            </section>

            {/* ════════════════════════ FEATURES ═══════════════════════════ */}
            <section className="py-24 px-6">
                <div className="max-w-6xl mx-auto">

                    <div className="text-center mb-14">
                        <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                            className="text-violet-400 text-xs font-semibold tracking-[0.2em] uppercase mb-3"
                        >
                            Platform Highlights
                        </motion.p>
                        <WordHeading
                            text={Data.featurestitle}
                            className="text-3xl sm:text-4xl font-bold text-white"
                        />
                        <AnimatedDivider />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {Data.features.map((f) => {
                            const Icon = featureIcons[f.id];
                            const isLeft = f.id % 2 !== 0;
                            return (
                                <motion.div
                                    key={f.id}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.2 }}
                                    variants={isLeft ? slideInLeft : slideInRight}
                                    whileHover={{ y: -5 }}
                                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                                    className="group flex gap-5 p-6 rounded-2xl border border-slate-700/40 bg-slate-800/30 hover:border-cyan-500/35 hover:bg-slate-800/50 transition-all duration-300"
                                >
                                    {/* Icon box with glow */}
                                    <div className="flex-shrink-0 w-12 h-12 relative">
                                        <div className="absolute inset-0 rounded-xl bg-cyan-400/0 group-hover:bg-cyan-400/10 blur-lg transition-all duration-400" />
                                        <div className="relative w-full h-full rounded-xl bg-gradient-to-br from-cyan-600/15 to-violet-600/15 border border-cyan-500/20 flex items-center justify-center group-hover:border-cyan-400/45 group-hover:from-cyan-600/25 group-hover:to-violet-600/25 transition-all duration-300">
                                            {Icon && (
                                                <motion.span
                                                    animate={{ scale: [1, 1.12, 1] }}
                                                    transition={{ duration: 2.5 + f.id * 0.3, repeat: Infinity, ease: "easeInOut" }}
                                                    className="inline-block"
                                                >
                                                    <Icon className="text-cyan-400 text-xl" />
                                                </motion.span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-white font-semibold text-sm mb-2 group-hover:text-cyan-300 transition-colors duration-200">
                                            {f.title}
                                        </h3>
                                        <p className="text-slate-400 text-sm leading-relaxed">
                                            {f.description}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════ TECH STACK ══════════════════════════ */}
            <section className="py-24 px-6 bg-slate-900/40 border-t border-slate-800/40">
                <div className="max-w-6xl mx-auto">

                    <div className="text-center mb-14">
                        <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                            className="text-violet-400 text-xs font-semibold tracking-[0.2em] uppercase mb-3"
                        >
                            Built With
                        </motion.p>
                        <WordHeading
                            text={Data.techstakstitle}
                            className="text-3xl sm:text-4xl font-bold text-white"
                        />
                        <AnimatedDivider />
                    </div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.05 }}
                        variants={stagger}
                        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
                    >
                        {Data.techstacks.map((tech) => {
                            const IconComp = iconMap[tech.iconname];
                            const color = iconColors[tech.iconname] || "#94a3b8";
                            const idle = techIconIdleAnim[tech.iconname] || {
                                animate: { y: [0, -4, 0] },
                                transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                            };
                            return (
                                <motion.div
                                    key={tech.id}
                                    variants={scaleIn}
                                    whileHover={{ y: -6, scale: 1.04 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                    className="group flex flex-col items-center text-center p-5 rounded-2xl bg-slate-800/30 border border-slate-700/30 hover:border-slate-600/60 hover:bg-slate-800/50 transition-all duration-300"
                                >
                                    {IconComp && (
                                        <motion.div
                                            animate={idle.animate}
                                            transition={idle.transition}
                                            whileHover={{ filter: `drop-shadow(0 0 10px ${color})` }}
                                            className="mb-3 text-4xl cursor-default"
                                            style={{ color }}
                                        >
                                            <IconComp />
                                        </motion.div>
                                    )}
                                    <motion.p
                                        initial={{ opacity: 0 }}
                                        whileInView={{ opacity: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: tech.id * 0.07 }}
                                        className="text-slate-200 font-semibold text-sm mb-1.5"
                                    >
                                        {tech.name}
                                    </motion.p>
                                    <p className="text-slate-500 text-xs leading-relaxed">{tech.description}</p>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>
            </section>

            {/* ════════════════════════════ CTA ════════════════════════════ */}
            <section className="py-24 px-6">
                <div className="max-w-3xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="relative text-center p-12 rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-900/20 via-slate-900/50 to-cyan-900/10 overflow-hidden"
                    >
                        {/* Background glow */}
                        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

                        {/* Controller with rings */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.6 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.3 }}
                            className="mb-6 flex justify-center"
                        >
                            <motion.div
                                animate={{ y: [0, -11, 0], rotate: [-5, 5, -5] }}
                                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                                className="relative"
                            >
                                <motion.div
                                    className="absolute inset-[-14px] rounded-full border border-violet-400/25"
                                    animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
                                    transition={{ duration: 2.3, repeat: Infinity, ease: "easeOut" }}
                                />
                                <motion.div
                                    className="absolute inset-[-14px] rounded-full border border-violet-400/15"
                                    animate={{ scale: [1, 1.7], opacity: [0.35, 0] }}
                                    transition={{ duration: 2.3, repeat: Infinity, ease: "easeOut", delay: 0.9 }}
                                />
                                <IoGameControllerSharp className="text-violet-400 text-5xl relative z-10" />
                            </motion.div>
                        </motion.div>

                        {/* "Ready to Play?" — word by word */}
                        <motion.h2
                            variants={sectionWordContainer}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            className="text-3xl sm:text-4xl font-bold text-white mb-4 flex flex-wrap justify-center gap-x-3"
                        >
                            {"Ready to Play?".split(" ").map((w, i) => (
                                <motion.span key={i} variants={wordItem} className="inline-block">{w}</motion.span>
                            ))}
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="text-slate-400 text-base mb-8 max-w-md mx-auto leading-relaxed"
                        >
                            Dive into 8 unique games crafted to challenge your mind and keep you entertained for hours.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.55 }}
                        >
                            <motion.button
                                onClick={goRandom}
                                whileHover={{ scale: 1.06, boxShadow: "0 0 34px rgba(139,92,246,0.55)" }}
                                whileTap={{ scale: 0.97 }}
                                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold tracking-wide shadow-lg shadow-violet-900/40 cursor-pointer"
                            >
                                <motion.span
                                    animate={{ rotate: [-10, 10, -10] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                    className="inline-block"
                                >
                                    <IoGameControllerSharp />
                                </motion.span>
                                Start Playing
                            </motion.button>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

        </div>
    );
};

export default Home;
