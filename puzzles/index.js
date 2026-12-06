(() => {
  function startPuzzle(selector, initialize, options) {
    const root = document.querySelector(selector);
    if (!root || root.hidden) return;

    try {
      if (!initialize) throw new Error('Puzzle script unavailable');
      initialize(root, options);
    } catch (error) {
      console.error(`Could not start puzzle ${selector}`, error);
    }
  }

  const mateInitializer = typeof initMatePuzzle === 'function' ? initMatePuzzle : undefined;

  startPuzzle('#cassiopeia', mateInitializer, {
    // Fritz Hofmann, Sonntagsblatt (1887).
    fen: '8/2P1P1P1/3PkP2/8/4K3/8/8/8 w - - 0 1',
    variations: [
      ['e7e8b', 'e6d6', 'c7c8r', 'd6e6', 'c8c6'],
      ['e7e8b', 'e6f6', 'g7g8r', 'f6e6', 'g8g6'],
    ],
    startingStatus: 'White to move. Mate in three.',
  });
  startPuzzle('#sudimac', mateInitializer, {
    // Dragan Sudimac, Mat (1974). No. 50 in René Mayer’s collection.
    fen: '8/8/6R1/8/2K1k3/8/6PB/6RQ w - - 0 1',
    variations: [
      ['g1a1', 'e4e3', 'h1e1'],
      ['g1a1', 'e4f5', 'h1b1'],
    ],
    startingStatus: 'White to move. Mate in two.',
  });
  startPuzzle('#eight-rooks', typeof initEightRooks === 'function' ? initEightRooks : undefined);
})();
