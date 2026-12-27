const colors = [
  { name: "빨간색", value: "#e53935" },
  { name: "파란색", value: "#1e88e5" },
  { name: "노란색", value: "#fdd835" },
  { name: "초록색", value: "#43a047" },
  { name: "보라색", value: "#8e24aa" },
  { name: "주황색", value: "#fb8c00" },
  { name: "분홍색", value: "#f06292" },
  { name: "하늘색", value: "#4fc3f7" },
  { name: "갈색", value: "#8d6e63" },
  { name: "검은색", value: "#2f3437" },
  { name: "흰색", value: "#f8f8f8" },
  { name: "회색", value: "#9e9e9e" },
];

const gameLabels = {
  matchOne: "같은 색깔 찾기",
  findAll: "같은 색 모두 찾기",
  oddColor: "다른 색 하나 찾기",
  catchMouse: "쥐 잡기",
  brownMole: "두더지 잡기",
  wordColor: "글자 색깔 찾기",
  tapCount: "숫자만큼 누르기",
  sequence: "색깔 순서 따라 하기",
  numberOrder: "알록달록 숫자 순서",
  sortColors: "색깔 바구니",
  compareDots: "어느 색이 더 많을까?",
  mixColors: "색 섞기 퀴즈",
  paintFruit: "과일 칠하기",
  flowerGarden: "톡톡 꽃밭",
  shadePaint: "밝고 어두운 물감",
  missingColor: "사라진 색",
  colorMap: "색깔 지도",
  memoryPairs: "색깔 짝 카드",
  colorPattern: "반복 무늬 채우기",
  balloons: "색깔 풍선 터뜨리기",
  colorCriteria: "두 가지 조건",
  colorPath: "개구리 점프",
  balanceDots: "점 개수 맞추기",
};

const distinctColors = [
  "빨간색", "주황색", "노란색", "초록색", "파란색",
  "보라색", "분홍색", "검은색", "회색",
].map(findColor);
const wordColorPairs = distinctColors.flatMap((ink) => (
  distinctColors.filter((word) => word !== ink).map((word) => ({ ink, word }))
));
const dotPalette = ["빨간색", "파란색", "노란색", "초록색", "보라색"].map(findColor);
const flowerPalette = ["분홍색", "노란색", "파란색", "보라색", "주황색"].map(findColor);
const flowerCounts = [3, 4, 6];
const paintBasePalette = [
  { name: "파란색", value: "#1670d2" },
  ...["빨간색", "노란색", "초록색", "보라색", "주황색"].map(findColor),
];
const paintDropLimit = 5;
const paintTints = [
  { label: "흰 물감 넣기", color: "#ffffff", step: 1 },
  { label: "검은 물감 넣기", color: "#242a34", step: -1 },
];

const fruits = [
  { id: "banana", name: "바나나", color: "노란색" },
  { id: "strawberry", name: "딸기", color: "빨간색" },
  { id: "orange", name: "오렌지", color: "주황색" },
  { id: "lemon", name: "레몬", color: "노란색" },
  { id: "watermelon", name: "수박", part: "속", color: "빨간색" },
  { id: "watermelon-rind", name: "수박", part: "겉", color: "초록색" },
  { id: "kiwi", name: "키위", part: "속", color: "초록색" },
  { id: "kiwi-skin", name: "키위", part: "겉", color: "갈색" },
  { id: "grape", name: "포도", color: "보라색" },
  { id: "blueberry", name: "블루베리", color: "파란색" },
  { id: "coconut", name: "코코넛", part: "껍질", color: "갈색" },
  { id: "cherry", name: "체리", color: "빨간색" },
  { id: "peach", name: "복숭아", color: "분홍색" },
  { id: "persimmon", name: "감", color: "주황색" },
  { id: "mango", name: "망고", part: "속", color: "노란색" },
];

const basketRoundSize = 5;
const swatchImages = new Map();
const mouseSpeedRates = [0, 0.3, 0.6, 0.8, 1, 1.125, 1.25, 1.375, 1.5, 1.675, 1.85];
const mouseTracks = [];
const mouseClearance = 8;
let mouseBoard = null;
let mouseFrame = null;
let mouseFrameTime = null;

const mixRecipes = [
  { a: "빨간색", b: "노란색", result: "주황색" },
  { a: "파란색", b: "노란색", result: "초록색" },
  { a: "빨간색", b: "파란색", result: "보라색" },
  { a: "흰색", b: "빨간색", result: "분홍색" },
  { a: "흰색", b: "검은색", result: "회색" },
  { a: "파란색", b: "흰색", result: "하늘색" },
];

const state = {
  score: 0,
  choiceCount: 2,
  target: colors[0],
  voice: true,
  effects: true,
  waiting: false,
  nextTimer: null,
  started: false,
  game: "matchOne",
  gameChoiceCounts: new Map(),
  wordColorMode: "ink",
  wordColorNextRule: "ink",
  wordColorDeck: [],
  lastWordColorPair: null,
  colorGameRound: null,
  memoryPairTimer: null,
  moleTimer: null,
  lastMoleColor: null,
  flowerMode: "free",
  remainingTargets: 0,
  tapGoal: 0,
  tapCount: 0,
  mixRecipe: mixRecipes[0],
  mixIndex: 0,
  mixRevealed: false,
  sequence: [],
  sequenceStep: 0,
  sequenceHidden: false,
  nextNumber: 1,
  flowerColor: flowerPalette[0],
  paintedFlowers: 0,
  paintFlying: false,
  paintBase: paintBasePalette[0],
  paintDrops: 0,
  paintShade: 0,
  paintDropTimer: null,
  basketDeck: [],
  basketStep: 0,
  fruit: null,
  fruitDeck: [],
  mouseTarget: null,
  mouseMode: "easy",
  mouseSpeed: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 4,
};

const titleScreen = document.querySelector("#titleScreen");
const menuScreen = document.querySelector("#menuScreen");
const gameScreen = document.querySelector("#gameScreen");
const startButton = document.querySelector("#startButton");
const gameButtons = document.querySelectorAll(".game-select");
const gameTitle = document.querySelector("#gameTitle");
const stage = document.querySelector(".stage");
const wordColorModes = document.querySelector("#wordColorModes");
const prompt = document.querySelector("#prompt");
const targetCard = document.querySelector("#targetCard");
const mixLayer = document.querySelector("#mixLayer");
const mixColorA = document.querySelector("#mixColorA");
const mixColorB = document.querySelector("#mixColorB");
const mixResult = document.querySelector("#mixResult");
const targetCount = document.querySelector("#targetCount");
const targetName = document.querySelector("#targetName");
const numberFlow = document.querySelector("#numberFlow");
const dotBoard = document.querySelector("#dotBoard");
const colorGameBoard = document.querySelector("#colorGameBoard");
const memoryReady = document.querySelector("#memoryReady");
const sequenceStrip = document.querySelector("#sequenceStrip");
const sequenceToggle = document.querySelector("#sequenceToggle");
const basketIcon = document.querySelector("#basketIcon");
const mouseModes = document.querySelector("#mouseModes");
const catIcon = document.querySelector("#catIcon");
const mouseIcon = document.querySelector("#mouseIcon");
const moleArt = document.querySelector("#moleArt");
const mouseSample = document.querySelector("#mouseSample");
const mouseMotion = document.querySelector("#mouseMotion");
const mouseSpeedInput = document.querySelector("#mouseSpeed");
const mouseSpeedValue = document.querySelector("#mouseSpeedValue");
const fruitArt = document.querySelector("#fruitArt");
const fruitShapes = fruitArt.querySelectorAll("[data-fruit]");
const flowerModes = document.querySelector("#flowerModes");
const flowerBed = document.querySelector("#flowerBed");
const flowerArt = document.querySelector("#flowerArt");
const paintBowl = document.querySelector("#paintBowl");
const bowlPaint = document.querySelector("#bowlPaint");
const paintBaseChoices = document.querySelector("#paintBaseChoices");
const paintDropIcon = document.querySelector("#paintDropIcon");
const choices = document.querySelector("#choices");
const answerStars = document.querySelector("#answerStars");
const settings = document.querySelector("#gameSettings");
const settingsButton = document.querySelector("#settingsButton");
const levelControls = document.querySelector("#levelControls");
const sequenceSetting = document.querySelector("#sequenceSetting");
const paintSetting = document.querySelector("#paintSetting");
const score = document.querySelector("#score");
const levelLabel = document.querySelector("#levelLabel");
const levelName = document.querySelector("#levelName");
const levelDown = document.querySelector("#levelDown");
const levelUp = document.querySelector("#levelUp");
const prevButton = document.querySelector("#prevButton");
const resetButton = document.querySelector("#resetButton");
const homeButton = document.querySelector("#homeButton");
const menuButton = document.querySelector("#menuButton");
const moreButton = document.querySelector("#moreButton");
const gameTools = document.querySelector("#gameTools");
const voiceToggle = document.querySelector("#voiceToggle");
const effectsToggle = document.querySelector("#effectsToggle");
const nextButton = document.querySelector("#nextButton");
let audioContext;
let effectsOutput;

// Replay a round from its initial generator state, without keeping DOM nodes or timers.
const rounds = [];
let roundIndex = -1;
let randomState = 1;
function roundRandom() {
  randomState = (Math.imul(1664525, randomState) + 1013904223) >>> 0;
  return randomState / 4294967296;
}

const timers = new Set();
function resumeTimer(timer) {
  timer.started = performance.now();
  timer.id = window.setTimeout(() => {
    timers.delete(timer);
    timer.callback();
  }, timer.remaining);
}
function roundTimeout(callback, remaining) {
  const timer = { callback, remaining };
  timers.add(timer);
  if (!settings.open) resumeTimer(timer);
  return timer;
}
function cancelTimeout(timer) {
  if (!timer) return;
  window.clearTimeout(timer.id);
  timers.delete(timer);
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = randomInt(0, index);
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

function randomInt(min, max) {
  return Math.floor(roundRandom() * (max - min + 1)) + min;
}

function findColor(name) {
  return colors.find((color) => color.name === name);
}

function setupAudioToggle(button, channel, onChange) {
  const storageKey = `play-art-${channel}`;
  try {
    state[channel] = window.localStorage.getItem(storageKey) !== "off";
  } catch {
    // A local file can run without storage.
  }

  button.setAttribute("aria-pressed", String(state[channel]));
  button.addEventListener("click", () => {
    const enabled = !state[channel];
    state[channel] = enabled;
    button.setAttribute("aria-pressed", String(enabled));
    onChange(enabled);
    try {
      window.localStorage.setItem(storageKey, enabled ? "on" : "off");
    } catch {
      // Keep the setting active for the current page.
    }
  });
}

function speak(text) {
  if (!state.voice || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ko-KR";
  utterance.rate = 0.9;
  utterance.pitch = 1.05;
  window.speechSynthesis.speak(utterance);
}

function getEffectsContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!state.effects || !AudioContext) return null;

  if (!audioContext) {
    audioContext = new AudioContext();
    effectsOutput = audioContext.createGain();
    effectsOutput.connect(audioContext.destination);
  }
  return audioContext;
}

function playTone(frequency, startTime, duration, type = "sine", volume = 0.18) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(effectsOutput);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function playCorrectSound() {
  const context = getEffectsContext();
  if (!context) return;
  const now = context.currentTime;
  playTone(523.25, now, 0.16, "triangle");
  playTone(659.25, now + 0.14, 0.16, "triangle");
  playTone(783.99, now + 0.28, 0.24, "triangle");
}

function playWrongSound() {
  const context = getEffectsContext();
  if (!context) return;
  const now = context.currentTime;
  playTone(220, now, 0.16, "square", 0.1);
  playTone(164.81, now + 0.15, 0.22, "square", 0.1);
}

function updateChoiceGrid(optionCount = state.choiceCount) {
  // The mixing lesson can show two source cards after revealing the result.
  const count = state.game === "compareDots" ? 2 : Math.max(2, optionCount);
  const fixedMap = state.game === "colorMap" || state.game === "memoryPairs";
  const columns = count <= 4 ? (fixedMap ? 2 : count) : count <= 9 ? 3 : 4;
  stage.dataset.options = count;
  stage.style.setProperty("--choice-columns", columns);
  stage.style.setProperty("--choice-rows", Math.ceil(count / columns));
}

function showSwatch(element, value) {
  element.style.backgroundColor = value;
  if (!swatchImages.has(value)) {
    // An image swatch is less likely to be recolored by browser auto-darkening.
    const tile = document.createElement("canvas");
    tile.width = tile.height = 8;
    const context = tile.getContext("2d");
    let image = "none";
    if (context) {
      context.fillStyle = value;
      context.fillRect(0, 0, tile.width, tile.height);
      try {
        const png = tile.toDataURL("image/png");
        if (/^data:image\/png[;,]/.test(png)) {
          image = `url("${png}")`;
        }
      } catch {
        // Keep the CSS color if canvas readback is restricted.
      }
    }
    swatchImages.set(value, image);
  }
  element.style.backgroundImage = swatchImages.get(value);
}

function setTarget(color, countText = "") {
  state.target = color;
  showSwatch(targetCard, color.value);
  targetName.textContent = countText ? `${color.name} ${countText}` : color.name;
  targetCard.setAttribute("aria-label", `찾아야 할 색깔 ${color.name}`);
  targetCount.hidden = !countText;
  targetCount.textContent = countText;
}

function setMixTarget(recipe, revealed = false) {
  const colorA = findColor(recipe.a);
  const colorB = findColor(recipe.b);
  const result = findColor(recipe.result);

  state.target = result;
  targetCard.classList.add("mix-card");
  targetCard.style.backgroundColor = "transparent";
  targetCard.style.setProperty("--mix-a", colorA.value);
  targetCard.style.setProperty("--mix-b", colorB.value);
  targetCard.style.setProperty("--mix-result", result.value);
  targetCard.classList.toggle("mix-revealed", revealed);
  targetCard.setAttribute("aria-label", `${recipe.a}과 ${recipe.b} 섞기`);
  mixLayer.hidden = false;
  showSwatch(mixColorA, colorA.value);
  showSwatch(mixColorB, colorB.value);
  showSwatch(mixResult, result.value);
  targetCount.hidden = true;
  targetName.textContent = revealed ? result.name : `${recipe.a} + ${recipe.b}`;
}

function makeChoice(color, isTarget) {
  return { color, isTarget };
}

function buildMatchOneRound() {
  const selected = shuffle(colors).slice(0, state.choiceCount);
  const target = selected[Math.floor(roundRandom() * selected.length)];
  setTarget(target);
  prompt.textContent = "같은 색깔을 찾아 보세요";
  return shuffle(selected.map((color) => makeChoice(color, color.name === target.name)));
}

function drawWordColorPair() {
  if (!state.wordColorDeck.length) state.wordColorDeck = shuffle(wordColorPairs);

  const previous = state.lastWordColorPair;
  const index = state.wordColorDeck.findIndex(({ ink, word }) => (
    ink !== previous?.ink && word !== previous?.word
  ));
  const [pair] = state.wordColorDeck.splice(Math.max(index, 0), 1);
  state.lastWordColorPair = pair;
  return pair;
}

function buildWordColorRound() {
  const { ink, word } = drawWordColorPair();
  const otherColors = shuffle(distinctColors.filter((color) => color !== ink && color !== word));
  const selected = [ink, word, ...otherColors].slice(0, state.choiceCount);
  const alternating = state.wordColorMode === "alternate";
  const rule = alternating ? state.wordColorNextRule : state.wordColorMode;
  const matchWord = rule === "word";
  if (alternating) state.wordColorNextRule = matchWord ? "ink" : "word";

  targetCard.hidden = true;
  targetName.textContent = word.name;
  targetName.style.setProperty("--word-ink", ink.value);
  prompt.textContent = matchWord ? "글자를 읽고 맞는 색을 골라 보세요" : "글자의 색을 골라 보세요";
  const answer = matchWord ? word : ink;
  return shuffle(selected.map((color) => makeChoice(color, color === answer)));
}

function buildFindAllRound() {
  const target = shuffle(colors)[0];
  const maxTargets = state.choiceCount;
  const targetTotal = randomInt(1, maxTargets);
  const distractors = shuffle(colors.filter((color) => color.name !== target.name));
  const round = [];

  for (let index = 0; index < targetTotal; index += 1) {
    round.push(makeChoice(target, true));
  }

  for (let index = round.length; index < state.choiceCount; index += 1) {
    round.push(makeChoice(distractors[index % distractors.length], false));
  }

  state.remainingTargets = targetTotal;
  setTarget(target);
  showColorPrompt(target, "을 모두 찾아 보세요", "");
  targetName.textContent = `${target.name} ${targetTotal}개`;
  return shuffle(round);
}

function buildOddColorRound() {
  const [common, odd] = shuffle(colors);
  targetCard.hidden = true;
  targetName.hidden = true;
  prompt.textContent = "다른 색 하나를 찾아 보세요";
  const matching = Array.from({ length: state.choiceCount - 1 }, () => makeChoice(common, false));
  return shuffle([...matching, makeChoice(odd, true)]);
}

function mouseName(color) {
  return `${color.name.replace(/^(빨간|파란|노란|검은|흰)색$/, "$1")} 쥐`;
}

function showSpeed(speed) {
  mouseSpeedInput.value = String(speed);
  mouseSpeedInput.setAttribute("aria-valuetext", speed === 0 ? "멈춤" : `${speed}단계`);
  mouseSpeedValue.value = String(speed);
}

function syncMousePlayback() {
  const moving = mouseBoard && state.mouseSpeed > 0 && !state.waiting && !settings.open;
  if (moving && mouseFrame === null) {
    mouseFrame = window.requestAnimationFrame(moveMice);
  } else if (!moving && mouseFrame !== null) {
    window.cancelAnimationFrame(mouseFrame);
    mouseFrame = null;
    mouseFrameTime = null;
  }
}

function drawMouse(track) {
  track.button.style.transform = `translate(${track.x}px, ${track.y}px)`;
  if (!track.isCat) track.art.style.transform = `rotate(${track.heading + Math.PI / 2}rad)`;
}

function canMouseMove(track, heading, distance) {
  const { maxX, maxY, width, height } = mouseBoard;
  const x = track.x + Math.cos(heading) * distance;
  const y = track.y + Math.sin(heading) * distance;
  if (x < 0 || x > maxX || y < 0 || y > maxY) return false;

  return mouseTracks.every((other) => other === track
    || Math.abs(other.x - x) >= width + mouseClearance
    || Math.abs(other.y - y) >= height + mouseClearance);
}

function turnMouse(track) {
  const side = roundRandom() < 0.5 ? -1 : 1;
  for (const distance of [18, 6, 2]) {
    for (const turn of [1, -1, 2, -2, 3, -3, 4]) {
      const heading = track.heading + side * turn * Math.PI / 4;
      if (canMouseMove(track, heading, distance)) {
        track.direction = heading;
        return true;
      }
    }
  }
  return false;
}

function moveMice(time) {
  const elapsed = Math.min((time - (mouseFrameTime ?? time)) / 1000, 0.04);
  mouseFrameTime = time;
  const rate = mouseSpeedRates[state.mouseSpeed];

  for (const track of mouseTracks) {
    if (track.button.matches(":focus-visible")) continue;
    const turn = track.direction - track.heading;
    if (turn !== 0) {
      const turnStep = 4.8 * elapsed * rate;
      track.heading = Math.abs(turn) <= turnStep
        ? track.direction
        : track.heading + Math.sign(turn) * turnStep;
      drawMouse(track);
      continue;
    }

    const distance = track.speed * rate * elapsed;
    if (!canMouseMove(track, track.heading, distance)) {
      if (turnMouse(track)) track.wanderIn = randomInt(2, 5);
      continue;
    }

    track.x += Math.cos(track.heading) * distance;
    track.y += Math.sin(track.heading) * distance;
    track.wanderIn -= elapsed * rate;
    if (track.wanderIn <= 0) {
      const heading = track.heading + randomInt(-55, 55) * Math.PI / 180;
      if (canMouseMove(track, heading, 24)) track.direction = heading;
      track.wanderIn = randomInt(2, 5);
    }
    drawMouse(track);
  }

  mouseFrame = window.requestAnimationFrame(moveMice);
}

function measureMouseBoard() {
  const width = choices.clientWidth;
  const height = choices.clientHeight;
  const columns = Math.max(1, Math.floor(width / 110));
  const rows = Math.max(1, Math.floor(height / 70));
  // Leave open lanes for mice to move between the starting slots.
  const capacity = Math.max(2, Math.min(10, columns * rows, Math.floor(width * height / 12000)));
  return { width, height, columns, rows, capacity };
}

function layoutMice() {
  if (mouseTracks.length === 0) return;

  const { offsetWidth: width, offsetHeight: height } = mouseTracks[0].button;
  const { width: boardWidth, height: boardHeight, columns: maxColumns, rows: maxRows } = measureMouseBoard();
  if (!boardWidth || !boardHeight) return;
  const maxX = boardWidth - width;
  const maxY = boardHeight - height;
  if (mouseBoard?.maxX === maxX && mouseBoard.maxY === maxY
      && mouseBoard.width === width && mouseBoard.height === height) return;
  mouseBoard = { maxX, maxY, width, height };

  // Use rows only to spread out the starting positions.
  const idealColumns = Math.round(Math.sqrt(mouseTracks.length * boardWidth / boardHeight));
  const columns = Math.min(mouseTracks.length, maxColumns,
    Math.max(Math.ceil(mouseTracks.length / maxRows), idealColumns));
  const rows = Math.ceil(mouseTracks.length / columns);
  mouseTracks.forEach((track, index) => {
    const row = Math.floor(index / columns);
    const rowLength = Math.min(columns, mouseTracks.length - row * columns);
    track.x = ((index % columns + 0.5) / rowLength) * boardWidth - width / 2;
    track.y = ((row + 0.5) / rows) * boardHeight - height / 2;
    drawMouse(track);
  });
  syncMousePlayback();
}

function resizeMouseBoard() {
  if (!state.started || state.game !== "catchMouse") return;

  const { capacity } = measureMouseBoard();
  // Keep the target pair and the configured cat ratio on narrower screens.
  const maxCats = state.mouseMode === "hard" ? Math.ceil(capacity / 3) : 0;
  let cats = mouseTracks.filter(track => track.isCat).length;
  for (let index = mouseTracks.length - 1; mouseTracks.length > capacity && index >= 0; index--) {
    const track = mouseTracks[index];
    if (track.isTarget || track.targetCat) continue;
    if (track.isCat && cats <= maxCats) continue;
    if (!track.isCat && mouseTracks.length - capacity <= cats - maxCats) continue;
    if (track.isCat) cats--;
    mouseTracks.splice(index, 1);
    track.button.remove();
  }
  state.choiceCount = Math.min(state.choiceCount, capacity);
  layoutMice();
  if (settings.open) draft.choiceCount = Math.min(draft.choiceCount, capacity);
  updateLevelControls(settings.open ? draft.choiceCount : state.choiceCount);
}

function clearMice() {
  mouseBoard = null;
  mouseTracks.length = 0;
  syncMousePlayback();
}

function buildMouseRound() {
  const target = shuffle(colors.filter((color) => color !== state.mouseTarget))[0];
  state.mouseTarget = target;
  targetCard.hidden = true;
  mouseSample.hidden = false;
  mouseSample.setAttribute("aria-label", `${mouseName(target)} 견본`);
  mouseSample.style.setProperty("--mouse-color", target.value);
  mouseSample.replaceChildren(mouseIcon.content.cloneNode(true));
  targetName.hidden = true;
  mouseMotion.hidden = false;
  const hard = state.mouseMode === "hard";
  showColorPrompt(target, hard ? "쥐만 잡아 보세요" : "쥐를 잡아 보세요");
  state.choiceCount = Math.min(state.choiceCount, maximumChoices());
  updateLevelControls();
  const distractors = shuffle(colors.filter((color) => color !== target)).slice(0, state.choiceCount - 1);
  const animals = distractors.map(color => makeChoice(color, false));
  if (hard) {
    animals[0] = { ...makeChoice(target, false), isCat: true };
    for (let i = 1; i < Math.ceil(state.choiceCount / 3); i++) animals[i].isCat = true;
  }
  return shuffle([makeChoice(target, true), ...animals]);
}

function buildTapCountRound() {
  const selected = shuffle(colors).slice(0, state.choiceCount);
  const target = selected[Math.floor(roundRandom() * selected.length)];
  const maxGoal = Math.min(5, Math.max(2, Math.ceil(state.choiceCount / 2)));
  state.tapGoal = randomInt(1, maxGoal);
  state.tapCount = 0;
  setTarget(target, String(state.tapGoal));
  showColorPrompt(target, `을 ${state.tapGoal}번 눌러 보세요`, "");
  return shuffle(selected.map((color) => makeChoice(color, color.name === target.name)));
}

function buildCompareDotsRound() {
  const [more, fewer] = shuffle(dotPalette);
  const fewerCount = randomInt(1, Math.floor((state.choiceCount - 1) / 2));
  const moreCount = state.choiceCount - fewerCount;
  const dots = shuffle([...Array(moreCount).fill(more), ...Array(fewerCount).fill(fewer)]);

  targetCard.hidden = true;
  targetName.hidden = true;
  dotBoard.hidden = false;
  dotBoard.replaceChildren();
  prompt.textContent = "점이 더 많은 색을 골라 보세요";
  for (const color of dots) {
    const dot = document.createElement("span");
    dot.className = "count-dot";
    dot.setAttribute("role", "img");
    dot.setAttribute("aria-label", color.name);
    showSwatch(dot, color.value);
    dotBoard.append(dot);
  }
  return shuffle([makeChoice(more, true), makeChoice(fewer, false)]);
}

function showNextNumber() {
  prompt.textContent = `${state.nextNumber}의 색을 골라 보세요`;
  numberFlow.children[state.nextNumber - 1].setAttribute("aria-current", "step");
  targetName.textContent = `${state.nextNumber - 1} / ${state.choiceCount}`;
}

function buildNumberRound() {
  state.nextNumber = 1;
  const palette = shuffle(colors.filter((color) => color.name !== "흰색"));
  const numbers = Array.from({ length: state.choiceCount }, (_, index) => ({
    number: index + 1,
    color: palette[index],
  }));
  targetCard.hidden = true;
  numberFlow.replaceChildren();
  numberFlow.hidden = false;
  for (const { number, color } of numbers) {
    const step = document.createElement("li");
    step.setAttribute("aria-label", `${color.name} ${number}`);
    if (number > 1) {
      const arrow = document.createElement("span");
      arrow.className = "number-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "\u2192";
      step.append(arrow);
    }
    const glyph = document.createElement("span");
    glyph.className = "colored-number";
    glyph.style.color = color.value;
    glyph.textContent = String(number);
    step.append(glyph);
    numberFlow.append(step);
  }
  showNextNumber();
  return shuffle(numbers);
}

function renderSequence() {
  sequenceStrip.replaceChildren();
  sequenceStrip.classList.toggle("sequence-hidden", state.sequenceHidden);
  state.sequence.forEach((color, index) => {
    const step = document.createElement("span");
    step.className = "sequence-step";
    if (!state.sequenceHidden) showSwatch(step, color.value);
    step.classList.toggle("sequence-done", index < state.sequenceStep);
    step.classList.toggle("sequence-current", index === state.sequenceStep);
    const number = document.createElement("span");
    number.className = "sequence-index";
    number.textContent = String(index + 1);
    step.append(number);
    sequenceStrip.append(step);
  });
  const label = state.sequenceHidden ? "색 순서 보기" : "색 순서 숨기기";
  sequenceToggle.setAttribute("aria-label", label);
  sequenceToggle.setAttribute("aria-pressed", String(state.sequenceHidden));
  sequenceToggle.title = label;
  const order = state.sequence.map((color) => color.name).join(", ");
  sequenceStrip.setAttribute("aria-label", state.sequenceHidden ? "색 순서 숨김" : `색 순서: ${order}`);
  targetName.textContent = `${state.sequenceStep} / ${state.sequence.length}`;
}

function buildSequenceRound() {
  const palette = shuffle(colors).slice(0, state.choiceCount);
  const length = Math.min(5, 2 + Math.floor((state.choiceCount - 2) / 3));
  state.sequence = palette.slice(0, length);
  state.sequenceHidden = false;
  state.sequenceStep = 0;
  targetCard.classList.add("sequence-card");
  targetCard.style.backgroundColor = "transparent";
  sequenceStrip.hidden = false;
  sequenceToggle.hidden = false;
  prompt.textContent = "왼쪽부터 차례대로 눌러 보세요";
  renderSequence();
  return shuffle(palette).map((color) => makeChoice(color, false));
}

function showBasketCard() {
  setTarget(state.basketDeck[state.basketStep]);
  targetName.textContent = `${state.basketStep} / ${basketRoundSize}`;
}

function buildBasketRound() {
  const palette = shuffle(colors).slice(0, state.choiceCount);
  state.basketStep = 0;
  state.basketDeck = [];
  for (let index = 0; index < basketRoundSize; index += 1) {
    const previous = state.basketDeck[index - 1];
    const canRepeat = palette.length === 2 && previous !== state.basketDeck[index - 2];
    const nextColors = canRepeat ? palette : palette.filter((color) => color !== previous);
    state.basketDeck.push(nextColors[randomInt(0, nextColors.length - 1)]);
  }
  prompt.textContent = "같은 색 바구니에 담아 보세요";
  showBasketCard();
  return palette.map((color) => makeChoice(color, false));
}

function buildFruitRound() {
  if (state.fruitDeck.length === 0) {
    state.fruitDeck = shuffle(fruits);
    if (state.fruitDeck.at(-1) === state.fruit) {
      state.fruitDeck.unshift(state.fruitDeck.pop());
    }
  }
  const fruit = state.fruitDeck.pop();
  const answer = findColor(fruit.color);
  const label = fruit.part ? `${fruit.name} ${fruit.part}` : fruit.name;
  state.fruit = fruit;
  state.target = answer;
  targetCard.classList.add("fruit-card");
  targetCard.style.backgroundColor = "var(--panel)";
  targetCard.setAttribute("aria-label", label);
  fruitArt.removeAttribute("hidden");
  fruitArt.setAttribute("aria-label", label);
  fruitArt.style.removeProperty("--fruit-color");
  fruitArt.classList.remove("painted");
  for (const shape of fruitShapes) {
    shape.toggleAttribute("hidden", shape.dataset.fruit !== fruit.id);
  }
  targetName.textContent = label;
  prompt.textContent = `${label}에 어울리는 색을 골라 보세요`;
  const distractors = shuffle(colors.filter((color) => color !== answer)).slice(0, state.choiceCount - 1);
  return shuffle([makeChoice(answer, true), ...distractors.map((color) => makeChoice(color, false))]);
}

// Track short animations so navigation never finishes an action in another round.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const roundMotions = new Set();
function playMotion(element, frames, duration, finish, cleanup) {
  if (reducedMotion.matches || !element.animate) {
    cleanup?.();
    finish?.();
    return;
  }
  const animation = element.animate(frames, { duration, easing: "ease-in-out" });
  const stop = () => {
    roundMotions.delete(stop);
    animation.onfinish = null;
    animation.cancel();
    cleanup?.();
  };
  roundMotions.add(stop);
  animation.onfinish = () => {
    stop();
    finish?.();
  };
}

function centerOf(element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width };
}

function popItem(element) {
  playMotion(element, [{ transform: "scale(.82)" }, { transform: "scale(1.09)" }, { transform: "scale(1)" }], 240);
}

function flyColor(origin, destination, color, finish, basket = false) {
  const from = centerOf(origin);
  const to = centerOf(destination);
  const size = Math.min(from.width, basket ? 112 : 64);
  const block = document.createElement("div");
  block.className = "flying-block";
  block.style.cssText = `left:${from.x}px;top:${from.y}px;width:${size}px;background:${color.value}`;
  document.body.append(block);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const scale = Math.min(1, to.width * (basket ? .22 : .95) / size);
  const arc = Math.min(62, Math.hypot(dx, dy) / 5, from.y / 3);
  const pose = (x, y, k) => ({ transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(${k})` });
  playMotion(block, [
    pose(0, 0, basket ? from.width / size : 1),
    pose(dx * .55, dy * .55 - arc, (1 + scale) / 2),
    pose(dx, dy, scale)
  ], basket ? 390 : 280, finish, () => block.remove());
}

let paintDrag = null;
function cancelPaintDrag() {
  if (!paintDrag) return;
  const { swatch, pointer, drop, flower } = paintDrag;
  paintDrag = null;
  if (swatch.hasPointerCapture(pointer)) swatch.releasePointerCapture(pointer);
  flower?.classList.remove("snap");
  drop?.remove();
}

function nearestFlower(x, y) {
  let best = null;
  let closest = Infinity;
  for (const flower of flowerBed.children) {
    const rect = flower.getBoundingClientRect();
    const dx = x - (rect.left + rect.width / 2);
    const dy = y - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    const margin = Math.min(48, rect.width * .4);
    if (Math.abs(dx) <= rect.width / 2 + margin && Math.abs(dy) <= rect.height / 2 + margin && distance < closest) {
      best = flower;
      closest = distance;
    }
  }
  return best;
}

function enablePaintDrag(swatch, color) {
  let suppressClick = false;
  swatch.addEventListener("click", event => {
    if (paintDrag || (suppressClick && event.detail)) return;
    state.flowerColor = color;
    for (const item of choices.children) item.setAttribute("aria-pressed", String(item === swatch));
  });
  swatch.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || paintDrag || state.paintFlying) return;
    suppressClick = false;
    swatch.setPointerCapture(event.pointerId);
    paintDrag = { swatch, pointer: event.pointerId, x: event.clientX, y: event.clientY };
  });
  swatch.addEventListener("pointermove", event => {
    const drag = paintDrag;
    if (!drag || drag.pointer !== event.pointerId) return;
    const { clientX: x, clientY: y } = event;
    if (!drag.drop) {
      if (Math.hypot(x - drag.x, y - drag.y) < 8) return;
      suppressClick = true;
      drag.drop = document.createElement("div");
      drag.drop.className = "drag-paint";
      drag.drop.style.backgroundColor = color.value;
      document.body.append(drag.drop);
    }
    drag.drop.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
    const flower = nearestFlower(x, y);
    if (flower !== drag.flower) {
      drag.flower?.classList.remove("snap");
      drag.flower = flower;
      flower?.classList.add("snap");
    }
  });
  swatch.addEventListener("pointerup", event => {
    if (paintDrag?.pointer !== event.pointerId) return;
    const { drop } = paintDrag;
    paintDrag = null;
    if (!drop) return;
    const flower = nearestFlower(event.clientX, event.clientY);
    flowerBed.querySelector(".snap")?.classList.remove("snap");
    const accepted = flower && acceptsPaint(flower, color);
    const to = centerOf(accepted ? flower.querySelector(".flower-petals") : swatch);
    const from = centerOf(drop);
    state.paintFlying = true;
    playMotion(drop, [
      { transform: drop.style.transform },
      { transform: `translate(${to.x}px,${to.y}px) translate(-50%,-50%) scale(${accepted ? .46 : .85})` }
    ], Math.min(300, 130 + Math.hypot(to.x - from.x, to.y - from.y) / 3),
    () => { if (accepted) paintFlower(flower, color); },
    () => { state.paintFlying = false; drop.remove(); });
  });
  for (const name of ["pointercancel", "lostpointercapture"]) {
    swatch.addEventListener(name, event => {
      if (paintDrag?.pointer === event.pointerId) cancelPaintDrag();
    });
  }
}


function buildFlowerRound() {
  state.flowerColor = flowerPalette[0];
  state.paintedFlowers = 0;
  targetCard.hidden = true;
  flowerBed.hidden = false;
  flowerBed.replaceChildren();
  const goal = state.flowerMode === "goal";
  for (const mode of flowerModes.children) mode.setAttribute("aria-pressed", String(mode.dataset.mode === state.flowerMode));
  const targets = [...shuffle(flowerPalette), shuffle(flowerPalette)[0]];
  flowerBed.dataset.count = state.choiceCount;
  prompt.textContent = goal ? "꽃 위의 색과 같게 칠해 보세요" : "물감을 끌거나 톡 눌러 꽃을 칠해 보세요";
  targetName.textContent = `0 / ${state.choiceCount}송이`;
  for (let i = 0; i < state.choiceCount; i++) {
    const flower = document.createElement("button");
    flower.type = "button";
    flower.className = "flower-button";
    flower.dataset.label = `${i + 1}번 꽃`;
    flower.setAttribute("aria-label", flower.dataset.label + (goal ? ", " + targets[i].name : ""));
    if (goal) {
      flower.dataset.goal = targets[i].name;
      flower.append(makeColorTile(targets[i]));
    }
    flower.append(flowerArt.content.cloneNode(true));
    flower.addEventListener("click", () => {
      if (!state.paintFlying && !paintDrag && acceptsPaint(flower, state.flowerColor)) paintFlower(flower, state.flowerColor);
    });
    flowerBed.append(flower);
  }
  return flowerPalette.map((color) => makeChoice(color, false));
}

function acceptsPaint(flower, color) {
  if (!flower.dataset.goal) return true;
  if (flower.classList.contains("is-painted")) return false;
  if (flower.dataset.goal === color.name) return true;
  markWrong(flower);
  return false;
}

function paintFlower(flower, color) {
  flower.style.setProperty("--petal-color", color.value);
  flower.setAttribute("aria-label", flower.dataset.label + ", " + color.name);
  const art = flower.querySelector("svg");
  playMotion(art, ["scale(.92)", "scale(1.08) rotate(-6deg)", "rotate(4deg)", "none"].map(transform => ({ transform })), 370);
  if (flower.classList.contains("is-painted")) return;
  flower.classList.add("is-painted");
  state.paintedFlowers += 1;
  targetName.textContent = `${state.paintedFlowers} / ${state.choiceCount}송이`;
  if (state.paintedFlowers === state.choiceCount) {
    prompt.textContent = "꽃밭 완성!";
    completeRound(null);
  } else if (flower.dataset.goal) playCorrectSound();
}

function buildShadePaintRound() {
  targetCard.hidden = true;
  paintBowl.hidden = false;
  paintBaseChoices.hidden = false;
  renderPaintBaseChoices();
  resetPaintMix();
  return [];
}

function resetPaintMix() {
  state.paintDrops = 0;
  state.paintShade = 0;
  prompt.textContent = "흰 물감이나 검은 물감을 넣어 보세요";
  showPaintShade();
}

function showPaintShade() {
  let fill = state.paintBase.value;
  if (state.paintShade !== 0) {
    const darkening = state.paintShade < 0;
    const tint = darkening ? 0 : 255;
    const amount = Math.abs(state.paintShade) / paintDropLimit * (darkening ? 0.75 : 0.84);
    const channels = [1, 3, 5].map((offset) => {
      const base = Number.parseInt(fill.slice(offset, offset + 2), 16);
      return Math.round(base + (tint - base) * amount);
    });
    fill = `rgb(${channels.join(", ")})`;
  }
  bowlPaint.setAttribute("fill", fill);
  targetName.textContent = `${state.paintDrops} / ${paintDropLimit}방울`;
}

function renderPaintBaseChoices() {
  paintBaseChoices.replaceChildren();
  for (const color of paintBasePalette) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "paint-base-swatch";
    showSwatch(button, color.value);
    button.setAttribute("aria-label", color.name);
    button.setAttribute("aria-pressed", String(color === state.paintBase));
    button.addEventListener("click", () => {
      draft.paintBase = color;
      for (const swatch of paintBaseChoices.children) {
        swatch.setAttribute("aria-pressed", String(swatch === button));
      }
    });
    paintBaseChoices.append(button);
  }
}

function renderPaintDropButtons() {
  for (const tint of paintTints) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "paint-drop-button";
    button.style.setProperty("--drop-color", tint.color);
    const label = document.createElement("span");
    label.textContent = tint.label;
    button.append(paintDropIcon.content.cloneNode(true), label);
    button.addEventListener("click", () => addPaintDrop(tint));
    choices.append(button);
  }
}

function addPaintDrop(tint) {
  if (state.waiting || state.paintDropTimer !== null) return;

  const mixDrop = () => {
    state.paintDropTimer = null;
    state.paintDrops += 1;
    state.paintShade += tint.step;
    showPaintShade();
    if (state.paintDrops === paintDropLimit) {
      for (const button of choices.children) button.disabled = true;
      prompt.textContent = state.paintShade > 0 ? "물감이 밝아졌어요!" : "물감이 어두워졌어요!";
      completeRound(null);
    }
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    mixDrop();
    return;
  }

  const fallTime = 320;
  paintBowl.classList.remove("is-splashing");
  paintBowl.style.setProperty("--drop-color", tint.color);
  paintBowl.style.setProperty("--fall-time", `${fallTime}ms`);
  paintBowl.getBoundingClientRect();
  paintBowl.classList.add("is-splashing");
  state.paintDropTimer = roundTimeout(mixDrop, fallTime);
}

function buildMixRound() {
  const recipe = state.choiceCount <= 1 ? mixRecipes[state.mixIndex] : shuffle(mixRecipes)[0];
  state.mixRecipe = recipe;
  state.mixRevealed = false;
  return buildMixChoices(recipe);
}

function buildMixChoices(recipe) {
  const result = findColor(recipe.result);
  const distractors = shuffle(colors.filter((color) => color.name !== result.name));

  setMixTarget(recipe, false);

  if (state.choiceCount <= 1) {
    prompt.textContent = "두 색을 섞어 보세요";
    return [];
  }

  prompt.textContent = "두 색을 섞으면 나오는 색을 골라 보세요";
  return shuffle([
    makeChoice(result, true),
    ...distractors.slice(0, state.choiceCount - 1).map((color) => makeChoice(color, false)),
  ]);
}

function buildRound() {
  const colorGame = colorGames[state.game];
  if (colorGame) {
    targetCard.hidden = true;
    targetName.hidden = true;
    return colorGame.build();
  }
  if (state.game === "findAll") return buildFindAllRound();
  if (state.game === "oddColor") return buildOddColorRound();
  if (state.game === "catchMouse") return buildMouseRound();
  if (state.game === "wordColor") return buildWordColorRound();
  if (state.game === "tapCount") return buildTapCountRound();
  if (state.game === "sequence") return buildSequenceRound();
  if (state.game === "numberOrder") return buildNumberRound();
  if (state.game === "sortColors") return buildBasketRound();
  if (state.game === "compareDots") return buildCompareDotsRound();
  if (state.game === "mixColors") return buildMixRound();
  if (state.game === "paintFruit") return buildFruitRound();
  if (state.game === "flowerGarden") return buildFlowerRound();
  if (state.game === "shadePaint") return buildShadePaintRound();
  return buildMatchOneRound();
}

function renderMouseChoice(choice) {
  const button = document.createElement("button");
  button.className = "mouse-choice";
  button.type = "button";
  button.style.setProperty("--mouse-color", choice.color.value);
  button.setAttribute("aria-label", choice.isCat ? choice.color.name + " 고양이" : mouseName(choice.color));
  button.append((choice.isCat ? catIcon : mouseIcon).content.cloneNode(true));
  const heading = roundRandom() * 2 * Math.PI;
  mouseTracks.push({
    button,
    art: button.firstElementChild,
    isCat: choice.isCat,
    targetCat: choice.isCat && choice.color === state.mouseTarget,
    isTarget: choice.isTarget,
    x: 0,
    y: 0,
    heading,
    direction: heading,
    speed: randomInt(29, 36),
    wanderIn: randomInt(2, 5),
  });
  button.addEventListener("click", () => checkAnswer(choice, button));
  choices.append(button);
}

function renderChoices(roundChoices) {
  clearMice();
  choices.innerHTML = "";

  if (state.game === "mixColors" && state.choiceCount <= 1) {
    renderMixSourceCards();
    return;
  }

  const colorGame = colorGames[state.game];
  if (colorGame) updateChoiceGrid(roundChoices.length);
  if (colorGame?.render) {
    colorGame.render(roundChoices);
    return;
  }

  if (state.game === "shadePaint") {
    renderPaintDropButtons();
    return;
  }

  if (state.game === "catchMouse") {
    showSpeed(state.mouseSpeed);
    roundChoices.forEach(renderMouseChoice);
    layoutMice();
    return;
  }

  if (state.game === "missingColor" && !memoryReady.hidden) {
    for (const color of roundChoices) {
      const placeholder = document.createElement("div");
      placeholder.className = "choice memory-placeholder";
      placeholder.setAttribute("aria-hidden", "true");
      placeholder.textContent = "?";
      choices.append(placeholder);
    }
    return;
  }
  roundChoices.forEach((choice) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.type = "button";
    if (state.game === "sortColors") {
      button.classList.add("basket-choice");
      button.style.setProperty("--basket-color", choice.color.value);
      button.append(basketIcon.content.cloneNode(true));
      button.setAttribute("aria-label", `${choice.color.name} 바구니`);
    } else if (choice.shape) {
      button.classList.add("glyph-choice");
      button.append(makeColorGameGlyph(choice.shape, choice.color));
      button.setAttribute("aria-label", `${choice.color.name} ${choice.shape.name}`);
    } else {
      showSwatch(button, choice.color.value);
      button.setAttribute("aria-label", choice.label ?? choice.color.name);
      if (state.game === "numberOrder") button.classList.add("number-choice");
    }
    if (state.game === "flowerGarden") {
      button.classList.add("flower-swatch");
      button.setAttribute("aria-pressed", String(choice.color === state.flowerColor));
      enablePaintDrag(button, choice.color);
    } else {
      button.addEventListener("click", () => checkAnswer(choice, button));
    }
    choices.append(button);
  });
}

function renderMixSourceCards() {
  const colorA = findColor(state.mixRecipe.a);
  const colorB = findColor(state.mixRecipe.b);
  choices.innerHTML = "";

  [colorA, colorB].forEach((color) => {
    const card = document.createElement("div");
    card.className = "choice source-card";
    showSwatch(card, color.value);
    card.setAttribute("aria-label", color.name);
    choices.append(card);
  });
}

function roundInputs() {
  const { choiceCount, wordColorMode, wordColorNextRule, lastWordColorPair, fruit,
    mouseTarget, mouseMode, lastMoleColor, mixIndex, flowerMode, paintBase } = state;
  return { choiceCount, wordColorMode, wordColorNextRule, lastWordColorPair, fruit,
    mouseTarget, mouseMode, lastMoleColor, mixIndex, flowerMode, paintBase,
    fruitDeck: state.fruitDeck.slice(), wordColorDeck: state.wordColorDeck.slice() };
}

function renderRound(index = roundIndex + 1) {
  cancelRoundAdvance();
  if (index === rounds.length) {
    rounds.push({ seed: Math.floor(Math.random() * 4294967296), inputs: roundInputs(), scored: false });
  }
  roundIndex = index;
  const { seed, inputs } = rounds[index];
  randomState = seed;
  Object.assign(state, inputs, {
    fruitDeck: inputs.fruitDeck.slice(), wordColorDeck: inputs.wordColorDeck.slice()
  });
  state.gameChoiceCounts.set(state.game, state.choiceCount);
  targetCard.classList.remove("correct", "mix-card", "mix-revealed", "sequence-card", "fruit-card");
  targetCard.style.removeProperty("background-image");
  targetCard.removeAttribute("aria-label");
  targetCard.hidden = false;
  targetName.hidden = false;
  targetCount.hidden = true;
  numberFlow.hidden = true;
  dotBoard.hidden = true;
  colorGameBoard.hidden = true;
  colorGameBoard.replaceChildren();
  memoryReady.hidden = true;
  state.colorGameRound = null;
  flowerBed.hidden = true;
  paintBowl.hidden = true;
  paintBaseChoices.hidden = true;
  mixLayer.hidden = true;
  sequenceStrip.hidden = true;
  sequenceToggle.hidden = true;
  mouseSample.hidden = true;
  mouseMotion.hidden = true;
  fruitArt.setAttribute("hidden", "");
  updateChoiceGrid();

  renderChoices(buildRound());
  updateLevelControls();
  updatePrevButton();

  if (state.started) {
    speak(prompt.textContent);
  }
}

function cancelRoundAdvance() {
  for (const timer of timers) cancelTimeout(timer);
  cancelPaintDrag();
  for (const stop of roundMotions) stop();
  targetCard.classList.remove("in-flight");
  state.nextTimer = null;
  state.paintDropTimer = null;
  state.memoryPairTimer = null;
  state.moleTimer = null;
  paintBowl.classList.remove("is-splashing");
  answerStars.hidden = true;
  state.waiting = false;
}

function updatePrevButton() {
  const lesson = state.game === "mixColors" && state.choiceCount <= 1;
  prevButton.disabled = roundIndex <= 0 && !(lesson && state.mixRevealed);
  nextButton.title = lesson && !state.mixRevealed ? "섞은 색 보기" : "다음 문제";
  nextButton.setAttribute("aria-label", nextButton.title);
}

function completeRound(delay = 950, nextRound = renderRound) {
  state.waiting = true;
  syncMousePlayback();
  const current = rounds[roundIndex];
  if (!current.scored) {
    current.scored = true;
    state.score += 1;
    score.textContent = state.score;
  }
  answerStars.hidden = false;
  targetCard.classList.add("correct");
  playCorrectSound();
  speak("잘했어요");
  if (delay !== null) state.nextTimer = roundTimeout(nextRound, delay);
}

function revealMixResult() {
  state.mixRevealed = true;
  setMixTarget(state.mixRecipe, true);
  prompt.textContent = `${state.target.name}이 되었어요`;
  if (state.choiceCount <= 1) playCorrectSound();
  speak(prompt.textContent);
}

function markWrong(button) {
  button.classList.remove("wrong");
  button.offsetWidth;
  button.classList.add("wrong");
  playWrongSound();
  roundTimeout(() => button.classList.remove("wrong"), 450);
}

function checkMatchOne(choice, button) {
  if (!choice.isTarget) {
    if (choice.isCat) playMotion(button.firstElementChild, ["none", "translateY(-10%) scale(1.13)", "rotate(-8deg)", "none"].map(transform => ({ transform })), 340);
    markWrong(button);
    return;
  }

  if (state.game === "colorPattern") {
    const blank = colorGameBoard.querySelector(".pattern-blank");
    state.waiting = true;
    flyColor(button, blank, choice.color, () => {
      blank.replaceWith(makeColorTile(choice.color));
      completeRound();
    });
    return;
  }
  button.classList.add("correct");
  completeRound();
}

function checkFindAll(choice, button) {
  if (!choice.isTarget) {
    markWrong(button);
    return;
  }

  if (button.classList.contains("found")) return;
  button.classList.add("found");
  state.remainingTargets -= 1;
  playCorrectSound();

  if (state.remainingTargets <= 0) {
    completeRound();
    return;
  }

  prompt.textContent = `${state.target.name} ${state.remainingTargets}개 남았어요`;
  speak(prompt.textContent);
}

function checkTapCount(choice, button) {
  if (!choice.isTarget) {
    markWrong(button);
    return;
  }

  state.tapCount += 1;
  button.classList.remove("correct");
  button.offsetWidth;
  button.classList.add("correct");
  playCorrectSound();
  prompt.textContent = `${state.tapCount} / ${state.tapGoal}`;
  targetCount.textContent = `${state.tapGoal - state.tapCount}`;
  popItem(targetCount);

  if (state.tapCount >= state.tapGoal) {
    completeRound();
  }
}

function checkSequence(choice, button) {
  if (choice.color !== state.sequence[state.sequenceStep]) {
    markWrong(button);
    return;
  }

  state.sequenceStep += 1;
  renderSequence();
  flyColor(button, sequenceStrip.children[state.sequenceStep - 1], choice.color);
  if (state.sequenceStep === state.sequence.length) {
    button.classList.add("correct");
    completeRound();
  }
}

function checkNumberOrder(choice, button) {
  if (button.disabled) return;
  if (choice.number !== state.nextNumber) {
    markWrong(button);
    return;
  }

  button.classList.remove("wrong");
  button.classList.add("number-done");
  button.disabled = true;
  const completedStep = numberFlow.children[state.nextNumber - 1];
  flyColor(button, completedStep.querySelector(".colored-number"), choice.color);
  completedStep.removeAttribute("aria-current");
  completedStep.classList.add("number-done");
  state.nextNumber += 1;

  if (state.nextNumber > state.choiceCount) {
    targetName.textContent = `${state.choiceCount} / ${state.choiceCount}`;
    prompt.textContent = "다 찾았어요!";
    completeRound();
    return;
  }

  showNextNumber();
  speak(prompt.textContent);
}

function checkBasket(choice, button) {
  if (choice.color !== state.basketDeck[state.basketStep]) {
    markWrong(button);
    return;
  }

  state.waiting = true;
  targetCard.classList.add("in-flight");
  flyColor(targetCard, button, choice.color, () => {
    targetCard.classList.remove("in-flight");
    const basket = button.querySelector("svg");
    const count = basket.querySelectorAll(".basket-block").length;
    const block = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    block.setAttribute("class", "basket-block");
    block.setAttribute("x", [11, 21, 30, 16, 26][count]);
    block.setAttribute("y", count < 3 ? 12 : 5);
    block.setAttribute("width", 8);
    block.setAttribute("height", 8);
    block.setAttribute("rx", 1.5);
    basket.insertBefore(block, basket.querySelector(".basket-body"));
    popItem(basket);
    state.basketStep += 1;
    if (state.basketStep === basketRoundSize) {
      targetName.textContent = `${basketRoundSize} / ${basketRoundSize}`;
      button.classList.add("correct");
      completeRound();
    } else {
      state.waiting = false;
      showBasketCard();
    }
  }, true);
}

function checkFruit(choice, button) {
  if (!choice.isTarget) {
    markWrong(button);
    return;
  }

  const source = centerOf(button);
  const bounds = fruitArt.getBoundingClientRect();
  const x = Math.max(0, Math.min(100, (source.x - bounds.left) / bounds.width * 100));
  const y = Math.max(0, Math.min(100, (source.y - bounds.top) / bounds.height * 100));
  const painted = fruitArt.querySelector("[data-fruit]:not([hidden])");
  const outline = painted.cloneNode(true);
  outline.removeAttribute("data-fruit");
  for (const fill of outline.querySelectorAll(".fruit-fill")) fill.style.fill = "white";
  painted.before(outline);
  playMotion(painted, [0, 150].map(radius => ({
    clipPath: `circle(${radius}% at ${x}% ${y}%)`
  })), 440, null, () => outline.remove());
  fruitArt.style.setProperty("--fruit-color", choice.color.value);
  fruitArt.classList.add("painted");
  const label = targetName.textContent;
  fruitArt.setAttribute("aria-label", `${choice.color.name}으로 칠한 ${label}`);
  targetName.textContent = `${choice.color.name} ${label}`;
  button.classList.add("correct");
  completeRound(1500);
}

function checkMixColors(choice, button) {
  if (!choice.isTarget) {
    markWrong(button);
    return;
  }

  button.classList.add("correct");
  revealMixResult();
  completeRound(2000);
}

function checkAnswer(choice, button) {
  if (state.waiting) return;

  const checkColorGame = colorGames[state.game]?.check;
  if (checkColorGame) {
    checkColorGame(choice, button);
    return;
  }

  if (state.game === "findAll") {
    checkFindAll(choice, button);
    return;
  }

  if (state.game === "tapCount") {
    checkTapCount(choice, button);
    return;
  }

  if (state.game === "sequence") {
    checkSequence(choice, button);
    return;
  }

  if (state.game === "numberOrder") {
    checkNumberOrder(choice, button);
    return;
  }

  if (state.game === "sortColors") {
    checkBasket(choice, button);
    return;
  }

  if (state.game === "paintFruit") {
    checkFruit(choice, button);
    return;
  }

  if (state.game === "mixColors") {
    checkMixColors(choice, button);
    return;
  }

  checkMatchOne(choice, button);
}

function minimumChoices() {
  if (state.game === "flowerGarden") return flowerCounts[0];
  const colorGame = colorGames[state.game];
  if (colorGame) return colorGame.min;
  if (state.game === "mixColors") return 0;
  if (state.game === "findAll" || state.game === "oddColor" || state.game === "numberOrder" || state.game === "compareDots") return 3;
  return 2;
}

function maximumChoices() {
  if (state.game === "flowerGarden") return flowerCounts[flowerCounts.length - 1];
  const colorGame = colorGames[state.game];
  if (colorGame) return colorGame.max;
  if (state.game === "numberOrder") return 10;
  if (state.game === "compareDots") return 12;
  if (state.game === "wordColor") return 4;
  return state.game === "catchMouse" ? measureMouseBoard().capacity : colors.length;
}

let draft;
const modeGroups = [
  [wordColorModes, "wordColorMode"], [flowerModes, "flowerMode"], [mouseModes, "mouseMode"]
];

function updateLevelControls(count = state.choiceCount) {
  const mouseGame = state.game === "catchMouse";
  const mode = settings.open ? draft.mouseMode : state.mouseMode;
  const names = { flowerGarden: "꽃", catchMouse: mode === "hard" ? "동물" : "쥐",
    numberOrder: "숫자", compareDots: "색 점" };
  const game = colorGames[state.game];
  const name = game?.itemName ?? names[state.game] ?? "선택지";
  const unit = game?.unit ?? (mouseGame ? "마리" : state.game === "flowerGarden" ? "송이" : "개");
  flowerModes.hidden = state.game !== "flowerGarden";
  mouseModes.hidden = !mouseGame;
  sequenceSetting.hidden = state.game !== "sequence";
  paintSetting.hidden = state.game !== "shadePaint";
  levelControls.hidden = !paintSetting.hidden;
  levelName.textContent = name;
  levelLabel.textContent = game?.levelLabels?.[count - 1] ?? (count === 0 ? "설명" : count + unit);
  levelDown.setAttribute("aria-label", name + " 줄이기");
  levelUp.setAttribute("aria-label", name + " 늘리기");
  levelDown.disabled = count <= minimumChoices();
  levelUp.disabled = count >= maximumChoices();
}

function adjustCount(step) {
  let count = draft.choiceCount + step;
  if (state.game === "flowerGarden") count = flowerCounts[flowerCounts.indexOf(draft.choiceCount) + step];
  if (state.game === "mixColors" && count === 1) count += step;
  draft.choiceCount = Math.min(maximumChoices(), Math.max(minimumChoices(), count));
  updateLevelControls(draft.choiceCount);
}

let pausedAnimations = [];
function openSettings() {
  cancelPaintDrag();
  draft = { choiceCount: state.choiceCount, mouseSpeed: state.mouseSpeed,
    sequenceHidden: state.sequenceHidden, paintBase: state.paintBase };
  for (const [group, key] of modeGroups) {
    draft[key] = state[key];
    for (const button of group.children) button.setAttribute("aria-pressed", String(button.dataset.mode === state[key]));
  }
  if (!paintBaseChoices.hidden) renderPaintBaseChoices();
  if (!mouseMotion.hidden) showSpeed(state.mouseSpeed);
  sequenceToggle.setAttribute("aria-pressed", String(state.sequenceHidden));
  settings.showModal();
  updateLevelControls();
  syncMousePlayback();
  window.speechSynthesis?.cancel();
  for (const timer of timers) {
    window.clearTimeout(timer.id);
    timer.remaining = Math.max(0, timer.remaining - (performance.now() - timer.started));
  }
  pausedAnimations = document.getAnimations().filter(a => a.playState === "running");
  for (const animation of pausedAnimations) animation.pause();
}

function closeSettings(result = "cancel") {
  settings.close(result);
  for (const animation of pausedAnimations) animation.play();
  pausedAnimations = [];
  if (!state.started) return;
  for (const timer of timers) resumeTimer(timer);
  if (result === "apply") {
    const restart = ["choiceCount", "wordColorMode", "flowerMode", "mouseMode", "paintBase"]
      .some(key => state[key] !== draft[key]);
    if (draft.wordColorMode !== state.wordColorMode) state.wordColorNextRule = "ink";
    Object.assign(state, draft);
    if (restart) {
      rounds.splice(roundIndex + 1);
      renderRound();
    }
    if (state.game === "sequence") {
      state.sequenceHidden = draft.sequenceHidden;
      renderSequence();
    }
  }
  syncMousePlayback();
}

function resetGame() {
  rounds.length = 0;
  roundIndex = -1;
  state.score = 0;
  score.textContent = state.score;
  state.wordColorNextRule = "ink";
  renderRound();
}

function handlePrevious() {
  if (state.game === "mixColors" && state.choiceCount <= 1 && state.mixRevealed) {
    renderRound(roundIndex);
  } else if (roundIndex > 0) renderRound(roundIndex - 1);
}

function handleNext() {
  if (state.game === "mixColors" && state.choiceCount <= 1) {
    if (!state.mixRevealed) {
      revealMixResult();
      updatePrevButton();
      return;
    }
    state.mixIndex = (state.mixIndex + 1) % mixRecipes.length;
  }
  renderRound();
}

function setupScreenWakeLock() {
  if (!navigator.wakeLock?.request) return () => {};

  const button = document.querySelector("#wakeToggle");
  const key = "play-art-keep-awake";
  let enabled = false;
  let lock = null;
  let pending = false;
  try {
    enabled = localStorage.getItem(key) === "on";
  } catch {
    // Keep the preference in memory if storage is blocked.
  }

  function displayStatus() {
    button.setAttribute("aria-pressed", String(Boolean(lock)));
    button.title = lock ? "화면 꺼짐 방지 켜짐" : enabled
      ? "화면 꺼짐 방지 대기 중" : "화면 꺼짐 방지 꺼짐";
  }

  function shouldStayAwake() {
    return enabled && state.started && document.visibilityState === "visible";
  }

  function release() {
    const previous = lock;
    lock = null;
    displayStatus();
    previous?.release().catch(() => {});
  }

  async function sync() {
    if (!shouldStayAwake()) return release();
    if (pending || lock) return;
    pending = true;
    try {
      const acquired = await navigator.wakeLock.request("screen");
      lock = acquired;
      acquired.addEventListener("release", () => {
        if (lock !== acquired) return;
        lock = null;
        displayStatus();
      }, { once: true });
      if (!shouldStayAwake()) release();
      else displayStatus();
    } catch {
      button.title = "화면 꺼짐 방지를 사용할 수 없어요. 눌러서 다시 시도하세요";
    } finally {
      pending = false;
    }
  }

  button.hidden = false;
  displayStatus();
  button.addEventListener("click", () => {
    enabled = !lock && !pending;
    try {
      localStorage.setItem(key, enabled ? "on" : "off");
    } catch {
      // The toggle still works for this session.
    }
    displayStatus();
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", release);
  window.addEventListener("pageshow", sync);
  return sync;
}

function leaveGame() {
  if (!state.started) return;
  if (settings.open) closeSettings();
  cancelRoundAdvance();
  clearMice();
  window.speechSynthesis?.cancel();
  state.started = false;
  syncScreenWakeLock();
  choices.innerHTML = "";
}

function setToolsOpen(open) {
  moreButton.setAttribute("aria-expanded", String(open));
}

function showScreen(screen, restoring = false) {
  const activeGame = state.started ? state.game : null;
  setToolsOpen(false);
  if (screen?.view === "game" && Object.hasOwn(gameLabels, screen.game)) {
    leaveGame();
    startGame(screen.game);
    return;
  }

  leaveGame();
  const showMenu = screen?.view === "menu";
  gameScreen.hidden = true;
  menuScreen.hidden = !showMenu;
  titleScreen.hidden = showMenu;
  if (restoring) return;
  if (showMenu) {
    const previousGame = Array.from(gameButtons).find((button) => button.dataset.game === activeGame);
    (previousGame ?? gameButtons[0]).focus();
  } else {
    startButton.focus();
  }
}

function openScreen(screen) {
  window.history.pushState(screen, "");
  showScreen(screen);
}

function startGame(game) {
  state.game = game;
  const colorGame = colorGames[game];
  const defaultCount = colorGame?.initial ?? (game === "catchMouse" || game === "compareDots" ? 5 : Math.max(2, minimumChoices()));
  state.choiceCount = state.gameChoiceCounts.get(game) ?? defaultCount;
  if (game !== "catchMouse") updateLevelControls();
  state.started = true;
  gameTitle.textContent = gameLabels[game];
  stage.dataset.game = game;
  const customBoard = ["catchMouse", "brownMole", "balloons", "colorPath", "flowerGarden", "shadePaint"];
  choices.classList.toggle("answer-grid", !customBoard.includes(game));
  stage.toggleAttribute("data-color-game", Boolean(colorGame));
  wordColorModes.hidden = game !== "wordColor";
  const choiceLabels = {
    brownMole: "두더지 구멍",
    sortColors: "색깔 바구니",
    shadePaint: "섞을 물감",
    colorMap: "색깔 지도 칸",
    memoryPairs: "뒤집을 카드",
    balloons: "풍선 선택",
    colorCriteria: "도형 선택",
    colorPath: "개구리가 밟을 돌",
    balanceDots: "더할 점 선택",
  };
  choices.setAttribute("aria-label", choiceLabels[game] ?? "색깔 선택");
  titleScreen.hidden = true;
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  syncScreenWakeLock();
  resetGame();
  gameTitle.focus();
}

settingsButton.addEventListener("click", openSettings);
settings.addEventListener("submit", event => {
  event.preventDefault();
  closeSettings(event.submitter?.value);
});
settings.addEventListener("cancel", event => {
  event.preventDefault();
  closeSettings();
});
for (const [group, key] of modeGroups) {
  group.addEventListener("click", event => {
    const mode = event.target.dataset.mode;
    if (!mode) return;
    draft[key] = mode;
    for (const button of group.children) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    updateLevelControls(draft.choiceCount);
  });
}
levelDown.addEventListener("click", () => adjustCount(-1));
levelUp.addEventListener("click", () => adjustCount(1));
prevButton.addEventListener("click", handlePrevious);
resetButton.addEventListener("click", () => {
  if (moreButton.getAttribute("aria-expanded") === "true") {
    setToolsOpen(false);
    moreButton.focus();
  }
  resetGame();
});
homeButton.addEventListener("click", () => window.history.back());
menuButton.addEventListener("click", () => window.history.back());
moreButton.addEventListener("click", () => {
  setToolsOpen(moreButton.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("click", (event) => {
  if (!moreButton.contains(event.target) && !gameTools.contains(event.target)) {
    setToolsOpen(false);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && moreButton.getAttribute("aria-expanded") === "true") {
    setToolsOpen(false);
    moreButton.focus();
  }
});
nextButton.addEventListener("click", handleNext);
memoryReady.addEventListener("click", revealColorMemory);
sequenceToggle.addEventListener("click", () => {
  draft.sequenceHidden = !draft.sequenceHidden;
  sequenceToggle.setAttribute("aria-pressed", String(draft.sequenceHidden));
});
mouseSpeedInput.addEventListener("input", () => {
  draft.mouseSpeed = mouseSpeedInput.valueAsNumber;
  showSpeed(draft.mouseSpeed);
});
window.addEventListener("resize", resizeMouseBoard);
window.addEventListener("resize", cancelPaintDrag);
window.addEventListener("blur", cancelPaintDrag);
startButton.addEventListener("click", () => openScreen({ view: "menu" }));
gameButtons.forEach((button) => {
  button.addEventListener("click", () => openScreen({ view: "game", game: button.dataset.game }));
});
setupAudioToggle(voiceToggle, "voice", (enabled) => {
  if (enabled) speak(prompt.textContent);
  else window.speechSynthesis?.cancel();
});
setupAudioToggle(effectsToggle, "effects", (enabled) => {
  if (effectsOutput) effectsOutput.gain.value = enabled ? 1 : 0;
});
const syncScreenWakeLock = setupScreenWakeLock();
window.addEventListener("popstate", (event) => showScreen(event.state));
if (window.history.state?.view) {
  showScreen(window.history.state, true);
} else {
  window.history.replaceState({ view: "title" }, "");
}

if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
  async function checkOfflineVersion() {
    if (!navigator.onLine || document.hidden) return;
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
      if (registration.active && !registration.installing) await registration.update();
    } catch (error) {
      // The current game can continue even if the network or storage is unavailable.
      console.warn("오프라인 버전 확인 실패", error);
    }
  }

  window.addEventListener("online", checkOfflineVersion);
  document.addEventListener("visibilitychange", checkOfflineVersion);
  checkOfflineVersion();
}
