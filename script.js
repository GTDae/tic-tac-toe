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

// ---------- Display ----------
// The only part of the program that touches the page. It never decides
// anything about the game. It asks Game and Gameboard, then draws the answer.

const Display = (function () {
  const boardElement = document.querySelector("#board");
  const statusElement = document.querySelector("#status");
  const setupForm = document.querySelector("#setup");
  const startButton = document.querySelector("#start");
  let started = false;

  const describeSquare = (index, mark) => {
    const row = Math.floor(index / 3) + 1;
    const column = (index % 3) + 1;
    return `Row ${row}, column ${column}, ${mark ?? "empty"}`;
  };

  // Redraws all nine squares from the board array.
  const render = () => {
    const squares = Gameboard.getSquares();
    const result = Game.getResult();

    const buttons = squares.map((mark, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.classList.add("square");
      button.dataset.index = index;
      button.textContent = mark ?? "";
      button.setAttribute("aria-label", describeSquare(index, mark));
      // A square cannot be played before the game starts, once it is taken,
      // or after the game ends.
      button.disabled = !started || mark !== null || Game.isOver();
      if (result?.line?.includes(index)) button.classList.add("winning");
      return button;
    });

    boardElement.replaceChildren(...buttons);
    renderStatus();
  };

  const renderStatus = () => {
    const result = Game.getResult();
    if (!started) {
      statusElement.textContent = "Enter your names and press Start game.";
    } else if (result === null) {
      const player = Game.getCurrentPlayer();
      statusElement.textContent = `${player.name}, your turn (${player.marker})`;
    } else if (result.winner) {
      statusElement.textContent = `${result.winner.name} wins!`;
    } else {
      statusElement.textContent = "It's a tie.";
    }
    statusElement.classList.toggle("finished", result !== null);
  };

  // The same button starts the first game and restarts every later one.
  setupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const names = new FormData(setupForm);
    Game.start(names.get("player_one").trim(), names.get("player_two").trim());
    started = true;
    startButton.textContent = "Restart game";
    render();
  });

  // One listener for all nine squares. The square says which index it is,
  // Game decides whether the move is allowed, and the board is redrawn.
  boardElement.addEventListener("click", (event) => {
    const square = event.target.closest(".square");
    if (!square) return;

    const played = Game.playRound(Number(square.dataset.index));
    if (played) render();
  });

  return { render };
})();

Display.render();
