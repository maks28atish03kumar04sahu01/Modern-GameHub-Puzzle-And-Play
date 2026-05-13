import { motion } from "framer-motion";

// ── Shimmer block — the single reusable skeleton unit ────────────────────────
const Box = ({ className = "" }) => (
    <div className={`relative overflow-hidden bg-slate-800/40 rounded-xl ${className}`}>
        <motion.div
            className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-slate-500/10 to-transparent"
            animate={{ x: ["-120%", "220%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "linear", repeatDelay: 0.4 }}
        />
    </div>
);

// ── Skeleton ──────────────────────────────────────────────────────────────────
const Skleton = () => {
    return (
        <div className="min-h-screen bg-[#0c0e1a] text-slate-100 overflow-x-hidden">

            {/* ════════════════════ HEADER SKELETON ════════════════════════ */}
            <div
                className="sticky top-0 z-40 border-b border-slate-800/40"
                style={{ backgroundColor: "rgba(12,14,26,0.94)", backdropFilter: "blur(20px)" }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2.5">
                        <Box className="w-5 h-5 rounded-full flex-shrink-0" />
                        <Box className="w-44 h-5 rounded-lg" />
                    </div>
                    {/* Play Now button */}
                    <Box className="w-28 h-9 rounded-xl hidden md:block" />
                    {/* Mobile hamburger */}
                    <div className="md:hidden flex flex-col gap-[5px]">
                        <Box className="w-5 h-[2px] rounded-full" />
                        <Box className="w-5 h-[2px] rounded-full" />
                        <Box className="w-5 h-[2px] rounded-full" />
                    </div>
                </div>
            </div>

            {/* ════════════════════ HERO SKELETON ══════════════════════════ */}
            <section className="min-h-screen flex items-center justify-center px-6 py-20">
                <div className="w-full max-w-3xl mx-auto flex flex-col items-center gap-7">
                    {/* Badge */}
                    <Box className="w-52 h-7 rounded-full" />
                    {/* H1 */}
                    <Box className="w-full max-w-2xl h-20 sm:h-24 md:h-28 rounded-2xl" />
                    {/* Tagline */}
                    <div className="w-full max-w-xl space-y-2.5">
                        <Box className="w-full h-4 rounded-lg" />
                        <Box className="w-5/6 h-4 rounded-lg mx-auto" />
                        <Box className="w-4/6 h-4 rounded-lg mx-auto" />
                    </div>
                    {/* CTA buttons */}
                    <div className="flex flex-wrap justify-center gap-4 mt-1">
                        <Box className="w-36 h-12 rounded-xl" />
                        <Box className="w-32 h-12 rounded-xl" />
                    </div>
                    {/* Floating icon placeholder */}
                    <Box className="w-16 h-16 rounded-2xl mt-4 opacity-30" />
                </div>
            </section>

            {/* ════════════════════ STATS SKELETON ═════════════════════════ */}
            <section className="py-20 px-6 border-y border-slate-800/50 bg-slate-900/30">
                <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-5">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="p-6 rounded-2xl border border-slate-800/40 flex flex-col items-center gap-3">
                            <Box className="w-14 h-9 rounded-lg" />
                            <Box className="w-24 h-3.5 rounded-lg" />
                        </div>
                    ))}
                </div>
            </section>

            {/* ════════════════════ GAMES SKELETON ═════════════════════════ */}
            <section className="py-24 px-6">
                <div className="max-w-7xl mx-auto">
                    {/* Section heading */}
                    <div className="flex flex-col items-center gap-4 mb-14">
                        <Box className="w-28 h-3.5 rounded-full" />
                        <Box className="w-52 h-8 rounded-xl" />
                        <Box className="w-20 h-0.5 rounded-full" />
                    </div>
                    {/* 8 game cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div
                                key={i}
                                className="rounded-2xl border border-slate-800/40 overflow-hidden"
                                style={{ backgroundColor: "rgba(30,32,51,0.4)" }}
                            >
                                {/* Thumbnail */}
                                <Box className="w-full aspect-video rounded-none" />
                                {/* Body */}
                                <div className="p-5 space-y-2.5">
                                    <Box className="w-3/4 h-4 rounded-lg" />
                                    <Box className="w-full h-3 rounded-lg" />
                                    <Box className="w-5/6 h-3 rounded-lg" />
                                    <Box className="w-4/6 h-3 rounded-lg" />
                                    <Box className="w-28 h-8 rounded-lg mt-3" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ════════════════════ ABOUT SKELETON ═════════════════════════ */}
            <section className="py-24 px-6 border-y border-slate-800/40 bg-slate-900/40">
                <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
                    <Box className="w-36 h-3.5 rounded-full" />
                    <Box className="w-64 h-8 rounded-xl" />
                    <Box className="w-20 h-0.5 rounded-full" />
                    <div className="w-full space-y-2.5 mt-4">
                        <Box className="w-full h-4 rounded-lg" />
                        <Box className="w-11/12 h-4 rounded-lg mx-auto" />
                        <Box className="w-full h-4 rounded-lg" />
                        <Box className="w-10/12 h-4 rounded-lg mx-auto" />
                        <Box className="w-full h-4 rounded-lg" />
                        <Box className="w-9/12 h-4 rounded-lg" />
                    </div>
                </div>
            </section>

            {/* ════════════════════ FEATURES SKELETON ══════════════════════ */}
            <section className="py-24 px-6">
                <div className="max-w-6xl mx-auto">
                    {/* Section heading */}
                    <div className="flex flex-col items-center gap-4 mb-14">
                        <Box className="w-36 h-3.5 rounded-full" />
                        <Box className="w-56 h-8 rounded-xl" />
                        <Box className="w-20 h-0.5 rounded-full" />
                    </div>
                    {/* 4 feature cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex gap-5 p-6 rounded-2xl border border-slate-800/40"
                                style={{ backgroundColor: "rgba(30,32,51,0.3)" }}
                            >
                                <Box className="w-12 h-12 rounded-xl flex-shrink-0" />
                                <div className="flex-1 space-y-2.5">
                                    <Box className="w-3/4 h-4 rounded-lg" />
                                    <Box className="w-full h-3 rounded-lg" />
                                    <Box className="w-5/6 h-3 rounded-lg" />
                                    <Box className="w-4/6 h-3 rounded-lg" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ════════════════════ TECH STACK SKELETON ════════════════════ */}
            <section className="py-24 px-6 bg-slate-900/40 border-t border-slate-800/40">
                <div className="max-w-6xl mx-auto">
                    {/* Section heading */}
                    <div className="flex flex-col items-center gap-4 mb-14">
                        <Box className="w-20 h-3.5 rounded-full" />
                        <Box className="w-60 h-8 rounded-xl" />
                        <Box className="w-20 h-0.5 rounded-full" />
                    </div>
                    {/* 8 tech cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-slate-800/40"
                                style={{ backgroundColor: "rgba(30,32,51,0.3)" }}
                            >
                                <Box className="w-10 h-10 rounded-xl" />
                                <Box className="w-20 h-4 rounded-lg" />
                                <Box className="w-full h-3 rounded-lg" />
                                <Box className="w-4/5 h-3 rounded-lg" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ════════════════════ CTA SKELETON ═══════════════════════════ */}
            <section className="py-24 px-6">
                <div className="max-w-3xl mx-auto">
                    <div
                        className="p-12 rounded-3xl border border-slate-800/40 flex flex-col items-center gap-6"
                        style={{ backgroundColor: "rgba(20,22,35,0.5)" }}
                    >
                        <Box className="w-14 h-14 rounded-2xl" />
                        <Box className="w-52 h-9 rounded-xl" />
                        <div className="w-full max-w-sm space-y-2.5">
                            <Box className="w-full h-4 rounded-lg" />
                            <Box className="w-4/5 h-4 rounded-lg mx-auto" />
                        </div>
                        <Box className="w-40 h-12 rounded-xl" />
                    </div>
                </div>
            </section>

            {/* ════════════════════ FOOTER SKELETON ════════════════════════ */}
            <footer
                className="border-t border-slate-800/50 pt-16 pb-8 px-6"
                style={{ backgroundColor: "#080a14" }}
            >
                <div className="max-w-7xl mx-auto">
                    {/* 3-col grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-14">
                        {/* Brand */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2.5">
                                <Box className="w-6 h-6 rounded-full flex-shrink-0" />
                                <Box className="w-40 h-5 rounded-lg" />
                            </div>
                            <Box className="w-full h-3 rounded-lg" />
                            <Box className="w-5/6 h-3 rounded-lg" />
                            <Box className="w-full h-3 rounded-lg" />
                            <Box className="w-4/6 h-3 rounded-lg" />
                            <Box className="w-28 h-7 rounded-full mt-1" />
                        </div>
                        {/* Games */}
                        <div className="space-y-4">
                            <Box className="w-24 h-4 rounded-lg" />
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                                {Array.from({ length: 8 }).map((_, i) => (
                                    <Box key={i} className="h-4 rounded-lg" />
                                ))}
                            </div>
                        </div>
                        {/* Tech */}
                        <div className="space-y-4">
                            <Box className="w-24 h-4 rounded-lg" />
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <Box className="w-5 h-5 rounded-md flex-shrink-0" />
                                    <Box className="w-28 h-3.5 rounded-lg" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="w-full h-px bg-slate-800/50 mb-7" />

                    {/* Bottom bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <Box className="w-80 h-3.5 rounded-lg" />
                        <Box className="w-32 h-9 rounded-xl" />
                    </div>
                </div>
            </footer>

        </div>
    );
};

export default Skleton;
