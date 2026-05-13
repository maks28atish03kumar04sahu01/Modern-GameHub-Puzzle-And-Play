import { create } from "zustand";

// ── Difficulty levels ─────────────────────────────────────────────────────────
export const LEVELS = [
    { name: "Very Easy", minLength: 6,  conditionCount: 0,  accent: "#10b981", gradient: "from-emerald-500 to-teal-400",   glow: "shadow-emerald-900/30" },
    { name: "Easy",      minLength: 10, conditionCount: 5,  accent: "#06b6d4", gradient: "from-cyan-500 to-sky-400",       glow: "shadow-cyan-900/30"    },
    { name: "Medium",    minLength: 20, conditionCount: 10, accent: "#eab308", gradient: "from-yellow-500 to-amber-400",   glow: "shadow-yellow-900/30"  },
    { name: "Hard",      minLength: 30, conditionCount: 20, accent: "#f97316", gradient: "from-orange-500 to-red-400",     glow: "shadow-orange-900/30"  },
    { name: "Very Hard", minLength: 40, conditionCount: 30, accent: "#ef4444", gradient: "from-red-500 to-rose-500",       glow: "shadow-red-900/30"     },
    { name: "Insane",    minLength: 50, conditionCount: 40, accent: "#8b5cf6", gradient: "from-violet-500 to-fuchsia-500", glow: "shadow-violet-900/30"  },
];

// ── Condition validation helpers ──────────────────────────────────────────────
export const checkNoSequential = (p) => {
    for (let i = 0; i < p.length - 2; i++) {
        const a = p.charCodeAt(i), b = p.charCodeAt(i + 1), c = p.charCodeAt(i + 2);
        if (b === a + 1 && c === a + 2) return false;
    }
    return true;
};

export const checkNoDictWord = (p) => {
    const words = [
        "password", "welcome", "secure", "master", "dragon", "monkey",
        "football", "baseball", "shadow", "sunshine", "princess", "superman",
        "batman", "iloveyou", "letmein", "server", "access", "keyboard",
        "hunter", "ranger", "cookie", "google", "amazon",
    ];
    const low = p.toLowerCase();
    for (const w of words) {
        if (w.length > 5 && low.includes(w)) {
            const i = low.indexOf(w);
            const ctx = p.slice(Math.max(0, i - 1), i + w.length + 1);
            if (!/[0-9!@#$%^&*\-_=+[\]{}\(\).,?/~]/.test(ctx)) return false;
        }
    }
    return true;
};

// ── All 40 conditions (built per minLength) ───────────────────────────────────
export const buildConditions = (minLength) => [
    /* 01 */ { id: 1,  label: `At least ${minLength} characters long`,                    check: (p) => p.length >= minLength },
    /* 02 */ { id: 2,  label: "At least one lowercase letter",                            check: (p) => /[a-z]/.test(p) },
    /* 03 */ { id: 3,  label: "At least one uppercase letter",                            check: (p) => /[A-Z]/.test(p) },
    /* 04 */ { id: 4,  label: "At least one number",                                      check: (p) => /[0-9]/.test(p) },
    /* 05 */ { id: 5,  label: "At least one special character",                           check: (p) => /[^a-zA-Z0-9]/.test(p) },
    /* 06 */ { id: 6,  label: "No spaces allowed",                                        check: (p) => !/\s/.test(p) },
    /* 07 */ { id: 7,  label: "Must not start with a space",                              check: (p) => !p.startsWith(" ") },
    /* 08 */ { id: 8,  label: "Must not end with a space",                                check: (p) => !p.endsWith(" ") },
    /* 09 */ { id: 9,  label: "At least two lowercase letters",                           check: (p) => (p.match(/[a-z]/g) || []).length >= 2 },
    /* 10 */ { id: 10, label: "At least two uppercase letters",                           check: (p) => (p.match(/[A-Z]/g) || []).length >= 2 },
    /* 11 */ { id: 11, label: "At least two numbers",                                     check: (p) => (p.match(/[0-9]/g) || []).length >= 2 },
    /* 12 */ { id: 12, label: "At least two special characters",                          check: (p) => (p.match(/[^a-zA-Z0-9]/g) || []).length >= 2 },
    /* 13 */ { id: 13, label: "No character repeated three or more times in a row",       check: (p) => !/(.)\1\1/.test(p) },
    /* 14 */ { id: 14, label: "Include at least one character from: !@#$%^&*",           check: (p) => /[!@#$%^&*]/.test(p) },
    /* 15 */ { id: 15, label: "Include an uppercase letter (A–Z)",                        check: (p) => /[A-Z]/.test(p) },
    /* 16 */ { id: 16, label: "Include a lowercase letter (a–z)",                         check: (p) => /[a-z]/.test(p) },
    /* 17 */ { id: 17, label: "Include a digit (0–9)",                                    check: (p) => /[0-9]/.test(p) },
    /* 18 */ { id: 18, label: `Not contain the word "password"`,                          check: (p) => !p.toLowerCase().includes("password") },
    /* 19 */ { id: 19, label: `Not contain the word "admin"`,                             check: (p) => !p.toLowerCase().includes("admin") },
    /* 20 */ { id: 20, label: `Not contain "1234"`,                                       check: (p) => !p.includes("1234") },
    /* 21 */ { id: 21, label: "Include at least one symbol from: -_=+",                  check: (p) => /[-_=+]/.test(p) },
    /* 22 */ { id: 22, label: "Include at least one symbol from: []{}()",                 check: (p) => /[\[\]{}\(\)]/.test(p) },
    /* 23 */ { id: 23, label: "Include at least one symbol from: .,?/",                   check: (p) => /[.,?/]/.test(p) },
    /* 24 */ { id: 24, label: "No repeated character pairs (e.g. ababab)",               check: (p) => !/(..)\1{2,}/.test(p) },
    /* 25 */ { id: 25, label: "No sequential characters like abc or 123",                 check: (p) => checkNoSequential(p) },
    /* 26 */ { id: 26, label: `Not contain "user"`,                                       check: (p) => !p.toLowerCase().includes("user") },
    /* 27 */ { id: 27, label: `Not contain "qwerty"`,                                     check: (p) => !p.toLowerCase().includes("qwerty") },
    /* 28 */ { id: 28, label: "Contain a mixed-case segment (e.g. aB or Ba)",            check: (p) => /[a-z][A-Z]|[A-Z][a-z]/.test(p) },
    /* 29 */ { id: 29, label: "A letter and a number must be adjacent",                   check: (p) => /[a-zA-Z]\d|\d[a-zA-Z]/.test(p) },
    /* 30 */ { id: 30, label: "An uppercase letter must follow a lowercase letter",       check: (p) => /[a-z][A-Z]/.test(p) },
    /* 31 */ { id: 31, label: "A lowercase letter must follow an uppercase letter",       check: (p) => /[A-Z][a-z]/.test(p) },
    /* 32 */ { id: 32, label: "No more than two identical adjacent characters",           check: (p) => !/(.)\1{2,}/.test(p) },
    /* 33 */ { id: 33, label: "More than 6 unique characters required",                   check: (p) => new Set([...p]).size > 6 },
    /* 34 */ { id: 34, label: "Must not consist of only letters",                         check: (p) => !/^[a-zA-Z]+$/.test(p) },
    /* 35 */ { id: 35, label: "Must not consist of only numbers",                         check: (p) => !/^\d+$/.test(p) },
    /* 36 */ { id: 36, label: "Must not consist of only symbols",                         check: (p) => !/^[^a-zA-Z0-9]+$/.test(p) },
    /* 37 */ { id: 37, label: "Include the rare symbol ~",                                check: (p) => p.includes("~") },
    /* 38 */ { id: 38, label: "Include at least one emoji or non-ASCII character",        check: (p) => [...p].some((c) => c.codePointAt(0) > 127) },
    /* 39 */ { id: 39, label: "No common dictionary word (>5 letters) without mixing",    check: (p) => checkNoDictWord(p) },
    /* 40 */ { id: 40, label: "Must satisfy all previous active rules",                   check: null }, // resolved in computeResults
];

// ── Compute pass/fail for every active condition ──────────────────────────────
export const computeResults = (password, activeConditions) => {
    const results = activeConditions.map((cond) =>
        cond.id === 40 ? null : cond.check(password)
    );
    // Condition 40 passes only when all conditions before it pass
    const idx40 = activeConditions.findIndex((c) => c.id === 40);
    if (idx40 !== -1) results[idx40] = results.slice(0, idx40).every(Boolean);
    return results;
};

// ── Zustand store ─────────────────────────────────────────────────────────────
export const usePasswordGameStore = create((set, get) => ({

    // ── Raw state slices ────────────────────────────────────────────────────
    diffIdx:      0,      // selected difficulty index (0–5)
    password:     "",     // current password input value
    showPassword: false,  // eye-toggle: show/hide characters
    checked:      false,  // whether "Check Password" has been clicked
    copied:       false,  // whether password was just copied to clipboard
    isLoading:    true,   // controls skeleton display on first mount

    // ── Simple setters ──────────────────────────────────────────────────────
    setIsLoading:       (v) => set({ isLoading: v }),
    setPassword:        (v) => set({ password: v }),
    toggleShowPassword: ()  => set((s) => ({ showPassword: !s.showPassword })),

    // ── Compound actions ────────────────────────────────────────────────────

    // Reset everything when the difficulty changes
    handleDifficultyChange: (idx) => set({
        diffIdx:      idx,
        password:     "",
        checked:      false,
        copied:       false,
        showPassword: false,
    }),

    // Mark the password as checked; clears copied state
    handleCheck: () => {
        if (!get().password) return;
        set({ checked: true, copied: false });
    },

    // Copy password to clipboard — receives isValid from the component
    // (isValid is derived, so it's computed in the component and passed here)
    handleCopy: async (isValid) => {
        const { password } = get();
        if (!isValid || !password) return;
        try {
            await navigator.clipboard.writeText(password);
        } catch {
            // Fallback for browsers without Clipboard API support
            const el = document.createElement("textarea");
            el.value = password;
            document.body.appendChild(el);
            el.select();
            document.execCommand("copy");
            document.body.removeChild(el);
        }
        set({ copied: true });
        setTimeout(() => set({ copied: false }), 2500);
    },

    // Clear the input and all feedback state (keeps current difficulty)
    handleReset: () => set({
        password:     "",
        checked:      false,
        copied:       false,
        showPassword: false,
    }),
}));
