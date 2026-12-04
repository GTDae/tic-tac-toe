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
