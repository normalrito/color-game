const colorGames = {
  brownMole: {
    build: buildMoleRound, render: renderMoles, min: 1, max: 3, initial: 1,
    itemName: "속도", levelLabels: ["느림", "보통", "빠름"],
  },
  missingColor: { build: buildMissingColorRound, min: 2, max: 4, initial: 3, itemName: "색 카드" },
  colorMap: { build: buildColorMapRound, check: checkColorMap, render: renderColorMapChoices, min: 1, max: 3, initial: 2, itemName: "외울 색" },
  memoryPairs: { build: buildMemoryPairsRound, render: renderMemoryPairs, min: 2, max: 5, initial: 3, itemName: "카드 짝", unit: "쌍" },
  colorPattern: { build: buildColorPatternRound, min: 2, max: 4, initial: 3 },
  balloons: {
    build: buildBalloonRound, render: renderBalloons, min: 1, max: 3, initial: 1,
    itemName: "속도", levelLabels: ["느림", "보통", "빠름"],
  },
  colorCriteria: { build: buildColorCriteriaRound, min: 3, max: 4, initial: 3 },
  colorPath: { build: buildColorPathRound, render: renderColorPath, min: 3, max: 5, initial: 3, itemName: "돌길", unit: "줄" },
  balanceDots: { build: buildBalanceDotsRound, check: checkBalanceDots, min: 3, max: 8, initial: 4, itemName: "맞출 개수" },
};

const colorGameShapes = [
  { name: "동그라미", path: "M50 9a41 41 0 1 1 0 82 41 41 0 1 1 0-82Z" },
  { name: "네모", path: "M12 12H88V88H12Z" },
  { name: "세모", path: "M50 8 95 87H5Z" },
  { name: "별", path: "M50 5 64 34 96 38 73 61 79 93 50 78 21 93 27 61 4 38 36 34Z" },
  { name: "달", path: "M64 8A43 43 0 1 0 92 68 37 37 0 0 1 64 8Z" },
  { name: "하트", path: "M50 91C45 85 6 59 6 34 6 7 37 2 50 23 63 2 94 7 94 34 94 59 55 85 50 91Z" },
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
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("class", "color-game-glyph");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", shape.path);
  path.setAttribute("fill", color?.value ?? "none");
  svg.append(path);
  return svg;
}

function showColorPrompt(color, instruction, separator = " ") {
  const name = document.createElement("strong");
  name.className = "prompt-color";
  name.style.color = color.value;
  name.textContent = color.name;
  prompt.replaceChildren(name, separator + instruction);
}

function buildMoleRound() {
  const palette = [...distinctColors, findColor("갈색")];
  const target = shuffle(palette.filter(color => color !== state.lastMoleColor))[0];
  state.lastMoleColor = target;
  state.colorGameRound = { target, distractions: palette.filter(color => color !== target) };
  showColorPrompt(target, "두더지만 잡아 보세요");
  return Array.from({ length: 6 }, (_, index) => index);
}

function renderMoles(positions) {
  const { target, distractions } = state.colorGameRound;
  const pace = molePaces[state.choiceCount - 1];
  const active = new Map();
  let previous = -1;
  const holes = positions.map(index => {
    const hole = document.createElement("button");
    hole.type = "button";
    hole.className = "mole-hole";
    hole.setAttribute("aria-label", (index + 1) + "번 빈 구멍");
    hole.append(moleArt.content.cloneNode(true));
    hole.addEventListener("click", () => {
      if (state.waiting || !active.has(index)) return;
      if (active.get(index) !== target) {
        if (!hole.classList.contains("wrong")) markWrong(hole);
        return;
      }
      cancelTimeout(state.moleTimer);
      hole.classList.add("caught");
      hideMoles();
      completeRound(700);
    });
    choices.append(hole);
    return hole;
  });

  function hideMoles() {
    for (const index of active.keys()) {
      holes[index].classList.remove("has-mole", "wrong");
      holes[index].setAttribute("aria-label", (index + 1) + "번 빈 구멍");
    }
    active.clear();
  }

  function showMoles() {
    const first = shuffle(positions.filter(i => i !== previous))[0];
    previous = first;
    const others = shuffle(positions.filter(i => i !== first)).slice(0, randomInt(1, 2));
    const colors = shuffle(distractions);
    active.set(first, target);
    others.forEach((index, i) => active.set(index, colors[i]));
    for (const [index, color] of active) {
      const hole = holes[index];
      hole.style.setProperty("--mole-color", color.value);
      hole.setAttribute("aria-label", (index + 1) + "번 구멍 " + color.name + " 두더지");
      hole.classList.add("has-mole");
    }
    state.moleTimer = roundTimeout(() => {
      hideMoles();
      state.moleTimer = roundTimeout(showMoles, pace.pause + randomInt(-100, 150));
    }, pace.visible + randomInt(-100, 200));
  }
  state.moleTimer = roundTimeout(showMoles, randomInt(400, 650));
}

function buildMissingColorRound() {
  const seen = shuffle(distinctColors).slice(0, state.choiceCount);
  const missing = seen[randomInt(0, seen.length - 1)];
  state.colorGameRound = { seen, missing };
  showColorGameBoard("color-strip", ...seen.map(makeColorTile));
  memoryReady.hidden = false;
  prompt.textContent = "카드의 색깔을 기억해 보세요";
  return seen;
}

function buildColorMapRound() {
  const seen = shuffle(distinctColors).slice(0, state.choiceCount);
  const target = seen[randomInt(0, seen.length - 1)];
  const grid = shuffle([...seen, ...Array(4 - seen.length).fill(null)]);
  const cells = grid.map((color, index) => ({ color, position: mapPositions[index], isTarget: color === target }));
  state.colorGameRound = { target, cells };
  const cue = document.createElement("span");
  cue.className = "color-game-tile pattern-blank";
  cue.textContent = "?";
  showColorGameBoard("color-strip", cue);
  memoryReady.hidden = false;
  prompt.textContent = "각 색깔의 위치를 기억해 보세요";
  return cells;
}

function revealColorMemory(event) {
  if (memoryReady.hidden) return;
  memoryReady.hidden = true;

  if (state.game === "missingColor") {
    const { seen, missing } = state.colorGameRound;
    const tile = colorGameBoard.children[seen.indexOf(missing)];
    playMotion(tile, [{ transform: "scale(1)" }, { transform: "scale(.7)", opacity: 0 }], 200, () => {
      tile.classList.add("pattern-blank");
      tile.removeAttribute("style");
      tile.setAttribute("aria-label", "사라진 색");
      tile.textContent = "?";
      prompt.textContent = "사라진 색을 찾아 보세요";
      renderChoices(shuffle(seen.map((color) => makeChoice(color, color === missing))));
      speak(prompt.textContent);
      if (event.detail === 0) choices.querySelector("button")?.focus();
    });
    return;
  } else {
    const { target, cells } = state.colorGameRound;
    showColorGameBoard("color-strip", makeColorTile(target));
    showColorPrompt(target, "이 있던 자리를 눌러 보세요", "");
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

function checkColorMap(cell, button) {
  function reveal(item, tile) {
    if (item.color) showSwatch(tile, item.color.value);
    else tile.classList.add("empty-cell");
    tile.setAttribute("aria-label", item.position + ", " + (item.color?.name ?? "빈칸"));
  }
  reveal(cell, button);
  if (!cell.isTarget) {
    markWrong(button);
    state.waiting = true;
    state.memoryPairTimer = roundTimeout(() => {
      button.removeAttribute("style");
      button.classList.remove("empty-cell");
      button.setAttribute("aria-label", cell.position);
      state.waiting = false;
    }, 620);
    return;
  }
  state.colorGameRound.cells.forEach((item, i) => reveal(item, choices.children[i]));
  button.classList.add("correct");
  popItem(button);
  completeRound(1300);
}

function buildMemoryPairsRound() {
  const pairedColors = shuffle(distinctColors).slice(0, state.choiceCount);
  prompt.textContent = "카드를 두 장씩 뒤집어 같은 색을 찾아 보세요";
  return shuffle([...pairedColors, ...pairedColors]);
}

function renderMemoryPairs(cardColors) {
  function flip(card) {
    playMotion(card, [
      { transform: "perspective(500px) rotateY(-88deg)" },
      { transform: "perspective(500px) rotateY(0)" }
    ], 210);
  }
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
      flip(button);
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
      state.memoryPairTimer = roundTimeout(() => {
        for (const card of [first, { button, label }]) {
          card.button.textContent = "?";
          flip(card.button);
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
  prompt.textContent = "빈칸에 들어갈 색을 골라 보세요";
  return shuffle(options.map((color) => makeChoice(color, color === pattern[length % pattern.length])));
}

function buildBalloonRound() {
  const palette = shuffle(dotPalette).slice(0, 3);
  const target = palette[0];
  showColorPrompt(target, "풍선을 터뜨려 보세요");
  return shuffle(palette.map(color => makeChoice(color, color === target)));
}

function renderBalloons(balloons) {
  const baseDuration = [12, 9, 6][state.choiceCount - 1];
  const phases = shuffle([0.34, 0.46, 0.58]);
  const art = document.querySelector("#balloonArt");
  balloons.forEach(({ color, isTarget }, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "balloon";
    button.setAttribute("aria-label", color.name + " 풍선");
    button.style.color = color.value;
    function startFlight(phase) {
      const duration = baseDuration * (0.75 + roundRandom() * 0.5);
      button.style.animationDuration = duration + "s";
      button.style.animationDelay = -duration * phase + "s";
    }
    startFlight(phases[index]);
    button.addEventListener("animationend", event => {
      if (event.target !== button || event.animationName !== "balloon-rise" || state.waiting) return;
      // Restart only after leaving the board so a new duration never shifts a visible balloon.
      const flight = button.getAnimations().find(animation => animation.animationName === "balloon-rise");
      if (!flight) return;
      startFlight(0);
      flight.currentTime = 0;
      flight.play();
    });
    button.append(art.content.cloneNode(true));
    button.addEventListener("click", () => {
      if (state.waiting) return;
      if (!isTarget) {
        markWrong(button);
        return;
      }
      button.classList.add("popped");
      completeRound(800);
    });
    choices.append(button);
  });
}

function buildColorCriteriaRound() {
  const [targetColor, otherColor] = shuffle(distinctColors);
  const [targetShape, otherShape] = shuffle(colorGameShapes);
  const cue = makeColorGameGlyph(targetShape);
  showColorGameBoard("color-criteria-cue", cue);
  const particle = (targetShape.name.charCodeAt(targetShape.name.length - 1) - 0xac00) % 28 ? "을" : "를";
  showColorPrompt(targetColor, `${targetShape.name}${particle} 찾아 보세요`);
  return shuffle([
    { color: targetColor, shape: targetShape, isTarget: true },
    { color: targetColor, shape: otherShape, isTarget: false },
    { color: otherColor, shape: targetShape, isTarget: false },
    { color: otherColor, shape: otherShape, isTarget: false },
  ].slice(0, state.choiceCount));
}

function buildColorPathRound() {
  const [target, ...otherColors] = shuffle(distinctColors);
  showColorPrompt(target, "돌만 밟고 강을 건너 보세요");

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
  start.className = "path-bank path-start";
  start.textContent = "출발";
  const frog = document.querySelector("#pathFrog").content.firstElementChild.cloneNode(true);
  start.append(frog);
  choices.append(start);

  const finish = document.createElement("div");
  finish.className = "path-bank path-finish";
  finish.textContent = "도착";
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
        for (const used of stoneRows[index]) used.disabled = true;
        state.waiting = true;
        jumpTo(button, () => {
          if (index === rows.length - 1) {
            jumpTo(finish, () => {
              prompt.textContent = "개구리가 도착했어요!";
              frog.classList.add("happy");
              playMotion(frog, [0, -15, 0, -10, 0].map(y => ({
                transform: "translateY(" + y + "px) scale(" + (y ? 1.12 : 1) + ")"
              })), 680);
              completeRound(1150);
            });
          } else {
            state.waiting = false;
            for (const next of stoneRows[index + 1]) next.disabled = false;
            playCorrectSound();
          }
        });
      });
      return button;
    });
    // Start at the bottom (right in landscape), keeping each trio in order.
    choices.prepend(...buttons);
    stoneRows.push(buttons);
  });
  choices.prepend(finish);

  function jumpTo(destination, landed) {
    const from = centerOf(frog);
    destination.append(frog);
    const to = centerOf(frog);
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    playMotion(frog, [
      { transform: `translate(${dx}px,${dy}px)` },
      { transform: `translate(${dx / 2}px,${dy / 2 - 24}px) scale(1.22)` },
      { transform: "translate(0,0)" }
    ], 260, landed);
  }
}

function buildBalanceDotsRound() {
  const [a, b] = shuffle(dotPalette);
  const groups = shuffle([
    { color: a, count: state.choiceCount },
    { color: b, count: randomInt(1, state.choiceCount - 1) },
  ]);
  state.colorGameRound = { groups };
  renderBalanceDots();
  prompt.textContent = "점을 더해 양쪽 점의 개수를 맞춰 보세요";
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
  popItem(colorGameBoard.children[groups.indexOf(selected)].lastElementChild);
  if (selected.count === other.count) {
    prompt.textContent = "점 개수가 같아졌어요!";
    button.classList.add("correct");
    completeRound();
  } else {
    playCorrectSound();
  }
}
