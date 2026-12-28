(function () {
  var COL_X = [20.5, 40.0, 59.7, 79.3];
  var ROW = [
    { top: 31.0, height: 19.2, foot: 47.4 },
    { top: 52.0, height: 19.0, foot: 70.4 },
    { top: 72.8, height: 20.8, foot: 91.9 },
  ];
  var TILE_W = 17.6;
  var ROW_NAME = ["Far row", "Middle row", "Near row"];
  var ORDER = ["isabel", "maisie", "ivi", "jan"];
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var BATTLES = [
    { id: "trash", name: "Trash Monster", src: "assets/cutouts/trash-monster.png?v=2" },
    { id: "leaf", name: "Leaf Monster", src: "assets/cutouts/leaf-monster.png?v=1" },
    { id: "pebble", name: "Pebble Monster", src: "assets/cutouts/pebble-monster.png?v=1" },
    { id: "puddle", name: "Puddle Monster", src: "assets/cutouts/puddle-monster.png?v=1" },
    { id: "mushroom", name: "Mushroom Monster", src: "assets/cutouts/mushroom-monster.png?v=1" },
  ];
  var FINAL_BATTLE = BATTLES.length - 1;
  var SRC = {
    isabel: "assets/cutouts/isabel-bow.png?v=1",
    maisie: "assets/cutouts/maisie.png?v=2",
    ivi: "assets/cutouts/ivi.png?v=2",
    jan: "assets/cutouts/jan.png?v=2",
    arrow: "assets/cutouts/arrow.png?v=1",
  };

  var battleIndex = 0;
  var leafDodged = false;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var app = document.getElementById("app");
  var titleEl = document.getElementById("title");
  var hintEl = document.getElementById("hint");
  var liveEl = document.getElementById("live");
  var rosterEl = document.getElementById("roster");
  var actionsEl = document.getElementById("actions");
  var tilesEl = document.getElementById("tiles");
  var piecesEl = document.getElementById("pieces");

  var units = null;
  var phase = "place";
  var selected = "maisie";
  var active = null;
  var mode = "act";
  var turn = null;
  var guard = false;
  var timer = 0;
  var fxHit = {};
  var fxPop = {};
  var fxLabel = null;
  var fxSparkle = null;
  var fxBounce = null;
  var fxFlop = null;
  var fxBurst = null;
  var busy = false;
  var arrowFlight = 0;

  function freshUnit(spec) {
    return {
      id: spec.id,
      name: spec.name,
      c: spec.c,
      r: spec.r,
      hearts: spec.max,
      max: spec.max,
      move: spec.move,
      skill: spec.skill,
      skillName: spec.skillName,
      friend: spec.friend,
      placed: spec.placed,
    };
  }

  function fresh() {
    return {
      isabel: freshUnit({
        id: "isabel", name: "Isabel", c: 0, r: 2, max: 3, move: 1,
        skill: "front", skillName: "In front", friend: true, placed: true,
      }),
      maisie: freshUnit({
        id: "maisie", name: "Maisie", c: null, r: null, max: 2, move: 1,
        skill: "mend", skillName: "Mend", friend: true, placed: false,
      }),
      ivi: freshUnit({
        id: "ivi", name: "Ivi", c: null, r: null, max: 2, move: 1,
        skill: "big", skillName: "Big hit", friend: true, placed: false,
      }),
      jan: freshUnit({
        id: "jan", name: "Jan", c: null, r: null, max: 2, move: 2,
        skill: "pounce", skillName: "Pounce", friend: true, placed: false,
      }),
      monster: freshMonsterUnit(),
    };
  }

  function battleDef() {
    return BATTLES[battleIndex];
  }

  function monsterKind() {
    return battleDef().id;
  }

  function monsterBattleStats() {
    var kind = monsterKind();
    if (kind === "pebble") return { max: 7, move: 1, hit: 1 };
    if (kind === "puddle") return { max: 5, move: 2, hit: 1 };
    if (kind === "mushroom") return { max: 5, move: 1, hit: 2 };
    return { max: 5, move: 1, hit: 1 };
  }

  function freshMonsterUnit() {
    var b = battleDef();
    var stats = monsterBattleStats();
    return freshUnit({
      id: "monster", name: b.name, c: 2, r: 0, max: stats.max, move: stats.move,
      skill: "", skillName: "", friend: false, placed: true,
    });
  }

  function pieceSrc(u) {
    if (u.id === "monster") return battleDef().src;
    return SRC[u.id];
  }

  function heartTop(u) {
    var tall = u.id === "monster" ? 21 : 29.4;
    var gap = u.id === "monster" ? 1.4 : 2.0;
    return ROW[u.r].foot - tall - gap;
  }

  function setupNearRow() {
    ORDER.forEach(function (id, i) {
      var u = units[id];
      u.c = i;
      u.r = 2;
      u.placed = true;
      u.hearts = u.max;
    });
  }

  function resetMonsterForBattle() {
    units.monster = freshMonsterUnit();
    leafDodged = false;
  }

  function say(text) {
    liveEl.textContent = "";
    window.setTimeout(function () {
      liveEl.textContent = text;
    }, 30);
  }

  function setCopy(title, hint, announce) {
    titleEl.textContent = title;
    hintEl.textContent = hint;
    if (announce) say(announce);
  }

  function later(fn, ms) {
    window.clearTimeout(timer);
    timer = window.setTimeout(fn, reduceMotion ? Math.min(ms, 220) : ms);
  }

  function cancelLater() {
    window.clearTimeout(timer);
    timer = 0;
  }

  function key(c, r) { return c + "," + r; }

  function eachUnit(fn) {
    Object.keys(units).forEach(function (id) { fn(units[id]); });
  }

  function livingFriends() {
    return ORDER.map(function (id) { return units[id]; }).filter(function (u) {
      return u.hearts > 0 && u.c != null;
    });
  }

  function unitAt(c, r) {
    var found = null;
    eachUnit(function (u) {
      if (u.c === c && u.r === r) found = u;
    });
    return found;
  }

  function isEmpty(c, r) {
    return !unitAt(c, r);
  }

  function adjacent(a, b) {
    if (!a || !b || a.c == null || b.c == null) return false;
    return Math.abs(a.c - b.c) + Math.abs(a.r - b.r) === 1;
  }

  function sameLine(a, b) {
    if (!a || !b || a.c == null || b.c == null) return false;
    if (a.c === b.c && a.r === b.r) return false;
    return a.c === b.c || a.r === b.r;
  }

  function canHit(unit) {
    if (!unit || units.monster.hearts <= 0) return false;
    if (unit.id === "isabel") return sameLine(unit, units.monster);
    return adjacent(unit, units.monster);
  }

  function shotAngle(from, to) {
    if (to.c > from.c) return 0;
    if (to.c < from.c) return 180;
    if (to.r < from.r) return -90;
    return 90;
  }

  function nextUnplaced() {
    for (var i = 0; i < ORDER.length; i++) {
      var id = ORDER[i];
      if (id !== "isabel" && !units[id].placed) return id;
    }
    return null;
  }

  function allPlaced() {
    return units.maisie.placed && units.ivi.placed && units.jan.placed;
  }

  function reachable(unit) {
    var start = turn && turn.id === unit.id ? turn.origin : { c: unit.c, r: unit.r };
    var blocked = {};
    eachUnit(function (u) {
      if (u.c == null || u.id === unit.id) return;
      blocked[key(u.c, u.r)] = true;
    });
    var dist = {};
    var q = [{ c: start.c, r: start.r, d: 0 }];
    dist[key(start.c, start.r)] = 0;
    var head = 0;
    while (head < q.length) {
      var n = q[head++];
      if (n.d >= unit.move) continue;
      for (var i = 0; i < DIRS.length; i++) {
        var c = n.c + DIRS[i][0];
        var r = n.r + DIRS[i][1];
        if (c < 0 || c > 3 || r < 0 || r > 2) continue;
        var k = key(c, r);
        if (Object.prototype.hasOwnProperty.call(dist, k) || blocked[k]) continue;
        dist[k] = n.d + 1;
        q.push({ c: c, r: r, d: n.d + 1 });
      }
    }
    delete dist[key(unit.c, unit.r)];
    return dist;
  }

  function mendTargets(maisie) {
    var list = [];
    ORDER.forEach(function (id) {
      var f = units[id];
      if (f.hearts <= 0 || f.hearts >= f.max || f.c == null) return;
      if (f.id === maisie.id || adjacent(maisie, f)) list.push(f);
    });
    return list;
  }

  function canFront(isabel) {
    if (isabel.hearts <= 0) return false;
    if (adjacent(isabel, units.monster) && units.monster.hearts > 0) return true;
    return ORDER.some(function (id) {
      return id !== "isabel" && units[id].hearts > 0 && adjacent(isabel, units[id]);
    });
  }

  function pounceLanding(jan) {
    var monster = units.monster;
    if (monster.hearts <= 0 || jan.c == null) return null;
    var dc = monster.c - jan.c;
    var dr = monster.r - jan.r;
    var straight = (dc === 0 && Math.abs(dr) === 2) || (dr === 0 && Math.abs(dc) === 2);
    if (!straight) return null;
    var c = jan.c + Math.sign(dc);
    var r = jan.r + Math.sign(dr);
    if (unitAt(c, r)) return null;
    return { c: c, r: r };
  }

  function showPiece(u) {
    if (u.id === "monster" || u.id === "isabel") return true;
    return !!u.placed && u.c != null;
  }

  function heartsOn() {
    return phase === "fight" || phase === "ko" || phase === "win" || phase === "lose";
  }

  function syncPieces() {
    var seen = {};
    var bounceId = fxBounce;
    var flopId = fxFlop;
    fxBounce = null;
    fxFlop = null;
    eachUnit(function (u) {
      if (!showPiece(u)) return;
      seen[u.id] = true;
      var el = document.getElementById("piece-" + u.id);
      if (!el) {
        el = document.createElement("div");
        el.id = "piece-" + u.id;
        el.className = "piece" + (u.id === "monster" ? " monster" : "") + (u.id === "isabel" ? " isabel" : "");
        var img = document.createElement("img");
        img.alt = "";
        img.draggable = false;
        img.decoding = "async";
        img.src = pieceSrc(u);
        el.appendChild(img);
        piecesEl.appendChild(el);
      }
      var img = el.querySelector("img");
      var wantSrc = pieceSrc(u);
      if (img.getAttribute("src") !== wantSrc) img.src = wantSrc;
      el.style.left = COL_X[u.c] + "%";
      el.style.top = ROW[u.r].foot + "%";
      el.style.zIndex = String(4 + u.r);
      el.classList.toggle("active", phase === "fight" && active === u.id && u.hearts > 0);
      if (fxHit[u.id]) {
        delete fxHit[u.id];
        flashPiece(el);
      }
      if (bounceId === u.id) bouncePiece(el);
      if (flopId === u.id) flopPiece(el);
      el.classList.toggle("down", heartsOn() && u.hearts <= 0 && !el.classList.contains("flop"));
      var hearts = document.getElementById("hearts-" + u.id);
      if (!heartsOn()) {
        if (hearts) hearts.remove();
      } else {
        if (!hearts) {
          hearts = document.createElement("div");
          hearts.id = "hearts-" + u.id;
          hearts.className = "hearts";
          var pips = document.createElement("div");
          pips.className = "pips";
          hearts.appendChild(pips);
          piecesEl.appendChild(hearts);
        }
        hearts.hidden = false;
        hearts.style.left = COL_X[u.c] + "%";
        hearts.style.top = heartTop(u) + "%";
        hearts.style.zIndex = "8";
        hearts.classList.toggle("wide", u.id === "monster" && u.max > 5);
        var label = u.name + ", " + u.hearts + " of " + u.max + " hearts";
        hearts.setAttribute("aria-label", label);
        applyPips(hearts.querySelector(".pips"), u);
        var badge = hearts.querySelector(".badge");
        if (u.id === "isabel" && guard) {
          if (!badge) {
            badge = document.createElement("span");
            badge.className = "badge";
            badge.textContent = "Front";
            hearts.insertBefore(badge, hearts.firstChild);
          }
        } else if (badge) {
          badge.remove();
        }
      }
    });
    Array.prototype.slice.call(piecesEl.children).forEach(function (el) {
      var id = el.id.indexOf("hearts-") === 0 ? el.id.slice(7) : el.id.replace(/^piece-/, "");
      if (!seen[id]) el.remove();
    });
  }

  function syncTiles() {
    var spots = {};
    var picks = {};
    if (phase === "fight" && active && units[active] && units[active].friend && mode === "move") {
      spots = reachable(units[active]);
    }
    if (phase === "fight" && mode === "mend") {
      mendTargets(units.maisie).forEach(function (f) { picks[key(f.c, f.r)] = true; });
    }
    tilesEl.replaceChildren();
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 4; c++) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tile";
        btn.style.left = (COL_X[c] - TILE_W / 2) + "%";
        btn.style.top = ROW[r].top + "%";
        btn.style.width = TILE_W + "%";
        btn.style.height = ROW[r].height + "%";
        btn.dataset.c = String(c);
        btn.dataset.r = String(r);
        var k = key(c, r);
        var empty = isEmpty(c, r);
        var suggest = phase === "place" && empty && r === 2 && c > 0;
        var open = phase === "place" && empty && !!selected;
        var move = !!spots[k];
        var pick = !!picks[k];
        var here = phase === "fight" && active && units[active] && units[active].c === c && units[active].r === r;
        btn.classList.toggle("suggest", suggest);
        btn.classList.toggle("open", open && !suggest);
        btn.classList.toggle("move", move);
        btn.classList.toggle("pick", pick);
        btn.classList.toggle("here", here && !move && !pick);
        btn.disabled = !(open || move || pick);
        var who = unitAt(c, r);
        var label = ROW_NAME[r] + ", tile " + (c + 1);
        if (who) label += ", " + who.name;
        if (suggest) label += ", suggested spot";
        if (move) label += ", move here";
        if (pick) label += ", mend";
        btn.setAttribute("aria-label", label);
        tilesEl.appendChild(btn);
      }
    }
  }

  function roleHint(id) {
    if (id === "isabel") return "Isabel can shoot along her row or column. In front takes the next hit.";
    if (id === "maisie") return "Mend restores one heart.";
    if (id === "ivi") return "Big hit is stronger up close.";
    if (id === "jan") return "Jan can move two steps.";
    return "";
  }

  function readyHint() {
    var off = [];
    ORDER.forEach(function (id) {
      var u = units[id];
      if (u.r === 2) return;
      off.push(u.name + " is on the " + (u.r === 0 ? "far row" : "middle row"));
    });
    if (!off.length) return "The near row is Isabel, Maisie, Ivi, and Jan. Tap Start.";
    return off.join(". ") + ". Tap Start.";
  }

  function noteHit(id) {
    fxHit[id] = true;
  }

  function noteHearts(id, from, to) {
    if (from === to) return;
    fxPop[id] = { from: from, to: to };
  }

  function noteLabel(text, unit) {
    if (!unit || unit.c == null) return;
    fxLabel = { text: text, c: unit.c };
  }

  function noteSparkle(unit) {
    if (!unit || unit.c == null) return;
    fxSparkle = { id: unit.id, c: unit.c, r: unit.r };
  }

  function noteBounce(id) {
    fxBounce = id;
  }

  function noteFlop(unit) {
    if (!unit) return;
    fxFlop = unit.id;
  }

  function noteBurst(unit) {
    if (!unit || unit.c == null) return;
    fxBurst = { id: unit.id, c: unit.c, r: unit.r };
  }

  function flashPiece(el) {
    el.classList.remove("hit");
    void el.offsetWidth;
    el.classList.add("hit");
    window.clearTimeout(el._hitTimer);
    el._hitTimer = window.setTimeout(function () {
      el.classList.remove("hit");
    }, reduceMotion ? 280 : 520);
  }

  function bouncePiece(el) {
    el.classList.remove("skill");
    void el.offsetWidth;
    el.classList.add("skill");
    window.clearTimeout(el._skillTimer);
    el._skillTimer = window.setTimeout(function () {
      el.classList.remove("skill");
    }, reduceMotion ? 200 : 560);
  }

  function flopPiece(el) {
    el.classList.remove("flop");
    void el.offsetWidth;
    el.classList.add("flop");
  }

  function applyPips(pips, u) {
    var pop = fxPop[u.id];
    if (pop) delete fxPop[u.id];
    var lo = pop ? Math.min(pop.from, pop.to) : -1;
    var hi = pop ? Math.max(pop.from, pop.to) : -1;
    var dir = pop ? (pop.to > pop.from ? "pop-up" : "pop-down") : "";
    if (pips.childElementCount !== u.max) {
      pips.replaceChildren();
      for (var i = 0; i < u.max; i++) {
        var created = document.createElement("span");
        created.setAttribute("aria-hidden", "true");
        created.textContent = "♥";
        pips.appendChild(created);
      }
    }
    for (var n = 0; n < pips.children.length; n++) {
      var pip = pips.children[n];
      var queued = !!(dir && n >= lo && n < hi);
      var keep = pip.classList.contains("pop-up") ? "pop-up" : (pip.classList.contains("pop-down") ? "pop-down" : "");
      var use = queued ? dir : keep;
      var on = n < u.hearts;
      var next = "heart " + (on ? "on" : "off") + (use ? " " + use : "");
      if (pip.className !== next) {
        if (queued) {
          pip.className = "heart " + (on ? "on" : "off");
          void pip.offsetWidth;
        }
        pip.className = next;
      }
      if (queued) {
        window.clearTimeout(pip._popTimer);
        (function (node) {
          node._popTimer = window.setTimeout(function () {
            node.classList.remove("pop-up", "pop-down");
          }, reduceMotion ? 240 : 680);
        })(pip);
      }
    }
  }

  function fxHost() {
    return document.getElementById("fx");
  }

  function clearSkillLabel() {
    var host = fxHost();
    if (!host) return;
    window.clearTimeout(host._labelTimer);
    Array.prototype.forEach.call(host.querySelectorAll(".fx-label"), function (el) {
      el.remove();
    });
  }

  function pendingFightFx() {
    return !!(
      fxLabel || fxSparkle || fxBounce || fxFlop || fxBurst ||
      Object.keys(fxHit).length || Object.keys(fxPop).length
    );
  }

  function syncLabel() {
    if (!fxLabel) return;
    var spec = fxLabel;
    fxLabel = null;
    var host = fxHost();
    if (!host) return;
    clearSkillLabel();
    var el = document.createElement("p");
    el.className = "fx-label";
    el.textContent = spec.text;
    el.style.left = COL_X[spec.c] + "%";
    el.style.top = "16.4%";
    host.appendChild(el);
    void el.offsetWidth;
    el.classList.add("show");
    host._labelTimer = window.setTimeout(function () {
      if (el.parentNode) el.remove();
    }, reduceMotion ? 900 : 1250);
  }

  function bodyTop(unit) {
    var lift = unit.id === "monster" ? 11 : 22;
    return ROW[unit.r].foot - lift;
  }

  function addBits(className, spec, offsets) {
    var host = fxHost();
    if (!host || !spec) return;
    var node = document.createElement("div");
    node.className = className;
    node.style.left = COL_X[spec.c] + "%";
    node.style.top = bodyTop(spec) + "%";
    offsets.forEach(function (pair) {
      var bit = document.createElement("i");
      bit.style.setProperty("--dx", pair[0] + "px");
      bit.style.setProperty("--dy", pair[1] + "px");
      node.appendChild(bit);
    });
    host.appendChild(node);
    window.setTimeout(function () {
      if (node.parentNode) node.remove();
    }, reduceMotion ? 320 : 780);
  }

  function syncSparkle() {
    if (!fxSparkle) return;
    var spec = fxSparkle;
    fxSparkle = null;
    addBits("fx-sparkle", spec, [
      [0, -20], [-18, -12], [18, -14], [-24, 2], [22, 0], [-8, 10], [8, -4],
    ]);
  }

  function syncBurst() {
    if (!fxBurst) return;
    var spec = fxBurst;
    fxBurst = null;
    addBits("fx-burst", spec, [
      [0, -36], [28, -18], [36, 8], [16, 32], [-18, 30], [-36, 6], [-26, -20], [8, 16],
    ]);
  }

  function syncWinCard() {
    var board = document.getElementById("board");
    var existing = document.getElementById("win-veil");
    if (phase !== "win" || battleIndex !== FINAL_BATTLE) {
      if (existing) existing.remove();
      return;
    }
    if (existing || !board) return;
    var veil = document.createElement("div");
    veil.id = "win-veil";
    veil.setAttribute("aria-hidden", "true");
    var card = document.createElement("div");
    card.className = "win-card";
    var kicker = document.createElement("p");
    kicker.className = "win-kicker";
    kicker.textContent = "Cat Kingdom Tactics";
    var heading = document.createElement("p");
    heading.className = "win-title";
    heading.textContent = "We did it";
    var slot = document.createElement("div");
    slot.className = "win-art-slot";
    var art = document.createElement("img");
    art.className = "win-art";
    art.alt = "";
    art.width = 1024;
    art.height = 512;
    art.draggable = false;
    art.decoding = "async";
    art.src = "assets/win/we-did-it.png?v=1";
    slot.appendChild(art);
    var lead = document.createElement("p");
    lead.className = "win-lead";
    lead.textContent = "The Mushroom Monster is beaten";
    var sub = document.createElement("p");
    sub.className = "win-sub";
    sub.textContent = "Every monster is out.";
    card.appendChild(kicker);
    card.appendChild(heading);
    card.appendChild(slot);
    card.appendChild(lead);
    card.appendChild(sub);
    veil.appendChild(card);
    board.appendChild(veil);
  }

  function clearArrow() {
    window.clearTimeout(arrowFlight);
    arrowFlight = 0;
    var host = fxHost();
    if (!host) return;
    Array.prototype.forEach.call(host.querySelectorAll(".fx-arrow"), function (el) {
      el.remove();
    });
  }

  function flyArrow(from, to, done) {
    var host = fxHost();
    clearArrow();
    if (!host || !from || !to || from.c == null || to.c == null) {
      done();
      return;
    }
    var img = document.createElement("img");
    img.className = "fx-arrow";
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    img.src = SRC.arrow;
    img.style.setProperty("--rot", shotAngle(from, to) + "deg");
    var x0 = COL_X[from.c];
    var y0 = bodyTop(from) + 8;
    var x1 = COL_X[to.c];
    var y1 = bodyTop(to) + 6;
    img.style.left = x0 + "%";
    img.style.top = y0 + "%";
    host.appendChild(img);
    var ms = reduceMotion ? 220 : 680;
    window.requestAnimationFrame(function () {
      img.style.transition = "left " + ms + "ms linear, top " + ms + "ms linear";
      img.style.left = x1 + "%";
      img.style.top = y1 + "%";
    });
    arrowFlight = window.setTimeout(function () {
      arrowFlight = 0;
      if (img.parentNode) img.remove();
      done();
    }, ms);
  }

  function clearFightFx() {
    busy = false;
    clearArrow();
    fxHit = {};
    fxPop = {};
    fxLabel = null;
    fxSparkle = null;
    fxBounce = null;
    fxFlop = null;
    fxBurst = null;
    Array.prototype.forEach.call(piecesEl.querySelectorAll(".hearts"), function (el) {
      el.remove();
    });
    Array.prototype.forEach.call(piecesEl.querySelectorAll(".piece"), function (el) {
      el.classList.remove("hit", "flop", "skill");
      window.clearTimeout(el._hitTimer);
      window.clearTimeout(el._skillTimer);
    });
    var veil = document.getElementById("win-veil");
    if (veil) veil.remove();
    var host = fxHost();
    if (!host) return;
    window.clearTimeout(host._labelTimer);
    host.replaceChildren();
  }

  function renderChrome() {
    app.dataset.phase = phase;
    if (phase === "place") {
      var who = selected ? units[selected].name : "";
      var hint = who
        ? "Isabel is on a spot. Tap a glowing tile to place " + who + "."
        : "Everyone is on a spot. Tap Ready.";
      setCopy("Place your friends", hint);
    } else if (phase === "ready") {
      if (battleIndex > 0) {
        setCopy(units.monster.name + "!", "Friends are on the near row. Tap Start.");
      } else {
        setCopy("Ready!", readyHint());
      }
    } else if (phase === "fight") {
      if (active === "monster") {
        var mName = units.monster.name;
        setCopy(mName + "'s turn", mName + " can hit a friend.");
      } else if (active && units[active]) {
        var name = units[active].name;
        var hint = mode === "move"
          ? "Tap a glowing tile."
          : mode === "mend"
            ? "Tap a friend to mend."
            : roleHint(active);
        setCopy(name + "'s turn", hint);
      }
    } else if (phase === "win") {
      setCopy("We did it", "The Mushroom Monster is beaten.");
    } else if (phase === "lose") {
      setCopy("Try again", units.monster.name + " got the friends.");
    }
  }

  function renderRoster() {
    rosterEl.replaceChildren();
    var show = phase === "place" || phase === "ready";
    rosterEl.hidden = !show;
    if (!show) return;
    ORDER.forEach(function (id) {
      var u = units[id];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.dataset.who = id;
      var name = document.createElement("span");
      name.textContent = u.name;
      btn.appendChild(name);
      if (u.placed) {
        btn.classList.add("placed");
        var mark = document.createElement("span");
        mark.className = "mark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "✓";
        btn.appendChild(mark);
      }
      if (phase === "place" && id === selected) btn.classList.add("selected");
      if (id === "isabel") {
        btn.disabled = true;
        btn.setAttribute("aria-label", "Isabel, already on a spot");
      } else if (phase !== "place") {
        btn.disabled = true;
        btn.setAttribute("aria-label", u.name + (u.placed ? ", on a spot" : ""));
      } else if (u.placed) {
        btn.setAttribute("aria-label", u.name + ", on a spot. Tap to pick up.");
      } else if (id === selected) {
        btn.setAttribute("aria-pressed", "true");
        btn.setAttribute("aria-label", u.name + ", chosen. Tap a glowing tile.");
      } else {
        btn.setAttribute("aria-label", u.name);
      }
      rosterEl.appendChild(btn);
    });
  }

  function makeButton(id, label, opts) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = id;
    btn.className = "act" + (opts.wide ? " wide" : "");
    btn.textContent = label;
    btn.disabled = !!opts.disabled;
    if (opts.pressed) btn.setAttribute("aria-pressed", "true");
    if (opts.help) btn.title = opts.help;
    return btn;
  }

  function renderActions() {
    actionsEl.replaceChildren();
    if (phase === "place") {
      actionsEl.appendChild(makeButton("btn-ready", "Ready", {
        wide: true,
        disabled: !allPlaced(),
      }));
      return;
    }
    if (phase === "ready") {
      actionsEl.appendChild(makeButton("btn-start", "Start", { wide: true }));
      return;
    }
    if (phase === "ko" || busy) {
      var actor = active && units[active] ? units[active] : null;
      actionsEl.appendChild(makeButton("btn-move", "Move", { disabled: true }));
      actionsEl.appendChild(makeButton("btn-attack", "Attack", { disabled: true }));
      actionsEl.appendChild(makeButton("btn-wait", "Wait", { disabled: true }));
      actionsEl.appendChild(makeButton("btn-skill", actor ? actor.skillName : "Wait", {
        wide: true,
        disabled: true,
      }));
      return;
    }
    if (phase === "win" || phase === "lose") {
      actionsEl.appendChild(makeButton("btn-again", "Play again", { wide: true }));
      return;
    }
    var enemy = active === "monster";
    var u = !enemy && active ? units[active] : null;
    var canAttack = !!(u && canHit(u));
    var skillOk = false;
    var skillHelp = "";
    if (u && u.skill === "front") {
      skillOk = canFront(u);
      skillHelp = skillOk ? "" : "Move next to a friend or the " + units.monster.name + ".";
    } else if (u && u.skill === "mend") {
      skillOk = mendTargets(u).length > 0;
      skillHelp = skillOk ? "" : "No heart to restore.";
    } else if (u && u.skill === "big") {
      skillOk = !!(u && units.monster.hearts > 0 && adjacent(u, units.monster));
      skillHelp = skillOk ? "Deals two hearts." : "Move next to the " + units.monster.name + ".";
    } else if (u && u.skill === "pounce") {
      skillOk = !!pounceLanding(u);
      skillHelp = skillOk ? "Leap two tiles and hit." : "Line up two tiles away, with a clear step.";
    }
    actionsEl.appendChild(makeButton("btn-move", "Move", {
      disabled: enemy,
      pressed: mode === "move",
      help: u && u.move > 1 ? "Jan can move two steps." : "Move one step.",
    }));
    actionsEl.appendChild(makeButton("btn-attack", "Attack", {
      disabled: enemy || !canAttack,
      help: canAttack
        ? (u && u.id === "isabel" ? "Shoot for one heart." : "Hit for one heart.")
        : (u && u.id === "isabel"
          ? "Move onto the " + units.monster.name + "'s row or column."
          : "Move next to the " + units.monster.name + "."),
    }));
    actionsEl.appendChild(makeButton("btn-wait", "Wait", { disabled: enemy }));
    actionsEl.appendChild(makeButton("btn-skill", enemy ? (units.monster.name + "'s turn") : (u ? u.skillName : ""), {
      wide: true,
      disabled: enemy || !skillOk,
      help: skillHelp,
    }));
  }

  function render() {
    renderChrome();
    renderRoster();
    renderActions();
    if (pendingFightFx()) clearSkillLabel();
    syncTiles();
    syncPieces();
    syncBurst();
    syncSparkle();
    syncLabel();
    syncWinCard();
  }

  function resetPlace() {
    cancelLater();
    battleIndex = 0;
    leafDodged = false;
    units = fresh();
    phase = "place";
    selected = "maisie";
    active = null;
    mode = "act";
    turn = null;
    guard = false;
    clearFightFx();
    say("Isabel is already on a spot. Tap a glowing tile to place Maisie.");
    render();
  }

  function onChip(id) {
    if (phase !== "place" || id === "isabel") return;
    var u = units[id];
    if (u.placed) {
      u.placed = false;
      u.c = null;
      u.r = null;
      selected = id;
      say(u.name + " is back with you.");
      render();
      return;
    }
    selected = id;
    render();
  }

  function onTile(c, r) {
    if (phase === "place") {
      if (!selected || !isEmpty(c, r)) return;
      var u = units[selected];
      u.c = c;
      u.r = r;
      u.placed = true;
      say(u.name + " is on a spot.");
      selected = nextUnplaced();
      if (!selected) say("Everyone is ready.");
      render();
      return;
    }
    if (phase !== "fight" || !active || active === "monster" || busy) return;
    var actor = units[active];
    if (mode === "move") {
      var spots = reachable(actor);
      if (!spots[key(c, r)]) return;
      actor.c = c;
      actor.r = r;
      mode = "act";
      say(actor.name + " moved.");
      render();
      return;
    }
    if (mode === "mend") {
      var target = unitAt(c, r);
      var ok = target && mendTargets(units.maisie).some(function (f) { return f.id === target.id; });
      if (!ok) return;
      restoreHeart(target);
    }
  }

  function finishFriend(line) {
    mode = "act";
    if (units.monster.hearts <= 0) {
      koMonster(line);
      return;
    }
    var idx = ORDER.indexOf(active);
    beginFriend(idx + 1);
  }

  function hurt(target, amount) {
    var before = target.hearts;
    target.hearts = Math.max(0, target.hearts - amount);
    if (target.hearts !== before) {
      noteHit(target.id);
      noteHearts(target.id, before, target.hearts);
    }
  }

  function hitMonster(amount) {
    if (units.monster.hearts <= 0) return { landed: false, line: "" };
    if (monsterKind() === "leaf" && !leafDodged) {
      leafDodged = true;
      return {
        landed: false,
        line: units.monster.name + " rustles — the hit misses!",
      };
    }
    hurt(units.monster, amount);
    return { landed: true, line: "" };
  }

  function restoreHeart(target) {
    var before = target.hearts;
    target.hearts = Math.min(target.max, target.hearts + 1);
    noteHearts(target.id, before, target.hearts);
    noteLabel("Maisie's Mend", target);
    noteSparkle(target);
    noteBounce("maisie");
    var line = "Maisie restores a heart for " + target.name + ".";
    say(line);
    finishFriend(line);
  }

  function beginFriend(index) {
    for (var i = index; i < ORDER.length; i++) {
      var u = units[ORDER[i]];
      if (u.hearts > 0) {
        active = u.id;
        mode = "act";
        turn = { id: u.id, origin: { c: u.c, r: u.r } };
        say(u.name + "'s turn. " + roleHint(u.id));
        render();
        return;
      }
    }
    beginMonster();
  }

  function beginMonster() {
    active = "monster";
    mode = "enemy";
    turn = null;
    say(units.monster.name + "'s turn.");
    render();
    later(monsterStep, 650);
  }

  function nearestFriend(c, r, friends) {
    var best = null;
    var bestD = 99;
    friends.forEach(function (f) {
      var d = Math.abs(f.c - c) + Math.abs(f.r - r);
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    });
    return { unit: best, d: bestD };
  }

  function bestMonsterStep(monster, friends) {
    var step = null;
    var stepScore = 99;
    DIRS.forEach(function (dir) {
      var c = monster.c + dir[0];
      var r = monster.r + dir[1];
      if (c < 0 || c > 3 || r < 0 || r > 2) return;
      if (unitAt(c, r)) return;
      var near = nearestFriend(c, r, friends);
      var score = near.d - r * 0.05;
      if (score < stepScore) {
        stepScore = score;
        step = { c: c, r: r };
      }
    });
    return step;
  }

  function monsterStep() {
    if (phase !== "fight") return;
    var monster = units.monster;
    var stats = monsterBattleStats();
    var friends = livingFriends();
    if (!friends.length) {
      lose(units.monster.name + " got the friends.");
      return;
    }
    if (!friends.some(function (f) { return adjacent(monster, f); })) {
      monsterMoveChain(stats.move, 0);
      return;
    }
    monsterSwing();
  }

  function monsterMoveChain(stepsLeft, moved) {
    if (phase !== "fight") return;
    var monster = units.monster;
    var friends = livingFriends();
    if (!friends.length) {
      lose(units.monster.name + " got the friends.");
      return;
    }
    if (friends.some(function (f) { return adjacent(monster, f); })) {
      monsterSwing();
      return;
    }
    if (stepsLeft <= 0) {
      monsterSwing();
      return;
    }
    var step = bestMonsterStep(monster, friends);
    if (!step) {
      monsterSwing();
      return;
    }
    monster.c = step.c;
    monster.r = step.r;
    say(units.monster.name + " moves closer.");
    render();
    if (stepsLeft <= 1) {
      later(monsterSwing, 620);
      return;
    }
    later(function () { monsterMoveChain(stepsLeft - 1, moved + 1); }, 620);
  }

  function monsterSwing() {
    if (phase !== "fight") return;
    var monster = units.monster;
    var adjacentFriends = livingFriends().filter(function (f) { return adjacent(monster, f); });
    if (!adjacentFriends.length) {
      guard = false;
      say(units.monster.name + " stays back.");
      render();
      later(function () { beginFriend(0); }, 650);
      return;
    }
    var target;
    if (guard && units.isabel.hearts > 0) {
      target = units.isabel;
    } else {
      adjacentFriends.sort(function (a, b) {
        return a.hearts - b.hearts || ORDER.indexOf(a.id) - ORDER.indexOf(b.id);
      });
      target = adjacentFriends[0];
    }
    var dmg = monsterBattleStats().hit;
    hurt(target, dmg);
    guard = false;
    var line = units.monster.name + " hits " + target.name
      + (dmg > 1 ? " for " + dmg + " hearts." : ".");
    say(line);
    render();
    later(function () {
      if (phase !== "fight") return;
      if (!livingFriends().length) {
        lose(line);
        return;
      }
      beginFriend(0);
    }, 720);
  }

  function koMonster(line) {
    cancelLater();
    phase = "ko";
    mode = "act";
    noteFlop(units.monster);
    noteBurst(units.monster);
    render();
    later(function () {
      if (phase !== "ko") return;
      if (battleIndex < FINAL_BATTLE) {
        advanceBattle(line);
        return;
      }
      win(line);
    }, 1040);
  }

  function advanceBattle(line) {
    cancelLater();
    clearFightFx();
    battleIndex += 1;
    resetMonsterForBattle();
    setupNearRow();
    active = null;
    mode = "act";
    guard = false;
    turn = null;
    selected = null;
    phase = "ready";
    var mName = units.monster.name;
    var spoken = line
      ? line + " " + mName + " appears."
      : mName + " appears.";
    say(spoken + " Friends are ready on the near row. Tap Start.");
    render();
  }

  function retryCurrentBattle() {
    cancelLater();
    resetMonsterForBattle();
    setupNearRow();
    phase = "ready";
    selected = null;
    active = null;
    mode = "act";
    turn = null;
    guard = false;
    clearFightFx();
    say("Try again. " + units.monster.name + " is back. Tap Start.");
    render();
  }

  function win(line) {
    cancelLater();
    phase = "win";
    active = null;
    mode = "act";
    guard = false;
    var mName = units.monster.name;
    say(line ? line + " " + mName + " is beaten." : "We did it. " + mName + " is beaten.");
    render();
  }

  function lose(line) {
    cancelLater();
    phase = "lose";
    active = null;
    mode = "act";
    guard = false;
    say(line || "Try again.");
    render();
  }

  function startFight() {
    phase = "fight";
    guard = false;
    ORDER.forEach(function (id) {
      units[id].hearts = units[id].max;
    });
    units.monster.hearts = units.monster.max;
    say("Start. Isabel's turn.");
    beginFriend(0);
  }

  function onMove() {
    if (phase !== "fight" || active === "monster" || busy) return;
    var u = units[active];
    if (!Object.keys(reachable(u)).length) {
      hintEl.textContent = u.move > 1 ? "Jan has no two-step path." : "No empty step from here.";
      say(hintEl.textContent);
      return;
    }
    mode = mode === "move" ? "act" : "move";
    render();
  }

  function afterMonsterHit(line, landed) {
    say(line);
    if (!landed) {
      later(function () {
        if (phase !== "fight") return;
        finishFriend(line);
      }, reduceMotion ? 520 : 980);
      return;
    }
    finishFriend(line);
  }

  function landAttack(u) {
    var mName = units.monster.name;
    var result = hitMonster(1);
    var line;
    if (result.landed) {
      line = u.id === "isabel"
        ? "Isabel shoots the " + mName + "."
        : u.name + " hits the " + mName + ".";
    } else {
      line = result.line;
    }
    afterMonsterHit(line, result.landed);
  }

  function onAttack() {
    if (phase !== "fight" || !active || active === "monster" || busy) return;
    var u = units[active];
    if (!canHit(u) || units.monster.hearts <= 0) return;
    if (u.id === "isabel") {
      busy = true;
      say("Isabel shoots.");
      render();
      flyArrow(u, units.monster, function () {
        busy = false;
        if (phase !== "fight") return;
        landAttack(u);
      });
      return;
    }
    landAttack(u);
  }

  function onWait() {
    if (phase !== "fight" || !active || active === "monster" || busy) return;
    say(units[active].name + " waits.");
    finishFriend(units[active].name + " waits.");
  }

  function onSkill() {
    if (phase !== "fight" || !active || active === "monster" || busy) return;
    var u = units[active];
    if (u.skill === "front") {
      if (!canFront(u)) return;
      guard = true;
      say("Isabel stands in front.");
      finishFriend("Isabel stands in front.");
      return;
    }
    if (u.skill === "mend") {
      var targets = mendTargets(u);
      if (!targets.length) return;
      if (targets.length === 1) {
        restoreHeart(targets[0]);
        return;
      }
      mode = mode === "mend" ? "act" : "mend";
      render();
      return;
    }
    if (u.skill === "big") {
      if (!adjacent(u, units.monster) || units.monster.hearts <= 0) return;
      var bigResult = hitMonster(2);
      noteBounce("ivi");
      var big;
      if (bigResult.landed) {
        noteLabel("Ivi's Big hit", units.monster);
        big = "Ivi's big hit lands.";
      } else {
        big = bigResult.line;
      }
      afterMonsterHit(big, bigResult.landed);
      return;
    }
    if (u.skill === "pounce") {
      var land = pounceLanding(u);
      if (!land) return;
      u.c = land.c;
      u.r = land.r;
      var pounceResult = hitMonster(1);
      noteBounce("jan");
      var leap;
      if (pounceResult.landed) {
        noteLabel("Jan's Pounce", units.monster);
        leap = "Jan pounces in and hits.";
      } else {
        leap = pounceResult.line;
      }
      afterMonsterHit(leap, pounceResult.landed);
    }
  }

  tilesEl.addEventListener("click", function (event) {
    var btn = event.target.closest(".tile");
    if (!btn || btn.disabled) return;
    onTile(Number(btn.dataset.c), Number(btn.dataset.r));
  });

  rosterEl.addEventListener("click", function (event) {
    var btn = event.target.closest(".chip");
    if (!btn || btn.disabled) return;
    onChip(btn.dataset.who);
  });

  actionsEl.addEventListener("click", function (event) {
    var btn = event.target.closest("button");
    if (!btn || btn.disabled) return;
    if (btn.id === "btn-ready") {
      if (!allPlaced()) return;
      phase = "ready";
      selected = null;
      say("Ready. Tap Start.");
      render();
      return;
    }
    if (btn.id === "btn-start") {
      startFight();
      return;
    }
    if (btn.id === "btn-again") {
      if (phase === "lose") retryCurrentBattle();
      else resetPlace();
      return;
    }
    if (btn.id === "btn-move") onMove();
    else if (btn.id === "btn-attack") onAttack();
    else if (btn.id === "btn-wait") onWait();
    else if (btn.id === "btn-skill") onSkill();
  });

  resetPlace();
})();
