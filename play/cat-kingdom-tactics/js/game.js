(function () {
  var STILLS = {
    place: "assets/01-place-friends.png",
    ready: "assets/02-ready.png",
    turn: "assets/03-turn.png",
    battle: "assets/04-battle.png",
    victory: "assets/05-victory.png",
  };

  var ALT = {
    place: "Place your friends",
    ready: "Ready!",
    turn: "Ivi's turn",
    battle: "The friends play with Trash Monster",
    victory: "We did it!",
  };

  var NAMES = {
    isabel: "Isabel",
    maisie: "Maisie",
    ivi: "Ivi",
    jan: "Jan",
  };

  var stage = document.getElementById("stage");
  var still = document.getElementById("still");
  var live = document.getElementById("live");
  var toast = document.getElementById("toast");
  var readyBtn = document.getElementById("btn-ready");
  var layers = {
    place: document.getElementById("layer-place"),
    ready: document.getElementById("layer-ready"),
    turn: document.getElementById("layer-turn"),
    battle: document.getElementById("layer-battle"),
    victory: document.getElementById("layer-victory"),
  };

  var screen = "place";
  var placed = { isabel: true, maisie: false, ivi: false, jan: false };
  var occupancy = { maisie: null, meadow: null, extra: null };
  var selected = "maisie";
  var battleTimer = 0;

  Object.keys(STILLS).forEach(function (key) {
    var img = new Image();
    img.src = STILLS[key];
  });

  function say(text) {
    live.textContent = "";
    window.setTimeout(function () {
      live.textContent = text;
    }, 30);
  }

  function nextUnplaced() {
    var order = ["maisie", "ivi", "jan"];
    for (var i = 0; i < order.length; i++) {
      if (!placed[order[i]]) return order[i];
    }
    return null;
  }

  function allPlaced() {
    return placed.maisie && placed.ivi && placed.jan;
  }

  function place(id, spot) {
    if (placed[id]) return;
    if (id === "maisie" && spot !== "maisie") return;
    if (id !== "maisie" && (spot === "maisie" || !spot)) return;
    if (occupancy[spot]) return;
    placed[id] = true;
    occupancy[spot] = id;
    selected = nextUnplaced();
    say(NAMES[id] + " is on a spot.");
    if (allPlaced()) say("Everyone is ready.");
    render();
  }

  function onCard(id) {
    if (id === "isabel" || placed[id]) return;
    if (id === "maisie") {
      place("maisie", "maisie");
      return;
    }
    if (selected === id) {
      var spot = !occupancy.meadow ? "meadow" : !occupancy.extra ? "extra" : null;
      if (spot) place(id, spot);
      return;
    }
    selected = id;
    render();
  }

  function onSpot(spot) {
    if (spot === "maisie") {
      if (!placed.maisie) place("maisie", "maisie");
      return;
    }
    if (!selected || placed[selected] || selected === "maisie") return;
    place(selected, spot);
  }

  function hinting(spot) {
    if (!selected || placed[selected]) return false;
    if (selected === "maisie") return spot === "maisie";
    if (spot === "meadow") return !occupancy.meadow;
    if (spot === "extra") return !occupancy.extra;
    return false;
  }

  function paintToken(spot) {
    var img = document.getElementById("token-" + spot);
    var who = occupancy[spot];
    if (!who) {
      img.hidden = true;
      img.removeAttribute("src");
      img.alt = "";
      return;
    }
    img.src = "assets/" + who + ".png?v=1";
    img.alt = NAMES[who];
    img.hidden = false;
  }

  function show(next) {
    screen = next;
    window.clearTimeout(battleTimer);
    toast.hidden = true;
    stage.classList.remove("hop");
    if (next === "battle") {
      battleTimer = window.setTimeout(function () {
        if (screen === "battle") show("victory");
      }, 2400);
    }
    if (next === "turn") say("Ivi's turn.");
    if (next === "victory") say("We did it!");
    render();
  }

  function resetPlace() {
    placed = { isabel: true, maisie: false, ivi: false, jan: false };
    occupancy = { maisie: null, meadow: null, extra: null };
    selected = "maisie";
    say("Isabel is already on a spot. Tap Maisie.");
  }

  function render() {
    still.src = STILLS[screen];
    still.alt = ALT[screen];
    stage.classList.toggle("screen-battle", screen === "battle");
    Object.keys(layers).forEach(function (key) {
      layers[key].hidden = key !== screen;
    });

    document.querySelectorAll(".card").forEach(function (card) {
      var id = card.getAttribute("data-who");
      card.classList.toggle("placed", !!placed[id]);
      card.classList.toggle("selected", id === selected && !placed[id]);
      if (id === "isabel") {
        card.setAttribute("aria-label", "Isabel, already on a spot");
      } else if (placed[id]) {
        card.setAttribute("aria-label", NAMES[id] + " is on a spot");
      } else if (id === selected) {
        card.setAttribute("aria-label", NAMES[id] + ", chosen. Tap a glowing spot.");
      } else {
        card.setAttribute("aria-label", NAMES[id]);
      }
    });

    document.querySelectorAll(".spot").forEach(function (spot) {
      spot.classList.toggle("hint", screen === "place" && hinting(spot.getAttribute("data-spot")));
    });

    paintToken("meadow");
    paintToken("extra");
    readyBtn.hidden = !(screen === "place" && allPlaced());
  }

  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("click", function () {
      onCard(card.getAttribute("data-who"));
    });
  });

  document.querySelectorAll(".spot").forEach(function (spot) {
    spot.addEventListener("click", function () {
      onSpot(spot.getAttribute("data-spot"));
    });
  });

  document.getElementById("btn-back").addEventListener("click", function () {
    resetPlace();
    render();
  });

  readyBtn.addEventListener("click", function () {
    if (allPlaced()) show("ready");
  });

  document.getElementById("btn-start").addEventListener("click", function () {
    show("turn");
  });

  document.getElementById("btn-move").addEventListener("click", function () {
    toast.hidden = false;
    stage.classList.remove("hop");
    void stage.offsetWidth;
    stage.classList.add("hop");
    say("Moved!");
  });

  document.getElementById("btn-attack").addEventListener("click", function () {
    show("battle");
  });

  document.getElementById("btn-battle").addEventListener("click", function () {
    if (screen === "battle") show("victory");
  });

  document.getElementById("btn-again").addEventListener("click", function () {
    resetPlace();
    show("place");
  });

  resetPlace();
  render();
})();
