(function () {
  var BEATS = [
    {
      place: "Unwelcome shore",
      line: "The gate says no dragons.",
      button: "Continue",
      src: "assets/01-unwelcome-shore.png?v=1",
    },
    {
      place: "Sea city",
      line: "The blue castle is ahead.",
      button: "Explore",
      src: "assets/02-sea-city.png?v=1",
    },
    {
      place: "Lotus dragon",
      line: "They find the lotus dragon.",
      button: "Help",
      src: "assets/03-find-dragon.png?v=1",
    },
    {
      place: "Undersea home",
      line: "Helping the dragon in.",
      button: "Thanks",
      src: "assets/04-undersea-home.png?v=1",
    },
    {
      place: "Thank you",
      line: "Thank you, sisters.",
      button: "Play again",
      src: "assets/05-thank-you.png?v=1",
      again: true,
    },
  ];

  var beat = 0;
  var placeEl = document.getElementById("place");
  var lineEl = document.getElementById("line");
  var artEl = document.getElementById("art");
  var buttonEl = document.getElementById("advance");
  var liveEl = document.getElementById("live");

  function show(index) {
    beat = index;
    var step = BEATS[beat];
    placeEl.textContent = step.place;
    lineEl.textContent = step.line;
    buttonEl.textContent = step.button;
    artEl.alt = step.place;
    if (artEl.getAttribute("src") !== step.src) artEl.setAttribute("src", step.src);
    liveEl.textContent = step.place + ". " + step.line;
  }

  BEATS.forEach(function (step) {
    var img = new Image();
    img.src = step.src;
  });

  buttonEl.addEventListener("click", function () {
    if (BEATS[beat].again) show(0);
    else show(beat + 1);
  });

  show(0);
})();
