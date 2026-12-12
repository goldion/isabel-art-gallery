(function () {
  var ARENA_W = 720;
  var ARENA_H = 1280;
  var AIR_W = 332;
  var AIR_H = 342;
  var AIR_X0 = 0;
  var AIR_Y0 = 457;
  var WATER_W = 268;
  var WATER_X0 = 444;
  var WATER_Y0 = 488;
  var MOUTH_X = 312;
  var MOUTH_Y = 156;
  var BALL = 192;
  var BALL_SPEED = 280;
  var BALL_R = 42;
  // The dragons start close together, so ignore a hit until the ball has
  // cleared the air dragon's mouth and the toss can be seen.
  var MIN_TRAVEL = 46;
  var MIN_DRAG = 18;
  var FLASH_MS = 420;

  var COPY = {
    arena: { place: "VS", line: "Drag to aim", button: "Drag to aim", still: "arena" },
    flying: { place: "Air ball", line: "There it goes", button: "There it goes", still: "arena" },
    win: { place: "Yes, we win", line: "", button: "Continue", still: "win" },
    rest: { place: "Rest", line: "Zzz", button: "Play again", still: "rest" },
  };

  var phase = "arena";
  var resolving = false;
  var timers = [];
  var drag = null;
  var shot = null;
  var waterT0 = 0;
  var last = 0;
  var air = { x: AIR_X0, y: AIR_Y0 };
  var water = { x: WATER_X0, y: WATER_Y0 };

  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var frame = document.getElementById("frame");
  var placeEl = document.getElementById("place");
  var lineEl = document.getElementById("line");
  var stills = {
    arena: document.getElementById("still-arena"),
    win: document.getElementById("still-win"),
    rest: document.getElementById("still-rest"),
  };
  var stillToken = 0;
  var buttonEl = document.getElementById("advance");
  var liveEl = document.getElementById("live");
  var airEl = document.getElementById("air-dragon");
  var waterEl = document.getElementById("water-dragon");
  var airBall = document.getElementById("air-ball");
  var aimGlow = document.getElementById("aim-glow");
  var aim = document.getElementById("aim");
  var flash = document.getElementById("flash");

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function renderSprite(el, x, y, w) {
    el.style.left = (x / ARENA_W * 100) + "%";
    el.style.top = (y / ARENA_H * 100) + "%";
    el.style.width = (w / ARENA_W * 100) + "%";
  }

  function waterPose(now) {
    var t = (now - waterT0) / 1000;
    return {
      x: WATER_X0 - (1 - Math.cos(t * 0.8)) * 36,
      y: WATER_Y0 + Math.sin(t * 1.15) * 108,
    };
  }

  function mouth(ux, uy) {
    return {
      x: air.x + MOUTH_X + ux * 16,
      y: air.y + MOUTH_Y + uy * 16,
    };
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

  function hideBall() {
    airBall.classList.remove("on");
  }

  function hideShot() {
    shot = null;
    hideBall();
    flash.classList.remove("on");
  }

  function renderBall() {
    if (!shot) return;
    airBall.style.left = ((shot.x - BALL / 2) / ARENA_W * 100) + "%";
    airBall.style.top = ((shot.y - BALL / 2) / ARENA_H * 100) + "%";
    airBall.classList.add("on");
  }

  function ballHits() {
    if (!shot) return false;
    var l = water.x + 8;
    var t = water.y + 8;
    var r = water.x + 260;
    var b = water.y + 318;
    var nx = clamp(shot.x, l, r);
    var ny = clamp(shot.y, t, b);
    var dx = shot.x - nx;
    var dy = shot.y - ny;
    return dx * dx + dy * dy <= BALL_R * BALL_R;
  }

  function showStill(name) {
    var token = ++stillToken;
    var next = stills[name];
    function reveal() {
      if (token !== stillToken) return;
      // Keep the previous still underneath until this one has painted,
      // so a big PNG does not flash the empty paper for a frame.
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
    placeEl.textContent = step.place;
    lineEl.textContent = step.line;
    buttonEl.textContent = step.button;
    buttonEl.disabled = key === "flying" || key === "arena";
    showStill(step.still);
    liveEl.textContent = step.line ? step.place + ". " + step.line : step.place;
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

  function placeActors() {
    renderSprite(airEl, air.x, air.y, AIR_W);
    renderSprite(waterEl, water.x, water.y, WATER_W);
  }

  function goArena() {
    resolving = false;
    clearTimers();
    hideShot();
    setAim(0, 0, 0, 0, false);
    air.x = AIR_X0;
    air.y = AIR_Y0;
    water.x = WATER_X0;
    water.y = WATER_Y0;
    waterT0 = performance.now();
    last = 0;
    placeActors();
    show("arena");
  }

  function goWin() {
    resolving = false;
    clearTimers();
    hideShot();
    setAim(0, 0, 0, 0, false);
    show("win");
  }

  function goRest() {
    resolving = false;
    clearTimers();
    hideShot();
    setAim(0, 0, 0, 0, false);
    show("rest");
  }

  function beginHit() {
    if (resolving || phase === "win" || phase === "rest") return;
    resolving = true;
    var x = shot ? shot.x : ARENA_W / 2;
    var y = shot ? shot.y : ARENA_H / 2;
    hideShot();
    setAim(0, 0, 0, 0, false);
    flash.style.left = (x / ARENA_W * 100) + "%";
    flash.style.top = (y / ARENA_H * 100) + "%";
    flash.classList.remove("on");
    void flash.offsetWidth;
    flash.classList.add("on");
    timers.push(setTimeout(function () {
      if (!resolving) return;
      goWin();
    }, FLASH_MS));
  }

  function shoot(ux, uy) {
    var origin = mouth(ux, uy);
    shot = {
      x: origin.x,
      y: origin.y,
      vx: ux * BALL_SPEED,
      vy: uy * BALL_SPEED,
      traveled: 0,
    };
    renderBall();
    show("flying");
  }

  function miss() {
    shot = null;
    hideBall();
    show("arena");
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
    if (phase !== "arena" || resolving) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    var p = pointOf(event);
    if (!p) return;
    drag = { id: event.pointerId, x0: p.x, y0: p.y, ox: air.x, oy: air.y };
    stage.classList.add("dragging");
    if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onMove(event) {
    if (!drag || event.pointerId !== drag.id || phase !== "arena") return;
    var p = pointOf(event);
    if (!p) return;
    var dx = p.x - drag.x0;
    var dy = p.y - drag.y0;
    air.x = clamp(drag.ox + dx, 0, ARENA_W - AIR_W);
    air.y = clamp(drag.oy + dy, 0, ARENA_H - AIR_H);
    renderSprite(airEl, air.x, air.y, AIR_W);
    var len = Math.hypot(dx, dy);
    if (len >= 8) {
      if (lineEl.textContent !== "Let go to shoot") {
        lineEl.textContent = "Let go to shoot";
        liveEl.textContent = "VS. Let go to shoot";
      }
      var ux = dx / len;
      var uy = dy / len;
      var origin = mouth(ux, uy);
      var reach = Math.min(220, Math.max(len, 180));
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
    if (phase !== "arena" || resolving) return;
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

  function loop(now) {
    requestAnimationFrame(loop);
    if (phase === "win" || phase === "rest") return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    var pose = waterPose(now);
    water.x = pose.x;
    water.y = pose.y;
    renderSprite(waterEl, water.x, water.y, WATER_W);
    if (phase !== "flying" || !shot) return;
    var step = Math.hypot(shot.vx * dt, shot.vy * dt);
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.traveled += step;
    renderBall();
    if (shot.traveled >= MIN_TRAVEL && ballHits()) beginHit();
    else if (
      shot &&
      (shot.x < -110 || shot.x > ARENA_W + 110 || shot.y < -110 || shot.y > ARENA_H + 110)
    ) {
      miss();
    }
  }

  buttonEl.addEventListener("click", function (event) {
    event.preventDefault();
    if (phase === "win") goRest();
    else if (phase === "rest") goArena();
  });

  stage.addEventListener("click", function () {
    if (phase === "win") goRest();
    else if (phase === "rest") goArena();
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

  [stills.arena, stills.win, stills.rest, airEl, waterEl, airBall].forEach(function (img) {
    if (img.decode) img.decode().catch(function () {});
  });

  fit();
  goArena();
  requestAnimationFrame(loop);
})();
