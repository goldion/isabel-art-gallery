(function () {
  var PICK_W = 1080;
  var PICK_H = 1920;
  var ARENA_W = 1920;
  var ARENA_H = 1080;
  var PLAYER_X0 = 140;
  var PLAYER_Y0 = 620;
  var OPP_X0 = 1480;
  var OPP_Y0 = 640;
  var BALL = 192;
  var BALL_SCALE = 0.55;
  var BALL_R = 34;
  var FIGHT_SCALE = 1.15;
  var PAIR_SCALE = 0.95;
  var HP_MAX = 3;
  var HP_W = 168;
  var HP_H = 56;
  var PLAYER_SPEED = 560;
  var OPP_SPEED = 400;
  // Ignore a hit until the ball has cleared the snout.
  var MIN_TRAVEL = 80;
  var MIN_DRAG = 18;
  var FLASH_MS = 420;
  var WIN_PLAYER = { x: 420, y: 620 };
  var WIN_OPP = { x: 1180, y: 640 };
  var REST_PLAYER = { x: 440, y: 640 };
  var REST_OPP = { x: 1200, y: 660 };

  // Native facing. Pink bunny looks forward with a slight left lean.
  // A sprite is mirrored when that facing would not look at the other dragon.
  var DRAGONS = {
    air: { id: "air", name: "Air dragon", ballName: "Air ball", sprite: "air-dragon.png", ball: "air-ball.png", w: 332, h: 342, facing: "right", mouthX: 312, mouthY: 156 },
    water: { id: "water", name: "Water dragon", ballName: "Water ball", sprite: "water-dragon.png", ball: "water-ball.png", w: 268, h: 326, facing: "left", mouthX: 72, mouthY: 98 },
    "blue-princess": { id: "blue-princess", name: "Blue princess dragon", ballName: "Blue ball", sprite: "blue-princess-dragon.png", ball: "blue-princess-ball.png", w: 291, h: 360, facing: "left", mouthX: 64, mouthY: 118 },
    "yellow-lightning": { id: "yellow-lightning", name: "Yellow lightning dragon", ballName: "Yellow ball", sprite: "yellow-lightning-dragon.png", ball: "yellow-lightning-ball.png", w: 353, h: 360, facing: "left", mouthX: 58, mouthY: 108 },
    "pink-bunny": { id: "pink-bunny", name: "Pink bunny dragon", ballName: "Pink ball", sprite: "pink-bunny-dragon.png", ball: "pink-bunny-ball.png", w: 242, h: 360, facing: "left", mouthX: 108, mouthY: 168 },
    "purple-fox": { id: "purple-fox", name: "Purple fox dragon", ballName: "Purple ball", sprite: "purple-fox-dragon.png", ball: "purple-fox-ball.png", w: 260, h: 360, facing: "right", mouthX: 222, mouthY: 102 },
  };
  var ORDER = ["air", "water", "blue-princess", "yellow-lightning", "pink-bunny", "purple-fox"];
  var BACKGROUNDS = [
    { id: "bg-lined-rainbow", alt: "Lined paper with a soft rainbow" },
    { id: "bg-sunny-meadow", alt: "A sunny meadow on lined paper" },
    { id: "bg-sky-clouds", alt: "A day sky with clouds on lined paper" },
    { id: "bg-ocean-waves", alt: "Ocean waves on lined paper" },
    { id: "bg-night-stars", alt: "A night sky with a moon and stars" },
    { id: "bg-flower-garden", alt: "A flower garden on lined paper" },
  ];

  var COPY = {
    pick: { place: "Pick one", line: "Tap a dragon", button: "Tap a dragon", still: "pick" },
    arena: { place: "VS", line: "Drag to aim", button: "Drag to aim", still: "arena" },
    flying: { place: "Ball", line: "There it goes", button: "There it goes", still: "arena" },
    tryagain: { place: "Try again", line: "Tap to go on", button: "Try again", still: "try" },
    win: { place: "Yes, we win", line: "", button: "Continue", still: "win" },
    rest: { place: "Rest", line: "Zzz", button: "Play again", still: "rest" },
  };

  var phase = "pick";
  var resolving = false;
  var pendingEnd = "";
  var timers = [];
  var drag = null;
  var playerShot = null;
  var oppShot = null;
  var moveT0 = 0;
  var nextOppShot = 0;
  var last = 0;
  var player = { x: PLAYER_X0, y: PLAYER_Y0, hp: HP_MAX, dragon: null, mirror: false };
  var opponent = { x: OPP_X0, y: OPP_Y0, hp: HP_MAX, dragon: null, mirror: false };

  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var frame = document.getElementById("frame");
  var placeEl = document.getElementById("place");
  var lineEl = document.getElementById("line");
  var stills = {
    pick: document.getElementById("still-pick"),
    arena: document.getElementById("still-arena"),
    try: document.getElementById("still-try"),
    win: document.getElementById("still-win"),
    rest: document.getElementById("still-rest"),
  };
  var stillToken = 0;
  var buttonEl = document.getElementById("advance");
  var liveEl = document.getElementById("live");
  var playerEl = document.getElementById("player-dragon");
  var opponentEl = document.getElementById("opponent-dragon");
  var playerHpEl = document.getElementById("player-hp");
  var opponentHpEl = document.getElementById("opponent-hp");
  var playerBallEl = document.getElementById("player-ball");
  var oppBallEl = document.getElementById("opponent-ball");
  var aimSvg = document.getElementById("aim-svg");
  var aimGlow = document.getElementById("aim-glow");
  var aim = document.getElementById("aim");
  var flash = document.getElementById("flash");
  var pickButtons = document.querySelectorAll("#picks button");

  ORDER.forEach(function (id) {
    var dragon = DRAGONS[id];
    var cutout = new Image();
    cutout.src = "assets/sprites/" + dragon.sprite + "?v=1";
    var ball = new Image();
    ball.src = "assets/sprites/" + dragon.ball + "?v=1";
  });
  BACKGROUNDS.forEach(function (bg) {
    var img = new Image();
    img.src = "assets/" + bg.id + ".png?v=5";
  });
  for (var hp = 0; hp <= HP_MAX; hp += 1) {
    var marker = new Image();
    marker.src = "assets/sprites/hp-" + hp + ".png?v=5";
  }

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function widePhase() {
    return phase !== "pick";
  }

  function needsMirror(dragon, role) {
    var wantRight = role === "player";
    return wantRight !== (dragon.facing === "right");
  }

  function faceSign(actor) {
    var nativeRight = actor.dragon.facing === "right";
    var facesRight = actor.mirror ? !nativeRight : nativeRight;
    return facesRight ? 1 : -1;
  }

  function mouthOf(actor, scale) {
    var dragon = actor.dragon;
    var mx = actor.mirror ? dragon.w - dragon.mouthX : dragon.mouthX;
    var my = dragon.mouthY;
    var sign = faceSign(actor);
    return {
      x: actor.x + mx * scale + sign * 22 * scale,
      y: actor.y + my * scale,
    };
  }

  function renderSprite(el, x, y, w, mirror) {
    el.style.left = (x / ARENA_W * 100) + "%";
    el.style.top = (y / ARENA_H * 100) + "%";
    el.style.width = (w / ARENA_W * 100) + "%";
    el.classList.toggle("mirror", !!mirror);
  }

  function hpSrc(hp) {
    return "assets/sprites/hp-" + hp + ".png?v=5";
  }

  function renderHp(el, actor, scale) {
    if (!actor.dragon) return;
    var sw = actor.dragon.w * scale;
    var x = actor.x + sw / 2 - HP_W / 2;
    var y = actor.y - 60;
    x = clamp(x, 8, ARENA_W - HP_W - 8);
    y = clamp(y, 8, ARENA_H - HP_H - 8);
    el.style.left = (x / ARENA_W * 100) + "%";
    el.style.top = (y / ARENA_H * 100) + "%";
    el.style.width = (HP_W / ARENA_W * 100) + "%";
    var next = hpSrc(actor.hp);
    if (el.getAttribute("src") !== next) el.src = next;
  }

  function placeActors(scale) {
    if (!player.dragon || !opponent.dragon) return;
    renderSprite(playerEl, player.x, player.y, player.dragon.w * scale, player.mirror);
    renderSprite(opponentEl, opponent.x, opponent.y, opponent.dragon.w * scale, opponent.mirror);
    renderHp(playerHpEl, player, scale);
    renderHp(opponentHpEl, opponent, scale);
  }

  function setAim(x1, y1, x2, y2, on) {
    [aimGlow, aim].forEach(function (el) {
      el.setAttribute("x1", x1);
      el.setAttribute("y1", y1);
      el.setAttribute("x2", x2);
      el.setAttribute("y2", y2);
      el.classList.toggle("on", !!on);
    });
  }

  function ballPx() {
    return BALL * BALL_SCALE;
  }

  function renderBall(el, shot) {
    if (!shot) {
      el.classList.remove("on");
      return;
    }
    var size = ballPx();
    el.style.left = ((shot.x - size / 2) / ARENA_W * 100) + "%";
    el.style.top = ((shot.y - size / 2) / ARENA_H * 100) + "%";
    el.style.width = (size / ARENA_W * 100) + "%";
    el.classList.add("on");
  }

  function hideShots() {
    playerShot = null;
    oppShot = null;
    renderBall(playerBallEl, null);
    renderBall(oppBallEl, null);
    flash.classList.remove("on");
  }

  function bodyRect(actor, scale) {
    var w = actor.dragon.w * scale;
    var h = actor.dragon.h * scale;
    var padX = w * 0.1;
    var padY = h * 0.08;
    return {
      x: actor.x + padX,
      y: actor.y + padY,
      w: Math.max(48, w - padX * 2),
      h: Math.max(48, h - padY * 2),
    };
  }

  function circleHits(shot, actor, scale) {
    var rect = bodyRect(actor, scale);
    var nx = clamp(shot.x, rect.x, rect.x + rect.w);
    var ny = clamp(shot.y, rect.y, rect.y + rect.h);
    var dx = shot.x - nx;
    var dy = shot.y - ny;
    return dx * dx + dy * dy <= BALL_R * BALL_R;
  }

  function offArena(shot) {
    return shot.x < -140 || shot.x > ARENA_W + 140 || shot.y < -140 || shot.y > ARENA_H + 140;
  }

  function showStill(name) {
    var token = ++stillToken;
    var next = stills[name];
    function reveal() {
      if (token !== stillToken) return;
      next.style.zIndex = "2";
      next.classList.add("on");
      next.removeAttribute("aria-hidden");
      Object.keys(stills).forEach(function (key) {
        if (stills[key] !== next) stills[key].style.zIndex = "1";
      });
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (token !== stillToken) return;
          Object.keys(stills).forEach(function (key) {
            var el = stills[key];
            if (el === next) return;
            el.classList.remove("on");
            el.setAttribute("aria-hidden", "true");
          });
        });
      });
    }
    if (next.complete && next.naturalWidth) reveal();
    else next.addEventListener("load", reveal, { once: true });
  }

  function show(key) {
    var step = COPY[key];
    phase = key === "flying" ? "flying" : key;
    app.dataset.phase = phase;
    if (key === "flying" && player.dragon) placeEl.textContent = player.dragon.ballName;
    else placeEl.textContent = step.place;
    lineEl.textContent = step.line;
    buttonEl.textContent = step.button;
    buttonEl.disabled = key === "flying" || key === "arena" || key === "pick";
    showStill(step.still);
    syncFrame();
    if (key === "pick") liveEl.textContent = "Pick one. Tap a dragon.";
    else if (key === "arena" && player.dragon && opponent.dragon) {
      liveEl.textContent = player.dragon.name + " versus " + opponent.dragon.name + ". Drag to aim.";
    } else if (key === "flying" && player.dragon) {
      liveEl.textContent = player.dragon.ballName + ". There it goes.";
    } else if (key === "tryagain") {
      liveEl.textContent = "Try again.";
    } else {
      liveEl.textContent = step.line ? step.place + ". " + step.line : step.place;
    }
  }

  function syncFrame() {
    aimSvg.setAttribute("viewBox", widePhase() ? "0 0 1920 1080" : "0 0 1080 1920");
    fit();
  }

  function fit() {
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    if (!sw || !sh) return;
    var aw = widePhase() ? ARENA_W : PICK_W;
    var ah = widePhase() ? ARENA_H : PICK_H;
    var ratio = aw / ah;
    var h = sh;
    var w = h * ratio;
    if (w > sw) {
      w = sw;
      h = w / ratio;
    }
    frame.style.width = Math.round(w) + "px";
    frame.style.height = Math.round(h) + "px";
  }

  function applyArt(el, file, w, h) {
    el.width = w;
    el.height = h;
    var next = "assets/sprites/" + file + "?v=1";
    if (el.getAttribute("src") !== next) el.src = next;
  }

  function otherId(id) {
    var choices = ORDER.filter(function (key) { return key !== id; });
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function chooseBackground() {
    var bg = BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)];
    var next = "assets/" + bg.id + ".png?v=5";
    stills.arena.alt = bg.alt;
    stills.arena.dataset.bg = bg.id;
    if (stills.arena.getAttribute("src") !== next) stills.arena.src = next;
  }

  function goPick() {
    resolving = false;
    pendingEnd = "";
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    show("pick");
  }

  function goArena() {
    resolving = false;
    pendingEnd = "";
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    player.x = PLAYER_X0;
    player.y = PLAYER_Y0;
    opponent.x = OPP_X0;
    opponent.y = OPP_Y0;
    moveT0 = performance.now();
    nextOppShot = moveT0 + 1100;
    last = 0;
    placeActors(FIGHT_SCALE);
    show("arena");
  }

  function placePair(spots, scale) {
    player.x = spots.player.x;
    player.y = spots.player.y;
    opponent.x = spots.opponent.x;
    opponent.y = spots.opponent.y;
    placeActors(scale);
  }

  function goTryAgain() {
    resolving = false;
    pendingEnd = "";
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    player.x = PLAYER_X0;
    player.y = PLAYER_Y0;
    opponent.x = OPP_X0;
    opponent.y = OPP_Y0;
    placeActors(FIGHT_SCALE);
    show("tryagain");
  }

  function resumeFight() {
    player.hp = HP_MAX;
    opponent.hp = HP_MAX;
    goArena();
  }

  function goWin() {
    if (player.hp <= 0) {
      goTryAgain();
      return;
    }
    resolving = false;
    pendingEnd = "";
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    placePair({ player: WIN_PLAYER, opponent: WIN_OPP }, PAIR_SCALE);
    show("win");
  }

  function goRest() {
    resolving = false;
    pendingEnd = "";
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    placePair({ player: REST_PLAYER, opponent: REST_OPP }, PAIR_SCALE);
    show("rest");
  }

  function puff(x, y) {
    flash.style.left = (x / ARENA_W * 100) + "%";
    flash.style.top = (y / ARENA_H * 100) + "%";
    flash.classList.remove("on");
    void flash.offsetWidth;
    flash.classList.add("on");
  }

  function finishMatch(kind) {
    if (pendingEnd === "tryagain") return;
    if (kind === "win" && (player.hp <= 0 || pendingEnd === "tryagain")) return;
    if (resolving && pendingEnd === "win" && kind === "win") return;
    if (kind === "tryagain") {
      clearTimers();
      pendingEnd = "tryagain";
    } else if (resolving) {
      return;
    } else {
      pendingEnd = "win";
    }
    resolving = true;
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    liveEl.textContent = kind === "tryagain" ? "Try again." : "Yes, we win.";
    timers.push(setTimeout(function () {
      if (!resolving) return;
      if (pendingEnd === "tryagain" || player.hp <= 0) goTryAgain();
      else goWin();
    }, FLASH_MS));
  }

  function hurt(actor, at) {
    if (!actor.dragon || actor.hp <= 0) return;
    actor.hp -= 1;
    puff(at.x, at.y);
    placeActors(FIGHT_SCALE);
    if (actor.hp > 0) {
      if (actor !== player && phase === "flying") show("arena");
      if (actor === player) liveEl.textContent = "You have " + actor.hp + " left.";
      else liveEl.textContent = actor.dragon.name + " has " + actor.hp + " left.";
      return;
    }
    finishMatch(actor === player ? "tryagain" : "win");
  }

  function shoot(ux, uy) {
    var origin = mouthOf(player, FIGHT_SCALE);
    playerShot = {
      x: origin.x + ux * 12,
      y: origin.y + uy * 12,
      vx: ux * PLAYER_SPEED,
      vy: uy * PLAYER_SPEED,
      traveled: 0,
    };
    renderBall(playerBallEl, playerShot);
    show("flying");
  }

  function fireOpponent() {
    if (!opponent.dragon || !player.dragon) return;
    var origin = mouthOf(opponent, FIGHT_SCALE);
    var targetX = player.x + player.dragon.w * FIGHT_SCALE * 0.5;
    var targetY = player.y + player.dragon.h * FIGHT_SCALE * 0.46;
    var dx = targetX - origin.x;
    var dy = targetY - origin.y;
    var len = Math.hypot(dx, dy);
    if (len < 1) return;
    oppShot = {
      x: origin.x,
      y: origin.y,
      vx: (dx / len) * OPP_SPEED,
      vy: (dy / len) * OPP_SPEED,
      traveled: 0,
    };
    renderBall(oppBallEl, oppShot);
  }

  function missPlayer() {
    playerShot = null;
    renderBall(playerBallEl, null);
    if (resolving || phase === "win" || phase === "rest" || phase === "pick" || phase === "tryagain") return;
    show("arena");
  }

  function missOpponent() {
    oppShot = null;
    renderBall(oppBallEl, null);
  }

  function stepShot(shot, dt, onHit, onMiss) {
    if (!shot || resolving) return shot;
    var step = Math.hypot(shot.vx * dt, shot.vy * dt);
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.traveled += step;
    if (shot.traveled >= MIN_TRAVEL && onHit(shot)) return null;
    if (offArena(shot)) {
      onMiss();
      return null;
    }
    return shot;
  }

  // Same lively timing as the six-dragon fight (0.95 across, 0.85 up).
  // Horizontal sweep stays 160. Vertical bob is fitted to the 1080-tall
  // paper so the sprite stays on the page instead of the old ±220 portrait bob.
  function opponentPose(now) {
    var t = Math.max(0, (now - moveT0) / 1000);
    var dragon = opponent.dragon;
    var sw = (dragon ? dragon.w : 300) * FIGHT_SCALE;
    var sh = (dragon ? dragon.h : 360) * FIGHT_SCALE;
    var x = OPP_X0 - (1 - Math.cos(t * 0.95)) * 160;
    var y = OPP_Y0 - (1 - Math.cos(t * 0.85)) * 80;
    return {
      x: clamp(x, 760, ARENA_W - sw),
      y: clamp(y, 360, ARENA_H - sh),
    };
  }

  function pointOf(event) {
    var rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * ARENA_W,
      y: ((event.clientY - rect.top) / rect.height) * ARENA_H,
    };
  }

  function endDrag() {
    drag = null;
    stage.classList.remove("dragging");
    setAim(0, 0, 0, 0, false);
  }

  function onDown(event) {
    if (phase !== "arena" || resolving || !player.dragon) return;
    if (event.target.closest && event.target.closest("#picks")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    var p = pointOf(event);
    if (!p) return;
    drag = { id: event.pointerId, x0: p.x, y0: p.y, ox: player.x, oy: player.y };
    stage.classList.add("dragging");
    if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onMove(event) {
    if (!drag || event.pointerId !== drag.id || phase !== "arena" || resolving) return;
    var p = pointOf(event);
    if (!p) return;
    var dx = p.x - drag.x0;
    var dy = p.y - drag.y0;
    var maxX = ARENA_W - player.dragon.w * FIGHT_SCALE;
    var maxY = ARENA_H - player.dragon.h * FIGHT_SCALE;
    player.x = clamp(drag.ox + dx, 0, maxX);
    player.y = clamp(drag.oy + dy, 0, maxY);
    renderSprite(playerEl, player.x, player.y, player.dragon.w * FIGHT_SCALE, player.mirror);
    renderHp(playerHpEl, player, FIGHT_SCALE);
    var len = Math.hypot(dx, dy);
    if (len >= 8) {
      if (lineEl.textContent !== "Let go to shoot") {
        lineEl.textContent = "Let go to shoot";
        liveEl.textContent = "Let go to shoot.";
      }
      var ux = dx / len;
      var uy = dy / len;
      var origin = mouthOf(player, FIGHT_SCALE);
      var reach = Math.min(520, Math.max(len, 240));
      setAim(origin.x, origin.y, origin.x + ux * reach, origin.y + uy * reach, true);
    }
    event.preventDefault();
  }

  function onUp(event) {
    if (!drag || event.pointerId !== drag.id) return;
    var p = pointOf(event);
    var dx = (p ? p.x : drag.x0) - drag.x0;
    var dy = (p ? p.y : drag.y0) - drag.y0;
    endDrag();
    if (phase !== "arena" || resolving || !player.dragon) return;
    var len = Math.hypot(dx, dy);
    if (len < MIN_DRAG) {
      lineEl.textContent = COPY.arena.line;
      return;
    }
    shoot(dx / len, dy / len);
  }

  function onCancel(event) {
    if (!drag || event.pointerId !== drag.id) return;
    endDrag();
    if (phase === "arena") lineEl.textContent = COPY.arena.line;
  }

  function startMatch(id) {
    var dragon = DRAGONS[id];
    if (!dragon || phase !== "pick") return;
    var foe = DRAGONS[otherId(id)];
    player.dragon = dragon;
    opponent.dragon = foe;
    player.hp = HP_MAX;
    opponent.hp = HP_MAX;
    player.mirror = needsMirror(dragon, "player");
    opponent.mirror = needsMirror(foe, "opponent");
    applyArt(playerEl, dragon.sprite, dragon.w, dragon.h);
    applyArt(opponentEl, foe.sprite, foe.w, foe.h);
    applyArt(playerBallEl, dragon.ball, BALL, BALL);
    applyArt(oppBallEl, foe.ball, BALL, BALL);
    if (playerEl.decode) playerEl.decode().catch(function () {});
    if (opponentEl.decode) opponentEl.decode().catch(function () {});
    chooseBackground();
    goArena();
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (phase === "pick" || phase === "win" || phase === "rest" || phase === "tryagain") return;
    if (resolving || !player.dragon || !opponent.dragon) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    var pose = opponentPose(now);
    opponent.x = pose.x;
    opponent.y = pose.y;
    placeActors(FIGHT_SCALE);
    if (!dt) {
      if (playerShot) renderBall(playerBallEl, playerShot);
      if (oppShot) renderBall(oppBallEl, oppShot);
      return;
    }
    var hitOpp = null;
    var hitPlayer = null;
    playerShot = stepShot(playerShot, dt, function (shot) {
      if (!circleHits(shot, opponent, FIGHT_SCALE)) return false;
      hitOpp = { x: shot.x, y: shot.y };
      return true;
    }, missPlayer);
    if (resolving) return;
    oppShot = stepShot(oppShot, dt, function (shot) {
      if (!circleHits(shot, player, FIGHT_SCALE)) return false;
      hitPlayer = { x: shot.x, y: shot.y };
      return true;
    }, missOpponent);
    if (hitOpp) hurt(opponent, hitOpp);
    if (hitPlayer) hurt(player, hitPlayer);
    if (playerShot) renderBall(playerBallEl, playerShot);
    if (oppShot) renderBall(oppBallEl, oppShot);
    if (resolving || oppShot || (phase !== "arena" && phase !== "flying")) return;
    if (now >= nextOppShot) {
      fireOpponent();
      nextOppShot = now + 2000;
    }
  }

  function advance() {
    if (phase === "win") goRest();
    else if (phase === "rest") goPick();
    else if (phase === "tryagain") resumeFight();
  }

  pickButtons.forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      startMatch(button.getAttribute("data-dragon"));
    });
  });

  buttonEl.addEventListener("click", function (event) {
    event.preventDefault();
    advance();
  });

  stage.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("#picks")) return;
    advance();
  });

  stage.addEventListener("pointerdown", onDown, { passive: false });
  stage.addEventListener("pointermove", onMove, { passive: false });
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onCancel);
  stage.addEventListener("contextmenu", function (event) {
    event.preventDefault();
  });

  window.addEventListener("resize", fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  Object.keys(stills).forEach(function (key) {
    var img = stills[key];
    if (img.decode) img.decode().catch(function () {});
  });

  fit();
  goPick();
  requestAnimationFrame(loop);
})();
