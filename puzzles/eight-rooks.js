const initEightRooks = (() => {
  const files = 'abcdefgh';
  const ranks = '12345678';
  const rookLimit = files.length;
  const blockSize = 3;

  function findConflicts(rooks) {
    const squares = [...rooks];
    return squares.filter((square) => squares.some((other) => (
      other !== square && (other[0] === square[0] || other[1] === square[1])
    )));
  }

  function findEmptyBlock(rooks) {
    for (let rank = 0; rank <= ranks.length - blockSize; rank += 1) {
      for (let file = 0; file <= files.length - blockSize; file += 1) {
        const block = [];
        for (const blockRank of ranks.slice(rank, rank + blockSize)) {
          for (const blockFile of files.slice(file, file + blockSize)) {
            block.push(blockFile + blockRank);
          }
        }
        if (block.every((square) => !rooks.has(square))) return block;
      }
    }
    return [];
  }

  return function initEightRooks(root) {
    const rooks = new Set();
    const status = root.querySelector('[data-status]');
    const board = createBoard(root.querySelector('[data-board]'), toggleRook);

    function render(message = '', marked = []) {
      const pieces = Object.fromEntries([...rooks].map((square) => [square, 'wR']));
      board.render(pieces, { marked });
      status.textContent = `${rooks.size} of ${rookLimit} rooks placed.${message ? ` ${message}` : ''}`;
    }

    function toggleRook(square) {
      if (rooks.has(square)) {
        rooks.delete(square);
      } else if (rooks.size < rookLimit) {
        rooks.add(square);
      } else {
        render('Remove a rook before placing another.');
        return;
      }
      render(rooks.size === rookLimit ? 'Check your arrangement when ready.' : '');
    }

    function checkArrangement() {
      const conflicts = findConflicts(rooks);
      if (conflicts.length > 0) {
        render(`These rooks share a row or column: ${conflicts.join(', ')}.`, conflicts);
        return;
      }
      if (rooks.size < rookLimit) {
        render('Place all eight rooks to check your arrangement.');
        return;
      }

      const emptyBlock = findEmptyBlock(rooks);
      if (emptyBlock.length > 0) {
        render(`The highlighted 3×3 block from ${emptyBlock[0]} to ${emptyBlock.at(-1)} is empty.`, emptyBlock);
        return;
      }
      render('Solved! Every row, column, and 3×3 block contains a rook.');
    }

    root.querySelector('[data-check]').addEventListener('click', checkArrangement);
    root.querySelector('[data-reset]').addEventListener('click', () => {
      rooks.clear();
      render('Board cleared.');
    });
    render();
  };
})();
