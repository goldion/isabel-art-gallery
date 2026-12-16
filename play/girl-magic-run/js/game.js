(function () {
  var FIELD_W = 1920;
  var FIELD_H = 1080;
  var SCALE = 380 / 420;
  var FEET = 1030;
  var HOME = 480;
  var LEAD = 110;
  var SPEED = 520;
  var GRAVITY = 2000;
  var JUMP_V = -1180;
  var FIRE_GAP = 0.32;
  var ENEMY_W = 200 * (160 / 171);
  var ENEMY_H = 160;
  var ENEMY_Y = 865;
  var POP_W = 320;
  var POP_H = 317;
  var POP_TIME = 0.55;
  var LOOK = 250;

  var GIRLS = {
    xiaolian: { id: "xiaolian", name: "Xiaolian", run: { w: 284, h: 420 }, jump: { w: 184, h: 321 } },
    "water-sister": { id: "water-sister", name: "Water sister", run: { w: 383, h: 420 }, jump: { w: 414, h: 419 } },
    "mermaid-queen": { id: "mermaid-queen", name: "Mermaid queen", run: { w: 209, h: 420 }, jump: { w: 248, h: 420 } },
    "fairy-queen": { id: "fairy-queen", name: "Fairy queen", run: { w: 300, h: 420 }, jump: { w: 215, h: 420 } },
    xiaoshui: { id: "xiaoshui", name: "Xiaoshui", run: { w: 329, h: 420 }, jump: { w: 312, h: 420 } },
  };
  var ORDER = ["xiaolian", "water-sister", "mermaid-queen", "fairy-queen", "xiaoshui"];

  var MAGIC = {
    xiaolian: {
      file: "sprites/magic-xiaolian-star.png?v=2",
      w: 200,
      h: 108,
      speed: 900,
      kind: "straight",
    },
    "water-sister": {
      file: "sprites/magic-water-sister-puff.png?v=2",
      w: 320,
      h: 146,
      speed: 540,
      kind: "wave",
      amp: 78,
      freq: 6,
    },
    "mermaid-queen": {
      file: "sprites/magic-mermaid-queen-bubble.png?v=2",
      w: 300,
      h: 254,
      speed: 320,
      kind: "straight",
    },
    "fairy-queen": {
      file: "sprites/magic-fairy-queen-sparkle.png?v=2",
      w: 240,
      h: 168,
      speed: 700,
      kind: "split",
    },
    xiaoshui: {
      file: "sprites/magic-xiaoshui-sparkle.png?v=2",
      w: 195 * (140 / 200),
      h: 140,
      speed: 780,
      kind: "straight",
    },
  };

  var app = document.getElementById("app");
  var frame = document.getElementById("frame");
  var placeEl = document.getElementById("place");
  var lineEl = document.getElementById("line");
  var liveEl = document.getElementById("live");
  var girlEl = document.getElementById("girl");
  var bgA = document.getElementById("bg-a");
  var bgB = document.getElementById("bg-b");
  var againBtn = document.getElementById("again");

  var phase = "pick";
  var girl = null;
  var center = HOME;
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
  var scroll = 0;
  var spawnIn = 1.2;
  var magics = [];
  var magicPool = [];
  var blobs = [];
  var blobPool = [];
  var held = { left: false, right: false, jump: false, fire: false };
  var keys = Object.create(null);
  var pendingJump = false;
  var pendingFire = false;
  var last = 0;

  function preload(src) {
    var img = new Image();
    img.src = src;
  }

  ORDER.forEach(function (id) {
    preload("sprites/" + id + "-run.png?v=1");
    preload("sprites/" + id + "-jump.png?v=1");
    preload(MAGIC[id].file);
  });
  preload("sprites/enemy.png?v=1");
  preload("sprites/blob-pop.png?v=2");
  preload("stills/bg-side-scroll-tile.png?v=2");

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

  function magicNode(file) {
    var img = magicPool.pop();
    if (!img) {
      img = document.createElement("img");
      img.className = "actor shot";
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      frame.appendChild(img);
    }
    img.src = file;
    img.classList.add("on");
    return img;
  }

  function retireMagic(shot) {
    shot.el.classList.remove("on");
    magicPool.push(shot.el);
  }

  function blobNode() {
    var img = blobPool.pop();
    if (!img) {
      img = document.createElement("img");
      img.className = "actor blob";
      img.alt = "";
      img.width = 200;
      img.height = 171;
      img.draggable = false;
      img.decoding = "async";
      frame.appendChild(img);
    }
    img.src = "sprites/enemy.png?v=1";
    img.classList.add("on");
    return img;
  }

  function retireBlob(blob) {
    blob.el.classList.remove("on");
    blob.el.src = "sprites/enemy.png?v=1";
    blobPool.push(blob.el);
  }

  function clearActors() {
    magics.forEach(retireMagic);
    magics = [];
    blobs.forEach(retireBlob);
    blobs = [];
  }

  function releaseInputs() {
    keys = Object.create(null);
    held.left = held.right = held.jump = held.fire = false;
    pendingJump = false;
    pendingFire = false;
    jumpLatch = false;
    document.querySelectorAll("#controls button.held").forEach(function (btn) {
      btn.classList.remove("held");
    });
  }

  function showPick() {
    phase = "pick";
    girl = null;
    clearActors();
    girlEl.classList.remove("on");
    app.dataset.phase = "pick";
    placeEl.textContent = "Pick one";
    lineEl.textContent = "Tap a girl";
    liveEl.textContent = "Pick one girl";
    releaseInputs();
  }

  function spawnBlob(worldX, speed) {
    blobs.push({
      worldX: worldX,
      y: ENEMY_Y,
      w: ENEMY_W,
      h: ENEMY_H,
      speed: speed,
      state: "walk",
      pop: 0,
      el: blobNode(),
    });
  }

  function seedBlobs() {
    spawnBlob(scroll + 1220, 240);
    spawnBlob(scroll + 1760, 255);
    spawnBlob(scroll + 2320, 248);
    spawnIn = 1.35;
  }

  function startGirl(id) {
    girl = GIRLS[id];
    if (!girl) return;
    clearActors();
    center = HOME;
    feet = FEET;
    vy = 0;
    facing = 1;
    grounded = true;
    pose = "";
    sparkles = 0;
    fireCd = 0;
    bob = 0;
    scroll = 0;
    phase = "play";
    app.dataset.phase = "play";
    placeEl.textContent = girl.name;
    lineEl.textContent = "Sparkles 0";
    liveEl.textContent = girl.name + " runs";
    girlEl.classList.add("on");
    releaseInputs();
    seedBlobs();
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

  function bodyBox() {
    var body = sizeOf(grounded ? "run" : "jump");
    return {
      x: center - body.w / 2,
      y: feet - body.h - (grounded ? bob : 0),
      w: body.w,
      h: body.h,
    };
  }

  function doJump() {
    vy = JUMP_V;
    grounded = false;
    bob = 0;
  }

  function groundMagicY(h) {
    var mid = ENEMY_Y + ENEMY_H * 0.5;
    return clamp(mid - h * 0.5, 12, FEET - h - 8);
  }

  function spawnMagic(box) {
    var spec = MAGIC[girl.id];
    var x = facing > 0 ? box.x + box.w * 0.62 : box.x + box.w * 0.38 - spec.w;
    var y = grounded ? groundMagicY(spec.h) : clamp(box.y + box.h * 0.22, 12, FEET - spec.h - 20);
    var shot = {
      x: x,
      y: y,
      baseY: y,
      vx: facing * spec.speed,
      vy: 0,
      w: spec.w,
      h: spec.h,
      el: magicNode(spec.file),
      kind: spec.kind,
      age: 0,
      file: spec.file,
      amp: spec.amp || 0,
      freq: spec.freq || 0,
    };
    magics.push(shot);
    fireCd = FIRE_GAP;
  }

  function makePiece(parent, sign) {
    var w = parent.w * 0.74;
    var h = parent.h * 0.74;
    return {
      x: parent.x + parent.w * 0.12,
      y: parent.y + (parent.h - h) / 2 + sign * 18,
      baseY: 0,
      vx: parent.vx,
      vy: sign * 210,
      w: w,
      h: h,
      el: magicNode(parent.file),
      kind: "piece",
      age: 0,
      file: parent.file,
      amp: 0,
      freq: 0,
    };
  }

  function overlaps(shot, blob) {
    var sx = blob.worldX - scroll;
    var padX = shot.w * 0.1;
    var padY = 0;
    return shot.x + padX < sx + blob.w &&
      shot.x + shot.w - padX > sx &&
      shot.y + padY < blob.y + blob.h &&
      shot.y + shot.h - padY > blob.y;
  }

  function popBlob(blob) {
    blob.state = "pop";
    blob.pop = POP_TIME;
    blob.el.src = "sprites/blob-pop.png?v=2";
    sparkles += 1;
    lineEl.textContent = "Sparkles " + sparkles;
    liveEl.textContent = "Sparkle " + sparkles;
  }

  function blobClose(box) {
    var i, blob, sx, gapRight, gapLeft;
    for (i = 0; i < blobs.length; i++) {
      blob = blobs[i];
      if (blob.state !== "walk") continue;
      sx = blob.worldX - scroll;
      gapRight = sx - (box.x + box.w);
      gapLeft = box.x - (sx + blob.w);
      if (gapRight < 0 && gapLeft < 0) return true;
      if (gapRight >= 0 && gapRight < LOOK) return true;
      if (gapLeft >= 0 && gapLeft < 160) return true;
    }
    return false;
  }

  function renderGround() {
    var wrap = scroll % FIELD_W;
    if (wrap < 0) wrap += FIELD_W;
    var x0 = -wrap;
    bgA.style.left = (x0 / FIELD_W * 100) + "%";
    bgB.style.left = ((x0 + FIELD_W) / FIELD_W * 100) + "%";
  }

  function render() {
    if (phase !== "play" || !girl) return;
    renderGround();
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

    blobs.forEach(function (blob) {
      var sx = blob.worldX - scroll;
      if (blob.state === "pop") {
        place(blob.el, sx + (blob.w - POP_W) / 2, blob.y + (blob.h - POP_H) / 2, POP_W, POP_H, false);
      } else {
        place(blob.el, sx, blob.y, blob.w, blob.h, false);
      }
    });

    magics.forEach(function (shot) {
      place(shot.el, shot.x, shot.y, shot.w, shot.h, shot.vx < 0);
    });
  }

  function walkingCount() {
    var n = 0;
    blobs.forEach(function (blob) {
      if (blob.state === "walk") n += 1;
    });
    return n;
  }

  function step(dt) {
    if (phase !== "play" || !girl) return;
    time += dt;
    fireCd = Math.max(0, fireCd - dt);

    var leftHeld = movingLeft();
    var rightHeld = movingRight();
    var dir = 0;
    if (leftHeld && !rightHeld) {
      facing = -1;
      dir = -1;
    } else if (rightHeld && !leftHeld) {
      facing = 1;
      dir = 1;
    }
    if (dir) scroll += dir * SPEED * dt;
    var screenTarget = HOME + dir * LEAD;
    center += (screenTarget - center) * Math.min(1, dt * 6);

    var half = sizeOf(grounded ? "run" : "jump").w / 2;
    center = clamp(center, 20 + half, FIELD_W - 20 - half);

    if (pendingJump || (jumpWanted() && !jumpLatch)) {
      jumpLatch = true;
      pendingJump = false;
      if (grounded) doJump();
    }
    if (!jumpWanted()) jumpLatch = false;

    if (grounded && blobClose(bodyBox())) doJump();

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

    var box = bodyBox();
    if ((pendingFire || fireWanted()) && fireCd <= 0 && magics.length < 5) {
      spawnMagic(box);
      pendingFire = false;
    }

    spawnIn -= dt;
    if (spawnIn <= 0 && walkingCount() < 4) {
      var far = scroll + FIELD_W + 80;
      blobs.forEach(function (blob) {
        if (blob.state === "walk" && blob.worldX + 380 > far) far = blob.worldX + 420;
      });
      spawnBlob(far + Math.random() * 120, 220 + Math.random() * 110);
      spawnIn = 1.15 + Math.random() * 0.75;
    }

    var nextBlobs = [];
    blobs.forEach(function (blob) {
      if (blob.state === "walk") blob.worldX -= blob.speed * dt;
      if (blob.state === "pop") {
        blob.pop -= dt;
        if (blob.pop <= 0) {
          retireBlob(blob);
          return;
        }
      }
      var sx = blob.worldX - scroll;
      if (blob.state === "walk" && (sx + blob.w < -40 || sx > FIELD_W + 520)) {
        retireBlob(blob);
        return;
      }
      nextBlobs.push(blob);
    });
    blobs = nextBlobs;

    var keep = [];
    var extra = [];
    magics.forEach(function (shot) {
      shot.age += dt;
      shot.x += shot.vx * dt;
      if (shot.kind === "wave") {
        shot.y = shot.baseY + Math.sin(shot.age * shot.freq) * shot.amp;
      } else if (shot.vy) {
        shot.y += shot.vy * dt;
      }

      if (shot.kind === "split" && shot.age >= 0.34) {
        extra.push(makePiece(shot, -1));
        extra.push(makePiece(shot, 1));
        retireMagic(shot);
        return;
      }

      var gone = shot.x > FIELD_W + 30 || shot.x + shot.w < -30 || shot.y > FIELD_H || shot.y + shot.h < -30;
      var hit = false;
      if (!gone) {
        blobs.forEach(function (blob) {
          if (hit || blob.state !== "walk") return;
          if (overlaps(shot, blob)) {
            hit = true;
            popBlob(blob);
          }
        });
      }
      if (gone || hit) retireMagic(shot);
      else keep.push(shot);
    });
    magics = keep.concat(extra);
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
    releaseInputs();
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
