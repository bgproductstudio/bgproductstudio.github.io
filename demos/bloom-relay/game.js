"use strict";

const columns = 5;
const levels = [
  [["S...E", "#####", "#####"], ["S.~.E", "#####", "#####"]],
  [["S.~.E", "#####", "#####"], ["S..~E", "#####", "#####"]],
  [["S.##E", ".##..", "...~."], ["S.#.E", "~..~#", "##..#"]]
].map((level) => level.map((rows) => rows.join("")));

const boards = [...document.querySelectorAll(".board")];
const names = ["Menta", "Coral"];
const status = document.querySelector("#status");
const nextButton = document.querySelector("#next");
const undoButton = document.querySelector("#undo");
const resetButton = document.querySelector("#reset");
const progress = document.querySelector("#progress");
let levelIndex = 0;
let positions;
let bridges;
let history;
let finished;

const tiles = boards.map((board, garden) =>
  Array.from({ length: 15 }, (_, cell) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.append(document.createElement("span"));
    tile.firstChild.setAttribute("aria-hidden", "true");
    tile.addEventListener("click", () => move(garden, cell));
    board.append(tile);
    return tile;
  })
);

function isAdjacent(from, to) {
  const rowsApart = Math.abs(Math.floor(from / columns) - Math.floor(to / columns));
  const columnsApart = Math.abs(from % columns - to % columns);
  return rowsApart + columnsApart === 1;
}

function canMove(garden, cell) {
  const terrain = levels[levelIndex][garden][cell];
  return !finished && isAdjacent(positions[garden], cell) && terrain !== "#" &&
    (terrain !== "~" || bridges[garden].has(cell));
}

function render() {
  const level = levels[levelIndex];
  progress.textContent = `Jardim ${levelIndex + 1} de ${levels.length}`;
  tiles.forEach((gardenTiles, garden) => {
    gardenTiles.forEach((tile, cell) => {
      const terrain = level[garden][cell];
      const isPlayer = positions[garden] === cell;
      const isBridge = bridges[garden].has(cell);
      const isSeed = terrain === "." && level[1 - garden][cell] === "~" &&
        !bridges[1 - garden].has(cell);
      const available = canMove(garden, cell);
      let icon = "";
      let label = "caminho";
      let style = "";

      if (terrain === "#") {
        style = "wall";
        label = "rocha";
      }
      if (terrain === "~") {
        style = isBridge ? "open" : "water";
        icon = isBridge ? "✿" : "≈";
        label = isBridge ? "ponte" : "água";
      }
      if (isSeed) {
        style = "seed";
        icon = "✿";
        label = "semente";
      }
      if (terrain === "E") {
        icon = "◇";
        label = "saída";
      }
      if (isPlayer) {
        style = "player";
        icon = terrain === "E" ? "✓" : (garden === 0 ? "●" : "◆");
        label = terrain === "E" ? "jardineiro na saída" : "jardineiro";
      }

      tile.className = ["tile", style, available ? "route" : ""].filter(Boolean).join(" ");
      tile.firstChild.textContent = icon;
      tile.setAttribute("aria-label", `${names[garden]}, ${label}, linha ${Math.floor(cell / columns) + 1}, coluna ${cell % columns + 1}`);
      tile.setAttribute("aria-disabled", String(!available));
      tile.tabIndex = available || isPlayer ? 0 : -1;
    });
  });
  undoButton.disabled = history.length === 0;
  nextButton.hidden = !finished;
  nextButton.textContent = levelIndex === levels.length - 1 ? "Jogar de novo" : "Próximo jardim";
}

function move(garden, cell) {
  if (!canMove(garden, cell)) return;
  history.push({ positions: [...positions], bridges: bridges.map((cells) => new Set(cells)) });
  const level = levels[levelIndex];
  const other = 1 - garden;
  positions[garden] = cell;
  if (level[garden][cell] === "." && level[other][cell] === "~" && !bridges[other].has(cell)) {
    bridges[other].add(cell);
    status.textContent = `Cresceu uma ponte no jardim ${names[other]}.`;
  } else {
    status.textContent = level[garden][cell] === "E" ? `${names[garden]} chegou à saída.` : "";
  }
  finished = positions.every((position, index) => level[index][position] === "E");
  if (finished) {
    status.textContent = levelIndex === levels.length - 1 ? "Os três jardins estão ligados!" : "Os dois chegaram!";
  }
  render();
}

function start() {
  positions = levels[levelIndex].map((map) => map.indexOf("S"));
  bridges = [new Set(), new Set()];
  history = [];
  finished = false;
  status.textContent = levelIndex === 0 ? "Procura a primeira semente no jardim Menta." : "";
  render();
}

undoButton.addEventListener("click", () => {
  if (!history.length) return;
  ({ positions, bridges } = history.pop());
  finished = false;
  status.textContent = "";
  render();
});
resetButton.addEventListener("click", start);
nextButton.addEventListener("click", () => {
  levelIndex = (levelIndex + 1) % levels.length;
  start();
  tiles[0][positions[0]].focus({ preventScroll: true });
});
start();
