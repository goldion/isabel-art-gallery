(function () {
  var ARENA_W = 1080;
  var ARENA_H = 1920;
  var PLAYER_X0 = 90;
  var PLAYER_Y0 = 900;
  var OPP_X0 = 700;
  var OPP_Y0 = 920;
  var BALL = 192;
  var BALL_R = 50;
  var PLAYER_SPEED = 560;
  var OPP_SPEED = 400;
  // Ignore a hit until the ball has cleared the snout.
  var MIN_TRAVEL = 64;
  var MIN_DRAG = 18;
  var FLASH_MS = 420;
  var RESET_MS = 360;
  var CUT_SCALE = 0.88;
  var WIN_PLAYER = { x: 180, y: 1100 };
  var WIN_OPP = { x: 580, y: 1120 };
  var REST_PLAYER = { x: 200, y: 1200 };
  var REST_OPP = { x: 600, y: 1220 };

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

  var COPY = {
    pick: { place: "Pick one", line: "Tap a dragon", button: "Tap a dragon", still: "pick" },
    arena: { place: "VS", line: "Drag to aim", button: "Drag to aim", still: "arena" },
    flying: { place: "Ball", line: "There it goes", button: "There it goes", still: "arena" },
    win: { place: "Yes, we win", line: "", button: "Continue", still: "win" },
    rest: { place: "Rest", line: "Zzz", button: "Play again", still: "rest" },
  };

  var phase = "pick";
  var resolving = false;
  var timers = [];
  var drag = null;
  var playerShot = null;
  var oppShot = null;
  var moveT0 = 0;
  var nextOppShot = 0;
  var last = 0;
  var player = { x: PLAYER_X0, y: PLAYER_Y0, dragon: null, mirror: false };
  var opponent = { x: OPP_X0, y: OPP_Y0, dragon: null, mirror: false };

  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var frame = document.getElementById("frame");
  var placeEl = document.getElementById("place");
  var lineEl = document.getElementById("line");
  var stills = {
    pick: document.getElementById("still-pick"),
    arena: document.getElementById("still-arena"),
    win: document.getElementById("still-win"),
    rest: document.getElementById("still-rest"),
  };
  var stillToken = 0;
  var buttonEl = document.getElementById("advance");
  var liveEl = document.getElementById("live");
  var playerEl = document.getElementById("player-dragon");
  var opponentEl = document.getElementById("opponent-dragon");
  var playerBallEl = document.getElementById("player-ball");
  var oppBallEl = document.getElementById("opponent-ball");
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

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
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

  function mouthOf(actor) {
    var dragon = actor.dragon;
    var mx = actor.mirror ? dragon.w - dragon.mouthX : dragon.mouthX;
    var my = dragon.mouthY;
    var sign = faceSign(actor);
    return {
      x: actor.x + mx + sign * 20,
      y: actor.y + my,
    };
  }

  function renderSprite(el, x, y, w, mirror) {
    el.style.left = (x / ARENA_W * 100) + "%";
    el.style.top = (y / ARENA_H * 100) + "%";
    el.style.width = (w / ARENA_W * 100) + "%";
    el.classList.toggle("mirror", !!mirror);
  }

  function placeActors(scale) {
    if (!player.dragon || !opponent.dragon) return;
    renderSprite(playerEl, player.x, player.y, player.dragon.w * scale, player.mirror);
    renderSprite(opponentEl, opponent.x, opponent.y, opponent.dragon.w * scale, opponent.mirror);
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

  function renderBall(el, shot) {
    if (!shot) {
      el.classList.remove("on");
      return;
    }
    el.style.left = ((shot.x - BALL / 2) / ARENA_W * 100) + "%";
    el.style.top = ((shot.y - BALL / 2) / ARENA_H * 100) + "%";
    el.style.width = (BALL / ARENA_W * 100) + "%";
    el.classList.add("on");
  }

  function hideShots() {
    playerShot = null;
    oppShot = null;
    renderBall(playerBallEl, null);
    renderBall(oppBallEl, null);
    flash.classList.remove("on");
  }

  function bodyRect(actor) {
    return {
      x: actor.x + 10,
      y: actor.y + 10,
      w: Math.max(40, actor.dragon.w - 20),
      h: Math.max(40, actor.dragon.h - 20),
    };
  }

  function circleHits(shot, actor) {
    var rect = bodyRect(actor);
    var nx = clamp(shot.x, rect.x, rect.x + rect.w);
    var ny = clamp(shot.y, rect.y, rect.y + rect.h);
    var dx = shot.x - nx;
    var dy = shot.y - ny;
    return dx * dx + dy * dy <= BALL_R * BALL_R;
  }

  function offArena(shot) {
    return shot.x < -120 || shot.x > ARENA_W + 120 || shot.y < -120 || shot.y > ARENA_H + 120;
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
    if (key === "pick") liveEl.textContent = "Pick one. Tap a dragon.";
    else if (key === "arena" && player.dragon && opponent.dragon) {
      liveEl.textContent = player.dragon.name + " versus " + opponent.dragon.name + ". Drag to aim.";
    } else if (key === "flying" && player.dragon) {
      liveEl.textContent = player.dragon.ballName + ". There it goes.";
    } else {
      liveEl.textContent = step.line ? step.place + ". " + step.line : step.place;
    }
  }

  function fit() {
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    if (!sw || !sh) return;
    var ratio = ARENA_W / ARENA_H;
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

  function goPick() {
    resolving = false;
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    show("pick");
  }

  function goArena() {
    resolving = false;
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
    placeActors(1);
    show("arena");
  }

  function placePair(spots) {
    player.x = spots.player.x;
    player.y = spots.player.y;
    opponent.x = spots.opponent.x;
    opponent.y = spots.opponent.y;
    placeActors(CUT_SCALE);
  }

  function goWin() {
    resolving = false;
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    placePair({ player: WIN_PLAYER, opponent: WIN_OPP });
    show("win");
  }

  function goRest() {
    resolving = false;
    clearTimers();
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    placePair({ player: REST_PLAYER, opponent: REST_OPP });
    show("rest");
  }

  function puff(x, y) {
    flash.style.left = (x / ARENA_W * 100) + "%";
    flash.style.top = (y / ARENA_H * 100) + "%";
    flash.classList.remove("on");
    void flash.offsetWidth;
    flash.classList.add("on");
  }

  function beginHit(x, y) {
    if (resolving || phase === "win" || phase === "rest" || phase === "pick") return;
    resolving = true;
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    puff(x, y);
    timers.push(setTimeout(function () {
      if (!resolving) return;
      goWin();
    }, FLASH_MS));
  }

  function snapStart() {
    player.x = PLAYER_X0;
    player.y = PLAYER_Y0;
    opponent.x = OPP_X0;
    opponent.y = OPP_Y0;
    moveT0 = performance.now();
    nextOppShot = moveT0 + 1100;
    last = 0;
    placeActors(1);
    phase = "arena";
    app.dataset.phase = "arena";
    placeEl.textContent = "VS";
    lineEl.textContent = "Try again";
    buttonEl.textContent = "Drag to aim";
    buttonEl.disabled = true;
    liveEl.textContent = "Try again. Drag to aim.";
    resolving = false;
  }

  // Opponent ball hits the player: back to the start spots. No win still.
  function beginReset(x, y) {
    if (resolving || phase === "win" || phase === "rest" || phase === "pick") return;
    resolving = true;
    endDrag();
    hideShots();
    setAim(0, 0, 0, 0, false);
    phase = "arena";
    app.dataset.phase = "arena";
    placeEl.textContent = "VS";
    lineEl.textContent = "Try again";
    buttonEl.textContent = "Drag to aim";
    buttonEl.disabled = true;
    liveEl.textContent = "Try again.";
    puff(x, y);
    timers.push(setTimeout(function () {
      if (!resolving) return;
      snapStart();
    }, RESET_MS));
  }

  function shoot(ux, uy) {
    var origin = mouthOf(player);
    playerShot = {
      x: origin.x + ux * 10,
      y: origin.y + uy * 10,
      vx: ux * PLAYER_SPEED,
      vy: uy * PLAYER_SPEED,
      traveled: 0,
    };
    renderBall(playerBallEl, playerShot);
    show("flying");
  }

  function fireOpponent() {
    var origin = mouthOf(opponent);
    var targetX = player.x + player.dragon.w * 0.5;
    var targetY = player.y + player.dragon.h * 0.46;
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
    if (resolving || phase === "win" || phase === "rest" || phase === "pick") return;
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

  // More travel than the old slow drift (about 36px across and ±108px up).
  function opponentPose(now) {
    var t = Math.max(0, (now - moveT0) / 1000);
    var x = OPP_X0 - (1 - Math.cos(t * 0.95)) * 160;
    var y = OPP_Y0 + Math.sin(t * 0.85) * 220;
    var dragon = opponent.dragon;
    var maxX = ARENA_W - (dragon ? dragon.w : 260);
    var maxY = ARENA_H - (dragon ? dragon.h : 360) - 40;
    return {
      x: clamp(x, 360, maxX),
      y: clamp(y, 280, maxY),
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
    player.x = clamp(drag.ox + dx, 0, ARENA_W - player.dragon.w);
    player.y = clamp(drag.oy + dy, 0, ARENA_H - player.dragon.h);
    renderSprite(playerEl, player.x, player.y, player.dragon.w, player.mirror);
    var len = Math.hypot(dx, dy);
    if (len >= 8) {
      if (lineEl.textContent !== "Let go to shoot") {
        lineEl.textContent = "Let go to shoot";
        liveEl.textContent = "Let go to shoot.";
      }
      var ux = dx / len;
      var uy = dy / len;
      var origin = mouthOf(player);
      var reach = Math.min(340, Math.max(len, 220));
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
    player.mirror = needsMirror(dragon, "player");
    opponent.mirror = needsMirror(foe, "opponent");
    applyArt(playerEl, dragon.sprite, dragon.w, dragon.h);
    applyArt(opponentEl, foe.sprite, foe.w, foe.h);
    applyArt(playerBallEl, dragon.ball, BALL, BALL);
    applyArt(oppBallEl, foe.ball, BALL, BALL);
    if (playerEl.decode) playerEl.decode().catch(function () {});
    if (opponentEl.decode) opponentEl.decode().catch(function () {});
    goArena();
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (phase === "pick" || phase === "win" || phase === "rest") return;
    if (resolving || !player.dragon || !opponent.dragon) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    var pose = opponentPose(now);
    opponent.x = pose.x;
    opponent.y = pose.y;
    placeActors(1);
    if (!dt) {
      if (playerShot) renderBall(playerBallEl, playerShot);
      if (oppShot) renderBall(oppBallEl, oppShot);
      return;
    }
    playerShot = stepShot(playerShot, dt, function (shot) {
      if (!circleHits(shot, opponent)) return false;
      beginHit(shot.x, shot.y);
      return true;
    }, missPlayer);
    if (resolving) return;
    oppShot = stepShot(oppShot, dt, function (shot) {
      if (!circleHits(shot, player)) return false;
      beginReset(shot.x, shot.y);
      return true;
    }, missOpponent);
    if (playerShot) renderBall(playerBallEl, playerShot);
    if (oppShot) renderBall(oppBallEl, oppShot);
    if (resolving || oppShot || (phase !== "arena" && phase !== "flying")) return;
    if (now >= nextOppShot) {
      fireOpponent();
      nextOppShot = now + 2000;
    }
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
    if (phase === "win") goRest();
    else if (phase === "rest") goPick();
  });

  stage.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("#picks")) return;
    if (phase === "win") goRest();
    else if (phase === "rest") goPick();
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
