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
  catchMouse: "색깔 쥐 잡기",
  tapCount: "숫자만큼 누르기",
  sequence: "색깔 순서 따라 하기",
  sortColors: "색깔 바구니",
  mixColors: "색 섞기 퀴즈",
  paintFruit: "과일 칠하기",
};

const fruits = [
  { id: "banana", name: "바나나", color: "노란색" },
  { id: "strawberry", name: "딸기", color: "빨간색" },
  { id: "orange", name: "오렌지", color: "주황색" },
  { id: "lemon", name: "레몬", color: "노란색" },
  { id: "watermelon", name: "수박", part: "속", color: "빨간색" },
  { id: "kiwi", name: "키위", part: "속", color: "초록색" },
  { id: "grape", name: "포도", color: "보라색" },
  { id: "blueberry", name: "블루베리", color: "파란색" },
  { id: "coconut", name: "코코넛", part: "껍질", color: "갈색" },
  { id: "cherry", name: "체리", color: "빨간색" },
  { id: "peach", name: "복숭아", color: "분홍색" },
  { id: "persimmon", name: "감", color: "주황색" },
  { id: "mango", name: "망고", part: "속", color: "노란색" },
];

const basketRoundSize = 5;
const mouseSpeedRates = [0, 0.6, 1, 1.25, 1.5, 1.85];
const mouseRoute = [[0.12, 0.82], [0.12, 0.16], [0.68, 0.12], [0.88, 0.48], [0.88, 0.85], [0.46, 0.9]];
const mouseTracks = [];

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
  sound: true,
  waiting: false,
  nextTimer: null,
  started: false,
  game: "matchOne",
  gameChoiceCounts: new Map(),
  remainingTargets: 0,
  tapGoal: 0,
  tapCount: 0,
  mixRecipe: mixRecipes[0],
  mixIndex: 0,
  mixRevealed: false,
  sequence: [],
  sequenceStep: 0,
  sequenceHidden: false,
  basketDeck: [],
  basketStep: 0,
  fruit: null,
  fruitDeck: [],
  mouseTarget: null,
  mouseSpeed: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2,
};

const titleScreen = document.querySelector("#titleScreen");
const menuScreen = document.querySelector("#menuScreen");
const gameScreen = document.querySelector("#gameScreen");
const startButton = document.querySelector("#startButton");
const gameButtons = document.querySelectorAll(".game-select");
const gameTitle = document.querySelector("#gameTitle");
const stage = document.querySelector(".stage");
const prompt = document.querySelector("#prompt");
const targetCard = document.querySelector("#targetCard");
const mixLayer = document.querySelector("#mixLayer");
const mixColorA = document.querySelector("#mixColorA");
const mixColorB = document.querySelector("#mixColorB");
const mixResult = document.querySelector("#mixResult");
const targetCount = document.querySelector("#targetCount");
const targetName = document.querySelector("#targetName");
const sequenceStrip = document.querySelector("#sequenceStrip");
const sequenceToggle = document.querySelector("#sequenceToggle");
const basketIcon = document.querySelector("#basketIcon");
const mouseIcon = document.querySelector("#mouseIcon");
const mouseSample = document.querySelector("#mouseSample");
const mouseMotion = document.querySelector("#mouseMotion");
const mouseSpeedInput = document.querySelector("#mouseSpeed");
const mouseSpeedValue = document.querySelector("#mouseSpeedValue");
const fruitArt = document.querySelector("#fruitArt");
const fruitShapes = fruitArt.querySelectorAll("[data-fruit]");
const choices = document.querySelector("#choices");
const score = document.querySelector("#score");
const levelLabel = document.querySelector("#levelLabel");
const levelDown = document.querySelector("#levelDown");
const levelUp = document.querySelector("#levelUp");
const prevButton = document.querySelector("#prevButton");
const resetButton = document.querySelector("#resetButton");
const homeButton = document.querySelector("#homeButton");
const soundToggle = document.querySelector("#soundToggle");
const nextButton = document.querySelector("#nextButton");
let audioContext;

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = randomInt(0, index);
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function findColor(name) {
  return colors.find((color) => color.name === name);
}

function speak(text) {
  if (!state.sound || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ko-KR";
  utterance.rate = 0.9;
  utterance.pitch = 1.05;
  window.speechSynthesis.speak(utterance);
}

function playTone(frequency, startTime, duration, type = "sine", volume = 0.18) {
  if (!state.sound) return;

  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function playCorrectSound() {
  if (!state.sound) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const now = audioContext.currentTime;
  playTone(523.25, now, 0.16, "triangle");
  playTone(659.25, now + 0.14, 0.16, "triangle");
  playTone(783.99, now + 0.28, 0.24, "triangle");
}

function playWrongSound() {
  if (!state.sound) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const now = audioContext.currentTime;
  playTone(220, now, 0.16, "square", 0.1);
  playTone(164.81, now + 0.15, 0.22, "square", 0.1);
}

function updateChoiceGrid() {
  // The mixing lesson can show two source cards after revealing the result.
  const count = Math.max(2, state.choiceCount);
  const columns = state.game === "oddColor" && count <= 4 ? count : count <= 4 ? 2 : count <= 9 ? 3 : 4;
  stage.style.setProperty("--choice-columns", columns);
  stage.style.setProperty("--choice-rows", Math.ceil(count / columns));
}

function setTarget(color, countText = "") {
  state.target = color;
  targetCard.style.backgroundColor = color.value;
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
  mixColorA.style.backgroundColor = colorA.value;
  mixColorB.style.backgroundColor = colorB.value;
  mixResult.style.backgroundColor = result.value;
  targetCount.hidden = true;
  targetName.textContent = revealed ? result.name : `${recipe.a} + ${recipe.b}`;
}

function makeChoice(color, isTarget) {
  return { color, isTarget };
}

function buildMatchOneRound() {
  const selected = shuffle(colors).slice(0, state.choiceCount);
  const target = selected[Math.floor(Math.random() * selected.length)];
  setTarget(target);
  prompt.textContent = "같은 색깔을 찾아요";
  return shuffle(selected.map((color) => makeChoice(color, color.name === target.name)));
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
  prompt.textContent = `${target.name}을 모두 찾아요`;
  targetName.textContent = `${target.name} ${targetTotal}개`;
  return shuffle(round);
}

function buildOddColorRound() {
  const [common, odd] = shuffle(colors);
  targetCard.hidden = true;
  targetName.hidden = true;
  prompt.textContent = "다른 색 하나를 찾아요";
  const matching = Array.from({ length: state.choiceCount - 1 }, () => makeChoice(common, false));
  return shuffle([...matching, makeChoice(odd, true)]);
}

function mouseName(color) {
  return `${color.name.replace(/^(빨간|파란|노란|검은|흰)색$/, "$1")} 쥐`;
}

function setMouseSpeed(speed) {
  state.mouseSpeed = speed;
  mouseSpeedInput.value = String(speed);
  mouseSpeedInput.setAttribute("aria-valuetext", speed === 0 ? "멈춤" : `${speed}단계`);
  mouseSpeedValue.value = String(speed);
  mouseTracks.forEach(syncMousePlayback);
}

function syncMousePlayback(track) {
  const rate = mouseSpeedRates[state.mouseSpeed];
  const paused = rate === 0 || state.waiting || track.button.matches(":focus-visible");
  for (const animation of track.animations) {
    if (paused) {
      animation.pause();
    } else {
      animation.updatePlaybackRate(rate);
      animation.play();
    }
  }
}

function mouseHeading(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI + 90;
}

function buildMouseFrames(points) {
  const position = (point) => `translate(${point.x}px, ${point.y}px)`;
  const rotation = (angle) => `rotate(${angle}deg)`;
  let angle = mouseHeading(points.at(-1), points[0]);
  const positions = [{ offset: 0, transform: position(points[0]) }];
  const headings = [{ offset: 0, transform: rotation(angle), easing: "ease-in-out" }];

  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    const end = (index + 1) / points.length;
    const turnEnd = (index + 0.24) / points.length;
    const delta = mouseHeading(point, next) - angle;
    angle += ((delta + 180) % 360 + 360) % 360 - 180;

    // Turn in place first, then follow the same heading for the entire leg.
    positions.push({ offset: turnEnd, transform: position(point), easing: "ease-in-out" });
    positions.push({ offset: end, transform: position(next) });
    headings.push({ offset: turnEnd, transform: rotation(angle) });
    headings.push({ offset: end, transform: rotation(angle), easing: "ease-in-out" });
  });

  return [positions, headings];
}

function layoutMice() {
  for (const track of mouseTracks) {
    const travelX = Math.max(0, track.zone.clientWidth - track.button.offsetWidth);
    const travelY = Math.max(0, track.zone.clientHeight - track.button.offsetHeight);
    const points = track.route.map(([x, y]) => ({ x: x * travelX, y: y * travelY }));
    const frames = buildMouseFrames(points);
    if (track.animations.length) {
      track.animations.forEach((animation, index) => animation.effect.setKeyframes(frames[index]));
      continue;
    }

    track.animations = [track.button, track.art].map((element, index) => {
      const animation = element.animate(frames[index], { duration: 15000, iterations: Infinity });
      animation.currentTime = track.phase;
      return animation;
    });
    syncMousePlayback(track);
  }
}

function clearMice() {
  for (const track of mouseTracks) {
    track.animations.forEach((animation) => animation.cancel());
  }
  mouseTracks.length = 0;
}

function buildMouseRound() {
  const target = shuffle(colors.filter((color) => color !== state.mouseTarget))[0];
  const distractors = shuffle(colors.filter((color) => color !== target)).slice(0, state.choiceCount - 1);
  state.mouseTarget = target;
  targetCard.classList.add("mouse-card");
  targetCard.style.backgroundColor = "var(--panel)";
  mouseSample.hidden = false;
  mouseSample.setAttribute("aria-label", `${mouseName(target)} 견본`);
  mouseSample.style.setProperty("--mouse-color", target.value);
  mouseSample.replaceChildren(mouseIcon.content.cloneNode(true));
  targetName.hidden = true;
  mouseMotion.hidden = false;
  prompt.textContent = `${mouseName(target)}를 잡아요`;
  stage.style.setProperty("--mouse-rows-narrow", Math.ceil(state.choiceCount / 2));
  stage.style.setProperty("--mouse-rows-wide", Math.ceil(state.choiceCount / 3));
  return shuffle([makeChoice(target, true), ...distractors.map((color) => makeChoice(color, false))]);
}

function buildTapCountRound() {
  const selected = shuffle(colors).slice(0, state.choiceCount);
  const target = selected[Math.floor(Math.random() * selected.length)];
  const maxGoal = Math.min(5, Math.max(2, Math.ceil(state.choiceCount / 2)));
  state.tapGoal = randomInt(1, maxGoal);
  state.tapCount = 0;
  setTarget(target, String(state.tapGoal));
  prompt.textContent = `${target.name}을 ${state.tapGoal}번 눌러요`;
  return shuffle(selected.map((color) => makeChoice(color, color.name === target.name)));
}

function renderSequence() {
  sequenceStrip.replaceChildren();
  sequenceStrip.classList.toggle("sequence-hidden", state.sequenceHidden);
  state.sequence.forEach((color, index) => {
    const step = document.createElement("span");
    step.className = "sequence-step";
    step.style.setProperty("--step-color", color.value);
    step.classList.toggle("sequence-done", index < state.sequenceStep);
    step.classList.toggle("sequence-current", index === state.sequenceStep);
    const number = document.createElement("span");
    number.className = "sequence-index";
    number.textContent = index < state.sequenceStep ? "\u2713" : String(index + 1);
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
  state.sequenceStep = 0;
  state.sequenceHidden = false;
  targetCard.classList.add("sequence-card");
  targetCard.style.backgroundColor = "transparent";
  sequenceStrip.hidden = false;
  sequenceToggle.hidden = false;
  prompt.textContent = "왼쪽부터 차례대로 눌러요";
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
    const nextColors = palette.filter((color) => color !== state.basketDeck[index - 1]);
    state.basketDeck.push(nextColors[randomInt(0, nextColors.length - 1)]);
  }
  prompt.textContent = "같은 색 바구니에 담아요";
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
  for (const shape of fruitShapes) {
    shape.toggleAttribute("hidden", shape.dataset.fruit !== fruit.id);
  }
  targetName.textContent = label;
  prompt.textContent = `${label}에 어울리는 색을 골라요`;
  const distractors = shuffle(colors.filter((color) => color !== answer)).slice(0, state.choiceCount - 1);
  return shuffle([makeChoice(answer, true), ...distractors.map((color) => makeChoice(color, false))]);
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
    prompt.textContent = "두 색을 섞어 봐요";
    return [];
  }

  prompt.textContent = "섞으면 어떤 색일까요?";
  return shuffle([
    makeChoice(result, true),
    ...distractors.slice(0, state.choiceCount - 1).map((color) => makeChoice(color, false)),
  ]);
}

function buildRound() {
  if (state.game === "findAll") return buildFindAllRound();
  if (state.game === "oddColor") return buildOddColorRound();
  if (state.game === "catchMouse") return buildMouseRound();
  if (state.game === "tapCount") return buildTapCountRound();
  if (state.game === "sequence") return buildSequenceRound();
  if (state.game === "sortColors") return buildBasketRound();
  if (state.game === "mixColors") return buildMixRound();
  if (state.game === "paintFruit") return buildFruitRound();
  return buildMatchOneRound();
}

function renderMouseChoice(choice, index) {
  const zone = document.createElement("div");
  zone.className = "mouse-zone";
  const button = document.createElement("button");
  button.className = "mouse-choice";
  button.type = "button";
  button.style.setProperty("--mouse-color", choice.color.value);
  button.setAttribute("aria-label", mouseName(choice.color));
  button.append(mouseIcon.content.cloneNode(true));
  const track = {
    zone,
    button,
    art: button.firstElementChild,
    route: index % 2 ? [...mouseRoute].reverse() : mouseRoute,
    phase: index * 2100,
    animations: [],
  };
  mouseTracks.push(track);
  button.addEventListener("focus", () => syncMousePlayback(track));
  button.addEventListener("blur", () => syncMousePlayback(track));
  button.addEventListener("click", () => checkAnswer(choice, button));
  zone.append(button);
  choices.append(zone);
}

function renderChoices(roundChoices) {
  clearMice();
  choices.innerHTML = "";

  if (state.game === "catchMouse") {
    setMouseSpeed(state.mouseSpeed);
    roundChoices.forEach(renderMouseChoice);
    layoutMice();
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
    } else {
      button.style.backgroundColor = choice.color.value;
      button.setAttribute("aria-label", choice.color.name);
    }
    button.addEventListener("click", () => checkAnswer(choice, button));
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
    card.style.backgroundColor = color.value;
    card.setAttribute("aria-label", color.name);
    choices.append(card);
  });
}

function renderRound() {
  cancelRoundAdvance();
  targetCard.classList.remove("correct", "mix-card", "mix-revealed", "sequence-card", "fruit-card", "mouse-card");
  targetCard.removeAttribute("aria-label");
  targetCard.hidden = false;
  targetName.hidden = false;
  targetCount.hidden = true;
  mixLayer.hidden = true;
  sequenceStrip.hidden = true;
  sequenceToggle.hidden = true;
  mouseSample.hidden = true;
  mouseMotion.hidden = true;
  fruitArt.setAttribute("hidden", "");
  updateChoiceGrid();

  renderChoices(buildRound());
  updatePrevButton();

  if (state.started) {
    speak(prompt.textContent);
  }
}

function cancelRoundAdvance() {
  window.clearTimeout(state.nextTimer);
  state.nextTimer = null;
  state.waiting = false;
}

function updatePrevButton() {
  prevButton.hidden = !(state.game === "mixColors" && state.choiceCount <= 1);
}

function completeRound(delay = 950) {
  state.waiting = true;
  mouseTracks.forEach(syncMousePlayback);
  state.score += 1;
  score.textContent = state.score;
  targetCard.classList.add("correct");
  playCorrectSound();
  speak("잘했어요");
  state.nextTimer = window.setTimeout(renderRound, delay);
}

function revealMixResult() {
  state.mixRevealed = true;
  setMixTarget(state.mixRecipe, true);
  prompt.textContent = `${state.target.name}이 되었어요`;
  if (state.game === "mixColors" && state.choiceCount <= 1) {
    renderMixSourceCards();
  }
  playCorrectSound();
  speak(prompt.textContent);
}

function markWrong(button) {
  button.classList.remove("wrong");
  button.offsetWidth;
  button.classList.add("wrong");
  playWrongSound();
  window.setTimeout(() => button.classList.remove("wrong"), 450);
}

function checkMatchOne(choice, button) {
  if (!choice.isTarget) {
    markWrong(button);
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
  if (state.sequenceStep === state.sequence.length) {
    button.classList.add("correct");
    completeRound();
  }
}

function checkBasket(choice, button) {
  if (choice.color !== state.basketDeck[state.basketStep]) {
    markWrong(button);
    return;
  }

  state.basketStep += 1;
  if (state.basketStep === basketRoundSize) {
    targetName.textContent = `${basketRoundSize} / ${basketRoundSize}`;
    button.classList.add("correct");
    completeRound();
  } else {
    showBasketCard();
  }
}

function checkFruit(choice, button) {
  if (!choice.isTarget) {
    markWrong(button);
    return;
  }

  fruitArt.style.setProperty("--fruit-color", choice.color.value);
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
  completeRound();
}

function checkAnswer(choice, button) {
  if (state.waiting) return;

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
  if (state.game === "mixColors") return 0;
  if (state.game === "findAll" || state.game === "oddColor") return 3;
  return 2;
}

function maximumChoices() {
  return state.game === "catchMouse" ? 6 : colors.length;
}

function updateLevelControls() {
  levelLabel.textContent = `${state.choiceCount}개`;
  levelDown.disabled = state.choiceCount === minimumChoices();
  levelUp.disabled = state.choiceCount === maximumChoices();
  updatePrevButton();
}

function updateLevel(nextCount) {
  if (state.game === "mixColors" && nextCount === 1) {
    nextCount = state.choiceCount === 2 ? 0 : 2;
  }

  const enteringLesson = state.game === "mixColors" && state.choiceCount !== 0 && nextCount === 0;
  state.choiceCount = Math.min(maximumChoices(), Math.max(minimumChoices(), nextCount));
  state.gameChoiceCounts.set(state.game, state.choiceCount);
  updateLevelControls();

  if (!state.started) return;

  if (state.game === "mixColors" && !enteringLesson) {
    cancelRoundAdvance();
    targetCard.classList.remove("correct");
    state.mixRevealed = false;
    updateChoiceGrid();
    renderChoices(buildMixChoices(state.mixRecipe));
  } else {
    renderRound();
  }
}

function resetGame() {
  state.score = 0;
  score.textContent = state.score;
  renderRound();
}

function showMixRecipeByStep(step) {
  const total = mixRecipes.length;
  state.mixIndex = (state.mixIndex + step + total) % total;
  state.mixRecipe = mixRecipes[state.mixIndex];
  state.mixRevealed = false;
  renderChoices(buildMixChoices(state.mixRecipe));
  updatePrevButton();
  if (state.started) {
    speak(prompt.textContent);
  }
}

function handlePrevious() {
  if (state.game === "mixColors" && state.choiceCount <= 1) {
    if (state.mixRevealed) {
      state.mixRevealed = false;
      renderChoices(buildMixChoices(state.mixRecipe));
      updatePrevButton();
      speak(prompt.textContent);
      return;
    }

    showMixRecipeByStep(-1);
  }
}

function handleNext() {
  if (state.game === "mixColors" && state.choiceCount <= 1 && !state.mixRevealed) {
    revealMixResult();
    return;
  }

  if (state.game === "mixColors" && state.choiceCount <= 1) {
    showMixRecipeByStep(1);
    return;
  }

  renderRound();
}

function goHome() {
  cancelRoundAdvance();
  clearMice();
  window.speechSynthesis?.cancel();
  state.started = false;
  gameScreen.hidden = true;
  menuScreen.hidden = true;
  titleScreen.hidden = false;
  choices.innerHTML = "";
  startButton.focus();
}

function startGame(game) {
  state.game = game;
  const defaultCount = game === "catchMouse" ? 5 : Math.max(2, minimumChoices());
  state.choiceCount = state.gameChoiceCounts.get(game) ?? defaultCount;
  updateLevelControls();
  state.started = true;
  state.score = 0;
  score.textContent = state.score;
  gameTitle.textContent = gameLabels[game];
  stage.dataset.game = game;
  choices.setAttribute("aria-label", game === "sortColors" ? "색깔 바구니" : "색깔 선택");
  titleScreen.hidden = true;
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  renderRound();
  gameTitle.focus();
}

levelDown.addEventListener("click", () => updateLevel(state.choiceCount - 1));
levelUp.addEventListener("click", () => updateLevel(state.choiceCount + 1));
prevButton.addEventListener("click", handlePrevious);
resetButton.addEventListener("click", resetGame);
homeButton.addEventListener("click", goHome);
nextButton.addEventListener("click", handleNext);
sequenceToggle.addEventListener("click", () => {
  state.sequenceHidden = !state.sequenceHidden;
  renderSequence();
});
mouseSpeedInput.addEventListener("input", () => setMouseSpeed(mouseSpeedInput.valueAsNumber));
window.addEventListener("resize", layoutMice);
startButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  menuScreen.hidden = false;
  gameButtons[0].focus();
});
gameButtons.forEach((button) => {
  button.addEventListener("click", () => startGame(button.dataset.game));
});
soundToggle.addEventListener("click", () => {
  state.sound = !state.sound;
  soundToggle.setAttribute("aria-pressed", String(state.sound));
  soundToggle.setAttribute("aria-label", state.sound ? "소리 켜짐" : "소리 꺼짐");
  soundToggle.classList.toggle("is-sound-on", state.sound);
  soundToggle.classList.toggle("is-sound-off", !state.sound);
  if (!state.sound && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});
updateLevelControls();
