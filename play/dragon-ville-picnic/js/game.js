/**
 * Dragon Ville Picnic — hatch, mind-move, shoo, portal home.
 * Pose crops are measured off the crayon sheets so labels and neighbors stay out.
 */
const WORLD = { w: 1280, h: 720 };

const FEET = { hatch: 568, park: 640, socket: 662, home: 408 };

function feetY(place = state.place) {
  return FEET[place] || 640;
}

const PLACES = {
  hatch: { name: "Hatch field", bg: "hatch" },
  park: { name: "Picnic tree park", bg: "park" },
  socket: { name: "Socket space", bg: "socket" },
  home: { name: "Campsite home", bg: "home" },
};

const CAST = {
  princess: {
    src: "assets/characters/undercover-princess.png",
    label: "Princess",
    h: 156,
    stand: [0.205, 0.295, 0.115, 0.3],
    sit: [0.345, 0.295, 0.155, 0.32],
    wand: [0.505, 0.295, 0.145, 0.3],
  },
  purple: {
    src: "assets/characters/purple-fox-dragon.png",
    label: "Fox",
    h: 124,
    stand: [0.255, 0.23, 0.185, 0.44],
    sit: [0.48, 0.27, 0.24, 0.4],
  },
  pink: {
    src: "assets/characters/pink-bunny-dragon.png",
    label: "Bunny",
    h: 124,
    stand: [0.3, 0.24, 0.18, 0.45],
    sit: [0.72, 0.27, 0.24, 0.44],
  },
  yellow: {
    src: "assets/characters/yellow-lightning-dragon.png",
    label: "Lightning",
    h: 124,
    stand: [0.25, 0.21, 0.24, 0.46],
    sit: [0.78, 0.25, 0.2, 0.43],
  },
  blue: {
    src: "assets/characters/blue-princess-dragon.png",
    label: "Blue princess",
    h: 124,
    stand: [0.18, 0.3, 0.13, 0.33],
    sit: [0.545, 0.3, 0.11, 0.33],
  },
};

const CAST_IDS = Object.keys(CAST);

const BIRD_SRC = "assets/characters/bird.png";
const BIRD_EMPTY = [0.6, 0.15, 0.16, 0.21];
const BIRD_GIFT = [0.55, 0.5, 0.34, 0.3];

const BACKGROUNDS = {
  hatch: "assets/backgrounds/hatch-field.png",
  park: "assets/backgrounds/picnic-tree.png",
  socket: "assets/backgrounds/socket-space.png",
  home: "assets/backgrounds/campsite.png",
};

const PROPS = {
  egg: "assets/elements/dragon-egg.png",
  picnic: "assets/elements/picnic.png",
  gift: "assets/elements/gift.png",
  cake: "assets/elements/cake.png",
  fries: "assets/elements/fries.png",
  tray: "assets/elements/tray.png",
  portal: "assets/elements/portal.png",
};

const BLANKET = { x: 640, y: 655 };
const PORTAL = { x: 1210, y: 640 };

const stage = document.getElementById("stage");
const ctx = stage.getContext("2d");
const placeNameEl = document.getElementById("place-name");
const crumbsEl = document.getElementById("crumbs");
const screenPickEl = document.getElementById("screen-pick");
const rosterEl = document.getElementById("roster");
const btnWalkEl = document.getElementById("btn-walk");
const loadingEl = document.getElementById("loading");
const finishEl = document.getElementById("finish");
const finishLineEl = document.getElementById("finish-line");
const restartBtn = document.getElementById("restart-btn");
const touchEl = document.getElementById("touch");
const stickEl = document.getElementById("stick");
const stickKnobEl = document.getElementById("stick-knob");
const actionBtn = document.getElementById("action-btn");
const shooBtn = document.getElementById("shoo-btn");
const swapBtn = document.getElementById("swap-btn");
const goalWalkerEl = document.getElementById("goal-walker");
const goalEggsEl = document.getElementById("goal-eggs");
const goalFoodEl = document.getElementById("goal-food");
const goalGiftEl = document.getElementById("goal-gift");
const bannerEl = document.getElementById("banner");
const hintEl = document.getElementById("hint");

const keys = { w: false, a: false, s: false, d: false };
const analog = { x: 0, y: 0 };
const sprites = {};
const backgrounds = {};
const imageCache = new Map();

let bannerT = 0;

function fresh() {
  return {
    phase: "cast",
    castIndex: 0,
    walkerId: null,
    originId: null,
    where: {},
    place: "hatch",
    won: false,
    stoleOnce: false,
    t: 0,
    travelLock: 0,
    moving: false,
    carry: null,
    player: { x: 110, y: 568, facing: 1 },
    bird: { x: 660, y: 150, vx: 150, mode: "perch", hasGift: false, shoo: 0, calm: 0 },
    eggs: [
      { id: "purple", x: 266, markY: 371, rx: 78, ry: 100, hatched: false, born: 0 },
      { id: "pink", x: 524, markY: 372, rx: 78, ry: 98, hatched: false, born: 0 },
      { id: "yellow", x: 741, markY: 385, rx: 64, ry: 82, hatched: false, born: 0 },
      { id: "blue", x: 894, markY: 392, rx: 58, ry: 74, hatched: false, born: 0 },
    ],
    food: [
      { id: "gift", x: 860, y: 640, onBlanket: false, gift: true, homeX: 860, homeY: 640 },
      { id: "cake", x: 990, y: 640, onBlanket: false, gift: false, homeX: 990, homeY: 640 },
      { id: "fries", x: 1120, y: 640, onBlanket: false, gift: false, homeX: 1120, homeY: 640 },
      { id: "tray", x: 1230, y: 640, onBlanket: false, gift: false, homeX: 1230, homeY: 640 },
    ],
  };
}

let state = fresh();

function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(src));
        img.src = src;
      })
    );
  }
  return imageCache.get(src);
}

function floodClear(data, w, h) {
  const seen = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let sp = 0;
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (seen[i]) return;
    seen[i] = 1;
    stack[sp++] = i;
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (sp) {
    const i = stack[--sp];
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const lum = (r + g + b) / 3;
    if (Math.max(r, g, b) - Math.min(r, g, b) >= 28 || lum <= 130) continue;
    data[p + 3] = 0;
    const x = i % w;
    const y = (i / w) | 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
}

function cutSprite(img, box, liftLines) {
  const [nx, ny, nw, nh] = box;
  const sx = Math.floor(img.width * nx);
  const sy = Math.floor(img.height * ny);
  const sw = Math.max(1, Math.floor(img.width * nw));
  const sh = Math.max(1, Math.floor(img.height * nh));
  const c = document.createElement("canvas");
  c.width = sw;
  c.height = sh;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const image = g.getImageData(0, 0, sw, sh);
  const d = image.data;
  if (liftLines) {
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const gch = d[i + 1];
      const b = d[i + 2];
      const lum = (r + gch + b) / 3;
      if (Math.max(r, gch, b) - Math.min(r, gch, b) < 28 && lum < 222 && lum > 80) {
        d[i] = 232;
        d[i + 1] = 230;
        d[i + 2] = 226;
      }
    }
  }
  floodClear(d, sw, sh);
  g.putImageData(image, 0, 0);

  let minX = sw;
  let minY = sh;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return c;
  const out = document.createElement("canvas");
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  out.getContext("2d").drawImage(c, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function eggCount() {
  return state.eggs.filter((e) => e.hatched).length;
}

function plainFood() {
  return state.food.filter((f) => !f.gift);
}

function giftItem() {
  return state.food.find((f) => f.gift);
}

function foodOnBlanket() {
  return plainFood().filter((f) => f.onBlanket).length;
}

function spotFor(id) {
  if (!state.where[id]) {
    const egg = state.eggs.find((e) => e.id === id);
    state.where[id] = {
      x: egg ? egg.x : state.player.x,
      y: feetY(),
    };
  }
  return state.where[id];
}

function followerIds() {
  const ids = [];
  if (state.originId && state.walkerId !== state.originId) ids.push(state.originId);
  for (const egg of state.eggs) {
    if (egg.hatched && egg.id !== state.walkerId && !ids.includes(egg.id)) ids.push(egg.id);
  }
  return ids;
}

function picnicReady() {
  const gift = giftItem();
  return eggCount() >= 4 && foodOnBlanket() >= 3 && gift.onBlanket && !state.bird.hasGift;
}

function banner(text) {
  bannerEl.textContent = text;
  bannerEl.hidden = false;
  bannerT = 1.5;
}

function setHint(text) {
  if (!text || state.phase !== "play") {
    hintEl.hidden = true;
    return;
  }
  hintEl.hidden = false;
  if (hintEl.textContent !== text) hintEl.textContent = text;
}

function refreshGoals() {
  if (state.phase === "cast") {
    goalWalkerEl.textContent = CAST[CAST_IDS[state.castIndex]].label;
    goalWalkerEl.classList.remove("done");
    goalEggsEl.textContent = "Eggs 0/4";
    goalFoodEl.textContent = "Food 0/3";
    goalGiftEl.textContent = "Gift loose";
    goalEggsEl.classList.remove("done");
    goalFoodEl.classList.remove("done");
    goalGiftEl.classList.remove("done", "alert");
    return;
  }
  const eggs = eggCount();
  const food = foodOnBlanket();
  const gift = giftItem();
  goalWalkerEl.textContent = CAST[state.walkerId].label;
  goalWalkerEl.classList.add("done");
  goalEggsEl.textContent = `Eggs ${eggs}/4`;
  goalFoodEl.textContent = `Food ${food}/3`;
  goalEggsEl.classList.toggle("done", eggs >= 4);
  goalFoodEl.classList.toggle("done", food >= 3);
  goalGiftEl.classList.remove("done", "alert");
  if (state.bird.hasGift) {
    goalGiftEl.textContent = "Bird has gift!";
    goalGiftEl.classList.add("alert");
  } else if (gift.onBlanket) {
    goalGiftEl.textContent = "Gift packed";
    goalGiftEl.classList.add("done");
  } else {
    goalGiftEl.textContent = "Gift loose";
  }
}

function refreshCrumbs() {
  crumbsEl.querySelectorAll("[data-place]").forEach((el) => {
    const place = el.dataset.place;
    const locked = (place === "socket" && !picnicReady() && state.place !== "socket" && state.place !== "home") || (place === "home" && !state.won);
    el.classList.toggle("locked", locked);
    el.setAttribute("aria-current", el.dataset.place === state.place ? "true" : "false");
  });
}

function currentHint() {
  const gift = giftItem();
  if (state.place === "hatch") {
    return eggCount() < 4 ? "Walk right, into each egg on the hill." : "The park is to the right.";
  }
  if (state.place === "park") {
    if (eggCount() < 4) return "The eggs are to the left.";
    if (state.bird.hasGift || state.bird.mode === "dive" || state.bird.mode === "flee") {
      return "Space or F — shoo the bird!";
    }
    if (state.carry) return "Carry it onto the blanket.";
    if (foodOnBlanket() < 3 || !gift.onBlanket) return "E or Space lifts food. Mind-move it to the blanket.";
    if (picnicReady()) return "Walk into the portal.";
    return "Fetch the gift.";
  }
  if (state.place === "socket") return "Walk into the rainbow door.";
  return "";
}

function enterPlace(id, x, y, facing) {
  state.place = id;
  state.player.x = x;
  state.player.y = feetY(id);
  state.player.facing = facing;
  state.travelLock = 0.55;
  followerIds().forEach((id, i) => {
    const spot = spotFor(id);
    spot.x = Math.max(72, Math.min(WORLD.w - 72, x - facing * (88 + i * 76)));
    spot.y = feetY();
  });
  placeNameEl.textContent = PLACES[id].name;
  if (id === "home") {
    state.won = true;
    state.phase = "end";
    state.moving = false;
    state.carry = null;
    finishLineEl.textContent = state.stoleOnce
      ? "The bird flew off with the gift once. You brought it back. No theft!"
      : "Eggs hatched. Picnic packed. Everyone sits. No theft!";
    finishEl.hidden = false;
    hintEl.hidden = true;
  }
  refreshCrumbs();
}

function tryTravel() {
  if (state.travelLock > 0) return;
  const { x, y } = state.player;
  if (state.place === "hatch" && x > WORLD.w - 70) {
    enterPlace("park", 420, y, 1);
    return;
  }
  if (state.place === "park" && x < 70) {
    enterPlace("hatch", 980, y, -1);
    return;
  }
  if (state.place === "park" && picnicReady() && dist(x, y, PORTAL.x, PORTAL.y) < 90) {
    enterPlace("socket", 1020, 600, -1);
    banner("Socket space");
    return;
  }
  if (state.place === "socket" && x < 300) enterPlace("home", 640, 400, 1);
}

function hatchEgg(egg) {
  if (!egg || egg.hatched) return;
  egg.hatched = true;
  egg.born = state.t;
  if (egg.id !== state.walkerId) state.where[egg.id] = { x: egg.x, y: feetY() };
  banner(egg.id === state.walkerId ? "That's you!" : `${CAST[egg.id].label}!`);
  if (eggCount() === 4) state.bird.calm = 2.2;
  refreshGoals();
}

function nearestEgg(maxDx) {
  let best = null;
  let bestD = maxDx;
  for (const egg of state.eggs) {
    if (egg.hatched) continue;
    const d = Math.abs(state.player.x - egg.x);
    if (d < bestD) {
      bestD = d;
      best = egg;
    }
  }
  return best;
}

function placeFood(item) {
  const slots = {
    cake: { x: 580, y: 600 },
    fries: { x: 710, y: 615 },
    tray: { x: 640, y: 640 },
    gift: { x: 640, y: 540 },
  };
  const slot = slots[item.id];
  item.x = slot.x;
  item.y = slot.y;
  item.onBlanket = true;
  state.carry = null;
  if (picnicReady()) banner("PICNIC!");
  else banner(item.gift ? "Gift!" : "Mind move!");
  refreshGoals();
}

function act() {
  if (state.phase !== "play") return;
  if (state.place === "hatch") {
    const egg = nearestEgg(120);
    if (egg) {
      hatchEgg(egg);
      return;
    }
  }
  if (state.place !== "park") return;
  if (state.carry) {
    if (dist(state.player.x, state.player.y, BLANKET.x, BLANKET.y) < 170) placeFood(state.carry);
    else {
      state.carry.x = state.player.x + state.player.facing * 36;
      state.carry.y = feetY();
      state.carry.onBlanket = false;
      state.carry = null;
      banner("Set down.");
    }
    return;
  }
  let best = null;
  let bestD = 100;
  for (const item of state.food) {
    if (item.onBlanket) continue;
    if (item.gift && state.bird.hasGift) continue;
    const d = dist(state.player.x, state.player.y, item.x, item.y);
    if (d < bestD) {
      bestD = d;
      best = item;
    }
  }
  if (!best) return;
  best.onBlanket = false;
  state.carry = best;
  banner("Mind move!");
}

function nearBird() {
  return state.place === "park" && Math.abs(state.player.x - state.bird.x) < 230;
}

function birdThreatNear() {
  return nearBird() && (state.bird.mode === "dive" || state.bird.mode === "flee" || state.bird.hasGift);
}

function onAction() {
  if (birdThreatNear()) shooBird();
  else act();
}

function shooBird() {
  if (state.phase !== "play" || state.place !== "park") return;
  const bird = state.bird;
  if (!nearBird()) return;
  const gift = giftItem();
  if (bird.hasGift && gift) {
    gift.x = Math.max(120, Math.min(1160, bird.x));
    gift.y = feetY();
    gift.onBlanket = false;
    bird.hasGift = false;
    banner("No theft!");
  } else {
    banner("Shoo!");
  }
  bird.mode = "fly";
  bird.vx = bird.x < state.player.x ? -280 : 280;
  bird.y = 170;
  bird.shoo = 1.5;
  refreshGoals();
}

function swapWalker() {
  if (state.phase !== "play" || !state.originId) return;
  const order = [state.originId];
  for (const egg of state.eggs) {
    if (egg.hatched && egg.id !== state.originId) order.push(egg.id);
  }
  if (order.length < 2) return;
  const next = order[(order.indexOf(state.walkerId) + 1) % order.length];
  state.where[state.walkerId] = { x: state.player.x, y: state.player.y };
  const spot = spotFor(next);
  state.player.x = spot.x;
  state.player.y = spot.y;
  delete state.where[next];
  state.walkerId = next;
  banner(CAST[next].label);
  refreshGoals();
}

function updateBird(dt) {
  if (state.place !== "park" || state.phase !== "play") return;
  const bird = state.bird;
  const gift = giftItem();
  if (eggCount() < 4) {
    bird.mode = "perch";
    bird.x += (660 - bird.x) * Math.min(1, dt * 2);
    bird.y += (150 - bird.y) * Math.min(1, dt * 2);
    return;
  }
  if (bird.mode === "perch") {
    bird.mode = "fly";
    bird.calm = Math.max(bird.calm, 1.4);
  }
  if (bird.shoo > 0) bird.shoo -= dt;
  if (bird.mode === "fly") {
    bird.x += bird.vx * dt;
    bird.y = 170 + Math.sin(state.t * 3) * 18;
    if (bird.x < 90 || bird.x > 1190) bird.vx *= -1;
    if (bird.calm > 0) bird.calm -= dt;
    const carried = state.carry && state.carry.gift;
    const canSteal = gift && !carried && !state.stoleOnce && bird.shoo <= 0 && bird.calm <= 0 && !bird.hasGift;
    if (canSteal && Math.abs(bird.x - gift.x) < 54) bird.mode = "dive";
  } else if (bird.mode === "dive" && gift) {
    bird.x += (gift.x - bird.x) * Math.min(1, dt * 4.2);
    bird.y += (gift.y - 36 - bird.y) * Math.min(1, dt * 4.2);
    if (state.carry === gift) {
      bird.mode = "fly";
      bird.y = 180;
    } else if (dist(bird.x, bird.y, gift.x, gift.y - 20) < 42) {
      bird.hasGift = true;
      gift.onBlanket = false;
      bird.mode = "flee";
      bird.vx = bird.x < WORLD.w / 2 ? -300 : 300;
      banner("Gift!");
      refreshGoals();
    }
  } else if (bird.mode === "flee") {
    bird.x += bird.vx * dt;
    bird.y += (250 - bird.y) * Math.min(1, dt * 3);
    if (gift && bird.hasGift) {
      gift.x = bird.x;
      gift.y = bird.y + 46;
    }
    if (bird.x < -50 || bird.x > WORLD.w + 50) {
      state.stoleOnce = true;
      bird.hasGift = false;
      if (gift) {
        gift.x = bird.vx < 0 ? 140 : 1140;
        gift.y = feetY();
        gift.onBlanket = false;
      }
      bird.mode = "fly";
      bird.x = bird.vx < 0 ? 1080 : 180;
      bird.y = 180;
      bird.vx = bird.x > 640 ? -160 : 160;
      banner("Fetch the gift!");
      refreshGoals();
    }
  }
}

function updatePals(dt) {
  const ground = feetY();
  followerIds().forEach((id, i) => {
    const spot = spotFor(id);
    const tx = Math.max(72, Math.min(WORLD.w - 72, state.player.x - state.player.facing * (88 + i * 76)));
    const k = Math.min(1, dt * 6);
    spot.x += (tx - spot.x) * k;
    spot.y = ground;
  });
}

function updateCarry() {
  if (!state.carry) return;
  const lift = 118 + Math.sin(state.t * 6) * 6;
  state.carry.x = state.player.x + state.player.facing * 8;
  state.carry.y = state.player.y - lift;
}

function updatePlayer(dt) {
  if (state.phase !== "play") return;
  let mx = 0;
  if (keys.a) mx -= 1;
  if (keys.d) mx += 1;
  mx += analog.x;
  mx = Math.max(-1, Math.min(1, mx));
  state.moving = Math.abs(mx) > 0.08;
  if (state.moving) {
    state.player.x += mx * 270 * dt;
    if (mx > 0.12) state.player.facing = 1;
    if (mx < -0.12) state.player.facing = -1;
  }
  state.player.x = Math.max(48, Math.min(WORLD.w - 48, state.player.x));
  state.player.y = feetY();
  if (state.place === "hatch") {
    const egg = nearestEgg(62);
    if (egg) hatchEgg(egg);
  }
  tryTravel();
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  stage.width = Math.floor(window.innerWidth * dpr);
  stage.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function view() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.max(vw / WORLD.w, vh / WORLD.h);
  const dw = WORLD.w * scale;
  const dh = WORLD.h * scale;
  return { ox: (vw - dw) / 2, oy: (vh - dh) / 2, scale };
}

function worldToScreen(wx, wy) {
  const v = view();
  return { x: v.ox + wx * v.scale, y: v.oy + wy * v.scale, scale: v.scale };
}

function drawBackground() {
  const bg = backgrounds[PLACES[state.place].bg];
  if (!bg) return;
  const v = view();
  ctx.drawImage(bg, v.ox, v.oy, WORLD.w * v.scale, WORLD.h * v.scale);
}

function drawSprite(canvas, x, y, height, flip = false) {
  if (!canvas) return;
  const w = height * (canvas.width / canvas.height);
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(canvas, -w / 2, -height, w, height);
  ctx.restore();
}

function drawShadow(wx, wy, radius) {
  const p = worldToScreen(wx, wy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, 0.38);
  ctx.fillStyle = "rgba(42, 34, 28, 0.2)";
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * p.scale, radius * p.scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawActor(canvas, wx, wy, height, flip = false) {
  const bob = state.moving ? Math.sin(state.t * 12 + wx * 0.01) * 5 : 0;
  drawShadow(wx, wy, height * 0.28);
  const p = worldToScreen(wx, wy - bob);
  drawSprite(canvas, p.x, p.y, height * p.scale, flip);
}

function walkerSprite() {
  if (state.walkerId === "princess" && state.carry) return sprites.wand;
  return sprites[`stand-${state.walkerId}`];
}

function renderPlay() {
  drawBackground();
  if (state.phase === "cast") return;

  const queue = [];
  const add = (y, fn) => queue.push({ y, fn });

  if (state.place === "park") {
      add(BLANKET.y - 40, () => {
      const p = worldToScreen(BLANKET.x, BLANKET.y);
      drawSprite(sprites.picnic, p.x, p.y, 170 * p.scale, false);
    });
    if (picnicReady()) {
      const pulse = 1 + Math.sin(state.t * 4) * 0.04;
      add(PORTAL.y, () => {
        drawShadow(PORTAL.x, PORTAL.y, 50);
        const p = worldToScreen(PORTAL.x, PORTAL.y);
        drawSprite(sprites.portal, p.x, p.y, 210 * pulse * p.scale, false);
      });
    }
    for (const item of state.food) {
      if (item === state.carry) continue;
      if (item.gift && state.bird.hasGift) continue;
      const bob = item.onBlanket || state.carry === item ? 0 : Math.sin(state.t * 2.4 + item.x) * 4;
      add(item.y, () => {
        drawShadow(item.x, item.y, item.gift ? 22 : 18);
        const p = worldToScreen(item.x, item.y - bob);
        drawSprite(sprites[item.id], p.x, p.y, (item.gift ? 78 : 70) * p.scale, false);
      });
    }
    add(state.bird.y + 70, () => {
      const spr = state.bird.hasGift ? sprites.birdGift : sprites.bird;
      const flip = state.bird.vx > 0;
      drawShadow(state.bird.x, feetY(), state.bird.hasGift ? 34 : 18);
      if (state.bird.hasGift || state.bird.mode === "dive" || state.bird.mode === "flee") {
        const mark = worldToScreen(state.bird.x, feetY());
        ctx.save();
        ctx.strokeStyle = "rgba(212, 91, 122, 0.9)";
        ctx.lineWidth = 3 * mark.scale;
        ctx.beginPath();
        ctx.ellipse(mark.x, mark.y, 28 * mark.scale, 10 * mark.scale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const p = worldToScreen(state.bird.x, state.bird.y + 70);
      drawSprite(spr, p.x, p.y, 96 * p.scale, flip);
    });
  }

  if (state.place === "hatch") {
    for (const egg of state.eggs) {
      if (egg.hatched) continue;
      add(egg.markY, () => {
        const p = worldToScreen(egg.x, egg.markY);
        const pulse = 1 + Math.sin(state.t * 4 + egg.x) * 0.05;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.strokeStyle = "rgba(212, 91, 122, 0.9)";
        ctx.lineWidth = 3 * p.scale;
        ctx.beginPath();
        ctx.ellipse(0, 0, egg.rx * pulse * p.scale, egg.ry * pulse * p.scale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }
  }

  if (state.place !== "home") {
    for (const id of followerIds()) {
      const spot = state.where[id];
      const egg = state.eggs.find((e) => e.id === id);
      const age = egg ? state.t - egg.born : 1;
      const pop = age < 0.35 ? 0.3 + 0.7 * (age / 0.35) : 1;
      add(spot.y, () => drawActor(sprites[`stand-${id}`], spot.x, spot.y, CAST[id].h * pop, state.player.facing < 0));
    }
    add(state.player.y, () => {
      drawActor(walkerSprite(), state.player.x, state.player.y, CAST[state.walkerId].h, state.player.facing < 0);
    });
  }

  queue.sort((a, b) => a.y - b.y);
  for (const item of queue) item.fn();

  if (state.carry && state.place !== "home") {
    const p = worldToScreen(state.carry.x, state.carry.y);
    drawSprite(sprites[state.carry.id], p.x, p.y, (state.carry.gift ? 78 : 70) * p.scale, false);
  }
}

function renderEnd() {
  backgrounds.home && drawBackground();
  const ids = [state.originId];
  for (const egg of state.eggs) {
    if (egg.hatched && egg.id !== state.originId) ids.push(egg.id);
  }
  const seats = [140, 250, 360, 470, 580];
  ids.forEach((id, i) => {
    drawActor(sprites[`sit-${id}`], seats[i] || 140 + i * 110, 388, 112, false);
  });
}

function render() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  if (state.phase === "end") renderEnd();
  else renderPlay();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.t += dt;
  if (state.travelLock > 0) state.travelLock -= dt;
  if (bannerT > 0) {
    bannerT -= dt;
    if (bannerT <= 0) bannerEl.hidden = true;
  }
  if (state.phase === "play") {
    updatePlayer(dt);
    updatePals(dt);
    updateCarry();
    updateBird(dt);
    setHint(currentHint());
    refreshCrumbs();
  }
  render();
  requestAnimationFrame(frame);
}

function refreshRoster() {
  const active = CAST_IDS[state.castIndex];
  rosterEl.querySelectorAll(".card").forEach((card) => {
    card.classList.toggle("picked", card.dataset.id === active);
  });
}

function buildRoster() {
  rosterEl.replaceChildren();
  CAST_IDS.forEach((id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card";
    b.dataset.id = id;
    const img = document.createElement("img");
    img.src = sprites[`stand-${id}`].toDataURL();
    img.alt = "";
    const name = document.createElement("span");
    name.className = "who";
    name.textContent = CAST[id].label;
    b.append(img, name);
    b.addEventListener("click", () => {
      if (state.phase !== "cast") return;
      state.castIndex = CAST_IDS.indexOf(id);
      refreshGoals();
      refreshRoster();
    });
    rosterEl.appendChild(b);
  });
  refreshRoster();
}

function confirmWalker() {
  if (state.phase !== "cast") return;
  state.originId = CAST_IDS[state.castIndex];
  state.walkerId = state.originId;
  state.where = {};
  state.phase = "play";
  screenPickEl.classList.add("hidden");
  enterPlace("hatch", 110, 568, 1);
  refreshGoals();
  setHint(currentHint());
}

function resetGame() {
  state = fresh();
  finishEl.hidden = true;
  bannerEl.hidden = true;
  hintEl.hidden = true;
  screenPickEl.classList.remove("hidden");
  placeNameEl.textContent = PLACES.hatch.name;
  refreshGoals();
  refreshRoster();
  refreshCrumbs();
}

function stepCast(dir) {
  state.castIndex = (state.castIndex + dir + CAST_IDS.length) % CAST_IDS.length;
  refreshGoals();
  refreshRoster();
}

async function boot() {
  resize();
  window.addEventListener("resize", resize);

  const bgEntries = await Promise.all(
    Object.entries(BACKGROUNDS).map(async ([key, src]) => [key, await loadImage(src)])
  );
  bgEntries.forEach(([key, img]) => {
    backgrounds[key] = img;
  });

  await Promise.all(
    CAST_IDS.map(async (id) => {
      const spec = CAST[id];
      const img = await loadImage(spec.src);
      sprites[`stand-${id}`] = cutSprite(img, spec.stand, false);
      sprites[`sit-${id}`] = cutSprite(img, spec.sit, false);
      if (spec.wand) sprites.wand = cutSprite(img, spec.wand, false);
    })
  );

  const birdImg = await loadImage(BIRD_SRC);
  sprites.bird = cutSprite(birdImg, BIRD_EMPTY, true);
  sprites.birdGift = cutSprite(birdImg, BIRD_GIFT, true);

  await Promise.all(
    Object.entries(PROPS).map(async ([id, src]) => {
      sprites[id] = cutSprite(await loadImage(src), [0, 0, 1, 1], false);
    })
  );

  buildRoster();
  loadingEl.hidden = true;
  screenPickEl.classList.remove("hidden");
  if (window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0) {
    touchEl.hidden = false;
  }
  placeNameEl.textContent = PLACES.hatch.name;
  refreshGoals();
  refreshCrumbs();
  requestAnimationFrame(frame);
}

btnWalkEl.addEventListener("click", confirmWalker);
restartBtn.addEventListener("click", resetGame);

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k) || e.code === "Space") {
    e.preventDefault();
  }
  if (state.phase === "cast") {
    if (k === "arrowright" || k === "d") stepCast(1);
    if (k === "arrowleft" || k === "a") stepCast(-1);
    if ((k === "enter" || e.code === "Space" || k === "e") && !e.repeat) confirmWalker();
    return;
  }
  if (k === "w" || e.key === "ArrowUp") keys.w = true;
  if (k === "s" || e.key === "ArrowDown") keys.s = true;
  if (k === "a" || e.key === "ArrowLeft") keys.a = true;
  if (k === "d" || e.key === "ArrowRight") keys.d = true;
  if (e.repeat) return;
  if (k === "e") act();
  if (k === "f") shooBird();
  if (e.code === "Space") onAction();
  if (k === "q") swapWalker();
});

window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "w" || e.key === "ArrowUp") keys.w = false;
  if (k === "s" || e.key === "ArrowDown") keys.s = false;
  if (k === "a" || e.key === "ArrowLeft") keys.a = false;
  if (k === "d" || e.key === "ArrowRight") keys.d = false;
});

let stickId = null;

function stickMove(clientX, clientY) {
  const rect = stickEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const max = 42;
  const len = Math.hypot(dx, dy);
  if (len > max) {
    dx = (dx / len) * max;
    dy = (dy / len) * max;
  }
  stickKnobEl.style.transform = `translate(${dx}px, ${dy}px)`;
  analog.x = dx / max;
  analog.y = dy / max;
}

stickEl.addEventListener("pointerdown", (e) => {
  stickId = e.pointerId;
  stickEl.setPointerCapture(stickId);
  stickMove(e.clientX, e.clientY);
});
stickEl.addEventListener("pointermove", (e) => {
  if (e.pointerId !== stickId) return;
  stickMove(e.clientX, e.clientY);
});
function releaseStick(e) {
  if (e.pointerId !== stickId) return;
  stickId = null;
  analog.x = 0;
  analog.y = 0;
  stickKnobEl.style.transform = "";
}
stickEl.addEventListener("pointerup", releaseStick);
stickEl.addEventListener("pointercancel", releaseStick);

actionBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (state.phase === "cast") confirmWalker();
  else onAction();
});
shooBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  shooBird();
});
swapBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (state.phase === "cast") stepCast(1);
  else swapWalker();
});

boot().catch((err) => {
  loadingEl.textContent = "Could not load picnic art.";
  console.error(err);
});
