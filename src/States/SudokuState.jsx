import { useState } from 'react';

export const DIFFICULTIES = ['Very Easy', 'Easy', 'Medium', 'Hard', 'Very Hard', 'Insane'];

const REMOVE = {
  'Very Easy': 30, 'Easy': 36, 'Medium': 46,
  'Hard': 51, 'Very Hard': 56, 'Insane': 62,
};

// ── Utilities ─────────────────────────────────────────────────────────────────

const copy2D = (b) => b.map(r => [...r]);

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ── Board validation ──────────────────────────────────────────────────────────

// Returns true when no row, column, or 3×3 box contains a repeated digit.
// Works on complete and partial boards alike (zeros are ignored).
const isValidBoard = (b) => {
  for (let i = 0; i < 9; i++) {
    const row = new Set(), col = new Set(), box = new Set();
    for (let j = 0; j < 9; j++) {
      if (b[i][j]) {
        if (row.has(b[i][j])) return false;
        row.add(b[i][j]);
      }
      if (b[j][i]) {
        if (col.has(b[j][i])) return false;
        col.add(b[j][i]);
      }
      // Walk box i (0-8 in row-major order)
      const br = Math.floor(i / 3) * 3;
      const bc = (i % 3) * 3;
      const bv = b[br + Math.floor(j / 3)][bc + (j % 3)];
      if (bv) {
        if (box.has(bv)) return false;
        box.add(bv);
      }
    }
  }
  return true;
};

// ── Solved-board generation (permutation-based, always valid) ─────────────────
//
// Instead of backtracking (which can produce duplicates via JS call-stack quirks),
// we start from a known-valid seed and apply Sudoku-isomorphic transformations:
//   • digit relabelling    – rename every symbol with a random 1-9 permutation
//   • row swaps            – shuffle rows within each horizontal band
//   • column swaps         – shuffle columns within each vertical stack
//   • band swap            – reorder the three horizontal bands
//   • stack swap           – reorder the three vertical stacks
//   • optional transpose   – reflect across the main diagonal
//
// Every transformation preserves the Sudoku constraints, so the result is
// mathematically guaranteed to be a valid complete grid.

const BASE = [
  [1, 2, 3, 4, 5, 6, 7, 8, 9],
  [4, 5, 6, 7, 8, 9, 1, 2, 3],
  [7, 8, 9, 1, 2, 3, 4, 5, 6],
  [2, 3, 4, 5, 6, 7, 8, 9, 1],
  [5, 6, 7, 8, 9, 1, 2, 3, 4],
  [8, 9, 1, 2, 3, 4, 5, 6, 7],
  [3, 4, 5, 6, 7, 8, 9, 1, 2],
  [6, 7, 8, 9, 1, 2, 3, 4, 5],
  [9, 1, 2, 3, 4, 5, 6, 7, 8],
];

const generateSolvedBoard = () => {
  // 1. Relabel every digit with a random permutation of 1-9
  const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  let b = BASE.map(row => row.map(v => d[v - 1]));

  // 2. Shuffle rows within each of the three horizontal bands
  for (let band = 0; band < 3; band++) {
    const [r0, r1, r2] = shuffle([0, 1, 2]);
    const base = band * 3;
    // RHS is evaluated in full before any LHS assignment — no aliasing risk
    [b[base], b[base + 1], b[base + 2]] =
      [b[base + r0], b[base + r1], b[base + r2]];
  }

  // 3. Shuffle columns within each of the three vertical stacks
  for (let stack = 0; stack < 3; stack++) {
    const [c0, c1, c2] = shuffle([0, 1, 2]);
    const base = stack * 3;
    b = b.map(row => {
      const r = [...row];
      r[base]     = row[base + c0];
      r[base + 1] = row[base + c1];
      r[base + 2] = row[base + c2];
      return r;
    });
  }

  // 4. Shuffle the three horizontal bands
  const [b0, b1, b2] = shuffle([0, 1, 2]);
  b = [
    b[b0 * 3], b[b0 * 3 + 1], b[b0 * 3 + 2],
    b[b1 * 3], b[b1 * 3 + 1], b[b1 * 3 + 2],
    b[b2 * 3], b[b2 * 3 + 1], b[b2 * 3 + 2],
  ];

  // 5. Shuffle the three vertical stacks
  const [s0, s1, s2] = shuffle([0, 1, 2]);
  b = b.map(row => [
    row[s0 * 3], row[s0 * 3 + 1], row[s0 * 3 + 2],
    row[s1 * 3], row[s1 * 3 + 1], row[s1 * 3 + 2],
    row[s2 * 3], row[s2 * 3 + 1], row[s2 * 3 + 2],
  ]);

  // 6. Optionally transpose (reflect across the main diagonal)
  if (Math.random() < 0.5) {
    b = b[0].map((_, c) => b.map(row => row[c]));
  }

  return b;
};

// ── MRV solver (for solvability / uniqueness checks) ─────────────────────────

// Returns the legal candidates for an empty cell using its peer values.
const getCandidates = (b, r, c) => {
  const used = new Set();
  for (let i = 0; i < 9; i++) {
    if (b[r][i]) used.add(b[r][i]);
    if (b[i][c]) used.add(b[i][c]);
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let dr = 0; dr < 3; dr++)
    for (let dc = 0; dc < 3; dc++)
      if (b[br + dr][bc + dc]) used.add(b[br + dr][bc + dc]);
  const cands = [];
  for (let n = 1; n <= 9; n++) if (!used.has(n)) cands.push(n);
  return cands;
};

// Counts solutions up to `limit` with the MRV heuristic (picks the cell with
// fewest legal candidates first).  Operates on an internal copy — the input
// puzzle is NEVER mutated.
const countSolutions = (puzzle, limit = 2) => {
  const b = copy2D(puzzle);
  let count = 0;

  const solve = () => {
    if (count >= limit) return;

    let bestR = -1, bestC = -1, bestCands = null, bestLen = 10;
    for (let r = 0; r < 9 && bestLen > 1; r++) {
      for (let c = 0; c < 9 && bestLen > 1; c++) {
        if (b[r][c] !== 0) continue;
        const cands = getCandidates(b, r, c);
        if (cands.length === 0) return;   // dead end — prune this branch
        if (cands.length < bestLen) {
          bestLen = cands.length;
          bestR = r; bestC = c; bestCands = cands;
        }
      }
    }

    if (bestR === -1) { count++; return; }  // all cells filled → one solution

    for (const n of bestCands) {
      if (count >= limit) break;
      b[bestR][bestC] = n;
      solve();
      b[bestR][bestC] = 0;
    }
  };

  solve();
  return count;
};

// ── Puzzle generation ─────────────────────────────────────────────────────────

const makeGame = (diff) => {
  const solved = generateSolvedBoard();

  // Hard assertion — permutation generation should never fail this, but we
  // guard anyway so a retry loop catches any unforeseen edge case.
  if (!isValidBoard(solved)) return makeGame(diff);

  const puzzle     = copy2D(solved);
  const fixed      = Array.from({ length: 9 }, () => Array(9).fill(true));
  const wantUnique = diff === 'Hard' || diff === 'Very Hard' || diff === 'Insane';
  // limit=1 → just verify solvability (faster for easy levels)
  // limit=2 → distinguish unique (1) from ambiguous (2+)
  const limit = wantUnique ? 2 : 1;
  let removed = 0;

  for (const idx of shuffle([...Array(81).keys()])) {
    if (removed >= REMOVE[diff]) break;

    const r = Math.floor(idx / 9);
    const c = idx % 9;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;

    if (countSolutions(puzzle, limit) !== 1) {
      puzzle[r][c] = backup;   // revert — removal would break validity
      continue;
    }

    fixed[r][c] = false;
    removed++;
  }

  // Hard assertion — the clue set must be completely conflict-free.
  if (!isValidBoard(puzzle)) return makeGame(diff);

  return { puzzle, fixed };
};

// ── Conflict detection ────────────────────────────────────────────────────────

const computeConflicts = (b) => {
  const cf = Array.from({ length: 9 }, () => Array(9).fill(false));
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++) {
      const v = b[r][c];
      if (!v) continue;
      for (let i = 0; i < 9; i++) {
        if (i !== c && b[r][i] === v) cf[r][c] = cf[r][i] = true;
        if (i !== r && b[i][c] === v) cf[r][c] = cf[i][c] = true;
      }
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let dr = 0; dr < 3; dr++)
        for (let dc = 0; dc < 3; dc++) {
          const nr = br + dr, nc = bc + dc;
          if ((nr !== r || nc !== c) && b[nr][nc] === v)
            cf[r][c] = cf[nr][nc] = true;
        }
    }
  return cf;
};

// ── React hook ────────────────────────────────────────────────────────────────

export const useSudoku = () => {
  const [difficulty, setDiffState] = useState('Medium');
  const [gameData, setGameData] = useState(() => {
    const { puzzle, fixed } = makeGame('Medium');
    return { puzzle, fixed, board: copy2D(puzzle) };
  });
  const [selected, setSelected]   = useState(null);
  const [won, setWon]             = useState(false);

  const { puzzle, fixed, board } = gameData;
  const conflicts = computeConflicts(board);

  const startGame = (diff) => {
    const { puzzle: p, fixed: f } = makeGame(diff);
    setGameData({ puzzle: p, fixed: f, board: copy2D(p) });
    setSelected(null);
    setWon(false);
  };

  const selectCell = (r, c) => setSelected({ r, c });

  const inputNumber = (n) => {
    if (!selected || won || fixed[selected.r][selected.c]) return;
    const b = copy2D(board);
    b[selected.r][selected.c] = n;
    const cf = computeConflicts(b);
    setGameData(g => ({ ...g, board: b }));
    if (b.every((row, ri) => row.every((v, ci) => v !== 0 && !cf[ri][ci]))) setWon(true);
  };

  const clearCell = () => {
    if (!selected || won || fixed[selected.r][selected.c]) return;
    const b = copy2D(board);
    b[selected.r][selected.c] = 0;
    setGameData(g => ({ ...g, board: b }));
  };

  const setDifficulty = (d) => { setDiffState(d); startGame(d); };
  const newGame       = () => startGame(difficulty);
  const resetGame     = () => {
    setGameData(g => ({ ...g, board: copy2D(g.puzzle) }));
    setSelected(null);
    setWon(false);
  };

  return {
    board, fixed, selected, conflicts, won, difficulty,
    difficulties: DIFFICULTIES,
    selectCell, inputNumber, clearCell, setDifficulty,
    newGame, resetGame, restartGame: resetGame,
    checkWin: () => board.every((row, r) => row.every((v, c) => v !== 0 && !conflicts[r][c])),
  };
};
