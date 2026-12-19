/**
 * Queen Team-Up — polished lily-pad pond jumper.
 * Pick three friends, hop the pond, join the mermaid, beat Gugu,
 * then the show becomes a bubble bath.
 */
const H = 540;
const WORLD_W = 2360;
const WATER_Y = 438;

const GRAVITY = 1680;
const JUMP_V = -700;
const MAX_FALL = 920;
const RUN_ACCEL = 2400;
const MAX_RUN = 290;
const COYOTE = 0.12;
const JUMP_BUFFER = 0.14;

const PADS = [
  { x: 0, y: 392, w: 260, h: 28, bank: true },
  { x: 340, y: 368, w: 170, h: 22 },
  { x: 580, y: 340, w: 164, h: 22 },
  { x: 810, y: 372, w: 170, h: 22, lotus: true },
  { x: 1040, y: 334, w: 186, h: 24, mermaid: true, lotus: true },
  { x: 1290, y: 366, w: 164, h: 22 },
  { x: 1520, y: 328, w: 164, h: 22 },
  { x: 1750, y: 360, w: 164, h: 22, lotus: true },
  { x: 1970, y: 310, w: 270, h: 26, gugu: true },
];

const ASSET_V = "?v=10";

const ROSTER = [
  { id: "mermaid", name: "Mermaid", element: "water", src: `assets/characters/mermaid.png${ASSET_V}`, cols: 4, rows: 1, col: 1, row: 0, label: true },
  { id: "sea-queen", name: "Sea queen", element: "water", src: `assets/characters/sea-queen.png${ASSET_V}`, cols: 2, rows: 2, col: 0, row: 0 },
  { id: "sky-queen", name: "Sky queen", element: "air", src: `assets/characters/sky-queen.png${ASSET_V}`, cols: 2, rows: 2, col: 1, row: 0 },
  { id: "plant-queen", name: "Plant queen", element: "plant", src: `assets/characters/plant-queen.png${ASSET_V}`, cols: 4, rows: 1, col: 0, row: 0, label: true },
  { id: "dancing-queen", name: "Dancing queen", element: "air", src: `assets/characters/dancing-queen.png${ASSET_V}`, cols: 3, rows: 2, col: 0, row: 0, label: true },
  { id: "teddy", name: "Yellow bear", element: "plant", src: `assets/characters/teddy.png${ASSET_V}`, cols: 4, rows: 2, col: 0, row: 0, label: true },
];

const stage = document.getElementById("stage");
const ctx = stage.getContext("2d");

const keys = { left: false, right: false };
const images = {};
const sprites = {};

let team = [];
let player = null;
let mermaid = null;
let gugu = null;
let camX = 0;
let state = "pick";
let joined = false;
let guguDown = false;
let lastPad = PADS[0];
let bannerTimer = 0;
let showTimer = 0;
let jumpBuffer = 0;
let jumpHeld = false;
let splashes = [];
let trail = [];
let time = 0;
let won = false;

function $(id) {
  return document.getElementById(id);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

function isPaper(r, g, b) {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  return mx > 232 && mx - mn < 22;
}

function chromaAndTrim(canvas) {
  const cctx = canvas.getContext("2d", { willReadFrequently: true });
  const { width, height } = canvas;
  const data = cctx.getImageData(0, 0, width, height);
  const d = data.data;
  const paper = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    if (d[o + 3] < 12 || isPaper(d[o], d[o + 1], d[o + 2])) paper[i] = 1;
  }
  const seen = new Uint8Array(width * height);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (seen[i] || !paper[i]) return;
    seen[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }
  while (stack.length) {
    const i = stack.pop();
    d[i * 4 + 3] = 0;
    const x = i % width;
    const y = (i / width) | 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  cctx.putImageData(data, 0, 0);

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (d[(y * width + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return canvas;
  const out = document.createElement("canvas");
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  out.getContext("2d").drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

function cutCell(img, cols, col, rows, row, label) {
  const cellW = img.width / cols;
  const rowH = img.height / rows;
  const insetX = cellW * 0.02;
  const y0 = rowH * row + rowH * 0.04;
  const cellH = rowH * (label ? 0.78 : 0.9);
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.floor(cellW - insetX * 2));
  c.height = Math.max(1, Math.floor(cellH));
  const cctx = c.getContext("2d");
  cctx.drawImage(img, cellW * col + insetX, y0, c.width, cellH, 0, 0, c.width, c.height);
  if (label) cctx.clearRect(0, c.height * 0.76, c.width, c.height * 0.24);
  return chromaAndTrim(c);
}

function cutProp(img) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  c.getContext("2d").drawImage(img, 0, 0);
  return chromaAndTrim(c);
}

function viewScale() {
  return window.innerHeight / H;
}

function viewWorldWidth() {
  return window.innerWidth / viewScale();
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  stage.width = Math.floor(window.innerWidth * dpr);
  stage.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function who(id) {
  return ROSTER.find((r) => r.id === id);
}

function hint(text) {
  $("hint").textContent = text;
}

function showBanner(text, seconds) {
  const el = $("banner");
  el.textContent = text;
  el.classList.remove("hidden");
  bannerTimer = seconds;
}

function hide(id) {
  $(id).classList.add("hidden");
}

function show(id) {
  $(id).classList.remove("hidden");
}

function renderLives() {
  const box = $("lives");
  box.replaceChildren();
  team.forEach((id, n) => {
    const img = document.createElement("img");
    img.src = sprites[id].toDataURL();
    img.alt = n === 0 ? `${who(id).name}, you` : `${who(id).name}, life`;
    if (n === 0) img.classList.add("you");
    box.appendChild(img);
  });
}

function refreshRoster() {
  document.querySelectorAll(".card").forEach((card) => {
    const order = team.indexOf(card.dataset.id);
    card.classList.toggle("picked", order >= 0);
    const role = card.querySelector(".role");
    role.textContent =
      order === 0 ? "1 — You jump" : order === 1 ? "2 — Extra life" : order === 2 ? "3 — Extra life" : "";
  });
  $("btn-pond").disabled = team.length !== 3;
}

function buildRoster() {
  const box = $("roster");
  box.replaceChildren();
  ROSTER.forEach((r) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card";
    b.dataset.id = r.id;
    const img = document.createElement("img");
    img.src = sprites[r.id].toDataURL();
    img.alt = "";
    const name = document.createElement("span");
    name.className = "who";
    name.textContent = `${r.name} · ${r.element}`;
    const role = document.createElement("span");
    role.className = "role";
    b.append(img, name, role);
    b.addEventListener("click", () => togglePick(r.id));
    box.appendChild(b);
  });
}

function togglePick(id) {
  const i = team.indexOf(id);
  if (i >= 0) team.splice(i, 1);
  else if (team.length < 3) team.push(id);
  refreshRoster();
}

function spawnPlayer() {
  const lead = who(team[0]);
  const bank = PADS[0];
  player = {
    x: 168,
    y: bank.y,
    w: 48,
    h: 78,
    vx: 0,
    vy: 0,
    onGround: true,
    coyote: 0,
    jumpCut: false,
    face: 1,
    squash: 1,
    sprite: sprites[lead.id],
    id: lead.id,
    safe: 0.35,
  };
  const mPad = PADS.find((p) => p.mermaid);
  mermaid = { x: mPad.x + mPad.w * 0.32, y: padLandY(mPad), w: 54, h: 86 };
  const gPad = PADS.find((p) => p.gugu);
  gugu = {
    x: gPad.x + 40,
    y: padLandY(gPad),
    w: 70,
    h: 78,
    vx: 78,
    pad: gPad,
  };
  joined = false;
  guguDown = false;
  lastPad = bank;
  camX = 0;
  splashes = [];
  trail = [];
  jumpBuffer = 0;
}

function startPond() {
  spawnPlayer();
  state = "play";
  won = false;
  hide("screen-pick");
  show("hud");
  hide("finish");
  hide("banner");
  $("touch").classList.add("play-touch");
  renderLives();
  hint("Jump the pads. Don’t fall in.");
}

function lilyAspect() {
  const lily = sprites.lily;
  return lily && lily.width ? lily.height / lily.width : 0.5;
}

function lilyLeafH(pad) {
  return pad.w * lilyAspect();
}

/** Feet sit on the light top of the lily. Draw anchors the leaf at 0.3 of its height. */
function padLandY(pad) {
  if (pad.bank) return pad.y;
  const bob = Math.sin(time * 1.7 + pad.x * 0.012) * 2.2;
  return pad.y + lilyLeafH(pad) * 0.08 + bob;
}

/** Lily land bounds aligned to draw (lw = pad.w, inset past crayon lips / V-cut). */
function padLandX(pad) {
  if (pad.bank) return { left: pad.x + 8, right: pad.x + pad.w - 8 };
  const insetL = Math.max(16, Math.round(pad.w * 0.12));
  const insetR = pad.lotus ? 20 : 14;
  return { left: pad.x + insetL, right: pad.x + pad.w - insetR };
}

/** Keep bank→first hops on opaque green, not the left crayon lip. */
function snapLilyStand(pad) {
  if (pad.bank) return;
  const minX = pad.x + pad.w * 0.22;
  if (player.x < minX) player.x = minX;
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function bodyBox(actor) {
  return { x: actor.x - actor.w / 2, y: actor.y - actor.h, w: actor.w, h: actor.h };
}

function burst(x, y, color, count, lift, radius = 3.2) {
  for (let i = 0; i < count; i++) {
    splashes.push({
      x: x + (Math.random() - 0.5) * 22,
      y,
      vx: (Math.random() - 0.5) * 120,
      vy: lift - Math.random() * 90,
      life: 0.28 + Math.random() * 0.22,
      color,
      r: radius * (0.6 + Math.random() * 0.5),
    });
  }
}

function tryJump() {
  if (!player.onGround && player.coyote <= 0) return;
  player.vy = JUMP_V;
  player.onGround = false;
  player.coyote = 0;
  player.jumpCut = false;
  player.squash = 1.14;
  jumpBuffer = 0;
  burst(player.x, player.y, "#f4efe6", 6, -30);
}

function splashBurst(x) {
  burst(x, WATER_Y - 6, "#7ec8e0", 14, -110);
  burst(x, WATER_Y - 2, "#f7fbff", 6, -70);
}

function splash() {
  if (player.safe > 0) return;
  splashBurst(player.x);
  if (team.length <= 1) {
    endGame(false);
    return;
  }
  team.pop();
  player.x = lastPad.x + lastPad.w * 0.45;
  player.y = padLandY(lastPad);
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.safe = 0.45;
  trail = [];
  renderLives();
  showBanner("Splash!", 0.9);
  hint("A friend fainted. Jump from the last pad.");
}

function beatGugu() {
  if (guguDown) return;
  guguDown = true;
  player.vy = -460;
  hide("fight");
  showBanner("Gugu down!", 1.1);
  showTimer = 1.15;
}

function cast(element) {
  if (state !== "play" || guguDown) return;
  const near = Math.abs(player.x - gugu.x) < 170 && Math.abs(player.y - gugu.y) < 120;
  if (!near) return;
  if (element === "water") {
    beatGugu();
    return;
  }
  player.vx = player.x < gugu.x ? -340 : 340;
  player.vy = -280;
  player.onGround = false;
  showBanner("Not that one!", 0.7);
}

function endGame(didWin) {
  state = "end";
  won = didWin;
  hide("hud");
  hide("fight");
  hide("banner");
  $("touch").classList.remove("play-touch");
  const finish = $("finish");
  finish.classList.remove("hidden", "win", "lose");
  finish.classList.add(didWin ? "win" : "lose");
  $("end-title").textContent = didWin ? "The end!" : "Try again";
  $("end-text").textContent = didWin
    ? "The show is cancelled — mascara pen. Bubble bath and water guns instead!"
    : "The pond is full size. Jump the pads. Water beats Gugu.";
}

function physics(dt) {
  for (const pad of PADS) {
    if (pad.sink) pad.sink *= Math.exp(-7 * dt);
  }
  if (keys.left) player.vx -= RUN_ACCEL * dt;
  if (keys.right) player.vx += RUN_ACCEL * dt;
  if (!keys.left && !keys.right) player.vx *= Math.pow(0.78, dt * 60);
  player.vx = Math.max(-MAX_RUN, Math.min(MAX_RUN, player.vx));
  if (player.safe > 0) player.vx = 0;
  if (player.vx > 12) player.face = 1;
  if (player.vx < -12) player.face = -1;

  if (player.onGround) player.coyote = COYOTE;
  else player.coyote = Math.max(0, player.coyote - dt);
  jumpBuffer = Math.max(0, jumpBuffer - dt);
  if (jumpBuffer > 0) tryJump();

  if (!jumpHeld && player.vy < -180 && !player.jumpCut) {
    player.vy *= 0.72;
    player.jumpCut = true;
  }
  if (player.onGround) player.jumpCut = false;

  if (!player.onGround) player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);
  const prevBottom = player.y;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.x = Math.max(36, Math.min(WORLD_W - 36, player.x));

  player.onGround = false;
  if (player.vy >= 0) {
    for (const pad of PADS) {
      const feetL = player.x - player.w * 0.28;
      const feetR = player.x + player.w * 0.28;
      const landY = padLandY(pad);
      const { left: padL, right: padR } = padLandX(pad);
      const landed =
        prevBottom <= landY + 10 &&
        player.y >= landY - 4 &&
        feetR > padL &&
        feetL < padR;
      if (landed) {
        if (!player.onGround) {
          player.squash = 0.78;
          if (!pad.bank) pad.sink = 5;
          burst(player.x, landY, "#e7f7b4", 3, -10, 1.8);
        }
        player.y = landY;
        snapLilyStand(pad);
        player.vy = 0;
        player.onGround = true;
        lastPad = pad;
      }
    }
  }

  player.squash += (1 - player.squash) * Math.min(1, dt * 10);
  player.safe = Math.max(0, player.safe - dt);

  if (!player.onGround && player.y > WATER_Y) {
    splash();
    if (state !== "play") return;
  }

  const mBox = { x: mermaid.x - 36, y: mermaid.y - 90, w: 72, h: 90 };
  if (!joined && overlaps(bodyBox(player), mBox)) {
    joined = true;
    if (!team.includes("mermaid")) {
      team.push("mermaid");
      renderLives();
    }
    showBanner("YAY! Join our team!", 1.5);
    hint("Gugu is ahead. He is fire. Water, or jump on his head.");
  }

  if (!guguDown) {
    gugu.x += gugu.vx * dt;
    const minX = gugu.pad.x + 46;
    const maxX = gugu.pad.x + gugu.pad.w - 46;
    if (gugu.x < minX || gugu.x > maxX) gugu.vx *= -1;
    gugu.x = Math.max(minX, Math.min(maxX, gugu.x));
    gugu.y = padLandY(gugu.pad);
    const head =
      player.vy > 40 &&
      prevBottom < gugu.y - gugu.h + 28 &&
      player.y >= gugu.y - gugu.h + 10 &&
      Math.abs(player.x - gugu.x) < 48;
    if (head) beatGugu();
  }

  const nearGugu =
    !guguDown && Math.abs(player.x - gugu.x) < 160 && Math.abs(player.y - gugu.y) < 110;
  $("fight").classList.toggle("hidden", !nearGugu);

  if (guguDown) {
    showTimer -= dt;
    if (showTimer <= 0) beginShow();
  }
}

function beginShow() {
  state = "show";
  showTimer = 2.5;
  hide("hud");
  hide("fight");
  $("touch").classList.remove("play-touch");
  showBanner("Cancelled! Mascara pen.", 2.5);
}

function stepSplashes(dt) {
  splashes.forEach((p) => {
    p.life -= dt;
    p.vy += 700 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  });
  splashes = splashes.filter((p) => p.life > 0);
}

function followCamera(dt) {
  const viewW = viewWorldWidth();
  const look = player.face * 70;
  const target = player.x - viewW * 0.38 + look;
  const max = Math.max(0, WORLD_W - viewW);
  const clamped = Math.max(0, Math.min(max, target));
  camX += (clamped - camX) * Math.min(1, dt * 5);
}

function drawCover(img, parallax) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.max(vw / img.width, vh / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  const y = (vh - dh) / 2;
  const slack = Math.max(0, dw - vw);
  const parallaxPx = parallax * viewScale();
  const shift = slack > 0 ? ((parallaxPx % slack) + slack) % slack : 0;
  ctx.drawImage(img, -shift, y, dw, dh);
}

function drawSpriteFeet(canvas, worldX, feetY, height, flip, squash = 1) {
  if (!canvas) return;
  const s = viewScale();
  const h = height * s * squash;
  const w = height * (canvas.width / canvas.height) * s * (1 / squash);
  const x = (worldX - camX) * s;
  const y = feetY * s;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(canvas, -w / 2, -h, w, h);
  ctx.restore();
}

function drawCloud(cx, cy, scale) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, 54 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(cx - 34 * scale, cy + 6 * scale, 30 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 36 * scale, cy + 4 * scale, 34 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPond() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const s = viewScale();
  const sky = ctx.createLinearGradient(0, 0, 0, vh * 0.7);
  sky.addColorStop(0, "#74d4ff");
  sky.addColorStop(1, "#d8f6ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, vw, vh);

  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  const drift = camX * s * 0.12;
  drawCloud(160 - drift, 64 * s, s);
  drawCloud(vw * 0.48 - drift * 0.6, 96 * s, s * 1.15);
  drawCloud(vw * 0.82 - drift * 0.4, 52 * s, s * 0.9);

  const grassTop = (WATER_Y - 78) * s;
  const grass = ctx.createLinearGradient(0, grassTop - 40 * s, 0, grassTop + 80 * s);
  grass.addColorStop(0, "#b6e86c");
  grass.addColorStop(0.45, "#8ed24c");
  grass.addColorStop(1, "#67b834");
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.moveTo(0, grassTop + 24 * s);
  ctx.quadraticCurveTo(vw * 0.35, grassTop - 28 * s, vw * 0.7, grassTop + 8 * s);
  ctx.quadraticCurveTo(vw * 0.88, grassTop + 28 * s, vw, grassTop - 6 * s);
  ctx.lineTo(vw, vh);
  ctx.lineTo(0, vh);
  ctx.fill();

  const surface = (WATER_Y - 18) * s;
  const water = ctx.createLinearGradient(0, surface, 0, vh);
  water.addColorStop(0, "#5fd4fb");
  water.addColorStop(0.28, "#1eaaea");
  water.addColorStop(1, "#1276c4");
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.moveTo(0, surface + 8);
  for (let x = 0; x <= vw; x += 16) {
    const wob = Math.sin(x * 0.012 + time * 1.2) * 4 + Math.sin(x * 0.004) * 2;
    ctx.lineTo(x, surface + wob);
  }
  ctx.lineTo(vw, vh);
  ctx.lineTo(0, vh);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const y = surface + (22 + i * 18) * s;
    for (let x = 0; x <= vw; x += 14) {
      const wob = Math.sin(x * 0.02 + time * 1.4 + i) * 2.4;
      if (x === 0) ctx.moveTo(x, y + wob);
      else ctx.lineTo(x, y + wob);
    }
  }
  ctx.stroke();
}

function imageFracY(img, frac) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.max(vw / img.width, vh / img.height);
  const dh = img.height * scale;
  const screenY = (vh - dh) / 2 + frac * dh;
  return screenY / viewScale();
}

function actorSprite(id, airborne) {
  if (airborne && id === "plant-queen" && sprites.plantAir) return sprites.plantAir;
  if (airborne && id === "dancing-queen" && sprites.danceAir) return sprites.danceAir;
  if (airborne && id === "teddy" && sprites.teddyAir) return sprites.teddyAir;
  return sprites[id];
}

function rememberStep() {
  trail.push({
    x: player.x,
    y: player.y,
    face: player.face,
    onGround: player.onGround,
    vy: player.vy,
  });
  if (trail.length > 64) trail.shift();
}

function drawPads() {
  const s = viewScale();
  for (const pad of PADS) {
    const x = (pad.x - camX) * s;
    const y = padLandY(pad) * s;
    const w = pad.w * s;
    if (pad.bank) {
      const hill = 52 * s;
      const mound = ctx.createLinearGradient(0, y - 16 * s, 0, y + hill);
      mound.addColorStop(0, "#c6ef78");
      mound.addColorStop(0.4, "#8ed24c");
      mound.addColorStop(1, "#5eae2c");
      ctx.beginPath();
      ctx.moveTo(x, y + hill);
      ctx.quadraticCurveTo(x + w * 0.08, y + 6, x + w * 0.14, y);
      ctx.lineTo(x + w * 0.86, y);
      ctx.quadraticCurveTo(x + w * 0.92, y + 6, x + w, y + hill);
      ctx.closePath();
      ctx.fillStyle = mound;
      ctx.fill();
      ctx.strokeStyle = "#3d7a22";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#6fbe38";
      for (let i = w * 0.16; i < w * 0.86; i += 18 * s) {
        ctx.beginPath();
        ctx.ellipse(x + i, y, 6 * s, 11 * s, 0, Math.PI, 0);
        ctx.fill();
      }
    } else {
      const lily = sprites.lily;
      const dip = 1 - Math.min(0.12, (pad.sink || 0) / 40);
      const lw = w;
      const lh = lw * lilyAspect() * dip;
      ctx.fillStyle = "rgba(18, 118, 196, 0.28)";
      ctx.beginPath();
      ctx.ellipse(x + lw * 0.48, y + lh * 0.28, lw * 0.36, Math.max(5, lh * 0.12), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(lily, x, y - lh * 0.3, lw, lh);
    }
    if (pad.lotus && !(pad.mermaid && joined)) {
      const lotus = sprites.lotus;
      const lh = (pad.mermaid ? 42 : 58) * s;
      const lw = lh * (lotus.width / lotus.height);
      const lotusAnchor = pad.mermaid ? 0.84 : 0.62;
      ctx.drawImage(lotus, x + w * lotusAnchor - lw / 2, y - lh * 0.62, lw, lh);
    }
  }
}

function drawActors() {
  if (mermaid && !joined && !team.includes("mermaid")) {
    drawSpriteFeet(sprites.mermaid, mermaid.x, mermaid.y, 76, false);
  }

  if (gugu && !guguDown) {
    const near = Math.abs(player.x - gugu.x) < 150;
    const pose = !near ? sprites.gugu : Math.sin(time * 7) > 0 ? sprites.guguRoar : sprites.guguFlame;
    drawSpriteFeet(pose, gugu.x, gugu.y, 78, gugu.vx < 0);
  } else if (gugu && state === "play") {
    drawSpriteFeet(sprites.guguFly, gugu.x, gugu.y - 18, 70, true, 0.9);
  }

  team.slice(1).forEach((id, i) => {
    const delay = 12 + i * 10;
    const sample = trail.length > delay ? trail[trail.length - 1 - delay] : null;
    const sx = sample ? sample.x : player.x - 56 - i * 48;
    const sy = sample ? sample.y : player.y;
    const air = sample ? !sample.onGround : !player.onGround;
    const face = sample ? sample.face : player.face;
    const stretch = air && sample && sample.vy < -80 ? 1.06 : 1;
    drawSpriteFeet(actorSprite(id, air), sx, sy, 68, face < 0, stretch);
  });

  const shadowW = 32 * viewScale() * (player.onGround ? 1 : 0.65);
  ctx.save();
  ctx.fillStyle = "rgba(42, 34, 28, 0.16)";
  ctx.beginPath();
  ctx.ellipse((player.x - camX) * viewScale(), player.y * viewScale() + 4, shadowW, shadowW * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const blinking = player.safe > 0 && Math.sin(time * 28) > 0;
  if (!blinking) {
    const stretch = player.vy < -80 ? 1.08 : player.squash;
    drawSpriteFeet(actorSprite(player.id, !player.onGround), player.x, player.y, 74, player.face < 0, stretch);
  }
}

function drawSplashes() {
  const s = viewScale();
  splashes.forEach((p) => {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color || "#8fd4ea";
    ctx.beginPath();
    ctx.arc((p.x - camX) * s, p.y * s, (p.r || 5) * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function drawLineup(groundY, height, centerFrac) {
  const ids = team.slice();
  const gap = 108;
  const center = viewWorldWidth() * centerFrac;
  const start = center - ((ids.length - 1) * gap) / 2;
  ids.forEach((id, i) => {
    drawSpriteFeet(sprites[id], start + i * gap, groundY, height, false);
  });
}

function drawSpeaker(x, y, w, h) {
  ctx.fillStyle = "#3a4250";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = "#1c2230";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#d7dde6";
  const r = w * 0.28;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.32, r, 0, Math.PI * 2);
  ctx.arc(x + w / 2, y + h * 0.7, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a3140";
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.32, r * 0.38, 0, Math.PI * 2);
  ctx.arc(x + w / 2, y + h * 0.7, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

function drawShow() {
  camX = 0;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const s = viewScale();
  ctx.fillStyle = "#fff4ea";
  ctx.fillRect(0, 0, vw, vh);

  const stageTop = vh * 0.58;
  const stageBottom = vh * 0.8;
  ctx.fillStyle = "#e23d55";
  ctx.fillRect(0, 0, vw * 0.16, stageBottom);
  ctx.fillRect(vw * 0.84, 0, vw * 0.16, stageBottom);
  ctx.fillStyle = "#ff8aa0";
  ctx.fillRect(vw * 0.1, 0, vw * 0.035, stageTop + 8);
  ctx.fillRect(vw * 0.865, 0, vw * 0.035, stageTop + 8);

  ctx.fillStyle = "#f2c84b";
  ctx.beginPath();
  ctx.moveTo(vw * 0.1, stageTop);
  ctx.lineTo(vw * 0.9, stageTop);
  ctx.lineTo(vw * 0.96, stageBottom);
  ctx.lineTo(vw * 0.04, stageBottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2a221c";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#f6e2c4";
  ctx.fillRect(0, stageBottom, vw, vh - stageBottom);

  const sw = Math.min(70, vw * 0.065);
  const sh = sw * 1.65;
  drawSpeaker(vw * 0.18, stageTop - sh + 10, sw, sh);
  drawSpeaker(vw * 0.82 - sw, stageTop - sh + 10, sw, sh);

  const feet = (stageTop + 4) / s;
  drawLineup(feet, 78, 0.46);
  drawSpriteFeet(sprites.director, viewWorldWidth() * 0.7, feet, 86, false);
}

function drawBubble(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawEnd() {
  camX = 0;
  if (!won) {
    drawPond();
    drawPads();
    return;
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const s = viewScale();
  const wall = ctx.createLinearGradient(0, 0, 0, vh);
  wall.addColorStop(0, "#f4fbff");
  wall.addColorStop(1, "#f7d5e6");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, vw, vh);

  const left = vw * 0.16;
  const width = vw * 0.68;
  const rim = vh * 0.48;
  const bottom = vh * 0.9;
  const charWorld = 150;
  const charScreen = charWorld * s;
  const feetScreen = rim + charScreen * 0.62;
  ctx.fillStyle = "#fffaf6";
  ctx.strokeStyle = "#2a221c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(left, rim, width, bottom - rim, 36);
  ctx.fill();
  ctx.stroke();

  drawLineup(feetScreen / s, charWorld, 0.5);

  const waterline = rim + 22;
  ctx.fillStyle = "#ffb7d8";
  ctx.beginPath();
  ctx.roundRect(left + 12, waterline, width - 24, bottom - waterline - 16, 22);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 246, 250, 0.92)";
  ctx.strokeStyle = "rgba(214, 100, 150, 0.7)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = left + 36 + ((i * 83) % (width - 72));
    const y = waterline - 8 + (i % 4) * 14;
    drawBubble(x, y, 14 + (i % 5) * 4);
  }
  ctx.fillStyle = "#fffaf6";
  ctx.strokeStyle = "#2a221c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(left - 10, rim - 10, width + 20, 34, 16);
  ctx.fill();
  ctx.stroke();
}

function render() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  if (state === "show") {
    drawShow();
    return;
  }
  if (state === "end") {
    drawEnd();
    return;
  }
  if (state === "pick") {
    drawCover(images.pond, 0);
    return;
  }
  drawPond();
  if (state === "play" || player) drawPads();
  if (state === "play" && player) {
    drawActors();
    drawSplashes();
  }
}

function frame(now) {
  const dt = Math.min(0.033, (now - (frame.last || now)) / 1000);
  frame.last = now;
  time += dt;

  if (state === "play" && player) {
    physics(dt);
    if (state === "play") rememberStep();
    followCamera(dt);
    stepSplashes(dt);
  } else if (state === "show") {
    showTimer -= dt;
    if (showTimer <= 0) endGame(true);
  }

  if (bannerTimer > 0) {
    bannerTimer -= dt;
    if (bannerTimer <= 0) hide("banner");
  }
  render();
  requestAnimationFrame(frame);
}

function resetToPick() {
  team = [];
  player = null;
  state = "pick";
  won = false;
  hide("finish");
  hide("hud");
  hide("banner");
  hide("fight");
  $("touch").classList.remove("play-touch");
  show("screen-pick");
  refreshRoster();
}

function useCoarsePointer() {
  const coarse = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  document.body.classList.toggle("coarse", coarse);
}

async function boot() {
  resize();
  window.addEventListener("resize", resize);
  useCoarsePointer();

  const jobs = [
    loadImage(`assets/backgrounds/full-pond.png${ASSET_V}`).then((img) => (images.pond = img)),
    loadImage("assets/backgrounds/bubble-bath.png").then((img) => (images.bath = img)),
    loadImage("assets/backgrounds/stage.png").then((img) => (images.stage = img)),
    loadImage(`assets/elements/lily-pad.png${ASSET_V}`).then((img) => (images.lily = img)),
    loadImage(`assets/elements/lotus.png${ASSET_V}`).then((img) => (images.lotus = img)),
    loadImage(`assets/characters/gugu.png${ASSET_V}`).then((img) => (images.gugu = img)),
    loadImage(`assets/characters/star-director.png${ASSET_V}`).then((img) => (images.director = img)),
  ];
  for (const r of ROSTER) {
    jobs.push(loadImage(r.src).then((img) => (images[r.id] = img)));
  }
  await Promise.all(jobs);

  sprites.lily = cutProp(images.lily);
  sprites.lotus = cutProp(images.lotus);
  sprites.director = cutProp(images.director);
  sprites.gugu = cutCell(images.gugu, 4, 0, 1, 0, true);
  sprites.guguFly = cutCell(images.gugu, 4, 1, 1, 0, true);
  sprites.guguRoar = cutCell(images.gugu, 4, 2, 1, 0, true);
  sprites.guguFlame = cutCell(images.gugu, 4, 3, 1, 0, true);
  sprites.plantAir = cutCell(images["plant-queen"], 4, 3, 1, 0, true);
  sprites.danceAir = cutCell(images["dancing-queen"], 3, 1, 2, 1, true);
  sprites.teddyAir = cutCell(images.teddy, 4, 1, 2, 1, true);
  ROSTER.forEach((r) => {
    sprites[r.id] = cutCell(images[r.id], r.cols, r.col, r.rows, r.row, r.label);
    if (r.id === "mermaid") sprites.mermaid = sprites[r.id];
  });

  buildRoster();
  hide("loading");
  state = "pick";
  show("screen-pick");
  requestAnimationFrame(frame);
}

function pressJump() {
  if (!jumpHeld) {
    jumpHeld = true;
    jumpBuffer = JUMP_BUFFER;
  }
}

function releaseJump() {
  jumpHeld = false;
}

window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
    pressJump();
    e.preventDefault();
  }
  if (state === "play" && !e.repeat) {
    if (e.code === "Digit1") cast("air");
    if (e.code === "Digit2") cast("water");
    if (e.code === "Digit3") cast("plant");
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
  if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") releaseJump();
});

function hold(btn, down, up) {
  const on = (e) => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    down();
  };
  const off = (e) => {
    e.preventDefault();
    up();
  };
  btn.addEventListener("pointerdown", on);
  btn.addEventListener("pointerup", off);
  btn.addEventListener("pointercancel", off);
}

hold($("t-left"), () => (keys.left = true), () => (keys.left = false));
hold($("t-right"), () => (keys.right = true), () => (keys.right = false));
hold($("t-jump"), pressJump, releaseJump);

document.querySelectorAll("#fight button").forEach((b) => {
  b.addEventListener("click", () => cast(b.dataset.el));
});

$("btn-pond").addEventListener("click", startPond);
$("btn-again").addEventListener("click", resetToPick);

boot().catch((err) => {
  $("loading").textContent = "Could not load Queen Team-Up art.";
  console.error(err);
});
