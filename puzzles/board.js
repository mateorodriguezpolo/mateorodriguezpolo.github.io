const createBoard = (() => {
  const files = 'abcdefgh';
  const ranks = '87654321';
  const piecesByType = {
    K: ['king', '♚'], Q: ['queen', '♛'], R: ['rook', '♜'],
    B: ['bishop', '♝'], N: ['knight', '♞'], P: ['pawn', '♟\uFE0E'],
  };

  return function createBoard(container, onSquareClick) {
    const squares = new Map();
    const contents = document.createDocumentFragment();
    let tabStop;

    function setTabStop(button) {
      if (tabStop) tabStop.tabIndex = -1;
      button.tabIndex = 0;
      tabStop = button;
    }

    for (const [row, rank] of [...ranks].entries()) {
      for (const [column, file] of [...files].entries()) {
        const square = `${file}${rank}`;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `puzzle-square ${(row + column) % 2 ? 'square-dark' : 'square-light'}`;
        button.dataset.square = square;
        button.tabIndex = -1;

        const piece = document.createElement('span');
        piece.className = 'puzzle-piece';
        piece.setAttribute('aria-hidden', 'true');
        button.append(piece);

        if (column === 0) button.dataset.rank = rank;
        if (row === 7) button.dataset.file = file;

        button.addEventListener('focus', () => setTabStop(button));
        button.addEventListener('click', () => {
          setTabStop(button);
          if (button.getAttribute('aria-disabled') !== 'true') onSquareClick(square);
        });
        squares.set(square, { button, piece });
        contents.append(button);
      }
    }

    setTabStop(squares.get('a8').button);

    function focusSquare(square) {
      squares.get(square)?.button.focus();
    }

    const arrowSteps = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    container.addEventListener('keydown', (event) => {
      const step = arrowSteps[event.key];
      const square = event.target.dataset.square;
      if (!step || !square) return;
      event.preventDefault();
      const file = files[files.indexOf(square[0]) + step[0]];
      const rank = ranks[ranks.indexOf(square[1]) + step[1]];
      if (file && rank) focusSquare(`${file}${rank}`);
    });

    function render(position, { selected, marked = [], disabled = false } = {}) {
      const markedSquares = new Set(marked);

      for (const [square, { button, piece }] of squares) {
        const code = position[square];
        const isSelected = square === selected;
        const isMarked = markedSquares.has(square);
        let description = 'empty';

        piece.textContent = '';
        piece.classList.remove('piece-white', 'piece-black');
        if (code) {
          const [name, symbol] = piecesByType[code[1]];
          const color = code[0] === 'w' ? 'white' : 'black';
          description = `${color} ${name}`;
          piece.textContent = symbol;
          piece.classList.add(`piece-${color}`);
        }

        button.classList.toggle('is-selected', isSelected);
        button.classList.toggle('is-marked', isMarked);
        button.setAttribute('aria-label', `${square}, ${description}${isSelected ? ', selected' : ''}${isMarked ? ', highlighted' : ''}`);
        if (disabled) button.setAttribute('aria-disabled', 'true');
        else button.removeAttribute('aria-disabled');
      }

      if (!container.hasAttribute('data-ready')) {
        container.replaceChildren(contents);
        container.setAttribute('aria-describedby', 'puzzle-keyboard');
        container.setAttribute('data-ready', '');
      }
    }

    return { render, focusSquare };
  };
})();
