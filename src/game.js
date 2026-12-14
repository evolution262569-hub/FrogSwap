'use strict';
const FrogSwap = (() => {
  const initial = Object.freeze([1, 1, 1, 0, -1, -1, -1]);
  const goal = Object.freeze([-1, -1, -1, 0, 1, 1, 1]);
  function destination(board, index) {
    if (!Number.isInteger(index) || index < 0 || index >= board.length) return -1;
    const d = board[index];
    if (d !== 1 && d !== -1) return -1;
    const next = index + d, jump = index + 2 * d;
    if (next < 0 || next >= board.length) return -1;
    if (board[next] === 0) return next;
    if (jump >= 0 && jump < board.length && board[jump] === 0 && Math.abs(board[next]) === 1) return jump;
    return -1;
  }
  function move(board, index) {
    const to = destination(board, index);
    if (to < 0) return null;
    const next = board.slice();
    next[to] = next[index]; next[index] = 0;
    return next;
  }
  function isWon(board) { return board.length === goal.length && board.every((v,i) => v === goal[i]); }
  return { initial, goal, destination, move, isWon };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FrogSwap;
