(function () {
  var FIELD_W = 1920;
  var FIELD_H = 1080;
  var SCALE = 380 / 420;
  var FEET = 1030;
  var START_LEFT = 220;
  var SPEED = 520;
  var GRAVITY = 2000;
  var JUMP_V = -1180;
  var MAGIC_W = 195 * (140 / 200);
  var MAGIC_H = 140;
  var MAGIC_SPEED = 780;
  var FIRE_GAP = 0.32;
  var ENEMY_W = 200 * (160 / 171);
  var ENEMY_H = 160;
  var ENEMY_X = 1480;
  var ENEMY_Y = 865;

  var GIRLS = {
    xiaolian: { id: "xiaolian", name: "Xiaolian", run: { w: 284, h: 420 }, jump: { w: 184, h: 321 } },
    "water-sister": { id: "water-sister", name: "Water sister", run: { w: 383, h: 420 }, jump: { w: 414, h: 419 } },
    "mermaid-queen": { id: "mermaid-queen", name: "Mermaid queen", run: { w: 209, h: 420 }, jump: { w: 248, h: 420 } },
    "fairy-queen": { id: "fairy-queen", name: "Fairy queen", run: { w: 300, h: 420 }, jump: { w: 215, h: 420 } },
    xiaoshui: { id: "xiaoshui", name: "Xiaoshui", run: { w: 329, h: 420 }, jump: { w: 312, h: 420 } },
  };
  var ORDER = ["xiaolian", "water-sister", "mermaid-queen", "fairy-queen", "xiaoshui"];

  var app = document.getElementById("app");
  var frame = document.getElementById("frame");
  var placeEl = document.getElementById("place");
  var lineEl = document.getElementById("line");
  var liveEl = document.getElementById("live");
  var girlEl = document.getElementById("girl");
  var enemyEl = document.getElementById("enemy");
  var againBtn = document.getElementById("again");

  var phase = "pick";
  var girl = null;
  var center = 0;
  var feet = FEET;
  var vy = 0;
  var facing = 1;
  var grounded = true;
  var pose = "run";
  var sparkles = 0;
  var fireCd = 0;
  var jumpLatch = false;
  var time = 0;
  var bob = 0;
  var enemyLift = 0;
  var enemyVy = 0;
  var invuln = 0;
  var shots = [];
  var pool = [];
  var held = { left: false, right: false, jump: false, fire: false };
  var keys = Object.create(null);
  var pendingJump = false;
  var pendingFire = false;
  var last = 0;

  ORDER.forEach(function (id) {
    ["run", "jump"].forEach(function (which) {
      var img = new Image();
      img.src = "sprites/" + id + "-" + which + ".png?v=1";
    });
  });
  ["sprites/magic-shot.png?v=1", "sprites/enemy.png?v=1", "stills/bg-side-scroll.png?v=1"].forEach(function (src) {
    var img = new Image();
    img.src = src;
  });

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function sizeOf(which) {
    var native = girl[which];
    return { w: native.w * SCALE, h: native.h * SCALE };
  }

  function place(el, x, y, w, h, mirror) {
    el.style.left = (x / FIELD_W * 100) + "%";
    el.style.top = (y / FIELD_H * 100) + "%";
    el.style.width = (w / FIELD_W * 100) + "%";
    el.style.height = (h / FIELD_H * 100) + "%";
    el.classList.toggle("mirror", !!mirror);
  }

  function shotNode() {
    var img = document.createElement("img");
    img.className = "actor shot";
    img.alt = "";
    img.width = 195;
    img.height = 200;
    img.draggable = false;
    img.decoding = "async";
    img.src = "sprites/magic-shot.png?v=1";
    frame.appendChild(img);
    return img;
  }

  function showPick() {
    phase = "pick";
    girl = null;
    shots.forEach(function (shot) { shot.el.classList.remove("on"); });
    shots = [];
    girlEl.classList.remove("on");
    enemyEl.classList.remove("on");
    app.dataset.phase = "pick";
    placeEl.textContent = "Pick one";
    lineEl.textContent = "Tap a girl";
    liveEl.textContent = "Pick one girl";
  }

  function startGirl(id) {
    girl = GIRLS[id];
    if (!girl) return;
    var run = sizeOf("run");
    center = START_LEFT + run.w / 2;
    feet = FEET;
    vy = 0;
    facing = 1;
    grounded = true;
    pose = "";
    sparkles = 0;
    fireCd = 0;
    jumpLatch = false;
    pendingJump = false;
    pendingFire = false;
    bob = 0;
    enemyLift = 0;
    enemyVy = 0;
    invuln = 0;
    shots.forEach(function (shot) { shot.el.classList.remove("on"); });
    shots = [];
    phase = "play";
    app.dataset.phase = "play";
    placeEl.textContent = girl.name;
    lineEl.textContent = "Sparkles 0";
    liveEl.textContent = girl.name + " runs";
    girlEl.classList.add("on");
    enemyEl.classList.add("on");
    render();
  }

  function movingLeft() {
    return held.left || keys.ArrowLeft;
  }

  function movingRight() {
    return held.right || keys.ArrowRight;
  }

  function jumpWanted() {
    return held.jump || keys.ArrowUp || keys.Space;
  }

  function fireWanted() {
    return held.fire || keys.KeyZ || keys.KeyF || keys.KeyM;
  }

  function spawnMagic(box) {
    var el = pool.pop() || shotNode();
    var x = facing > 0 ? box.x + box.w - 11 : box.x - MAGIC_W + 11;
    var y = box.y + box.h * 0.25;
    el.classList.add("on");
    shots.push({ x: x, y: y, vx: facing * MAGIC_SPEED, el: el });
    fireCd = FIRE_GAP;
  }

  function hitEnemy(shot, enemy) {
    return shot.x < enemy.x + enemy.w &&
      shot.x + MAGIC_W > enemy.x &&
      shot.y < enemy.y + enemy.h &&
      shot.y + MAGIC_H > enemy.y;
  }

  function render() {
    if (phase !== "play" || !girl) return;
    var body = sizeOf(grounded ? "run" : "jump");
    var nextPose = grounded ? "run" : "jump";
    if (pose !== nextPose) {
      pose = nextPose;
      girlEl.src = "sprites/" + girl.id + "-" + pose + ".png?v=1";
      girlEl.dataset.pose = pose;
      girlEl.dataset.girl = girl.id;
      girlEl.alt = girl.name;
    }
    var left = center - body.w / 2;
    var top = feet - body.h - (grounded ? bob : 0);
    place(girlEl, left, top, body.w, body.h, facing < 0);

    var enemyX = ENEMY_X + Math.sin(time * 0.8) * 60;
    var enemyY = ENEMY_Y - enemyLift;
    place(enemyEl, enemyX, enemyY, ENEMY_W, ENEMY_H, false);

    shots.forEach(function (shot) {
      place(shot.el, shot.x, shot.y, MAGIC_W, MAGIC_H, false);
    });
  }

  function step(dt) {
    if (phase !== "play" || !girl) return;
    time += dt;
    fireCd = Math.max(0, fireCd - dt);
    invuln = Math.max(0, invuln - dt);

    var leftHeld = movingLeft();
    var rightHeld = movingRight();
    if (leftHeld && !rightHeld) facing = -1;
    else if (rightHeld && !leftHeld) facing = 1;
    var dir = (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);
    center += dir * SPEED * dt;

    if (pendingJump || (jumpWanted() && !jumpLatch)) {
      jumpLatch = true;
      pendingJump = false;
      if (grounded) {
        vy = JUMP_V;
        grounded = false;
        bob = 0;
      }
    }
    if (!jumpWanted()) jumpLatch = false;

    if (!grounded) {
      vy += GRAVITY * dt;
      feet += vy * dt;
      if (feet >= FEET) {
        feet = FEET;
        vy = 0;
        grounded = true;
      }
    } else {
      feet = FEET;
      bob = dir ? Math.abs(Math.sin(time * 12)) * 8 : 0;
    }

    var body = sizeOf(grounded ? "run" : "jump");
    var half = body.w / 2;
    center = clamp(center, 24 + half, FIELD_W - 24 - half);

    var box = {
      x: center - half,
      y: feet - body.h - (grounded ? bob : 0),
      w: body.w,
      h: body.h,
    };

    if ((pendingFire || fireWanted()) && fireCd <= 0 && shots.length < 5) {
      spawnMagic(box);
      pendingFire = false;
    }

    var enemy = {
      x: ENEMY_X + Math.sin(time * 0.8) * 60,
      y: ENEMY_Y - enemyLift,
      w: ENEMY_W,
      h: ENEMY_H,
    };

    if (enemyLift > 0 || enemyVy > 0) {
      enemyLift += enemyVy * dt;
      enemyVy -= 2200 * dt;
      if (enemyLift <= 0) {
        enemyLift = 0;
        enemyVy = 0;
      }
    }

    var keep = [];
    shots.forEach(function (shot) {
      shot.x += shot.vx * dt;
      var gone = shot.x > FIELD_W || shot.x + MAGIC_W < 0;
      var hit = !gone && invuln <= 0 && hitEnemy(shot, enemy);
      if (hit) {
        sparkles += 1;
        enemyVy = 520;
        invuln = 0.4;
        lineEl.textContent = "Sparkles " + sparkles;
        liveEl.textContent = "Sparkle " + sparkles;
      }
      if (gone || hit) {
        shot.el.classList.remove("on");
        pool.push(shot.el);
      } else {
        keep.push(shot);
      }
    });
    shots = keep;
    render();
  }

  document.querySelectorAll("#picks button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      startGirl(btn.getAttribute("data-girl"));
    });
  });

  againBtn.addEventListener("click", showPick);

  function bindHold(id, name) {
    var btn = document.getElementById(id);
    function down(event) {
      if (event.button != null && event.button !== 0) return;
      event.preventDefault();
      held[name] = true;
      if (name === "jump") pendingJump = true;
      if (name === "fire") pendingFire = true;
      btn.classList.add("held");
      try {
        if (btn.setPointerCapture && event.pointerId != null) btn.setPointerCapture(event.pointerId);
      } catch (err) {
        /* A tap still counts when the pointer is already gone. */
      }
    }
    function up() {
      held[name] = false;
      btn.classList.remove("held");
    }
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("lostpointercapture", up);
  }

  bindHold("btn-left", "left");
  bindHold("btn-right", "right");
  bindHold("btn-jump", "jump");
  bindHold("btn-fire", "fire");

  window.addEventListener("keydown", function (event) {
    if (phase !== "play") return;
    if (event.code === "ArrowLeft" || event.code === "ArrowRight" || event.code === "ArrowUp" || event.code === "Space") {
      event.preventDefault();
    }
    if (!keys[event.code]) {
      if (event.code === "ArrowUp" || event.code === "Space") pendingJump = true;
      if (event.code === "KeyZ" || event.code === "KeyF" || event.code === "KeyM") pendingFire = true;
    }
    keys[event.code] = true;
  });

  window.addEventListener("keyup", function (event) {
    keys[event.code] = false;
  });

  window.addEventListener("blur", function () {
    keys = Object.create(null);
    held.left = held.right = held.jump = held.fire = false;
    document.querySelectorAll("#controls button.held").forEach(function (btn) {
      btn.classList.remove("held");
    });
  });

  function tick(now) {
    requestAnimationFrame(tick);
    if (!last) last = now;
    var dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    step(dt);
  }

  showPick();
  requestAnimationFrame(tick);
})();
