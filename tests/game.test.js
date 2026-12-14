const test = require('node:test');
const assert = require('node:assert/strict');
const { initial, goal, destination, move, isWon } = require('../src/game.js');

test('initial configuration and goal', () => {
  assert.deepEqual(initial, [1,1,1,0,-1,-1,-1]);
  assert.equal(isWon(initial), false); assert.equal(isWon(goal), true);
});
test('one step and jump in both directions', () => {
  assert.equal(destination(initial, 2), 3);
  assert.equal(destination(initial, 4), 3);
  assert.equal(destination(initial, 1), 3);
  assert.equal(destination(initial, 5), 3);
  const b = move(initial, 2);
  assert.deepEqual(b, [1,1,0,1,-1,-1,-1]);
  assert.deepEqual(initial, [1,1,1,0,-1,-1,-1]);
});
test('invalid moves and occupied destination', () => {
  for (const i of [-1, 0, 3, 6, 7, 2.5]) assert.equal(move(initial,i), null);
  assert.equal(move(goal,0), null);
});
test('breadth-first search proves shortest path is 15 moves', () => {
  const queue = [[initial,0]], seen = new Set([initial.join(',')]);
  for (let k=0;k<queue.length;k++) {
    const [b,n] = queue[k];
    if (isWon(b)) { assert.equal(n,15); return; }
    b.forEach((_,i) => {
      const next = move(b,i); if (!next) return;
      assert.equal(next.filter(x=>x===1).length,3);
      assert.equal(next.filter(x=>x===-1).length,3);
      assert.equal(next.filter(x=>x===0).length,1);
      const key=next.join(','); if (!seen.has(key)) { seen.add(key); queue.push([next,n+1]); }
    });
  }
  assert.fail('Goal unreachable');
});
