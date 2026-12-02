(() => {
  function startPuzzle(selector, initialize) {
    const root = document.querySelector(selector);
    if (!root || root.hidden) return;

    try {
      if (!initialize) throw new Error('Puzzle script unavailable');
      initialize(root);
    } catch (error) {
      console.error(`Could not start puzzle ${selector}`, error);
    }
  }

  startPuzzle('#cassiopeia', typeof initCassiopeia === 'function' ? initCassiopeia : undefined);
  startPuzzle('#eight-rooks', typeof initEightRooks === 'function' ? initEightRooks : undefined);
})();
