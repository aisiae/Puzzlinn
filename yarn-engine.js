const Yarn = (() => {
  const full = s => s.length === 4 && s.every(c => c === s[0]);
  const won = board => board.every(s => !s.length || full(s));

  function move(board, i, j) {
    const a = board[i], b = board[j], color = a.at(-1);
    if (i === j || !a.length || full(a) || b.length === 4 || (b.length && b.at(-1) !== color)) return null;
    const next = board.map(s => s.slice());
    while (next[i].at(-1) === color && next[j].length < 4) next[j].push(next[i].pop());
    return next;
  }

  function solve(board) {
    const seen = new Set();
    function visit(state) {
      if (won(state)) return [];
      const key = state.map(s => s.join('')).sort().join('/');
      if (seen.has(key) || seen.size >= 12000) return null;
      seen.add(key);
      const options = [];
      for (const [i, a] of state.entries()) {
        if (!a.length || full(a)) continue;
        let triedEmpty = false;
        for (const [j, b] of state.entries()) {
          if (!b.length) {
            if (triedEmpty || a.every(c => c === a[0])) continue;
            triedEmpty = true;
          }
          const next = move(state, i, j);
          if (next) options.push({i, j, next, score: full(next[j]) ? 5 : b.length});
        }
      }
      for (const {i, j, next} of options.sort((a,b) => b.score - a.score)) {
        const path = visit(next);
        if (path) return [[i,j], ...path];
      }
      return null;
    }
    return visit(board);
  }

  function stage(id) {
    if (id === 1) return [[0,0,0,1],[1,1,1,2],[2,2,2,0],[]];
    const n = Math.min(7, 3 + Math.floor((id-1)/10));
    let seed = id * 7919;
    for (;;) {
      const colors = Array.from({length:n*4}, (_,i) => i % n);
      for (let i = colors.length-1; i; i--) {
        seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
        const j = Math.floor(seed / 4294967296 * (i+1));
        [colors[i], colors[j]] = [colors[j], colors[i]];
      }
      const board = Array.from({length:n}, (_,i) => colors.slice(i*4,i*4+4));
      board.push([], []);
      if (!board.some(full) && solve(board)) return board;
    }
  }
  return {stage, move, solve, won, full};
})();
if (typeof module !== 'undefined') module.exports = Yarn;
