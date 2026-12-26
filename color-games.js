const colorGames = {
  brownMole: {
    build: buildBrownMoleRound, render: renderBrownMoles, min: 1, max: 3, initial: 1,
    itemName: "속도", levelLabels: ["느림", "보통", "빠름"],
  },
  missingColor: { build: buildMissingColorRound, min: 2, max: 4, initial: 3, itemName: "색 카드" },
  colorMap: { build: buildColorMapRound, render: renderColorMapChoices, min: 1, max: 3, initial: 2, itemName: "외울 색" },
  memoryPairs: { build: buildMemoryPairsRound, render: renderMemoryPairs, min: 2, max: 5, initial: 3, itemName: "카드 짝", unit: "쌍" },
  colorPattern: { build: buildColorPatternRound, min: 2, max: 4, initial: 3 },
  colorCode: { build: buildColorCodeRound, min: 2, max: 4, initial: 2 },
  colorCriteria: { build: buildColorCriteriaRound, min: 3, max: 4, initial: 3 },
  colorPath: { build: buildColorPathRound, render: renderColorPath, min: 3, max: 5, initial: 3, itemName: "돌길", unit: "줄" },
  balanceDots: { build: buildBalanceDotsRound, check: checkBalanceDots, min: 3, max: 8, initial: 4, itemName: "맞출 개수" },
};

const colorGameShapes = [
  { name: "동그라미", symbol: "●" },
  { name: "네모", symbol: "■" },
  { name: "세모", symbol: "▲" },
  { name: "별", symbol: "★" },
  { name: "달", symbol: "☾" },
  { name: "하트", symbol: "♥" },
];

const mapPositions = ["왼쪽 위", "오른쪽 위", "왼쪽 아래", "오른쪽 아래"];
const molePaces = [
  { visible: 2300, pause: 600 },
  { visible: 1700, pause: 500 },
  { visible: 1200, pause: 400 },
];

function showColorGameBoard(layout, ...items) {
  colorGameBoard.className = `color-game-board ${layout}`;
  colorGameBoard.replaceChildren(...items);
  colorGameBoard.hidden = false;
}

function makeColorTile(color) {
  const tile = document.createElement("span");
  tile.className = "color-game-tile";
  tile.setAttribute("role", "img");
  tile.setAttribute("aria-label", color.name);
  showSwatch(tile, color.value);
  return tile;
}

function makeColorGameGlyph(shape, color) {
  const glyph = document.createElement("span");
  glyph.className = "color-game-glyph";
  glyph.textContent = shape.symbol;
  glyph.setAttribute("aria-hidden", "true");
  if (color) glyph.style.color = color.value;
  return glyph;
}

function buildBrownMoleRound() {
  const target = findColor("갈색");
  const distractions = ["노란색", "파란색"].map(findColor);
  state.colorGameRound = { target, distractions };
  showColorGameBoard("color-strip", makeColorTile(target));
  prompt.textContent = "갈색 두더지만 잡아요";
  return Array.from({ length: 6 }, (_, index) => index);
}

function renderBrownMoles(positions) {
  const { target, distractions } = state.colorGameRound;
  const pace = molePaces[state.choiceCount - 1];
  let active = null;
  let previousIndex = -1;
  let otherMolesInRow = 0;
  const holes = positions.map((index) => {
    const hole = document.createElement("button");
    hole.type = "button";
    hole.className = "mole-hole";
    hole.setAttribute("aria-label", `${index + 1}번 빈 구멍`);
    hole.append(moleArt.content.cloneNode(true));
    hole.addEventListener("click", () => {
      if (state.waiting || active?.index !== index) return;
      if (active.color !== target) {
        if (!hole.classList.contains("wrong")) markWrong(hole);
        return;
      }

      window.clearTimeout(state.moleTimer);
      state.moleTimer = null;
      hideMole();
      completeRound(800, () => {
        cancelRoundAdvance();
        showMole();
      });
    });
    choices.append(hole);
    return hole;
  });

  function schedule(callback, delay) {
    state.moleTimer = window.setTimeout(() => {
      state.moleTimer = null;
      callback();
    }, delay);
  }

  function hideMole() {
    const { index } = active;
    holes[index].classList.remove("has-mole", "wrong");
    holes[index].setAttribute("aria-label", `${index + 1}번 빈 구멍`);
    active = null;
  }

  function showMole() {
    const firstMole = previousIndex < 0;
    const index = firstMole
      ? randomInt(0, holes.length - 1)
      : (previousIndex + randomInt(1, holes.length - 1)) % holes.length;
    const isTarget = firstMole || otherMolesInRow === 2 || randomInt(0, 1) === 0;
    const color = isTarget ? target : distractions[randomInt(0, distractions.length - 1)];
    previousIndex = index;
    otherMolesInRow = isTarget ? 0 : otherMolesInRow + 1;
    active = { index, color };

    holes[index].style.setProperty("--mole-color", color.value);
    holes[index].setAttribute("aria-label", `${index + 1}번 구멍 ${color.name} 두더지`);
    holes[index].classList.add("has-mole");
    schedule(() => {
      hideMole();
      schedule(showMole, pace.pause);
    }, pace.visible);
  }

  schedule(showMole, 750);
}

function buildMissingColorRound() {
  const seen = shuffle(distinctColors).slice(0, state.choiceCount);
  const missing = seen[randomInt(0, seen.length - 1)];
  state.colorGameRound = { seen, missing };
  showColorGameBoard("color-strip", ...seen.map(makeColorTile));
  memoryReady.hidden = false;
  prompt.textContent = "카드의 색깔을 기억해요";
  return [];
}

function buildColorMapRound() {
  const seen = shuffle(distinctColors).slice(0, state.choiceCount);
  const target = seen[randomInt(0, seen.length - 1)];
  const grid = shuffle([...seen, ...Array(4 - seen.length).fill(null)]);
  const cells = grid.map((color, index) => ({ color, position: mapPositions[index], isTarget: color === target }));
  state.colorGameRound = { target, cells };
  memoryReady.hidden = false;
  prompt.textContent = "어느 자리에 어떤 색이 있는지 기억해요";
  return cells;
}

function revealColorMemory(event) {
  if (memoryReady.hidden) return;
  memoryReady.hidden = true;

  if (state.game === "missingColor") {
    const { seen, missing } = state.colorGameRound;
    showColorGameBoard("color-strip", ...seen.filter((color) => color !== missing).map(makeColorTile));
    prompt.textContent = "어떤 색이 사라졌나요?";
    renderChoices(shuffle(seen.map((color) => makeChoice(color, color === missing))));
  } else {
    const { target, cells } = state.colorGameRound;
    showColorGameBoard("color-strip", makeColorTile(target));
    prompt.textContent = `${target.name}은 어디에 있었나요?`;
    renderChoices(cells);
  }

  speak(prompt.textContent);
  if (event.detail === 0) choices.querySelector("button")?.focus();
}

function renderColorMapChoices(cells) {
  const preview = !memoryReady.hidden;
  for (const cell of cells) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice map-cell";
    button.disabled = preview;
    button.setAttribute("aria-label", preview ? `${cell.position}, ${cell.color?.name ?? "빈칸"}` : cell.position);
    if (preview && cell.color) showSwatch(button, cell.color.value);
    button.addEventListener("click", () => checkAnswer(cell, button));
    choices.append(button);
  }
}

function buildMemoryPairsRound() {
  const pairedColors = shuffle(distinctColors).slice(0, state.choiceCount);
  prompt.textContent = "카드를 두 장씩 열어 같은 색을 찾아요";
  return shuffle([...pairedColors, ...pairedColors]);
}

function renderMemoryPairs(cardColors) {
  let firstCard = null;
  let found = 0;
  cardColors.forEach((color, index) => {
    const button = document.createElement("button");
    const label = `${index + 1}번 카드`;
    button.type = "button";
    button.className = "choice pair-card";
    button.textContent = "?";
    button.setAttribute("aria-label", label);
    button.addEventListener("click", () => {
      if (state.waiting || state.memoryPairTimer !== null || button.disabled || firstCard?.button === button) return;

      showSwatch(button, color.value);
      button.textContent = "";
      button.setAttribute("aria-label", `${label}, ${color.name}`);
      if (!firstCard) {
        firstCard = { button, color, label };
        return;
      }

      const first = firstCard;
      firstCard = null;
      if (first.color === color) {
        first.button.disabled = true;
        button.disabled = true;
        first.button.classList.add("found");
        button.classList.add("found");
        found += 1;
        if (found === state.choiceCount) completeRound();
        else playCorrectSound();
        return;
      }

      playWrongSound();
      state.memoryPairTimer = window.setTimeout(() => {
        for (const card of [first, { button, label }]) {
          card.button.textContent = "?";
          card.button.style.removeProperty("background-color");
          card.button.style.removeProperty("background-image");
          card.button.setAttribute("aria-label", card.label);
        }
        state.memoryPairTimer = null;
      }, 950);
    });
    choices.append(button);
  });
}

function buildColorPatternRound() {
  const options = shuffle(distinctColors).slice(0, state.choiceCount);
  const pattern = options.slice(0, state.choiceCount === 4 ? 3 : 2);
  const length = pattern.length * 2 + randomInt(0, 1);
  const shown = Array.from({ length }, (_, index) => makeColorTile(pattern[index % pattern.length]));
  const blank = document.createElement("span");
  blank.className = "color-game-tile pattern-blank";
  blank.textContent = "?";
  showColorGameBoard("color-strip", ...shown, blank);
  prompt.textContent = "빈칸에 들어갈 색을 골라요";
  return shuffle(options.map((color) => makeChoice(color, color === pattern[length % pattern.length])));
}

function buildColorCodeRound() {
  const clueColors = shuffle(distinctColors).slice(0, state.choiceCount);
  const shapes = shuffle(colorGameShapes).slice(0, state.choiceCount);
  const clue = randomInt(0, clueColors.length - 1);
  const legend = document.createElement("div");
  legend.className = "color-code-legend";
  for (const [index, color] of clueColors.entries()) {
    const key = document.createElement("div");
    key.className = "color-code-key";
    key.setAttribute("role", "img");
    key.setAttribute("aria-label", `${color.name}은 ${shapes[index].name}`);
    key.append(makeColorTile(color), makeColorGameGlyph(shapes[index]));
    legend.append(key);
  }
  showColorGameBoard("color-code-board", makeColorTile(clueColors[clue]), legend);
  prompt.textContent = `${clueColors[clue].name}에 맞는 그림을 골라요`;
  return shuffle(shapes.map((shape, index) => ({ shape, isTarget: index === clue })));
}

function buildColorCriteriaRound() {
  const [targetColor, otherColor] = shuffle(distinctColors);
  const [targetShape, otherShape] = shuffle(colorGameShapes);
  const cue = makeColorGameGlyph(targetShape);
  showColorGameBoard("color-criteria-cue", makeColorTile(targetColor), cue);
  prompt.textContent = `${targetColor.name} ${targetShape.name}, 어디 있나요?`;
  return shuffle([
    { color: targetColor, shape: targetShape, isTarget: true },
    { color: targetColor, shape: otherShape, isTarget: false },
    { color: otherColor, shape: targetShape, isTarget: false },
    { color: otherColor, shape: otherShape, isTarget: false },
  ].slice(0, state.choiceCount));
}

function buildColorPathRound() {
  const [target, ...otherColors] = shuffle(distinctColors);
  showColorGameBoard("color-strip", makeColorTile(target));
  prompt.textContent = `${target.name} 돌만 눌러 출발에서 도착까지 가요`;

  let column = randomInt(0, 2);
  const rows = Array.from({ length: state.choiceCount }, () => {
    column = randomInt(Math.max(0, column - 1), Math.min(2, column + 1));
    const stones = shuffle(otherColors).slice(0, 2);
    stones.splice(column, 0, target);
    return stones.map((color) => makeChoice(color, color === target));
  });
  return rows;
}

function renderColorPath(rows) {
  choices.style.setProperty("--path-rows", rows.length);
  const start = document.createElement("div");
  start.className = "path-bank";
  start.textContent = "출발";
  const frog = document.createElement("span");
  frog.className = "path-frog";
  frog.textContent = "🐸";
  frog.setAttribute("aria-hidden", "true");
  start.append(frog);
  choices.append(start);

  const stoneRows = [];
  rows.forEach((row, index) => {
    const buttons = row.map((stone) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice path-stone";
      button.disabled = index !== 0;
      button.setAttribute("aria-label", `${index + 1}번째 줄 ${stone.color.name} 돌`);
      showSwatch(button, stone.color.value);
      button.addEventListener("click", () => {
        if (button.disabled || state.waiting) return;
        if (!stone.isTarget) {
          markWrong(button);
          return;
        }

        button.classList.add("found");
        button.append(frog);
        for (const used of stoneRows[index]) used.disabled = true;
        if (index === rows.length - 1) {
          prompt.textContent = "개구리가 도착했어요!";
          completeRound();
        } else {
          for (const next of stoneRows[index + 1]) next.disabled = false;
          playCorrectSound();
        }
      });
      choices.append(button);
      return button;
    });
    stoneRows.push(buttons);
  });

  const finish = document.createElement("div");
  finish.className = "path-bank";
  finish.textContent = "도착";
  choices.append(finish);
}

function buildBalanceDotsRound() {
  const [a, b] = shuffle(dotPalette);
  const groups = shuffle([
    { color: a, count: state.choiceCount },
    { color: b, count: randomInt(1, state.choiceCount - 1) },
  ]);
  state.colorGameRound = { groups };
  renderBalanceDots();
  prompt.textContent = "점을 더해서 양쪽을 같게 맞춰요";
  return groups.map(({ color }) => ({ color, label: `${color.name} 점 하나 더하기` }));
}

function renderBalanceDots() {
  const panels = state.colorGameRound.groups.map(({ color, count }) => {
    const panel = document.createElement("div");
    panel.className = "balance-dot-panel";
    panel.setAttribute("role", "img");
    panel.setAttribute("aria-label", `${color.name} 점 ${count}개`);
    panel.append(...Array.from({ length: count }, () => makeColorTile(color)));
    return panel;
  });
  showColorGameBoard("balance-dot-board", ...panels);
}

function checkBalanceDots(choice, button) {
  const groups = state.colorGameRound.groups;
  const selected = groups.find((group) => group.color === choice.color);
  const other = groups.find((group) => group !== selected);
  if (selected.count >= other.count) {
    markWrong(button);
    return;
  }

  selected.count += 1;
  renderBalanceDots();
  if (selected.count === other.count) {
    prompt.textContent = "점 개수가 같아졌어요!";
    button.classList.add("correct");
    completeRound();
  } else {
    playCorrectSound();
  }
}
