const ROWS = 9;
const COLS = 6;
const TICK_MS = 760;
const LEVEL_CLEAR_SCORE = 30;
const RANK_KEY = "radical-block-ranks";
const RANK_LIMIT = 5;
const LEVELS = [
  { name: "启蒙", speed: 820, recipeChance: 0.94 },
  { name: "进阶", speed: 720, recipeChance: 0.9 },
  { name: "挑战", speed: 620, recipeChance: 0.86 }
];

const RECIPE_LINES = [
  "口|门|问|全包围",
  "日|门|间|全包围",
  "玉|口|国|全包围",
  "大|口|因|全包围",
  "文|辶|这|半包围",
  "寸|辶|过|半包围",
  "不|辶|还|半包围",
  "云|辶|运|半包围",
  "讠|人|认|左右",
  "讠|十|计|左右",
  "讠|己|记|左右",
  "讠|舌|话|左右",
  "讠|正|证|左右",
  "讠|丁|订|左右",
  "讠|寸|讨|左右",
  "讠|且|诅|左右",
  "讠|每|诲|左右",
  "讠|羊|详|左右",
  "氵|可|河|左右",
  "氵|每|海|左右",
  "氵|去|法|左右",
  "氵|台|治|左右",
  "氵|十|汁|左右",
  "氵|丁|汀|左右",
  "氵|舌|活|左右",
  "氵|目|泪|左右",
  "氵|皮|波|左右",
  "氵|包|泡|左右",
  "氵|立|泣|左右",
  "氵|且|沮|左右",
  "氵|羊|洋|左右",
  "氵|青|清|左右",
  "火|包|炮|左右",
  "扌|丁|打|左右",
  "扌|立|拉|左右",
  "扌|少|抄|左右",
  "扌|口|扣|左右",
  "扌|皮|披|左右",
  "亻|门|们|左右",
  "亻|也|他|左右",
  "亻|可|何|左右",
  "亻|子|仔|左右",
  "亻|木|休|左右",
  "亻|本|体|左右",
  "亻|白|伯|左右",
  "亻|火|伙|左右",
  "亻|申|伸|左右",
  "女|子|好|左右",
  "女|口|如|左右",
  "女|少|妙|左右",
  "宀|女|安|上下",
  "宀|丁|宁|上下",
  "宀|子|字|上下",
  "宀|寸|守|上下",
  "宀|且|宜|上下",
  "宀|申|审|上下",
  "宀|木|宋|上下",
  "宀|玉|宝|上下",
  "日|月|明|左右",
  "日|寸|时|左右",
  "日|青|晴|左右",
  "目|分|盼|左右",
  "木|子|李|上下",
  "木|几|机|左右",
  "木|每|梅|左右",
  "木|目|相|左右",
  "木|寸|村|左右",
  "木|羊|样|左右",
  "口|十|叶|左右",
  "口|丁|叮|左右",
  "口|几|叽|左右",
  "口|木|呆|上下",
  "口|巴|吧|左右",
  "纟|勺|约|左右",
  "纟|分|纷|左右",
  "纟|吉|结|左右",
  "纟|且|组|左右",
  "忄|生|性|左右",
  "忄|青|情|左右",
  "衤|皮|被|左右",
  "礻|且|祖|左右",
  "礻|申|神|左右",
  "青|见|靓|左右"
];

const HORIZONTAL_STRUCTURES = new Set(["左右", "左中右"]);
const VERTICAL_STRUCTURES = new Set(["上下", "全包围"]);
const WRAP_STRUCTURES = new Set(["半包围"]);

const elements = {
  board: document.querySelector("#gameBoard"),
  scoreValue: document.querySelector("#scoreValue"),
  statusText: document.querySelector("#statusText"),
  playerBadge: document.querySelector("#playerBadge"),
  holdBox: document.querySelector("#holdBox"),
  nextBox: document.querySelector("#nextBox"),
  floatingTip: document.querySelector("#floatingTip"),
  resultBadge: document.querySelector("#resultBadge"),
  resultGlyph: document.querySelector("#resultGlyph"),
  resultText: document.querySelector("#resultText"),
  startBtn: document.querySelector("#startBtn"),
  pauseBtn: document.querySelector("#pauseBtn"),
  swapBtn: document.querySelector("#swapBtn"),
  acceptBtn: document.querySelector("#acceptBtn"),
  leftBtn: document.querySelector("#leftBtn"),
  rightBtn: document.querySelector("#rightBtn"),
  prevLevelBtn: document.querySelector("#prevLevelBtn"),
  nextLevelBtn: document.querySelector("#nextLevelBtn"),
  musicBtn: document.querySelector("#musicBtn"),
  aboutBtn: document.querySelector("#aboutBtn"),
  leaderboardBtn: document.querySelector("#leaderboardBtn"),
  leaderboardModal: document.querySelector("#leaderboardModal"),
  closeLeaderboardBtn: document.querySelector("#closeLeaderboardBtn"),
  aboutModal: document.querySelector("#aboutModal"),
  closeAboutBtn: document.querySelector("#closeAboutBtn"),
  rankList: document.querySelector("#rankList"),
  bestScoreValue: document.querySelector("#bestScoreValue"),
  bestPlayerValue: document.querySelector("#bestPlayerValue"),
  clearRankBtn: document.querySelector("#clearRankBtn"),
  nameDialog: document.querySelector("#nameDialog"),
  playerName: document.querySelector("#playerName"),
  confirmNameBtn: document.querySelector("#confirmNameBtn")
};

const recipeMap = new Map();
const partnerMap = new Map();
const tilePool = [];
const cells = [];

const state = {
  board: makeBoard(),
  active: null,
  nextTile: "",
  lastPreview: "",
  currentGenerated: "",
  lastTile: "",
  recentTiles: [],
  score: 0,
  levelScore: 0,
  levelIndex: 0,
  timer: 0,
  running: false,
  paused: false,
  gameOver: false,
  levelCompleted: false,
  playerName: "小书童",
  musicOn: true,
  ranks: loadRanks(),
  audio: null
};

function parseRecipes() {
  for (const line of RECIPE_LINES) {
    const [partA, partB, result, structure] = line.split("|");
    recipeMap.set(`${partA}|${partB}`, { result, structure });
    if (!partnerMap.has(partA)) {
      partnerMap.set(partA, new Set());
    }
    if (!partnerMap.has(partB)) {
      partnerMap.set(partB, new Set());
    }
    partnerMap.get(partA).add(partB);
    partnerMap.get(partB).add(partA);
    if (!tilePool.includes(partA)) {
      tilePool.push(partA);
    }
    if (!tilePool.includes(partB)) {
      tilePool.push(partB);
    }
  }
}

function makeBoard() {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
}

function buildBoard() {
  const fragment = document.createDocumentFragment();
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cells.push(cell);
      fragment.append(cell);
    }
  }
  elements.board.append(fragment);
}

function getProgressStatus() {
  return `${LEVELS[state.levelIndex].name} ${state.levelScore}/${LEVEL_CLEAR_SCORE}`;
}

function boot() {
  parseRecipes();
  buildBoard();
  bindEvents();
  renderRanks();
  updateStatus(getProgressStatus());
  if (elements.musicBtn.lastElementChild) {
    elements.musicBtn.lastElementChild.textContent = "关闭音效";
  }
  draw();
}

function bindEvents() {
  elements.confirmNameBtn.addEventListener("click", confirmName);
  elements.startBtn.addEventListener("click", startGame);
  elements.pauseBtn.addEventListener("click", togglePause);
  elements.leftBtn.addEventListener("click", () => moveActive(-1));
  elements.rightBtn.addEventListener("click", () => moveActive(1));
  elements.swapBtn.addEventListener("click", swapActiveTile);
  elements.acceptBtn.addEventListener("click", acceptMatch);
  elements.musicBtn.addEventListener("click", toggleMusic);
  elements.aboutBtn.addEventListener("click", openAbout);
  elements.leaderboardBtn.addEventListener("click", openLeaderboard);
  elements.closeLeaderboardBtn.addEventListener("click", closeLeaderboard);
  elements.closeAboutBtn.addEventListener("click", closeAbout);
  elements.clearRankBtn.addEventListener("click", clearRanks);
  elements.prevLevelBtn.addEventListener("click", () => changeLevel(-1));
  elements.nextLevelBtn.addEventListener("click", () => changeLevel(1));
  window.addEventListener("keydown", handleKeys);
}

function confirmName() {
  const name = elements.playerName.value.trim().slice(0, 10);
  state.playerName = name || "小书童";
  elements.playerBadge.textContent = state.playerName;
  elements.nameDialog.classList.add("hidden");
  updateTip(`${state.playerName}，准备好拼汉字了吗？`);
}

function startGame() {
  unlockAudio();
  if (state.musicOn) {
    startMusic();
  }
  state.board = makeBoard();
  state.active = null;
  state.lastPreview = "";
  state.currentGenerated = "";
  state.lastTile = "";
  state.recentTiles = [];
  state.score = 0;
  state.levelScore = 0;
  state.levelCompleted = false;
  state.nextTile = makeTile();
  state.running = true;
  state.paused = false;
  state.gameOver = false;
  elements.pauseBtn.textContent = "暂停";
  updateStatus(getProgressStatus());
  spawnTile();
  restartTimer();
  draw();
  updateTip("左右移动单字积木，挨在一起后点“快落”！");
}

function changeLevel(direction) {
  const nextIndex = Math.max(0, Math.min(LEVELS.length - 1, state.levelIndex + direction));
  if (nextIndex === state.levelIndex) {
    return;
  }
  state.levelIndex = nextIndex;
  state.levelScore = 0;
  updateStatus(getProgressStatus());
  updateTip(`已切换到${LEVELS[state.levelIndex].name}关。`);
  if (state.running && !state.gameOver) {
    state.board = makeBoard();
    state.active = null;
    state.nextTile = makeTile();
    spawnTile();
    draw();
  }
}

function togglePause() {
  if (!state.running || state.gameOver) {
    return;
  }
  state.paused = !state.paused;
  elements.pauseBtn.textContent = state.paused ? "继续" : "暂停";
  if (state.paused) {
    stopTimer();
    updateStatus("暂停");
  } else {
    restartTimer();
    updateStatus(getProgressStatus());
  }
}

function chooseRandom(candidates) {
  if (!candidates.length) {
    return "";
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function countRecentTile(tile, limit = 12) {
  return state.recentTiles.slice(-limit).filter((item) => item === tile).length;
}

function getDiversityCandidates(candidates) {
  return candidates.filter((tile) => tile !== state.lastTile && countRecentTile(tile, 6) === 0);
}

function getStrategicTile() {
  const weighted = [];
  const anchors = [state.currentGenerated, state.lastPreview].filter(Boolean);
  for (const anchor of anchors) {
    const partners = partnerMap.get(anchor);
    if (!partners) {
      continue;
    }
    for (const partner of partners) {
      if (countRecentTile(partner, 5) > 0) {
        continue;
      }
      weighted.push(partner);
      weighted.push(partner);
    }
  }

  for (let col = 0; col < COLS; col += 1) {
    const landingY = getLandingRow(col);
    if (landingY < 0) {
      continue;
    }
    const dirs = [
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
      { x: 0, y: 1 }
    ];
    for (const dir of dirs) {
      const nx = col + dir.x;
      const ny = landingY + dir.y;
      const neighbor = state.board[ny]?.[nx];
      if (!neighbor) {
        continue;
      }
      const partners = partnerMap.get(neighbor.value);
      if (!partners) {
        continue;
      }
      for (const candidate of partners) {
        if (countRecentTile(candidate, 5) > 0) {
          continue;
        }
        const matchInfo = getAdjacentRecipeInfo(candidate, col, landingY, neighbor.value, nx, ny);
        if (matchInfo) {
          weighted.push(candidate);
          weighted.push(candidate);
          weighted.push(candidate);
        }
      }
    }
  }

  const diverse = getDiversityCandidates(weighted);
  return chooseRandom(diverse.length ? diverse : weighted);
}

function makeTile() {
  const strategic = getStrategicTile();
  const useStrategic = strategic && Math.random() < LEVELS[state.levelIndex].recipeChance;
  const next = useStrategic ? strategic : chooseRandom(getDiversityCandidates(tilePool).length ? getDiversityCandidates(tilePool) : tilePool);
  rememberTile(next);
  return next;
}

function rememberTile(tile) {
  state.lastTile = tile;
  state.recentTiles.push(tile);
  if (state.recentTiles.length > 16) {
    state.recentTiles.shift();
  }
}

function spawnTile(tile = state.nextTile) {
  const startX = Math.floor(COLS / 2) - 1;
  const active = {
    blocks: [{ x: startX, y: 0, value: tile }]
  };
  if (!canPlace(active.blocks)) {
    endGame();
    return;
  }
  state.active = active;
  state.lastPreview = state.currentGenerated;
  state.currentGenerated = tile;
  state.nextTile = makeTile();
  draw();
}

function canPlace(blocks) {
  return blocks.every((block) => block.x >= 0 && block.x < COLS && block.y >= 0 && block.y < ROWS && !state.board[block.y][block.x]);
}

function restartTimer() {
  stopTimer();
  state.timer = window.setInterval(tick, LEVELS[state.levelIndex].speed || TICK_MS);
}

function stopTimer() {
  if (state.timer) {
    window.clearInterval(state.timer);
    state.timer = 0;
  }
}

function tick() {
  if (!state.running || state.paused || state.gameOver) {
    return;
  }
  if (!moveActiveDown()) {
    lockActive();
  }
}

function moveActive(dx) {
  if (!canInteract()) {
    return;
  }
  const shifted = state.active.blocks.map((block) => ({ ...block, x: block.x + dx }));
  if (canPlace(shifted)) {
    state.active.blocks = shifted;
    draw();
  }
}

function moveActiveDown() {
  if (!state.active) {
    return false;
  }
  const shifted = state.active.blocks.map((block) => ({ ...block, y: block.y + 1 }));
  if (!canPlace(shifted)) {
    return false;
  }
  state.active.blocks = shifted;
  draw();
  return true;
}

function getLandingRow(col) {
  for (let row = 0; row < ROWS; row += 1) {
    if (state.board[row][col]) {
      return row - 1;
    }
  }
  return ROWS - 1;
}

function dropToBottom() {
  if (!canInteract()) {
    return false;
  }
  while (moveActiveDown()) {
    // keep dropping
  }
  lockActive();
  return true;
}

function swapActiveTile() {
  if (!canInteract()) {
    return;
  }
  const current = state.active.blocks[0];
  const candidates = tilePool.filter((tile) => tile !== current.value && tile !== state.nextTile && countRecentTile(tile, 4) === 0);
  const candidate = chooseRandom(candidates.length ? candidates : tilePool.filter((tile) => tile !== current.value));
  if (!candidate) {
    return;
  }
  rememberTile(candidate);
  current.value = candidate;
  updateTip(`换成“${candidate}”啦！`);
  draw();
}

function lockActive() {
  if (!state.active) {
    return;
  }
  const landedBlocks = state.active.blocks.map((block) => ({ ...block }));
  for (const block of landedBlocks) {
    state.board[block.y][block.x] = { value: block.value };
  }
  state.active = null;
  draw();
  if (resolveMatches({ auto: true, focusBlocks: landedBlocks })) {
    return;
  }
  updateTip("字块落稳了，继续挪动下一个积木来拼字！");
  spawnTile();
}

function acceptMatch() {
  if (!state.running || state.gameOver) {
    return;
  }
  if (!dropToBottom()) {
    updateTip("当前没有可操作的字块。");
  }
}

function lookupRecipeMatch(firstBlock, secondBlock, allowedStructures) {
  const matchInfo = recipeMap.get(`${firstBlock.value}|${secondBlock.value}`);
  if (!matchInfo || !allowedStructures.has(matchInfo.structure)) {
    return null;
  }
  return {
    a: firstBlock,
    b: secondBlock,
    result: matchInfo.result,
    structure: matchInfo.structure
  };
}

function lookupReversedHorizontalWrap(leftBlock, rightBlock) {
  if (leftBlock.value !== "辶") {
    return null;
  }
  const matchInfo = recipeMap.get(`${rightBlock.value}|${leftBlock.value}`);
  if (!matchInfo || !WRAP_STRUCTURES.has(matchInfo.structure)) {
    return null;
  }
  return {
    a: leftBlock,
    b: rightBlock,
    result: matchInfo.result,
    structure: matchInfo.structure
  };
}

function lookupHorizontalMatch(leftBlock, rightBlock) {
  return lookupRecipeMatch(leftBlock, rightBlock, HORIZONTAL_STRUCTURES) || lookupReversedHorizontalWrap(leftBlock, rightBlock);
}

function lookupVerticalMatch(topBlock, bottomBlock) {
  return lookupRecipeMatch(topBlock, bottomBlock, VERTICAL_STRUCTURES);
}

function getAdjacentRecipeInfo(firstValue, firstX, firstY, secondValue, secondX, secondY) {
  const dx = secondX - firstX;
  const dy = secondY - firstY;
  if (Math.abs(dx) + Math.abs(dy) !== 1) {
    return null;
  }
  const first = { x: firstX, y: firstY, value: firstValue };
  const second = { x: secondX, y: secondY, value: secondValue };

  if (dx !== 0) {
    const left = firstX < secondX ? first : second;
    const right = firstX < secondX ? second : first;
    return lookupHorizontalMatch(left, right);
  }

  const top = firstY < secondY ? first : second;
  const bottom = firstY < secondY ? second : first;
  return lookupVerticalMatch(top, bottom);
}

function findMatchesAround(blocks = []) {
  const matches = [];
  const used = new Set();
  const dirs = [
    { x: -1, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: -1 },
    { x: 0, y: 1 }
  ];

  for (const block of blocks) {
    const first = state.board[block.y]?.[block.x];
    if (!first) {
      continue;
    }
    const firstKey = `${block.x},${block.y}`;

    for (const dir of dirs) {
      const nx = block.x + dir.x;
      const ny = block.y + dir.y;
      const second = state.board[ny]?.[nx];
      if (!second) {
        continue;
      }
      const secondKey = `${nx},${ny}`;
      if (used.has(firstKey) || used.has(secondKey)) {
        continue;
      }
      const matchInfo = getAdjacentRecipeInfo(first.value, block.x, block.y, second.value, nx, ny);
      if (matchInfo) {
        matches.push(matchInfo);
        used.add(firstKey);
        used.add(secondKey);
        break;
      }
    }
  }

  return matches;
}

function findMatches() {
  const matches = [];
  const used = new Set();
  const dirs = [
    { x: 1, y: 0 },
    { x: 0, y: 1 }
  ];

  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const first = state.board[y][x];
      if (!first) {
        continue;
      }
      const firstKey = `${x},${y}`;

      for (const dir of dirs) {
        const nx = x + dir.x;
        const ny = y + dir.y;
        const second = state.board[ny]?.[nx];
        if (!second) {
          continue;
        }
        const secondKey = `${nx},${ny}`;
        if (used.has(firstKey) || used.has(secondKey)) {
          continue;
        }
        const matchInfo = getAdjacentRecipeInfo(first.value, x, y, second.value, nx, ny);
        if (matchInfo) {
          matches.push(matchInfo);
          used.add(firstKey);
          used.add(secondKey);
          break;
        }
      }
    }
  }

  return matches;
}

function resolveMatches(options = {}) {
  const { auto = false, focusBlocks = [] } = options;
  const matches = focusBlocks.length ? findMatchesAround(focusBlocks) : findMatches();
  if (!matches.length) {
    return false;
  }

  for (const match of matches) {
    state.board[match.a.y][match.a.x] = null;
    state.board[match.b.y][match.b.x] = null;
  }

  const gained = matches.length;
  state.score += gained;
  state.levelScore += gained;
  updateScore();
  const first = matches[0];
  updateStatus(getProgressStatus());
  updateTip(`成功组成“${first.result}”字，${first.structure}结构！`, true);
  showResultBadge(first);
  draw();

  window.setTimeout(() => {
    applyGravity();
    draw();
    if (resolveMatches({ auto, focusBlocks: [] })) {
      return;
    }
    if (checkLevelClear()) {
      return;
    }
    if (auto) {
      spawnTile();
    }
  }, 220);

  return true;
}

function checkLevelClear() {
  if (!state.running || state.gameOver || state.levelCompleted || state.levelScore < LEVEL_CLEAR_SCORE) {
    return false;
  }
  state.levelCompleted = true;
  stopTimer();
  updateStatus("闯关成功");
  updateTip(`${LEVELS[state.levelIndex].name}关闯关成功，获得星星奖励！`, true);
  window.setTimeout(() => {
    if (state.levelIndex < LEVELS.length - 1) {
      state.levelIndex += 1;
      state.levelScore = 0;
      state.levelCompleted = false;
      state.board = makeBoard();
      state.active = null;
      state.nextTile = makeTile();
      updateStatus(getProgressStatus());
      updateTip(`自动进入${LEVELS[state.levelIndex].name}关，加油！`);
      spawnTile();
      restartTimer();
      draw();
    } else {
      updateStatus("全部通关");
      updateTip("太棒了，三关全部挑战成功！");
      state.levelCompleted = false;
      restartTimer();
    }
  }, 1200);
  return true;
}

function applyGravity() {
  for (let x = 0; x < COLS; x += 1) {
    const stack = [];
    for (let y = ROWS - 1; y >= 0; y -= 1) {
      if (state.board[y][x]) {
        stack.push(state.board[y][x]);
      }
    }
    for (let y = ROWS - 1; y >= 0; y -= 1) {
      state.board[y][x] = stack[ROWS - 1 - y] ?? null;
    }
  }
}

function getHintCoords() {
  const hints = new Set();
  for (const match of findMatches()) {
    hints.add(`${match.a.x},${match.a.y}`);
    hints.add(`${match.b.x},${match.b.y}`);
  }
  return hints;
}

function findActiveMatches() {
  if (!state.active?.blocks?.length) {
    return [];
  }
  const matches = [];
  const dirs = [
    { x: -1, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: -1 },
    { x: 0, y: 1 }
  ];
  for (const block of state.active.blocks) {
    for (const dir of dirs) {
      const nx = block.x + dir.x;
      const ny = block.y + dir.y;
      const second = state.board[ny]?.[nx];
      if (!second) {
        continue;
      }
      const matchInfo = getAdjacentRecipeInfo(block.value, block.x, block.y, second.value, nx, ny);
      if (matchInfo) {
        matches.push(matchInfo);
      }
    }
  }
  return matches;
}

function getActiveHintCoords() {
  const hints = new Set();
  const activeMatches = findActiveMatches();
  for (const match of activeMatches) {
    hints.add(`${match.a.x},${match.a.y}`);
    hints.add(`${match.b.x},${match.b.y}`);
  }
  if (activeMatches.length && state.running && !state.paused && !state.gameOver) {
    const first = activeMatches[0];
    updateStatus("可消除");
    elements.floatingTip.textContent = `可以组成“${first.result}”字，${first.structure}结构，点击“快落”即可消除！`;
    elements.floatingTip.classList.remove("success");
  }
  return hints;
}

function draw() {
  const hints = getHintCoords();
  const activeHints = getActiveHintCoords();

  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const cell = cells[y * COLS + x];
      const fixedBlock = state.board[y][x];
      const activeBlock = state.active?.blocks.find((block) => block.x === x && block.y === y);
      const block = activeBlock || fixedBlock;
      cell.textContent = block ? block.value : "";
      cell.className = "cell";
      if (fixedBlock) {
        cell.classList.add("filled");
      }
      if (activeBlock) {
        cell.classList.add("active");
      }
      if (hints.has(`${x},${y}`)) {
        cell.classList.add("hint");
      }
      if (activeHints.has(`${x},${y}`)) {
        cell.classList.add("live-hint");
      }
    }
  }

  updateScore();
  updatePreview(elements.nextBox, state.nextTile);
  updatePreview(elements.holdBox, state.lastPreview);
}

function updatePreview(element, value) {
  element.textContent = value || "?";
  element.classList.toggle("empty", !value);
}

function updateScore() {
  elements.scoreValue.textContent = String(state.score);
}

function updateStatus(text) {
  elements.statusText.textContent = text;
}

function updateTip(message, success = false) {
  elements.floatingTip.textContent = message;
  elements.floatingTip.classList.toggle("success", success);
}

function showResultBadge(match) {
  elements.resultGlyph.textContent = match.result;
  elements.resultText.textContent = `成功组成${match.result}，${match.structure}结构`;
  elements.resultBadge.classList.remove("hidden");
  window.setTimeout(() => {
    elements.resultBadge.classList.add("hidden");
  }, 900);
}

function endGame() {
  state.running = false;
  state.gameOver = true;
  state.active = null;
  stopTimer();
  updateStatus("结束");
  updateTip(`游戏结束！${state.playerName} 得到 ${state.score} 分。`);
  saveRank();
  renderRanks();
}

function canInteract() {
  return Boolean(state.running && !state.paused && !state.gameOver && state.active);
}

function handleKeys(event) {
  if (!elements.nameDialog.classList.contains("hidden")) {
    return;
  }
  const keyMap = {
    ArrowLeft: () => moveActive(-1),
    ArrowRight: () => moveActive(1),
    ArrowDown: dropToBottom,
    " ": togglePause,
    Shift: swapActiveTile,
    Enter: acceptMatch
  };
  const action = keyMap[event.key];
  if (action) {
    event.preventDefault();
    action();
  }
}

function openLeaderboard() {
  renderRanks();
  elements.leaderboardModal.classList.remove("hidden");
}

function closeLeaderboard() {
  elements.leaderboardModal.classList.add("hidden");
}

function openAbout() {
  elements.aboutModal.classList.remove("hidden");
}

function closeAbout() {
  elements.aboutModal.classList.add("hidden");
}

function clearRanks() {
  state.ranks = [];
  saveRanks();
  renderRanks();
}

function loadRanks() {
  try {
    const raw = localStorage.getItem(RANK_KEY);
    const ranks = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(ranks)) {
      return [];
    }
    return ranks
      .filter((item) => item && typeof item.name === "string" && Number.isFinite(Number(item.score)))
      .map((item) => ({
        name: item.name.slice(0, 10) || "小书童",
        score: Number(item.score),
        date: item.date || new Date().toLocaleDateString("zh-CN")
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, RANK_LIMIT);
  } catch {
    return [];
  }
}

function saveRanks() {
  try {
    localStorage.setItem(RANK_KEY, JSON.stringify(state.ranks));
  } catch {
    // ignore
  }
}

function saveRank() {
  state.ranks.push({
    name: state.playerName,
    score: state.score,
    date: new Date().toLocaleDateString("zh-CN")
  });
  state.ranks.sort((a, b) => b.score - a.score);
  state.ranks = state.ranks.slice(0, RANK_LIMIT);
  saveRanks();
}

function renderRanks() {
  elements.rankList.innerHTML = "";
  const topRank = state.ranks[0];
  elements.bestScoreValue.textContent = topRank ? String(topRank.score) : "0";
  elements.bestPlayerValue.textContent = topRank ? topRank.name : "暂无";
  if (!state.ranks.length) {
    const item = document.createElement("li");
    item.className = "rank-item";
    item.innerHTML = '<span class="rank-rank">-</span><span class="rank-name">暂无</span><strong class="rank-score">0 分</strong><span class="rank-date">先玩一局吧</span>';
    elements.rankList.append(item);
    return;
  }
  for (const [index, rank] of state.ranks.entries()) {
    const item = document.createElement("li");
    item.className = "rank-item";
    const rankNo = document.createElement("span");
    const name = document.createElement("span");
    const score = document.createElement("strong");
    const date = document.createElement("span");
    rankNo.textContent = String(index + 1);
    rankNo.className = "rank-rank";
    name.textContent = rank.name;
    name.className = "rank-name";
    score.textContent = `${rank.score} 分`;
    score.className = "rank-score";
    date.textContent = rank.date;
    date.className = "rank-date";
    item.append(rankNo, name, score, date);
    elements.rankList.append(item);
  }
}

function createAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    return null;
  }
  const context = new AudioContext();
  const master = context.createGain();
  const music = context.createGain();
  const sfx = context.createGain();
  master.gain.value = 0.7;
  music.gain.value = 0;
  sfx.gain.value = 0.85;
  music.connect(master);
  sfx.connect(master);
  master.connect(context.destination);
  return {
    context,
    master,
    music,
    sfx,
    musicTimer: 0,
    beat: 0
  };
}

const MUSIC_THEME = {
  tempo: 620,
  melody: [523.25, 659.25, 783.99, 659.25, 698.46, 783.99, 880, 783.99],
  harmony: [392, 440, 493.88, 440, 392, 349.23, 392, 440]
};

function unlockAudio() {
  if (!state.audio) {
    state.audio = createAudio();
  }
  if (state.audio?.context.state === "suspended") {
    state.audio.context.resume();
  }
}

function toggleMusic() {
  unlockAudio();
  if (!state.audio) {
    return;
  }
  state.musicOn = !state.musicOn;
  elements.musicBtn.setAttribute("aria-pressed", String(state.musicOn));
  elements.musicBtn.lastElementChild.textContent = state.musicOn ? "关闭音效" : "启动音效";
  if (state.musicOn) {
    startMusic();
    updateTip("背景音效已开启。");
  } else {
    stopMusic();
    updateTip("背景音效已关闭。");
  }
}

function startMusic() {
  if (!state.audio || state.audio.musicTimer) {
    return;
  }
  state.audio.music.gain.setTargetAtTime(0.42, state.audio.context.currentTime, 0.08);
  state.audio.musicTimer = window.setInterval(playMusicBeat, MUSIC_THEME.tempo);
}

function stopMusic() {
  if (!state.audio) {
    return;
  }
  state.audio.music.gain.setTargetAtTime(0, state.audio.context.currentTime, 0.08);
  window.clearInterval(state.audio.musicTimer);
  state.audio.musicTimer = 0;
}

function playMusicBeat() {
  if (!state.audio || !state.musicOn) {
    return;
  }
  const note = MUSIC_THEME.melody[state.audio.beat % MUSIC_THEME.melody.length];
  const chord = MUSIC_THEME.harmony[state.audio.beat % MUSIC_THEME.harmony.length];
  state.audio.beat += 1;
  tone(note, 0.34, "sine", state.audio.music, 0.24);
  tone(chord, 0.52, "triangle", state.audio.music, 0.14, 0.08);
}

function tone(frequency, duration, type = "sine", destination = state.audio?.sfx, volume = 0.5, delay = 0) {
  if (!state.audio || !destination) {
    return;
  }
  const { context } = state.audio;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = 0;
  osc.connect(gain);
  gain.connect(destination);
  const start = context.currentTime + delay;
  const end = start + duration;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.linearRampToValueAtTime(0, end);
  osc.start(start);
  osc.stop(end + 0.02);
}

boot();
