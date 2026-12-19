(function () {
  "use strict";

  var TILE = 48;
  var SKY = 150;
  var COLS = 20;
  var ROWS = 16;

  var RAW = [
    "~~~~~~~~~~~~~~~~~~~~",
    "~~~~~~CCCCCC~~~~~~~~",
    "~~BB~~CCCCCC~~BB~~~~",
    "~~BB~~CCCCCC~~BB~LL~",
    "~~BB~~CCCCCC~~BB~LL~",
    "....................",
    "............LLLL....",
    "....................",
    "~~~~~~~--GG--~~~~~~~",
    "....................",
    "....................",
    "....................",
    "..R.................",
    "....................",
    "..............KUUUK.",
    "..............KKUKK."
  ];

  var PAL = {
    k: "#2a241c",
    s: "#f6d2a8",
    v: "#e2b48a",
    h: "#c4894a",
    H: "#8d5a30",
    q: "#e8c98a",
    e: "#241c18",
    w: "#fffaf3",
    r: "#f4a6c1",
    g: "#3aaa45",
    G: "#217233",
    l: "#9adf72",
    p: "#f7b0cc",
    P: "#e35b93",
    y: "#f3d56a",
    j: "#e0b04a",
    n: "#6b4630",
    t: "#c9954a",
    m: "#d5dde6",
    M: "#4e5d6c",
    d: "#3e5270",
    D: "#2c3c54",
    u: "#c9d0dc",
    b: "#f7f1ea",
    a: "#f4a6c1",
    f: "#fffaf3",
    c: "#d24b4b"
  };

  var GIRL = [
    "....................",
    "......hhhhhh........",
    ".....hhhhhhhh.......",
    "....hhqqHHHHhh......",
    "...hhhHssssssHh.....",
    "...hhHsewsewsHh.....",
    "...hhHsssssssHh.....",
    "....hHsrrssrHh......",
    ".....hsskkssh.......",
    "....hhhhhhhhhh......",
    "....hhsssssshh......",
    "....hsddddddsh......",
    "....sddddddddd......",
    "...sdddddddddds.....",
    "...sDddddddddDs.....",
    "..dddddddddddddd....",
    ".....ss....ss.......",
    ".....kk....kk.......",
    "...................."
  ];

  var DRAGON_SIDE = [
    "............................",
    ".................p..p.......",
    "................pP..Pp......",
    "...............nPPPPPp......",
    "..............nngggggp......",
    ".............nngweeggp......",
    "........p...gnnggggggp......",
    ".......pP..gggggyyyyyyp.....",
    "......pPG.ggggggyyyyyyp.....",
    ".....PPGggggggggyyyyyyp.....",
    "....PGgggggggg......gggp....",
    ".....GGggg..........gg......",
    "......kgg...........gk......",
    "......kk.............k......",
    "............................"
  ];

  var DRAGON_FRONT = [
    "........................",
    ".........p..p...........",
    "........pP..Pp..........",
    ".......nPP..PPn.........",
    "......ntggllggtn........",
    ".....nngg....ggnn.......",
    ".....nngew..ewggn.......",
    "......nggg..gggn........",
    ".......nggnnggn.........",
    "........ngkkgn..........",
    ".........gyyyg..........",
    "........ggyyyyg.........",
    ".......PggyyyygP........",
    "......P.ggyyyyg.P.......",
    ".....P..ggggggg..P......",
    "......ggg....ggg........",
    ".....kgg......ggk.......",
    ".....kk........kk.......",
    "........................"
  ];

  var DRAGON_BACK = [
    "........................",
    ".........p..p...........",
    "........pP..Pp..........",
    ".......nPPggPPn.........",
    "......ntgggggggtn.......",
    ".....nngggPPggggnn......",
    "......gggPPPPggg........",
    ".....P.ggPPPPgg.P.......",
    "....P..gggggggg..P......",
    ".....GPggggggggPG.......",
    "......Gggg..gggG........",
    ".......gg....gg.........",
    "......kgg....ggk........",
    "......kk......kk........",
    "........................"
  ];

  var KEEPER = [
    "....................",
    "......MMMMMM........",
    ".....MMMMMMMM.......",
    ".....MMmmmmMM.......",
    "....MMMwwwwMMM......",
    "....mmssssssmm......",
    "....msewewessm......",
    "....msskkssssm......",
    ".....mmmmmmmm.......",
    "......dddddd........",
    ".....dDddddDd.......",
    "....dddcccdddd......",
    "...dDddddddddDd.....",
    "..dddddddddddddd....",
    "..ddddd....ddddd....",
    "...ddd......ddd.....",
    "....uu......uu......",
    "....kk......kk......",
    "...................."
  ];

  var BUNNY = [
    "................",
    "..p........p....",
    ".pp........pp...",
    ".pf........fp...",
    ".pf........fp...",
    ".pff......ffp...",
    "..ffffffffff....",
    ".fffwewwewfff...",
    ".fffaaaaaffff...",
    "..ffffffffff....",
    "...ff....ff.....",
    "...kk....kk.....",
    "................"
  ];

  function bake(name, rows, over) {
    var w = rows[0].length;
    var y;
    var x;
    for (y = 0; y < rows.length; y++) {
      if (rows[y].length !== w) throw new Error(name + " row " + y + " is " + rows[y].length);
    }
    var grid = [];
    for (y = 0; y < rows.length; y++) {
      grid[y] = [];
      for (x = 0; x < w; x++) {
        var ch = rows[y].charAt(x);
        var color = over && Object.prototype.hasOwnProperty.call(over, ch) ? over[ch] : PAL[ch];
        grid[y][x] = color || "";
      }
    }
    var canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = rows.length;
    var g = canvas.getContext("2d");
    for (y = 0; y < rows.length; y++) {
      for (x = 0; x < w; x++) {
        if (grid[y][x]) continue;
        var edge = false;
        var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (var di = 0; di < dirs.length && !edge; di++) {
          var ny = y + dirs[di][1];
          var nx = x + dirs[di][0];
          if (ny < 0 || nx < 0 || ny >= rows.length || nx >= w) continue;
          if (grid[ny][nx]) edge = true;
        }
        if (edge) {
          g.fillStyle = "#1e1814";
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    for (y = 0; y < rows.length; y++) {
      for (x = 0; x < w; x++) {
        if (!grid[y][x]) continue;
        g.fillStyle = grid[y][x];
        g.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  var sprites = {};

  function buildSprites() {
    sprites.blue = bake("blue", GIRL, { d: "#4f86e0", D: "#3a6ec4" });
    sprites.pink = bake("pink", GIRL, { d: "#f27eaa", D: "#e05688" });
    sprites.student = bake("student", GIRL, { d: "#3aaa8a", D: "#2d8870", h: "#6b4a32", H: "#4a3020", q: "#a56b3c" });
    sprites.dragon = bake("dragon", DRAGON_FRONT, null);
    sprites.dragonSide = bake("dragonSide", DRAGON_SIDE, null);
    sprites.dragonBack = bake("dragonBack", DRAGON_BACK, null);
    sprites.keeper = bake("keeper", KEEPER, null);
    sprites.bunny = bake("bunny", BUNNY, null);
  }

  var FOES = {
    keeper: {
      name: "Gatekeeper",
      max: 18,
      atk: 5,
      intro: "I don't welcome you to Water City.",
      hit: "The spear comes down.",
      win: "…Are you my boss's sister? Go.",
      lose: "The gate still says no."
    },
    wisp: {
      name: "Dark current",
      max: 20,
      atk: 6,
      intro: "Dark colors are no use. 加油!",
      hit: "Cold water rushes in.",
      win: "The dark lifts. The little one is waiting.",
      lose: "The sea holds you."
    }
  };

  var DIRS = {
    up: { c: 0, r: -1 },
    down: { c: 0, r: 1 },
    left: { c: -1, r: 0 },
    right: { c: 1, r: 0 }
  };

  var KEYDIR = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    a: "left",
    s: "down",
    d: "right",
    W: "up",
    A: "left",
    S: "down",
    D: "right"
  };

  var LAMPS = [
    { c: 1, r: 7 },
    { c: 11, r: 7 },
    { c: 18, r: 5 },
    { c: 8, r: 10 }
  ];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var canvas = document.getElementById("view");
  var ctx = canvas.getContext("2d");
  var placeEl = document.getElementById("place");
  var lineEl = document.getElementById("line");
  var liveEl = document.getElementById("live");
  var pad = document.getElementById("pad");
  var cmds = document.getElementById("cmds");
  var actBtn = document.getElementById("act");
  var altBtn = document.getElementById("alt");
  var strikeBtn = document.getElementById("cmd-strike");
  var petalBtn = document.getElementById("cmd-petal");
  var guardBtn = document.getElementById("cmd-guard");
  var petalName = document.getElementById("petal-name");

  var viewW = 2;
  var viewH = 2;
  var worldDraw = false;
  var cam = { x: 0, y: 0, ready: false };
  var mode = "title";
  var state = null;
  var player = null;
  var npcs = [];
  var petals = [];
  var battle = null;
  var talk = null;
  var parts = [];
  var floats = [];
  var slashes = [];
  var lights = [];
  var keyOrder = [];
  var touchDir = null;
  var touchId = null;
  var actx = null;
  var lastTs = 0;
  var houses = [];

  function validateMap() {
    if (RAW.length !== ROWS) throw new Error("map rows " + RAW.length);
    for (var r = 0; r < RAW.length; r++) {
      if (RAW[r].length !== COLS) throw new Error("map row " + r + " is " + RAW[r].length);
    }
  }

  function tileAt(c, r) {
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return "~";
    return RAW[r].charAt(c);
  }

  function tileOpen(c, r) {
    var t = tileAt(c, r);
    if (t === "." || t === "L") return true;
    if (t === "-" || t === "G") return !!state.gateOpen;
    if (t === "U") return !!state.awakened;
    return false;
  }

  function occupied(c, r, ignoreId) {
    if (player.c === c && player.r === r) return true;
    if (player.step && player.step.c === c && player.step.r === r) return true;
    for (var i = 0; i < npcs.length; i++) {
      var npc = npcs[i];
      if (npc.gone || !npc.solid || npc.id === ignoreId) continue;
      if (npc.c === c && npc.r === r) return true;
      if (npc.step && npc.step.c === c && npc.step.r === r) return true;
    }
    return false;
  }

  function walkable(c, r, ignoreId) {
    return tileOpen(c, r) && !occupied(c, r, ignoreId);
  }

  function tileCenter(c, r) {
    return { x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 };
  }

  function hash(c, r) {
    var n = (c * 127 + r * 311 + c * r * 17) % 97;
    if (n < 0) n += 97;
    return n / 97;
  }

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function npcById(id) {
    for (var i = 0; i < npcs.length; i++) if (npcs[i].id === id) return npcs[i];
    return null;
  }

  function cheb(a, b) {
    return Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r));
  }

  function facing(npc) {
    if (!npc) return false;
    if (player.face === "up") return npc.r < player.r;
    if (player.face === "down") return npc.r > player.r;
    if (player.face === "left") return npc.c < player.c;
    return npc.c > player.c;
  }

  function nearer(npc, d, best, bestD) {
    return !best || d < bestD || (d === bestD && facing(npc) && !facing(best));
  }

  function nearestNpc(dist) {
    var best = null;
    var bestD = dist + 1;
    var buddy = null;
    var buddyD = dist + 1;
    for (var i = 0; i < npcs.length; i++) {
      var npc = npcs[i];
      if (npc.gone) continue;
      var d = cheb(player, npc);
      if (d > dist) continue;
      if (npc.follow) {
        if (nearer(npc, d, buddy, buddyD)) {
          buddy = npc;
          buddyD = d;
        }
      } else if (nearer(npc, d, best, bestD)) {
        best = npc;
        bestD = d;
      }
    }
    return best || buddy;
  }

  function npcOn(c, r) {
    for (var i = 0; i < npcs.length; i++) {
      if (!npcs[i].gone && npcs[i].c === c && npcs[i].r === r) return npcs[i];
    }
    return null;
  }

  function bfs(sc, sr, gc, gr, ignoreId, allowGoal) {
    if (sc === gc && sr === gr) return [];
    var q = [{ c: sc, r: sr }];
    var qi = 0;
    var prev = {};
    var seen = {};
    function key(c, r) { return c + "," + r; }
    seen[key(sc, sr)] = 1;
    var found = null;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (qi < q.length && !found) {
      var cur = q[qi++];
      for (var i = 0; i < 4; i++) {
        var nc = cur.c + dirs[i][0];
        var nr = cur.r + dirs[i][1];
        var k = key(nc, nr);
        if (seen[k]) continue;
        var open = walkable(nc, nr, ignoreId);
        if (!open && allowGoal && nc === gc && nr === gr && tileOpen(nc, nr)) open = true;
        if (!open) continue;
        seen[k] = 1;
        prev[k] = cur;
        if (nc === gc && nr === gr) {
          found = { c: nc, r: nr };
          break;
        }
        q.push({ c: nc, r: nr });
      }
    }
    if (!found) return null;
    var path = [];
    var walk = found;
    while (!(walk.c === sc && walk.r === sr)) {
      path.push({ c: walk.c, r: walk.r });
      walk = prev[key(walk.c, walk.r)];
    }
    path.reverse();
    return path;
  }

  function pathToNpc(npc) {
    if (cheb(player, npc) <= 1 && !player.step) return [];
    var opts = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    var best = null;
    for (var i = 0; i < opts.length; i++) {
      var c = npc.c + opts[i][0];
      var r = npc.r + opts[i][1];
      if (c === player.c && r === player.r && tileOpen(c, r)) return [];
      if (!walkable(c, r)) continue;
      var path = bfs(player.c, player.r, c, r, null, false);
      if (!path) continue;
      if (!best || path.length < best.length) best = path;
    }
    return best;
  }

  function setPlace(text) {
    if (placeEl.textContent !== text) placeEl.textContent = text;
  }

  function setLine(text) {
    if (lineEl.textContent === text) return;
    lineEl.textContent = text;
    liveEl.textContent = placeEl.textContent + ". " + text;
  }

  function hint(text) {
    state.hintT = 2.8;
    setLine(text);
  }

  function questText() {
    if (!state.joined) return "Talk to the sisters.";
    if (!state.gateOpen) return "Face the gatekeeper.";
    if (!state.awakened) return "Find the lotus garden, to the east.";
    if (!state.wispGone) return "Bring the light to the undersea home.";
    if (!state.rescued) return "Save the little one.";
    return "They are safe. The city is open.";
  }

  function regionName() {
    var c = player.c;
    var r = player.r;
    if (r >= 14 || (r >= 12 && c >= 14)) return "Undersea home";
    if (tileAt(c, r) === "L" || (r >= 5 && r <= 7 && c >= 12 && c <= 15)) return "Lotus garden";
    if (r === 5 && c >= 6 && c <= 11) return "Blue castle";
    if (r <= 7) return "Sea city";
    if (!state.gateOpen) return "Unwelcome shore";
    return "The shore";
  }

  function refreshPlace() {
    if (mode !== "play") return;
    setPlace(regionName());
    if (state.hintT <= 0) setLine(questText());
  }

  function unlockAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!actx) actx = new AC();
    if (actx.state === "suspended") actx.resume();
  }

  function tone(freq, dur, type, gain) {
    if (!actx) return;
    try {
      var t = actx.currentTime;
      var o = actx.createOscillator();
      var g = actx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(actx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (err) { /* ignore audio */ }
  }

  function chime(freqs) {
    if (!actx) return;
    var t = actx.currentTime;
    for (var i = 0; i < freqs.length; i++) {
      try {
        var o = actx.createOscillator();
        var g = actx.createGain();
        o.type = "sine";
        o.frequency.value = freqs[i];
        var at = t + i * 0.09;
        g.gain.setValueAtTime(0.035, at);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
        o.connect(g);
        g.connect(actx.destination);
        o.start(at);
        o.stop(at + 0.2);
      } catch (err) { /* ignore */ }
    }
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = 18 + Math.random() * 70;
      parts.push({
        x: x,
        y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 30,
        life: 0.55 + Math.random() * 0.25,
        max: 0.8,
        color: color,
        r: 2 + Math.random() * 2.2
      });
    }
  }

  function floatAt(ent, text, color) {
    floats.push({
      x: ent.x,
      y: ent.y - 64,
      text: text,
      life: 0.75,
      max: 0.75,
      vy: -26,
      color: color
    });
  }

  function slashBetween(a, b) {
    slashes.push({
      x1: a.x,
      y1: a.y - 28,
      x2: b.x,
      y2: b.y - 28,
      life: 0.16,
      max: 0.16
    });
  }

  function prepNpc(n) {
    var p = tileCenter(n.c, n.r);
    n.x = p.x;
    n.y = p.y;
    n.face = "down";
    n.lunge = 0;
    n.flash = 0;
    n.step = null;
    n.gone = false;
    n.follow = false;
    n.route = [];
    n.i = 0;
    if (n.phase == null) n.phase = 0;
    return n;
  }

  function reset() {
    mode = "title";
    battle = null;
    talk = null;
    parts = [];
    floats = [];
    slashes = [];
    keyOrder = [];
    touchDir = null;
    state = {
      joined: false,
      gateOpen: false,
      awakened: false,
      wispGone: false,
      rescued: false,
      endShown: false,
      hp: 22,
      maxHp: 22,
      petals: 0,
      guarding: false,
      hintT: 0,
      veil: 0.55,
      time: 0,
      shake: 0,
      path: [],
      pending: null,
      bumpKey: "",
      justHealed: false
    };
    player = prepNpc({ c: 7, r: 11, face: "up", phase: 0.2 });
    player.face = "up";
    npcs = [
      prepNpc({ id: "blue", kind: "sister", name: "Blue sister", c: 5, r: 11, solid: true, sprite: "blue", phase: 0.2 }),
      prepNpc({ id: "pink", kind: "sister", name: "Pink sister", c: 6, r: 12, solid: true, sprite: "pink", phase: 1.1 }),
      prepNpc({ id: "sign", kind: "sign", name: "Sign", c: 5, r: 10, solid: true, phase: 0 }),
      prepNpc({ id: "keeper", kind: "keeper", name: "Gatekeeper", c: 9, r: 9, solid: true, sprite: "keeper", phase: 0.4 }),
      prepNpc({ id: "student", kind: "student", name: "Student", c: 5, r: 5, solid: true, sprite: "student", phase: 2, dir: 1, paceT: 0.6 }),
      prepNpc({ id: "lotus", kind: "lotus", name: "Lotus", c: 13, r: 6, solid: true, phase: 0.6 }),
      prepNpc({ id: "tent", kind: "tent", name: "Undersea home", c: 15, r: 14, solid: true, phase: 0 }),
      prepNpc({ id: "wisp", kind: "wisp", name: "Dark current", c: 16, r: 14, solid: true, phase: 1 }),
      prepNpc({ id: "bunny", kind: "bunny", name: "Little one", c: 16, r: 15, solid: true, sprite: "bunny", phase: 0.3 })
    ];
    petals = [
      { c: 4, r: 12, got: false },
      { c: 10, r: 6, got: false },
      { c: 17, r: 5, got: false }
    ];
    cam.ready = false;
    setPlace("Unwelcome shore");
    setLine("Arrows or the pad. Space talks. The gate says no dragons.");
    sync();
  }

  function sync() {
    var choose = mode === "battle" && battle && battle.phase === "choose";
    var resolve = mode === "battle" && battle && battle.phase === "resolve";
    var done = mode === "battle" && battle && (battle.phase === "win" || battle.phase === "lose");
    pad.hidden = mode !== "play";
    cmds.hidden = !(choose || resolve);
    strikeBtn.disabled = !choose;
    petalBtn.disabled = !choose;
    guardBtn.disabled = !choose;
    actBtn.hidden = choose || resolve;
    altBtn.hidden = mode !== "end";
    if (mode === "title") actBtn.textContent = "Start";
    else if (mode === "talk") actBtn.textContent = "Next";
    else if (mode === "end") actBtn.textContent = "Play again";
    else if (done && battle.phase === "win") actBtn.textContent = "Onward";
    else if (done && battle.phase === "lose") actBtn.textContent = "Try again";
    else if (mode === "play") actBtn.textContent = "Talk";
    petalName.textContent = state && state.awakened ? "Bloom" : "Petal";
    app.dataset.mode = mode;
  }

  function refreshAct() {
    if (mode !== "play") {
      actBtn.classList.remove("ready");
      return;
    }
    var n = nearestNpc(1);
    actBtn.classList.toggle("ready", !!n);
    if (!n) {
      actBtn.textContent = "Talk";
      return;
    }
    if (n.id === "keeper" && !state.gateOpen) actBtn.textContent = "Fight";
    else if (n.id === "wisp" && !state.wispGone) actBtn.textContent = "Fight";
    else if (n.id === "tent") actBtn.textContent = "Rest";
    else actBtn.textContent = "Talk";
  }

  function linesFor(npc, flags) {
    flags = flags || {};
    if (npc.id === "blue" || npc.id === "pink") {
      if (flags.firstJoin) return ["We will walk with you.", "The gatekeeper does not welcome dragons. Face him."];
      if (state.rescued) return ["The little one is safe."];
      if (state.justHealed) return ["Rest with us.", "Your strength is back."];
      if (!state.gateOpen) return ["We are with you."];
      if (!state.awakened) return ["The lotus garden is to the east."];
      return ["The light looks right on you."];
    }
    if (npc.id === "sign") {
      if (!state.gateOpen) return ["No dragons.", "The words are the gate."];
      if (state.rescued) return ["Welcome, lotus dragon."];
      return ["The sign is quiet now."];
    }
    if (npc.id === "keeper") return ["Are you my boss's sister?", "Go on."];
    if (npc.id === "student") {
      if (!state.awakened) return ["Students walk here in disguise.", "The lotus garden is to the east. It remembers myths."];
      return ["The castle flags look brighter."];
    }
    if (npc.id === "lotus") {
      if (flags.firstLotus) {
        return [
          "你是神話中的荷花龍。",
          "You are the lotus dragon from the stories.",
          "The undersea home can see your light now."
        ];
      }
      return ["The light stays with you."];
    }
    if (npc.id === "tent") return ["到了海底的家。", "You rest under the sea."];
    if (npc.id === "castle") return ["The blue castle watches the sea.", "Flags fly. The lotus is to the east."];
    if (npc.id === "bunny") return ["姐姐，谢谢你们来救我。"];
    return ["…"];
  }

  function beginTalk(npc) {
    if ((npc.id === "tent" || npc.id === "bunny") && !state.awakened) {
      hint("Too dark. The lotus light is still asleep.");
      return;
    }
    if (npc.id === "keeper" && !state.gateOpen) {
      startBattle("keeper");
      return;
    }
    if (npc.id === "wisp" && !state.wispGone) {
      if (!state.awakened) {
        hint("Too dark. Find the lotus light.");
        return;
      }
      startBattle("wisp");
      return;
    }
    state.path = [];
    state.pending = null;
    var firstJoin = (npc.id === "blue" || npc.id === "pink") && !state.joined;
    if (firstJoin) {
      state.joined = true;
      var blue = npcById("blue");
      var pink = npcById("pink");
      blue.solid = false;
      pink.solid = false;
      startFollow(blue);
      startFollow(pink);
      floatAt(player, "Together", "#ffe08a");
    }
    var firstLotus = npc.id === "lotus" && !state.awakened;
    if (firstLotus) {
      state.awakened = true;
      burst(npc.x, npc.y - 10, "#f48fb8", 16);
      burst(player.x, player.y - 20, "#ffe08a", 8);
      chime([523, 659, 784]);
    }
    state.justHealed = false;
    if ((npc.id === "blue" || npc.id === "pink" || npc.id === "tent") && state.hp < state.maxHp) {
      state.hp = state.maxHp;
      state.justHealed = true;
      floatAt(player, "HP full", "#8de7a8");
      chime([660, 880]);
    }
    if (npc.id === "bunny") state.rescued = true;
    talk = { npc: npc, i: 0 };
    talk.lines = linesFor(npc, { firstJoin: firstJoin, firstLotus: firstLotus });
    mode = "talk";
    player.step = null;
    setPlace(npc.name);
    setLine(talk.lines[0]);
    tone(520, 0.06, "sine", 0.03);
    sync();
  }

  function advance() {
    if (mode !== "talk" || !talk) return;
    talk.i += 1;
    if (talk.i >= talk.lines.length) {
      if (talk.npc && talk.npc.id === "bunny" && !state.endShown) {
        openEnd();
        return;
      }
      mode = "play";
      talk = null;
      sync();
      refreshPlace();
      return;
    }
    setLine(talk.lines[talk.i]);
  }

  function openEnd() {
    state.endShown = true;
    state.rescued = true;
    mode = "end";
    talk = null;
    setPlace("Thank you");
    setLine("Sisters, thank you for coming to save me.");
    burst(player.x, player.y - 16, "#f48fb8", 20);
    chime([523, 659, 784, 1046]);
    sync();
  }

  function startFollow(sis) {
    var tiles = bfs(sis.c, sis.r, player.c, player.r, sis.id, true) || [];
    var route = [tileCenter(sis.c, sis.r)];
    for (var i = 0; i < tiles.length; i++) route.push(tileCenter(tiles[i].c, tiles[i].r));
    sis.route = route;
    sis.i = 0;
    sis.follow = true;
  }

  function rememberStep() {
    var pt = { x: player.x, y: player.y };
    var ids = ["blue", "pink"];
    for (var s = 0; s < ids.length; s++) {
      var sis = npcById(ids[s]);
      if (!sis || !sis.follow) continue;
      var route = sis.route;
      var cut = -1;
      for (var i = route.length - 2; i >= 0 && i >= route.length - 10; i--) {
        if (Math.abs(route[i].x - pt.x) < 1 && Math.abs(route[i].y - pt.y) < 1) {
          cut = i;
          break;
        }
      }
      if (cut >= 0) {
        route.length = cut + 1;
        if (sis.i > cut) sis.i = cut;
      } else {
        var last = route[route.length - 1];
        if (!last || Math.abs(last.x - pt.x) > 1 || Math.abs(last.y - pt.y) > 1) route.push(pt);
      }
      if (route.length > 48) {
        route.shift();
        sis.i = Math.max(0, sis.i - 1);
      }
    }
  }

  function pointAlong(route, index) {
    if (!route.length) return { x: player.x, y: player.y };
    if (index <= 0) return route[0];
    if (index >= route.length - 1) return route[route.length - 1];
    var i = Math.floor(index);
    var f = index - i;
    return {
      x: route[i].x + (route[i + 1].x - route[i].x) * f,
      y: route[i].y + (route[i + 1].y - route[i].y) * f
    };
  }

  function bumpMessage(c, r) {
    var key = c + ":" + r;
    if (state.bumpKey === key) return;
    state.bumpKey = key;
    var t = tileAt(c, r);
    if (t === "~") hint("The sea is deep.");
    else if ((t === "G" || t === "-") && !state.gateOpen) hint("The gate says no dragons.");
    else if (t === "U" && !state.awakened) hint("Too dark. The lotus light is still asleep.");
    else hint("You can't walk there.");
  }

  function tryStep(c, r, fromHold) {
    if (walkable(c, r)) {
      var from = { x: player.x, y: player.y };
      player.step = {
        c: c,
        r: r,
        t: 0,
        dur: 0.13,
        from: from,
        to: tileCenter(c, r)
      };
      if (c > player.c) player.face = "right";
      else if (c < player.c) player.face = "left";
      else if (r < player.r) player.face = "up";
      else player.face = "down";
      state.bumpKey = "";
      return true;
    }
    if (fromHold) bumpMessage(c, r);
    return false;
  }

  function finishStep() {
    player.c = player.step.c;
    player.r = player.step.r;
    player.x = player.step.to.x;
    player.y = player.step.to.y;
    player.step = null;
    rememberStep();
    if (state.path.length && state.path[0].c === player.c && state.path[0].r === player.r) state.path.shift();
    for (var i = 0; i < petals.length; i++) {
      var petal = petals[i];
      if (petal.got || petal.c !== player.c || petal.r !== player.r) continue;
      petal.got = true;
      state.petals += 1;
      var healed = 0;
      if (state.hp < state.maxHp) {
        var next = Math.min(state.maxHp, state.hp + 8);
        healed = next - state.hp;
        state.hp = next;
      }
      burst(player.x, player.y - 18, "#f48fb8", 10);
      if (healed) floatAt(player, "+" + healed, "#8de7a8");
      hint(healed ? "A lotus petal. +" + healed + " HP." : "A lotus petal for your crown.");
      chime([784, 988]);
    }
    if (state.pending && cheb(player, state.pending) <= 1) {
      var n = state.pending;
      state.pending = null;
      state.path = [];
      beginTalk(n);
    }
  }

  function dirHeld() {
    if (touchDir) return touchDir;
    return keyOrder.length ? keyOrder[keyOrder.length - 1] : null;
  }

  function updateMove(dt) {
    if (player.step) {
      player.step.t += dt;
      var u = Math.min(1, player.step.t / player.step.dur);
      var e = smooth(u);
      player.x = player.step.from.x + (player.step.to.x - player.step.from.x) * e;
      player.y = player.step.from.y + (player.step.to.y - player.step.from.y) * e;
      if (u >= 1) finishStep();
      return;
    }
    var dir = dirHeld();
    if (dir) {
      state.path = [];
      state.pending = null;
      var d = DIRS[dir];
      tryStep(player.c + d.c, player.r + d.r, true);
      return;
    }
    if (state.path.length) {
      var next = state.path[0];
      if (!tryStep(next.c, next.r, false)) state.path = [];
    }
  }

  function updateFollow(dt) {
    var lags = { blue: 1, pink: 2.15 };
    var ids = ["blue", "pink"];
    for (var s = 0; s < ids.length; s++) {
      var sis = npcById(ids[s]);
      if (!sis.follow || !sis.route.length) continue;
      var goal = Math.max(0, sis.route.length - 1 - lags[sis.id]);
      if (sis.i < goal) sis.i = Math.min(goal, sis.i + dt * 5.4);
      var pos = pointAlong(sis.route, sis.i);
      var dx = pos.x - sis.x;
      var dy = pos.y - sis.y;
      if (Math.abs(dx) > 0.8) sis.face = dx < 0 ? "left" : "right";
      else if (dy < -0.8) sis.face = "up";
      else if (dy > 0.8) sis.face = "down";
      sis.x = pos.x;
      sis.y = pos.y;
      sis.c = Math.floor(sis.x / TILE);
      sis.r = Math.floor(sis.y / TILE);
    }
  }

  function glide(npc, c, r, dur) {
    npc.step = {
      c: c,
      r: r,
      t: 0,
      dur: dur || 0.28,
      from: { x: npc.x, y: npc.y },
      to: tileCenter(c, r)
    };
    if (c < npc.c) npc.face = "left";
    else if (c > npc.c) npc.face = "right";
  }

  function updateGlides(dt) {
    for (var i = 0; i < npcs.length; i++) {
      var npc = npcs[i];
      if (!npc.step) continue;
      npc.step.t += dt;
      var u = Math.min(1, npc.step.t / npc.step.dur);
      var e = smooth(u);
      npc.x = npc.step.from.x + (npc.step.to.x - npc.step.from.x) * e;
      npc.y = npc.step.from.y + (npc.step.to.y - npc.step.from.y) * e;
      if (u >= 1) {
        npc.c = npc.step.c;
        npc.r = npc.step.r;
        npc.x = npc.step.to.x;
        npc.y = npc.step.to.y;
        npc.step = null;
      }
    }
  }

  function updateStudent(dt) {
    var student = npcById("student");
    if (!student || student.step || mode !== "play") return;
    student.paceT -= dt;
    if (student.paceT > 0) return;
    student.paceT = 1.35;
    var nc = student.c + student.dir;
    if (nc < 4 || nc > 8 || !walkable(nc, student.r, student.id)) student.dir *= -1;
    nc = student.c + student.dir;
    if (walkable(nc, student.r, student.id)) glide(student, nc, student.r, 0.45);
  }

  function decayActor(ent, dt) {
    if (!ent) return;
    if (ent.lunge > 0) ent.lunge = Math.max(0, ent.lunge - dt);
    if (ent.flash > 0) ent.flash = Math.max(0, ent.flash - dt);
  }

  function startBattle(id) {
    unlockAudio();
    state.path = [];
    state.pending = null;
    player.step = null;
    var foe = FOES[id];
    battle = {
      id: id,
      phase: "choose",
      foeHp: foe.max,
      foeMax: foe.max,
      script: null,
      si: 0,
      t: 0,
      step: null
    };
    state.guarding = false;
    mode = "battle";
    setPlace(foe.name);
    setLine(foe.intro);
    tone(196, 0.1, "square", 0.03);
    sync();
  }

  function playerTurn(kind) {
    if (!battle || battle.phase !== "choose") return;
    unlockAudio();
    var dmg = 0;
    var heal = 0;
    var label = "Guard";
    if (kind === "strike") {
      dmg = 7;
      label = "Strike";
    } else if (kind === "petal") {
      if (state.awakened) {
        dmg = 8;
        heal = 8;
        label = "Bloom";
      } else {
        dmg = 4;
        heal = 5;
        label = "Petal";
      }
    }
    battle.phase = "resolve";
    battle.si = 0;
    battle.script = [
      { t: 0.32, at: 0.1, kind: kind, dmg: dmg, heal: heal, label: label, foe: false },
      { t: 0.38, at: 0.12, foe: true }
    ];
    armStep();
    sync();
  }

  function armStep() {
    var step = battle.script[battle.si];
    step.did = false;
    battle.t = step.t;
    battle.step = step;
  }

  function runStep(step) {
    var foe = battleFoe();
    if (!step.foe) {
      setLine(step.label + "!");
      if (step.kind === "guard") {
        state.guarding = true;
        floatAt(player, "Guard", "#b9dcff");
        tone(466, 0.08, "sine", 0.03);
        return;
      }
      player.lunge = 0.2;
      battle.foeHp = Math.max(0, battle.foeHp - step.dmg);
      if (foe) {
        foe.flash = 0.16;
        floatAt(foe, String(step.dmg), "#fffaf2");
        slashBetween(player, foe);
      }
      if (step.heal) {
        var before = state.hp;
        state.hp = Math.min(state.maxHp, state.hp + step.heal);
        floatAt(player, "+" + (state.hp - before), "#8de7a8");
        tone(680, 0.1, "sine", 0.04);
      } else tone(170, 0.07, "square", 0.035);
      state.shake = reduceMotion ? 0 : 0.12;
      return;
    }
    if (battle.foeHp <= 0) return;
    var atk = FOES[battle.id].atk;
    var hit = state.guarding ? Math.max(1, Math.floor(atk / 2)) : atk;
    state.guarding = false;
    state.hp = Math.max(0, state.hp - hit);
    if (foe) foe.lunge = 0.2;
    player.flash = 0.16;
    floatAt(player, String(hit), "#ffb4b4");
    state.shake = reduceMotion ? 0 : 0.1;
    setLine(FOES[battle.id].hit);
    tone(128, 0.09, "triangle", 0.03);
  }

  function updateBattle(dt) {
    if (!battle || battle.phase !== "resolve") return;
    battle.t -= dt;
    var step = battle.step;
    if (step && !step.did && battle.t <= step.t - step.at) {
      step.did = true;
      runStep(step);
    }
    if (battle.t > 0) return;
    battle.si += 1;
    if (battle.si < battle.script.length) {
      armStep();
      return;
    }
    if (battle.foeHp <= 0) {
      battle.phase = "win";
      setLine(FOES[battle.id].win);
      chime([523, 659, 784]);
    } else if (state.hp <= 0) {
      battle.phase = "lose";
      setLine("You catch your breath. Guard softens the next hit.");
      tone(180, 0.18, "sine", 0.035);
    } else {
      battle.phase = "choose";
      setLine("Your turn.");
    }
    sync();
  }

  function closeBattle(won) {
    var id = battle.id;
    if (won && id === "keeper") {
      state.gateOpen = true;
      state.maxHp = 30;
      state.hp = 30;
      var keeper = npcById("keeper");
      glide(keeper, 12, 9, 0.4);
      var gate = tileCenter(9, 8);
      burst(gate.x, gate.y, "#ffe08a", 14);
      hint("The gate opens. The city lets you through.");
    } else if (won && id === "wisp") {
      state.wispGone = true;
      var wisp = npcById("wisp");
      wisp.gone = true;
      wisp.solid = false;
      hint("The dark lifts. The little one is waiting.");
    } else {
      state.hp = state.maxHp;
      state.guarding = false;
      hint("Try Strike, Petal, or Guard.");
    }
    battle = null;
    mode = "play";
    sync();
  }

  function adjacentTile(ch) {
    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        if (tileAt(player.c + dc, player.r + dr) === ch) return true;
      }
    }
    return false;
  }

  function tryTalk() {
    var n = nearestNpc(1);
    if (n) {
      if (player.step) {
        state.pending = n;
        state.path = [];
        return;
      }
      beginTalk(n);
      return;
    }
    if (adjacentTile("C")) {
      beginTalk({ id: "castle", name: "Blue castle", kind: "castle", x: player.x, y: player.y });
      return;
    }
    if (!state.awakened && adjacentTile("U")) {
      hint("Too dark. The lotus light is still asleep.");
      return;
    }
    hint("The water is quiet.");
  }

  function onAct() {
    unlockAudio();
    actBtn.blur();
    if (mode === "title") start();
    else if (mode === "talk") advance();
    else if (mode === "end") reset();
    else if (mode === "battle" && battle && battle.phase === "win") closeBattle(true);
    else if (mode === "battle" && battle && battle.phase === "lose") closeBattle(false);
    else if (mode === "play") tryTalk();
  }

  function start() {
    unlockAudio();
    mode = "play";
    sync();
    refreshPlace();
    tone(392, 0.08, "sine", 0.03);
  }

  function keepWalking() {
    unlockAudio();
    mode = "play";
    state.endShown = true;
    sync();
    hint("They are safe. Walk the city.");
  }

  function currentZoom() {
    var z = Math.min(viewW / (9.5 * TILE), viewH / (8 * TILE));
    return clamp(z, 1.2, 2.15);
  }

  function screenToWorld(sx, sy) {
    var z = currentZoom();
    return { x: (sx - viewW / 2) / z + cam.x, y: (sy - viewH / 2) / z + cam.y };
  }

  function onTap(sx, sy) {
    if (mode === "title") {
      start();
      return;
    }
    if (mode === "talk") {
      advance();
      return;
    }
    if (mode !== "play") return;
    var w = screenToWorld(sx, sy);
    var c = Math.floor(w.x / TILE);
    var r = Math.floor(w.y / TILE);
    var npc = npcOn(c, r);
    if (npc) {
      var path = pathToNpc(npc);
      if (path && path.length === 0 && !player.step) {
        beginTalk(npc);
        return;
      }
      if (path) {
        state.path = path;
        state.pending = npc;
        return;
      }
      hint("You can't reach them.");
      return;
    }
    if (!tileOpen(c, r)) {
      bumpMessage(c, r);
      return;
    }
    if (occupied(c, r)) {
      hint("You can't walk there.");
      return;
    }
    var walk = bfs(player.c, player.r, c, r, null, false);
    if (!walk) {
      hint("You can't walk there.");
      return;
    }
    state.pending = null;
    state.path = walk;
  }

  function camTarget() {
    var x = player.x;
    var y = player.y;
    if (mode === "title") {
      var focus = tileCenter(7, 8);
      x = focus.x;
      y = focus.y;
    } else if (player.face === "up") y -= TILE * 0.85;
    else if (player.face === "down") y += TILE * 0.35;
    else if (player.face === "left") x -= TILE * 0.45;
    else if (player.face === "right") x += TILE * 0.45;
    var z = currentZoom();
    var halfW = viewW / (2 * z);
    var halfH = viewH / (2 * z);
    var left = -36;
    var right = COLS * TILE + 36;
    var top = -SKY;
    var bottom = ROWS * TILE + 40;
    if (right - left <= halfW * 2) x = (left + right) / 2;
    else x = clamp(x, left + halfW, right - halfW);
    if (bottom - top <= halfH * 2) y = (top + bottom) / 2;
    else y = clamp(y, top + halfH, bottom - halfH);
    return { x: x, y: y };
  }

  function worldToScreen(x, y) {
    if (worldDraw) return { x: x, y: y };
    var z = currentZoom();
    var sx = (x - cam.x) * z + viewW / 2;
    var sy = (y - cam.y) * z + viewH / 2;
    if (state && state.shake > 0 && !reduceMotion) {
      var m = (state.shake / 0.12) * 4;
      sx += Math.sin(state.time * 54) * m;
      sy += Math.cos(state.time * 48) * m * 0.55;
    }
    return { x: sx, y: sy };
  }

  function beginWorld() {
    ctx.save();
    var z = currentZoom();
    var shx = 0;
    var shy = 0;
    if (state && state.shake > 0 && !reduceMotion) {
      var m = (state.shake / 0.12) * 4 / z;
      shx = Math.sin(state.time * 54) * m;
      shy = Math.cos(state.time * 48) * m * 0.55;
    }
    ctx.translate(viewW / 2, viewH / 2);
    ctx.scale(z, z);
    ctx.translate(-cam.x + shx, -cam.y + shy);
    worldDraw = true;
  }

  function endWorld() {
    worldDraw = false;
    ctx.restore();
  }

  function resize() {
    var rect = stage.getBoundingClientRect();
    viewW = Math.max(2, rect.width);
    viewH = Math.max(2, rect.height);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function update(dt) {
    state.time += dt;
    if (state.hintT > 0) {
      state.hintT -= dt;
      if (state.hintT <= 0 && mode === "play") setLine(questText());
    }
    var veilTarget = state.awakened ? 0 : 0.58;
    state.veil += (veilTarget - state.veil) * Math.min(1, dt * 2.4);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (mode === "play") updateMove(dt);
    updateFollow(dt);
    updateGlides(dt);
    updateStudent(dt);
    decayActor(player, dt);
    for (var i = 0; i < npcs.length; i++) decayActor(npcs[i], dt);
    if (mode === "battle") updateBattle(dt);
    for (i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 40 * dt;
      if (p.life <= 0) parts.splice(i, 1);
    }
    for (i = floats.length - 1; i >= 0; i--) {
      floats[i].life -= dt;
      floats[i].y += floats[i].vy * dt;
      if (floats[i].life <= 0) floats.splice(i, 1);
    }
    for (i = slashes.length - 1; i >= 0; i--) {
      slashes[i].life -= dt;
      if (slashes[i].life <= 0) slashes.splice(i, 1);
    }
    var tgt = camTarget();
    if (!cam.ready && viewW > 2) {
      cam.x = tgt.x;
      cam.y = tgt.y;
      cam.ready = true;
    } else {
      var k = Math.min(1, dt * 7);
      cam.x += (tgt.x - cam.x) * k;
      cam.y += (tgt.y - cam.y) * k;
    }
    if (mode === "play") refreshPlace();
    refreshAct();
  }

  function roundRect(x, y, w, h, r) {
    var rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawSkySea() {
    var g = ctx.createLinearGradient(0, 0, 0, viewH);
    g.addColorStop(0, "#8ecaf2");
    g.addColorStop(0.42, "#d7f1fb");
    g.addColorStop(1, "#f4e0b8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
    var t = reduceMotion ? 0 : state.time;
    var clouds = [[140, -78, 78], [460, -108, 96], [760, -64, 70], [1040, -96, 88]];
    for (var i = 0; i < clouds.length; i++) {
      var p = worldToScreen(clouds[i][0] + Math.sin(t * 0.12 + i) * 16, clouds[i][1]);
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, clouds[i][2], 16, 0, 0, Math.PI * 2);
      ctx.ellipse(p.x + 26, p.y + 5, clouds[i][2] * 0.62, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    var seaTop = worldToScreen(0, 0).y;
    var sea = ctx.createLinearGradient(0, seaTop - 20, 0, viewH);
    sea.addColorStop(0, "#1c86ab");
    sea.addColorStop(1, "#0d516c");
    ctx.fillStyle = sea;
    ctx.fillRect(0, seaTop, viewW, viewH - seaTop + 4);
  }

  function drawWater(sx, sy, c, r) {
    var shift = reduceMotion ? 0 : Math.sin(state.time * 1.6 + c * 0.7 + r) * 3;
    ctx.fillStyle = "#18789a";
    ctx.fillRect(sx - 0.5, sy - 0.5, TILE + 1, TILE + 1);
    ctx.fillStyle = "rgba(186, 236, 246, 0.38)";
    ctx.fillRect(sx + 6, sy + 14 + shift, TILE - 16, 3);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(sx + 10, sy + 28 - shift, TILE - 22, 2);
    if (hash(c, r) > 0.72) {
      var fish = ((state.time * 18 + hash(c, r) * 40) % (TILE + 10)) - 5;
      ctx.fillStyle = "rgba(10, 40, 58, 0.35)";
      ctx.beginPath();
      ctx.ellipse(sx + fish, sy + 22, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGround(sx, sy, c, r) {
    var sand = r >= 9 && r <= 13;
    var n = hash(c, r);
    ctx.fillStyle = sand ? "#e8c98f" : "#ead7b4";
    ctx.fillRect(sx - 0.5, sy - 0.5, TILE + 1, TILE + 1);
    if (n > 0.72) {
      ctx.fillStyle = sand ? "rgba(160, 116, 70, 0.2)" : "rgba(255,255,255,0.28)";
      ctx.fillRect(sx + 10 + n * 16, sy + 14, 4, 2);
    }
    if (r === 13 && c >= 15 && c <= 16) {
      ctx.fillStyle = "rgba(90, 70, 40, 0.28)";
      for (var s = 0; s < 4; s++) ctx.fillRect(sx + 6, sy + 8 + s * 9, TILE - 12, 3);
    }
  }

  function drawPad(sx, sy, c, r) {
    ctx.fillStyle = "#2f8f55";
    ctx.beginPath();
    ctx.ellipse(sx + TILE / 2, sy + TILE / 2 + 4, 16, 9, hash(c, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f48fb8";
    ctx.beginPath();
    ctx.arc(sx + TILE / 2, sy + TILE / 2 - 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBridge(sx, sy, c, r, t) {
    ctx.fillStyle = "#c49262";
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = "rgba(90, 52, 28, 0.28)";
    for (var i = 0; i < 4; i++) ctx.fillRect(sx + 5, sy + 7 + i * 10, TILE - 10, 3);
    if (!state.gateOpen) {
      ctx.fillStyle = "#d64545";
      ctx.fillRect(sx + 6, sy + TILE / 2 - 4, TILE - 12, 8);
      ctx.fillStyle = "rgba(255, 220, 160, 0.85)";
      ctx.fillRect(sx + TILE / 2 - 3, sy + TILE / 2 - 3, 6, 6);
    }
    if (t === "G" && tileAt(c - 1, r) !== "G") {
      ctx.fillStyle = "#d9d3c7";
      ctx.fillRect(sx - 2, sy - 18, 12, TILE + 8);
      ctx.fillStyle = "#b7b1a6";
      ctx.fillRect(sx - 2, sy - 18, 12, 5);
    }
    if (t === "G" && tileAt(c + 1, r) !== "G") {
      ctx.fillStyle = "#d9d3c7";
      ctx.fillRect(sx + TILE - 10, sy - 18, 12, TILE + 8);
      ctx.fillStyle = "#b7b1a6";
      ctx.fillRect(sx + TILE - 10, sy - 18, 12, 5);
    }
  }

  function drawUnder(sx, sy) {
    ctx.fillStyle = "#143e48";
    ctx.fillRect(sx, sy, TILE, TILE);
    if (state.awakened) {
      var shift = reduceMotion ? 0 : Math.sin(state.time * 2 + sx * 0.02) * 4;
      ctx.fillStyle = "rgba(120, 220, 210, 0.18)";
      ctx.fillRect(sx + 4, sy + 16 + shift, TILE - 10, 3);
    }
  }

  function drawRockDecal(sx, sy) {
    ctx.fillStyle = "#8d847c";
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 30, 12, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(sx + 30, sy + 34, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b3aaa2";
    ctx.beginPath();
    ctx.ellipse(sx + 14, sy + 26, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawKelp(sx, sy, c, r) {
    ctx.strokeStyle = "#1e6d5c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    var sway = reduceMotion ? 0 : Math.sin(state.time * 1.4 + c) * 4;
    ctx.moveTo(sx + 16, sy + TILE);
    ctx.quadraticCurveTo(sx + 10 + sway, sy + 16, sx + 18 + sway, sy + 2);
    ctx.moveTo(sx + 30, sy + TILE);
    ctx.quadraticCurveTo(sx + 36 - sway, sy + 20, sx + 28 - sway, sy + 6);
    ctx.stroke();
  }

  function drawTiles() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var t = RAW[r].charAt(c);
        var p = worldToScreen(c * TILE, r * TILE);
        var vis = worldToScreen(c * TILE, r * TILE);
        if (worldDraw) {
          var z = currentZoom();
          vis = {
            x: (c * TILE - cam.x) * z + viewW / 2,
            y: (r * TILE - cam.y) * z + viewH / 2
          };
        }
        var span = TILE * (worldDraw ? currentZoom() : 1) + 80;
        if (vis.x > viewW + 20 || vis.y > viewH + 20 || vis.x + span < -20 || vis.y + span < -140) continue;
        if (t === "~") drawWater(p.x, p.y, c, r);
        else if (t === "L") {
          drawWater(p.x, p.y, c, r);
          drawPad(p.x, p.y, c, r);
        } else if (t === "-" || t === "G") drawBridge(p.x, p.y, c, r, t);
        else if (t === "U" || t === "K") {
          drawUnder(p.x, p.y);
          if (t === "K") drawKelp(p.x, p.y, c, r);
        } else {
          drawGround(p.x, p.y, c, r);
          if (t === "R") drawRockDecal(p.x, p.y);
          if (t === "C") {
            ctx.fillStyle = "rgba(90, 130, 180, 0.18)";
            ctx.fillRect(p.x, p.y, TILE, TILE);
          }
          if (t === "B") {
            ctx.fillStyle = "rgba(120, 80, 50, 0.12)";
            ctx.fillRect(p.x, p.y, TILE, TILE);
          }
        }
        if (t !== "~" && t !== "L" && tileAt(c, r - 1) === "~") {
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.fillRect(p.x, p.y, TILE, 3);
        }
      }
    }
  }

  function findHouses() {
    var used = [];
    var r;
    var c;
    for (r = 0; r < ROWS; r++) used[r] = [];
    var out = [];
    for (r = 0; r < ROWS; r++) {
      for (c = 0; c < COLS; c++) {
        if (RAW[r].charAt(c) !== "B" || used[r][c]) continue;
        var w = 0;
        while (c + w < COLS && RAW[r].charAt(c + w) === "B" && !used[r][c + w]) w++;
        var h = 1;
        var ok = true;
        while (r + h < ROWS && ok) {
          for (var k = 0; k < w; k++) {
            if (RAW[r + h].charAt(c + k) !== "B" || used[r + h][c + k]) ok = false;
          }
          if (ok) h++;
        }
        for (var rr = 0; rr < h; rr++) {
          for (var cc = 0; cc < w; cc++) used[r + rr][c + cc] = 1;
        }
        out.push({ c: c, r: r, w: w, h: h });
      }
    }
    return out;
  }

  function drawBlock(rect, wall, side, roof, door) {
    var x = rect.c * TILE;
    var y = rect.r * TILE;
    var w = rect.w * TILE;
    var d = rect.h * TILE;
    var wallH = Math.min(86, 42 + rect.h * 12);
    var back = y - 20;
    var front = y + d - wallH;
    var south = y + d;
    ctx.fillStyle = "rgba(40, 28, 16, 0.3)";
    ctx.beginPath();
    ctx.ellipse(x + w * 0.58 + 14, south + 10, w * 0.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = side;
    ctx.beginPath();
    ctx.moveTo(x + w, south);
    ctx.lineTo(x + w + 18, south - 14);
    ctx.lineTo(x + w + 18, back - 6);
    ctx.lineTo(x + w, back + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = wall;
    ctx.fillRect(x, front, w, wallH);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(x, front, w * 0.18, wallH);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - 6, front);
    ctx.lineTo(x + w + 8, front);
    ctx.lineTo(x + w - 14, back);
    ctx.lineTo(x + 12, back);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.moveTo(x + 16, front - 1);
    ctx.lineTo(x + w * 0.48, front - 1);
    ctx.lineTo(x + w * 0.36, back + 8);
    ctx.lineTo(x + 20, back + 8);
    ctx.closePath();
    ctx.fill();
    if (door) {
      var dw = Math.min(30, w * 0.24);
      var dh = Math.min(36, wallH * 0.5);
      var dx = x + w / 2 - dw / 2;
      ctx.fillStyle = "#1b2c44";
      ctx.beginPath();
      ctx.moveTo(dx, south - 1);
      ctx.lineTo(dx, south - dh);
      ctx.quadraticCurveTo(dx + dw / 2, south - dh - 16, dx + dw, south - dh);
      ctx.lineTo(dx + dw, south - 1);
      ctx.fill();
      if (wallH > 48) {
        ctx.fillStyle = "#ffe1a0";
        ctx.fillRect(x + w * 0.16, front + 12, 12, 16);
        ctx.fillRect(x + w * 0.7, front + 12, 12, 16);
        addLight(x + w * 0.16 + 6, front + 20, 56, "rgba(255, 200, 120, 0.55)");
        addLight(x + w * 0.7 + 6, front + 20, 56, "rgba(255, 200, 120, 0.55)");
      }
    }
    return { back: back, south: south };
  }

  function drawCastle(rect) {
    var built = drawBlock(rect, "#9ec0ea", "#6d97cb", "#3f72b4", true);
    var x = rect.c * TILE;
    var w = rect.w * TILE;
    var base = built.back + 8;
    var t = reduceMotion ? 0 : state.time;
    function tower(tx, tw, th) {
      ctx.fillStyle = "#7ea6d4";
      ctx.fillRect(tx, base - th, tw, th);
      ctx.fillStyle = "#5f86bc";
      ctx.beginPath();
      ctx.moveTo(tx + tw, base);
      ctx.lineTo(tx + tw + 10, base - 8);
      ctx.lineTo(tx + tw + 10, base - th - 4);
      ctx.lineTo(tx + tw, base - th);
      ctx.fill();
      ctx.fillStyle = "#2f5f9e";
      ctx.beginPath();
      ctx.moveTo(tx - 6, base - th + 2);
      ctx.lineTo(tx + tw + 6, base - th + 2);
      ctx.lineTo(tx + tw / 2, base - th - 26);
      ctx.fill();
      var fx = tx + tw / 2;
      var fy = base - th - 26;
      var wave = Math.sin(t * 3 + tx) * 4;
      ctx.strokeStyle = "#6b4a32";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx, fy - 14);
      ctx.stroke();
      ctx.fillStyle = "#e24b4b";
      ctx.beginPath();
      ctx.moveTo(fx, fy - 14);
      ctx.lineTo(fx + 14 + wave, fy - 9);
      ctx.lineTo(fx, fy - 5);
      ctx.fill();
    }
    tower(x + 22, 38, 54);
    tower(x + w - 60, 38, 46);
    tower(x + w / 2 - 26, 52, 86);
    addLight(x + w / 2, rect.r * TILE + 30, 110, "rgba(190, 216, 255, 0.28)");
  }

  function drawLamp(lamp) {
    var center = tileCenter(lamp.c, lamp.r);
    var p = worldToScreen(center.x, center.y);
    ctx.fillStyle = "#6b4a32";
    ctx.fillRect(p.x - 2, p.y - 34, 4, 34);
    ctx.fillStyle = "#ffd27a";
    ctx.beginPath();
    ctx.arc(p.x, p.y - 38, 6, 0, Math.PI * 2);
    ctx.fill();
    addLight(center.x, center.y - 36, 78, "rgba(255, 196, 110, 0.55)");
  }

  function drawSign(npc) {
    var p = worldToScreen(npc.x, npc.y);
    ctx.fillStyle = "#8a6240";
    ctx.fillRect(p.x - 3, p.y - 40, 6, 40);
    roundRect(p.x - 46, p.y - 74, 92, 30, 4);
    ctx.fillStyle = "#e7c894";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#6b4a32";
    ctx.stroke();
    ctx.fillStyle = "#2a241c";
    ctx.font = "800 12px Nunito, Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.gateOpen ? "Welcome" : "No Dragons", p.x, p.y - 59);
  }

  function drawTent(npc) {
    var p = worldToScreen(npc.x, npc.y);
    ctx.fillStyle = "rgba(20, 16, 12, 0.25)";
    ctx.beginPath();
    ctx.ellipse(p.x + 4, p.y + 2, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e7c48a";
    ctx.beginPath();
    ctx.moveTo(p.x - 26, p.y);
    ctx.quadraticCurveTo(p.x, p.y - 48, p.x + 26, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#a67c52";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#8a6240";
    ctx.fillRect(p.x - 2, p.y - 50, 4, 12);
    if (state.awakened) addLight(npc.x, npc.y - 20, 70, "rgba(255, 210, 140, 0.45)");
  }

  function drawLotus(npc) {
    var p = worldToScreen(npc.x, npc.y);
    var bob = reduceMotion ? 0 : Math.sin(state.time * 2 + npc.phase) * 2;
    ctx.fillStyle = "#2f8f55";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 2, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3 + (reduceMotion ? 0 : state.time * 0.3);
      ctx.fillStyle = i % 2 ? "#f48fb8" : "#ffd5e6";
      ctx.beginPath();
      ctx.ellipse(p.x + Math.cos(a) * 7, p.y - 16 + bob + Math.sin(a) * 2, 5, 9, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe08a";
    ctx.beginPath();
    ctx.arc(p.x, p.y - 18 + bob, 4, 0, Math.PI * 2);
    ctx.fill();
    var glow = state.awakened ? 120 : 80;
    addLight(npc.x, npc.y - 16, glow, "rgba(255, 170, 196, 0.7)");
  }

  function drawWisp(npc) {
    if (npc.gone) return;
    var p = worldToScreen(npc.x, npc.y);
    var bob = reduceMotion ? 0 : Math.sin(state.time * 3 + npc.phase) * 4;
    var g = ctx.createRadialGradient(p.x, p.y - 26 + bob, 2, p.x, p.y - 22 + bob, 30);
    g.addColorStop(0, "rgba(210, 236, 248, 0.95)");
    g.addColorStop(0.45, "rgba(70, 110, 150, 0.55)");
    g.addColorStop(1, "rgba(10, 20, 40, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 24 + bob, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4fbff";
    ctx.fillRect(p.x - 8, p.y - 28 + bob, 4, 5);
    ctx.fillRect(p.x + 5, p.y - 28 + bob, 4, 5);
    if (state.awakened) addLight(npc.x, npc.y - 20, 48, "rgba(150, 190, 220, 0.35)");
  }

  function drawSprite(img, cx, footY, scale, flip, flash) {
    if (!img) return;
    var w = img.width * scale;
    var h = img.height * scale;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(footY));
    if (flip) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    if (flash > 0) ctx.filter = "brightness(1.85)";
    ctx.drawImage(img, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h));
    ctx.filter = "none";
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
  }

  function lungeOf(ent, toward) {
    if (!ent.lunge || !toward) return { x: 0, y: 0 };
    var k = Math.sin((ent.lunge / 0.2) * Math.PI);
    var dx = toward.x - ent.x;
    var dy = toward.y - ent.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: (dx / len) * 16 * k, y: (dy / len) * 16 * k };
  }

  function battleFoe() {
    if (mode !== "battle" || !battle) return null;
    return npcById(battle.id === "keeper" ? "keeper" : "wisp");
  }

  function drawActor(npc, highlighted) {
    if (!npc || npc.gone) return;
    var foe = battleFoe();
    var toward = null;
    if (mode === "battle") {
      if (npc === player) toward = foe;
      else if (foe && npc === foe) toward = player;
    }
    var lung = lungeOf(npc, toward);
    var bob = reduceMotion ? 0 : Math.sin(state.time * (npc.step || (npc === player && player.step) ? 14 : 2.2) + (npc.phase || 0)) * (npc === player && player.step ? 1.6 : 1.1);
    if (npc.kind === "bunny" && state.rescued && !reduceMotion) bob = Math.abs(Math.sin(state.time * 8)) * -3;
    var p = worldToScreen(npc.x + lung.x, npc.y + lung.y);
    p.y += bob;
    var flip = npc.face === "left";
    var img = null;
    var scale = 2.8;
    if (npc.kind === "sister") {
      img = sprites[npc.sprite];
      scale = 2.9;
    } else if (npc === player) {
      if (mode === "title" || player.face === "down") img = sprites.dragon;
      else if (player.face === "up") img = sprites.dragonBack;
      else img = sprites.dragonSide;
      scale = mode !== "title" && (player.face === "left" || player.face === "right") ? 4.05 : 3.4;
    } else if (npc.kind === "keeper") {
      img = sprites.keeper;
      scale = 3.05;
    } else if (npc.kind === "student") {
      img = sprites.student;
      scale = 2.7;
    } else if (npc.kind === "bunny") {
      img = sprites.bunny;
      scale = 2.85;
    }
    var foot = worldToScreen(npc.x, npc.y);
    var shadowW = img ? Math.max(11, img.width * scale * 0.22) : 12;
    ctx.fillStyle = "rgba(20, 16, 12, 0.28)";
    ctx.beginPath();
    ctx.ellipse(p.x, foot.y + 1, shadowW, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (img && state.guarding && npc === player && mode === "battle") {
      ctx.strokeStyle = "rgba(170, 214, 255, 0.95)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y - img.height * scale * 0.48, img.height * scale * 0.42, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (img) {
      drawSprite(img, p.x, p.y, scale, flip, npc.flash || 0);
      var top = p.y - img.height * scale;
      if (npc.kind === "sister") {
        ctx.strokeStyle = "rgba(255, 224, 138, 0.95)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, top + 3, 12, 3.6, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (!highlighted) addLight(npc.x, npc.y - img.height * scale, 64, "rgba(255, 220, 150, 0.4)");
      }
      if (npc === player && state.awakened && !highlighted) {
        addLight(player.x, player.y - img.height * scale * 0.55, 70, "rgba(255, 170, 196, 0.4)");
      }
      if (npc.kind === "keeper") {
        var reach = 18 + (npc.lunge ? 10 : 0);
        var handX = p.x + (flip ? -10 : 10);
        var handY = top + img.height * scale * 0.5;
        var tipX = p.x + (flip ? -reach : reach);
        var tipY = top + 2;
        ctx.strokeStyle = "#d5dbe4";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
        ctx.fillStyle = "#eef3f8";
        ctx.beginPath();
        ctx.moveTo(tipX, tipY - 10);
        ctx.lineTo(tipX + (flip ? -8 : 8), tipY);
        ctx.lineTo(tipX + (flip ? 4 : -4), tipY);
        ctx.fill();
      }
    } else if (npc.kind === "lotus") drawLotus(npc);
    else if (npc.kind === "wisp") drawWisp(npc);
    else if (npc.kind === "tent") drawTent(npc);
    else if (npc.kind === "sign") drawSign(npc);
  }

  function addLight(x, y, radius, color) {
    lights.push({ x: x, y: y, r: radius, color: color });
  }

  function drawLights() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < lights.length; i++) {
      var L = lights[i];
      var p = worldToScreen(L.x, L.y);
      var g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, L.r);
      g.addColorStop(0, L.color);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, L.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSun() {
    var g = ctx.createRadialGradient(viewW * 0.12, viewH * 0.05, 8, viewW * 0.2, viewH * 0.16, viewW * 0.7);
    g.addColorStop(0, "rgba(255, 236, 196, 0.28)");
    g.addColorStop(1, "rgba(255, 236, 196, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  function drawVeil() {
    if (state.veil <= 0.02) return;
    var a = worldToScreen(14 * TILE, 14 * TILE);
    var b = worldToScreen(19 * TILE, 16 * TILE);
    ctx.fillStyle = "rgba(4, 10, 18, " + state.veil + ")";
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
  }

  function drawPath() {
    if (mode !== "play" || !state.path.length) return;
    for (var i = 0; i < state.path.length; i++) {
      var c = tileCenter(state.path[i].c, state.path[i].r);
      var p = worldToScreen(c.x, c.y);
      ctx.globalAlpha = 0.35 + (reduceMotion ? 0 : 0.25 * Math.sin(state.time * 6 - i));
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function objectiveIds() {
    if (!state.joined) return { blue: 1, pink: 1 };
    if (!state.gateOpen) return { keeper: 1 };
    if (!state.awakened) return { lotus: 1 };
    if (!state.wispGone) return { wisp: 1 };
    if (!state.rescued) return { bunny: 1 };
    return {};
  }

  function drawBang(npc) {
    var p = worldToScreen(npc.x, npc.y);
    var bob = reduceMotion ? 0 : Math.sin(state.time * 6 + npc.phase) * 3;
    ctx.font = "800 18px Nunito, Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#2a241c";
    ctx.fillStyle = "#ffe08a";
    var y = p.y - 76 + bob;
    ctx.strokeText("!", p.x, y);
    ctx.fillText("!", p.x, y);
  }

  function drawFx() {
    var i;
    for (i = 0; i < slashes.length; i++) {
      var s = slashes[i];
      var a = worldToScreen(s.x1, s.y1);
      var b = worldToScreen(s.x2, s.y2);
      ctx.globalAlpha = Math.max(0, s.life / s.max);
      ctx.strokeStyle = "#fffaf2";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < parts.length; i++) {
      var part = parts[i];
      var pp = worldToScreen(part.x, part.y);
      ctx.globalAlpha = Math.max(0, part.life / part.max);
      ctx.fillStyle = part.color;
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, part.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < floats.length; i++) {
      var f = floats[i];
      var fp = worldToScreen(f.x, f.y);
      ctx.globalAlpha = Math.max(0, f.life / f.max);
      ctx.font = "800 16px Nunito, Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(20,16,12,0.65)";
      ctx.fillStyle = f.color;
      ctx.strokeText(f.text, fp.x, fp.y);
      ctx.fillText(f.text, fp.x, fp.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud() {
    if (mode === "title" || mode === "end") return;
    var x = 12;
    var y = 12;
    var w = 108;
    var h = 12;
    ctx.fillStyle = "rgba(20, 16, 12, 0.45)";
    roundRect(x, y, w, h, 6);
    ctx.fill();
    var frac = clamp(state.hp / state.maxHp, 0, 1);
    ctx.fillStyle = frac < 0.35 ? "#e07a7a" : "#7dce5a";
    roundRect(x, y, Math.max(8, w * frac), h, 6);
    ctx.fill();
    ctx.font = "800 13px Nunito, Trebuchet MS, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = "#fffaf2";
    ctx.fillText(state.hp + " / " + state.maxHp, x + w + 8, y + h / 2 + 1);
    ctx.textAlign = "right";
    ctx.fillText("Petals " + state.petals + "/3", viewW - 12, y + h / 2 + 1);
    if (mode === "battle" && battle) {
      var foe = battleFoe();
      barOver(player, state.hp, state.maxHp);
      if (foe) barOver(foe, battle.foeHp, battle.foeMax);
    }
  }

  function barOver(ent, hp, max) {
    var p = worldToScreen(ent.x, ent.y - 72);
    var w = 40;
    var h = 6;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(p.x - w / 2, p.y, w, h);
    ctx.fillStyle = hp / max < 0.35 ? "#e07a7a" : "#8de07a";
    ctx.fillRect(p.x - w / 2, p.y, w * clamp(hp / max, 0, 1), h);
  }

  function drawPetals() {
    for (var i = 0; i < petals.length; i++) {
      var petal = petals[i];
      if (petal.got) continue;
      var c = tileCenter(petal.c, petal.r);
      var bob = reduceMotion ? 0 : Math.sin(state.time * 3 + i) * 3;
      var p = worldToScreen(c.x, c.y + bob);
      ctx.fillStyle = "#f48fb8";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 6, 8, 0.4, 0, Math.PI * 2);
      ctx.ellipse(p.x, p.y, 6, 8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWorld() {
    lights = [];
    drawTiles();
    drawPetals();
    var queue = [];
    var i;
    for (i = 0; i < houses.length; i++) {
      (function (house) {
        queue.push({
          y: (house.r + house.h) * TILE,
          draw: function () {
            var blue = house.c >= 10;
            drawBlock(
              house,
              blue ? "#e7eef8" : "#f4e0c4",
              blue ? "#b9c7dc" : "#e2c8a4",
              blue ? "#3f74c4" : "#c4524a",
              true
            );
          }
        });
      })(houses[i]);
    }
    queue.push({
      y: 5 * TILE,
      draw: function () { drawCastle({ c: 6, r: 1, w: 6, h: 4 }); }
    });
    for (i = 0; i < LAMPS.length; i++) {
      (function (lamp) {
        queue.push({
          y: (lamp.r + 0.8) * TILE,
          draw: function () { drawLamp(lamp); }
        });
      })(LAMPS[i]);
    }
    var actors = npcs.concat([player]);
    for (i = 0; i < actors.length; i++) {
      (function (actor) {
        if (actor.gone) return;
        queue.push({
          y: actor.y,
          draw: function () { drawActor(actor, false); }
        });
      })(actors[i]);
    }
    queue.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < queue.length; i++) queue[i].draw();
  }

  function draw() {
    if (viewW < 2) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    worldDraw = false;
    ctx.clearRect(0, 0, viewW, viewH);
    drawSkySea();
    beginWorld();
    drawWorld();
    drawPath();
    drawVeil();
    drawLights();
    if (mode === "play" || mode === "talk") {
      var marks = objectiveIds();
      var nearN = mode === "play" ? nearestNpc(1) : null;
      if (nearN && nearN.x != null) {
        var rp = worldToScreen(nearN.x, nearN.y);
        ctx.strokeStyle = "rgba(255, 224, 138, 0.95)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y + 2, 16, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (var mi = 0; mi < npcs.length; mi++) {
        if (marks[npcs[mi].id]) drawBang(npcs[mi]);
      }
    }
    drawFx();
    endWorld();
    drawSun();
    var v = ctx.createRadialGradient(viewW / 2, viewH * 0.42, viewW * 0.2, viewW / 2, viewH * 0.5, viewW * 0.72);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(8, 16, 32, 0.42)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, viewW, viewH);
    if (mode === "battle") {
      ctx.fillStyle = "rgba(6, 12, 24, 0.45)";
      ctx.fillRect(0, 0, viewW, viewH);
      beginWorld();
      var foe = battleFoe();
      if (state.joined) {
        drawActor(npcById("blue"), true);
        drawActor(npcById("pink"), true);
      }
      drawActor(player, true);
      if (foe) drawActor(foe, true);
      endWorld();
    }
    drawHud();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    try {
      update(dt);
      draw();
    } catch (err) {
      setLine(err.message || String(err));
      return;
    }
    requestAnimationFrame(frame);
  }

  function bindPad(btn) {
    var dir = btn.getAttribute("data-dir");
    btn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      touchDir = dir;
      touchId = e.pointerId;
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      unlockAudio();
    });
    function end(e) {
      if (e.pointerId !== touchId) return;
      touchDir = null;
      touchId = null;
    }
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
  }

  function boot() {
    try {
      validateMap();
      buildSprites();
      houses = findHouses();
    } catch (err) {
      lineEl.textContent = err.message;
      return;
    }
    ["up", "left", "right", "down"].forEach(function (id) {
      bindPad(document.getElementById(id));
    });
    actBtn.addEventListener("click", onAct);
    altBtn.addEventListener("click", function () {
      altBtn.blur();
      keepWalking();
    });
    strikeBtn.addEventListener("click", function () { playerTurn("strike"); });
    petalBtn.addEventListener("click", function () { playerTurn("petal"); });
    guardBtn.addEventListener("click", function () { playerTurn("guard"); });
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    var down = null;
    canvas.addEventListener("pointerdown", function (e) {
      down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    canvas.addEventListener("pointerup", function (e) {
      if (!down || down.id !== e.pointerId) return;
      var dx = e.clientX - down.x;
      var dy = e.clientY - down.y;
      down = null;
      if (dx * dx + dy * dy > 16 * 16) return;
      var rect = canvas.getBoundingClientRect();
      onTap(e.clientX - rect.left, e.clientY - rect.top);
    });
    window.addEventListener("keydown", function (e) {
      if (KEYDIR[e.key]) {
        e.preventDefault();
        if (!e.repeat) {
          var dir = KEYDIR[e.key];
          keyOrder = keyOrder.filter(function (k) { return k !== dir; });
          keyOrder.push(dir);
        }
        return;
      }
      if (e.repeat) return;
      if ((e.key === " " || e.key === "Enter") && e.target && e.target.tagName === "BUTTON") return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (mode === "battle" && battle && battle.phase === "choose" && e.key === "Enter") playerTurn("strike");
        else onAct();
      } else if (mode === "battle" && battle && battle.phase === "choose") {
        if (e.key === "1" || e.key === "j" || e.key === "J") playerTurn("strike");
        if (e.key === "2" || e.key === "k" || e.key === "K") playerTurn("petal");
        if (e.key === "3" || e.key === "l" || e.key === "L") playerTurn("guard");
      }
    });
    window.addEventListener("keyup", function (e) {
      if (!KEYDIR[e.key]) return;
      var dir = KEYDIR[e.key];
      keyOrder = keyOrder.filter(function (k) { return k !== dir; });
    });
    window.addEventListener("blur", function () {
      keyOrder = [];
      touchDir = null;
    });
    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
    resize();
    reset();
    requestAnimationFrame(frame);
  }

  boot();
})();
