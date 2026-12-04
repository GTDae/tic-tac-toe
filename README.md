# tic-tac-toe

The Tic Tac Toe project from [The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-tic-tac-toe), JavaScript course. Two players on one screen.

![The Tic Tac Toe board](docs/screenshot.jpg)

**Live:** https://gtdae.github.io/tic-tac-toe/

## The point of the project

Not the game. The brief is about organising code: as little global code as possible, everything tucked into factories, and a module (a factory wrapped in an IIFE) for anything there is only one of.

The whole script has four names at the top level:

| Name | Kind | Knows about |
|------|------|-------------|
| `Gameboard` | module | The nine squares. Placing a mark, refusing a taken square, handing out a copy of the board |
| `createPlayer` | factory | A name and a marker. The only thing there are two of |
| `Game` | module | Whose turn it is, the eight winning lines, ties, when the game is over |
| `Display` | module | The page. Draws the board, listens for clicks, shows the result |

Each one only talks to the layer below it. `Display` asks `Game` to play a move and never looks at the rules. `Game` asks `Gameboard` to place a mark and never touches the page. That is why the game could be finished and tested from the console before any HTML existed, which is the order the lesson asks for (commit C is the console game, D to F add the page).

## Details

- The board's array is private. `getSquares()` returns a copy, so nothing outside can write to it.
- A move that is not allowed returns `false` and nothing changes, including whose turn it is.
- The win check runs before the tie check, so a ninth move that completes a line is a win.
- Squares are real buttons, so the game works from the keyboard, and each has a label like "Row 2, column 3, empty" for screen readers.
- Blank names fall back to Player 1 and Player 2.

## Checked

26 checks on the logic alone (every winning line for both X and O, a tie, a ninth-move win, refused moves) and 16 jsdom checks playing whole games through the page. Layout by headless Chrome screenshot.
