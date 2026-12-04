// The Odin Project: Tic Tac Toe
//
// Three pieces, each in a "logical place":
//   Gameboard  knows the nine squares and nothing else.
//   Game       knows whose turn it is and when the game is over.
//   Display    knows the page. (Added in a later step.)
// There is one of each, so each is a module: a factory wrapped in an IIFE.
// Players are the only thing there are two of, so they come from a plain factory.

// ---------- Gameboard ----------

const Gameboard = (function () {
  // Nine squares in one flat array, numbered like this:
  //   0 | 1 | 2
  //   3 | 4 | 5
  //   6 | 7 | 8
  // An empty square is null.
  const squares = Array(9).fill(null);

  // Hands out a copy, so nobody outside can write to the real board.
  const getSquares = () => [...squares];

  // Returns true when the mark was placed, false when the square is
  // taken or does not exist. The board refuses bad moves itself.
  const placeMark = (index, marker) => {
    if (!Number.isInteger(index) || index < 0 || index > 8) return false;
    if (squares[index] !== null) return false;
    squares[index] = marker;
    return true;
  };

  const isFull = () => squares.every((square) => square !== null);

  const reset = () => {
    squares.fill(null);
  };

  return { getSquares, placeMark, isFull, reset };
})();

// ---------- Players ----------

function createPlayer(name, marker) {
  return { name, marker };
}

// ---------- Game ----------

const Game = (function () {
  // Every way to win: three rows, three columns, two diagonals.
  const WINNING_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  let players = [createPlayer("Player 1", "X"), createPlayer("Player 2", "O")];
  let currentIndex = 0;
  let result = null; // null while playing, then { winner, line } or { winner: null } for a tie

  const getCurrentPlayer = () => players[currentIndex];
  const getResult = () => result;
  const isOver = () => result !== null;

  const start = (nameOne, nameTwo) => {
    players = [
      createPlayer(nameOne || "Player 1", "X"),
      createPlayer(nameTwo || "Player 2", "O"),
    ];
    currentIndex = 0;
    result = null;
    Gameboard.reset();
  };

  const findWinningLine = (marker) => {
    const squares = Gameboard.getSquares();
    return WINNING_LINES.find((line) => line.every((index) => squares[index] === marker)) ?? null;
  };

  // Plays one move for whoever's turn it is.
  // Returns false when the move was not allowed, so the caller can ignore it.
  const playRound = (index) => {
    if (isOver()) return false;

    const player = getCurrentPlayer();
    if (!Gameboard.placeMark(index, player.marker)) return false;

    const line = findWinningLine(player.marker);
    if (line) {
      result = { winner: player, line };
    } else if (Gameboard.isFull()) {
      result = { winner: null, line: null }; // a tie. Checked second: the ninth move can win
    } else {
      currentIndex = currentIndex === 0 ? 1 : 0;
    }
    return true;
  };

  return { start, playRound, getCurrentPlayer, getResult, isOver };
})();
