const assert = require('node:assert/strict');
const engine = require('../yarn-engine');
const seen = new Set();
for (let id = 1; id <= 50; id++) {
  let board = engine.stage(id);
  assert(!engine.won(board));
  seen.add(JSON.stringify(board));
  const path = engine.solve(board);
  assert(path, 'Stage ' + id);
  for (const [i,j] of path) board = engine.move(board,i,j);
  assert(engine.won(board));
}
assert.equal(seen.size,50);
assert.equal(engine.move([[1],[2]],0,1),null);
assert.deepEqual(engine.move([[0,1,1],[1,1,1]],0,1),[[0,1],[1,1,1,1]]);
console.log('50 unique yarn stages solved');
