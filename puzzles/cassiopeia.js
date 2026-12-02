const initCassiopeia = (() => {
  const startingPosition = '8/2P1P1P1/3PkP2/8/4K3/8/8/8 w - - 0 1';
  // Fritz Hofmann, Sonntagsblatt (1887). Black can answer the key move on either side.
  const variations = [
    ['e7e8b', 'e6d6', 'c7c8r', 'd6e6', 'c8c6'],
    ['e7e8b', 'e6f6', 'g7g8r', 'f6e6', 'g8g6'],
  ];
  const startingStatus = 'White to move. Mate in three.';

  return function initCassiopeia(root) {
    const game = new PuzzleChess(startingPosition);
    const status = root.querySelector('[data-status]');
    const reset = root.querySelector('[data-reset]');
    const promotion = root.querySelector('[data-promotion]');
    const promotionButtons = [...promotion.querySelectorAll('[data-promote]')];
    const board = createBoard(root.querySelector('[data-board]'), onSquareClick);

    let variationIndex = 0;
    let ply = 0;
    let selected;
    let marked = [];
    let promotionMoves = [];

    function render() {
      const pieces = Object.fromEntries(
        game.board().flat().filter(Boolean).map(({ square, color, type }) => [square, color + type.toUpperCase()]),
      );
      const highlights = selected ? game.moves({ square: selected, verbose: true }).map(move => move.to) : marked;
      const disabled = ply === variations[variationIndex].length || promotionMoves.length > 0;
      board.render(pieces, { selected, marked: highlights, disabled });
    }

    function onSquareClick(square) {
      const variation = variations[variationIndex];
      if (ply === variation.length || promotionMoves.length) return;

      if (square === selected) {
        selected = undefined;
        render();
        return;
      }

      if (game.get(square)?.color === 'w') {
        selected = square;
        render();
        return;
      }

      if (!selected) {
        status.textContent = 'Select a white piece to move.';
        return;
      }

      const candidates = game.moves({ square: selected, verbose: true }).filter(move => move.to === square);
      if (candidates.length === 0) {
        status.textContent = 'That piece cannot move to this square.';
      } else if (candidates[0].promotion) {
        promotionMoves = candidates;
        promotion.hidden = false;
        status.textContent = 'Choose a piece for pawn promotion.';
        render();
        promotionButtons[0].focus();
      } else {
        play(candidates[0]);
      }
    }

    function closePromotion() {
      promotionMoves = [];
      promotion.hidden = true;
    }

    function play(move) {
      const variation = variations[variationIndex];
      selected = undefined;

      if (move.lan !== variation[ply]) {
        status.textContent = 'That move misses the forced mate. Try another.';
        render();
        board.focusSquare(move.from);
        return;
      }

      game.move({ from: move.from, to: move.to, promotion: move.promotion });
      ply += 1;
      if (ply === variation.length) {
        marked = [move.from, move.to];
        status.textContent = 'Checkmate! Reset to try Black’s other defense.';
      } else {
        const reply = variation[ply];
        const blackMove = game.move({ from: reply.slice(0, 2), to: reply.slice(2, 4) });
        ply += 1;
        marked = [blackMove.from, blackMove.to];
        status.textContent = `Black played ${blackMove.san}. White to move.`;
      }
      render();
      board.focusSquare(move.to);
    }

    for (const button of promotionButtons) {
      button.addEventListener('click', () => {
        const move = promotionMoves.find(candidate => candidate.promotion === button.dataset.promote);
        if (!move) return;
        closePromotion();
        play(move);
      });
    }

    promotion.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !promotionMoves.length) return;
      event.preventDefault();
      const { to } = promotionMoves[0];
      closePromotion();
      status.textContent = 'Promotion canceled. You can choose a different move.';
      render();
      board.focusSquare(to);
    });

    reset.addEventListener('click', () => {
      if (ply > 0) variationIndex = (variationIndex + 1) % variations.length;
      game.load(startingPosition);
      ply = 0;
      selected = undefined;
      marked = [];
      closePromotion();
      status.textContent = startingStatus;
      render();
      reset.focus({ preventScroll: true });
    });

    render();
  };
})();
