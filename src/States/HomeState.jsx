import { create } from "zustand";

// ── Shared base route ─────────────────────────────────────────────────────────
const BASE = "/atish/api/gamehub/puzzle/play/v1";

// ── Game routes (used by Home, Header, and any component that needs them) ─────
export const gameRoutes = {
    "Snake-Fruit":    `${BASE}/snakefruit`,
    "Tic-Tac-Toe":   `${BASE}/tictactoe`,
    "Bricks-Breaker": `${BASE}/bricksbreaker`,
    "Sudoku":         `${BASE}/sudoku`,
    "Tetris":         `${BASE}/tetris`,
    "Number Puzzle":  `${BASE}/numberpuzzle`,
    "Memory Game":    `${BASE}/memorygame`,
    "Password Game":  `${BASE}/passwordgame`,
};

// Flat array of all paths — used by the "random game" buttons
export const ALL_GAME_PATHS = Object.values(gameRoutes);

// ── Static stats data ─────────────────────────────────────────────────────────
export const stats = [
    { value: "8",    label: "Unique Games"   },
    { value: "100%", label: "Free to Play"   },
    { value: "No",   label: "Login Required" },
    { value: "∞",    label: "Hours of Fun"   },
];

// ── Zustand store ─────────────────────────────────────────────────────────────
// Tracks UI state that benefits from surviving route changes.
export const useHomeStore = create((set) => ({
    // Whether the hero entrance animations have already played once.
    // When true, the H1 clip-path reveal and tagline delays are skipped
    // so returning visitors don't wait through the full intro again.
    heroAnimated: false,
    markHeroAnimated: () => set({ heroAnimated: true }),

    // Currently visible section — can be used by Header or other consumers
    // to highlight the active nav item as the user scrolls.
    activeSection: "hero",
    setActiveSection: (section) => set({ activeSection: section }),
}));
