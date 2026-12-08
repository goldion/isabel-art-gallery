(function () {
  var FLIGHT_MS = 1300;
  var FLASH_MS = 420;

  var COPY = {
    arena: { place: "VS", line: "Tap to shoot", button: "Shoot", still: "arena" },
    flying: { place: "Air ball", line: "Water ball", button: "Shoot", still: "arena" },
    win: { place: "Yes, we win", line: "", button: "Continue", still: "win" },
    rest: { place: "Rest", line: "Zzz", button: "Play again", still: "rest" },
  };

  var phase = "arena";
  var timers = [];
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
  var airBall = document.getElementById("air-ball");
  var waterBall = document.getElementById("water-ball");
  var flash = document.getElementById("flash");

  document.documentElement.style.setProperty("--flight", FLIGHT_MS + "ms");

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function hideShot() {
    airBall.classList.remove("fly");
    waterBall.classList.remove("fly");
    flash.classList.remove("on");
    airBall.style.animation = "";
    waterBall.style.animation = "";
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
    buttonEl.disabled = key === "flying";
    showStill(step.still);
    liveEl.textContent = step.line ? step.place + ". " + step.line : step.place;
  }

  function fit() {
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    if (!sw || !sh) return;
    var ratio = 720 / 1280;
    var h = sh;
    var w = h * ratio;
    if (w > sw) {
      w = sw;
      h = w / ratio;
    }
    frame.style.width = Math.round(w) + "px";
    frame.style.height = Math.round(h) + "px";
  }

  function goArena() {
    clearTimers();
    hideShot();
    show("arena");
  }

  function goWin() {
    clearTimers();
    hideShot();
    show("win");
  }

  function goRest() {
    clearTimers();
    hideShot();
    show("rest");
  }

  function shoot() {
    if (phase !== "arena") return;
    clearTimers();
    hideShot();
    show("flying");
    airBall.style.animation = "none";
    waterBall.style.animation = "none";
    void airBall.offsetWidth;
    airBall.style.animation = "";
    waterBall.style.animation = "";
    airBall.classList.add("fly");
    waterBall.classList.add("fly");
    timers.push(setTimeout(function () {
      if (phase !== "flying") return;
      flash.classList.add("on");
    }, FLIGHT_MS));
    timers.push(setTimeout(function () {
      if (phase !== "flying") return;
      goWin();
    }, FLIGHT_MS + FLASH_MS));
  }

  function advance() {
    if (phase === "arena") shoot();
    else if (phase === "win") goRest();
    else if (phase === "rest") goArena();
  }

  buttonEl.addEventListener("click", function (event) {
    event.preventDefault();
    advance();
  });

  stage.addEventListener("click", function () {
    if (phase === "flying") return;
    advance();
  });

  window.addEventListener("resize", fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  Object.keys(stills).forEach(function (key) {
    var img = stills[key];
    if (img.decode) img.decode().catch(function () {});
  });

  fit();
  goArena();
})();
