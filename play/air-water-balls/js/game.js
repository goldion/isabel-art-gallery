(function () {
  var BEATS = [
    {
      place: "VS",
      line: "Want to fight?",
      button: "Continue",
      src: "assets/01-challenge-vs.png?v=1",
      alt: "Air dragon and water dragon face each other",
    },
    {
      place: "Air ball",
      line: "Water ball",
      button: "Continue",
      src: "assets/02-air-ball-vs-water-ball.png?v=1",
      alt: "A round air ball meets a round water ball",
    },
    {
      place: "Yes, we win",
      line: "",
      button: "Continue",
      src: "assets/03-yes-we-win.png?v=1",
      alt: "The dragons and friends celebrate",
    },
    {
      place: "Rest",
      line: "Zzz",
      button: "Play again",
      src: "assets/04-rest.png?v=1",
      alt: "The dragons and friends sleep",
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
    artEl.alt = step.alt;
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
