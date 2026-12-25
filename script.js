const players = [
  { name: "Ty Cobb", team: "Detroit Tigers", average: 0.366, mlbId: 112430 },
  { name: "Shoeless Joe Jackson", team: "Chicago White Sox", average: 0.356, mlbId: 116506 },
  { name: "Ted Williams", team: "Boston Red Sox", average: 0.344, mlbId: 124341 },
  { name: "Babe Ruth", team: "New York Yankees", average: 0.342, mlbId: 121578 },
  { name: "Lou Gehrig", team: "New York Yankees", average: 0.340, mlbId: 114680 },
  { name: "Tony Gwynn", team: "San Diego Padres", average: 0.338, mlbId: 115166 },
  { name: "Stan Musial", team: "St. Louis Cardinals", average: 0.331, mlbId: 119602 },
  { name: "Wade Boggs", team: "Boston Red Sox", average: 0.328, mlbId: 111153 },
  { name: "Joe DiMaggio", team: "New York Yankees", average: 0.325, mlbId: 113370 },
  { name: "Roberto Clemente", team: "Pittsburgh Pirates", average: 0.317, mlbId: 112391 },
  { name: "Ichiro Suzuki", team: "Seattle Mariners", average: 0.311, mlbId: 400085 },
  { name: "Derek Jeter", team: "New York Yankees", average: 0.310, mlbId: 116539 },
  { name: "Miguel Cabrera", team: "Detroit Tigers", average: 0.308, mlbId: 408234 },
  { name: "Pete Rose", team: "Cincinnati Reds", average: 0.303, mlbId: 121454 },
  { name: "Chipper Jones", team: "Atlanta Braves", average: 0.303, mlbId: 116724 },
  { name: "Hank Aaron", team: "Atlanta Braves", average: 0.305, mlbId: 112378 },
  { name: "Willie Mays", team: "San Francisco Giants", average: 0.302, mlbId: 118495 },
  { name: "Freddie Freeman", team: "Los Angeles Dodgers", average: 0.300, mlbId: 518692 },
  { name: "Albert Pujols", team: "St. Louis Cardinals", average: 0.296, mlbId: 405395 },
  { name: "Yordan Álvarez", team: "Houston Astros", average: 0.295, mlbId: 670541 },
  { name: "Mickey Mantle", team: "New York Yankees", average: 0.298, mlbId: 118258 },
  { name: "Barry Bonds", team: "San Francisco Giants", average: 0.298, mlbId: 111188 },
  { name: "Mike Trout", team: "Los Angeles Angels", average: 0.299, mlbId: 545361 },
  { name: "Mookie Betts", team: "Los Angeles Dodgers", average: 0.289, mlbId: 605141 },
  { name: "David Ortiz", team: "Boston Red Sox", average: 0.286, mlbId: 120074 },
  { name: "Aaron Judge", team: "New York Yankees", average: 0.282, mlbId: 592450 },
  { name: "Shohei Ohtani", team: "Los Angeles Dodgers", average: 0.282, mlbId: 660271 },
  { name: "Bryce Harper", team: "Philadelphia Phillies", average: 0.280, mlbId: 547180 },
  { name: "Ken Griffey Jr.", team: "Seattle Mariners", average: 0.284, mlbId: 115135 },
  { name: "Cal Ripken Jr.", team: "Baltimore Orioles", average: 0.276, mlbId: 121096 }
];

const els = {
  score: document.querySelector("#score"),
  best: document.querySelector("#best"),
  round: document.querySelector("#round"),
  leftName: document.querySelector("#leftName"),
  leftTeam: document.querySelector("#leftTeam"),
  leftInitials: document.querySelector("#leftInitials"),
  leftImage: document.querySelector("#leftImage"),
  leftStat: document.querySelector("#leftStat"),
  rightName: document.querySelector("#rightName"),
  rightTeam: document.querySelector("#rightTeam"),
  rightInitials: document.querySelector("#rightInitials"),
  rightImage: document.querySelector("#rightImage"),
  rightStat: document.querySelector("#rightStat"),
  controls: document.querySelector("#guessControls"),
  leftCard: document.querySelector("#leftCard"),
  rightCard: document.querySelector("#rightCard"),
  result: document.querySelector("#result"),
  gameOver: document.querySelector("#gameOver"),
  gameOverTitle: document.querySelector("#gameOverTitle"),
  gameOverMessage: document.querySelector("#gameOverMessage"),
  playAgain: document.querySelector("#playAgain")
};

let deck = [];
let leftPlayer;
let rightPlayer;
let score = 0;
let round = 1;
let locked = false;
let best = Number(localStorage.getItem("mlb-higher-lower-best") || 0);

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initials(name) {
  return name.split(/\s+/).map(part => part[0]).join("").replace(".", "").slice(0, 2).toUpperCase();
}

function formatAverage(value) {
  return value.toFixed(3).replace(/^0/, "");
}

function resetDeck(excluded = []) {
  deck = shuffle(players.filter(player => !excluded.includes(player)));
}

function takeDifferentPlayer(left) {
  let candidateIndex = deck.findIndex(player => player !== left && player.average !== left.average);
  if (candidateIndex === -1) {
    resetDeck([left]);
    candidateIndex = deck.findIndex(player => player.average !== left.average);
  }
  if (candidateIndex === -1) {
    const fallback = players.find(player => player !== left && player.average !== left.average);
    deck = [fallback, ...deck];
    candidateIndex = deck.indexOf(fallback);
  }
  return deck.splice(candidateIndex, 1)[0];
}

function setHeadshot(image, initialsElement, player) {
  const photo = image.closest(".player-photo");
  const showFallback = () => {
    image.classList.remove("loaded");
    photo?.classList.remove("photo-loading");
    initialsElement.classList.remove("hidden");
  };

  image.classList.remove("loaded");
  initialsElement.classList.remove("hidden");
  photo?.classList.add("photo-loading");
  image.alt = `Headshot of ${player.name}`;
  image.dataset.player = player.name;
  image.removeAttribute("src");

  const mlbFallback = `https://img.mlbstatic.com/mlb-photos/image/upload/w_400,q_100/v1/people/${player.mlbId}/headshot/67/current.png`;
  let source = "wikipedia";

  image.onload = () => {
    if (image.dataset.player !== player.name) return;
    image.classList.add("loaded");
    photo?.classList.remove("photo-loading");
    initialsElement.classList.add("hidden");
  };
  image.onerror = () => {
    if (image.dataset.player !== player.name) return;
    if (source === "wikipedia") {
      source = "mlb";
      image.src = mlbFallback;
      return;
    }
    showFallback();
  };

  fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(player.name)}`)
    .then(response => response.ok ? response.json() : Promise.reject())
    .then(data => {
      if (image.dataset.player !== player.name) return;
      if (data.thumbnail?.source) {
        image.src = data.thumbnail.source;
      } else {
        source = "mlb";
        image.src = mlbFallback;
      }
    })
    .catch(() => {
      if (image.dataset.player === player.name) {
        source = "mlb";
        image.src = mlbFallback;
      }
    });
}

function render() {
  els.leftName.textContent = leftPlayer.name;
  els.leftTeam.textContent = leftPlayer.team;
  els.leftInitials.textContent = initials(leftPlayer.name);
  setHeadshot(els.leftImage, els.leftInitials, leftPlayer);
  els.leftStat.textContent = formatAverage(leftPlayer.average);

  els.rightName.textContent = rightPlayer.name;
  els.rightTeam.textContent = rightPlayer.team;
  els.rightInitials.textContent = initials(rightPlayer.name);
  setHeadshot(els.rightImage, els.rightInitials, rightPlayer);
  els.rightStat.textContent = formatAverage(rightPlayer.average);
  els.rightStat.classList.add("hidden");
  els.rightStat.classList.remove("revealed");
  els.controls.classList.remove("hidden");
  els.controls.classList.remove("resolved");
  els.controls.querySelectorAll("button").forEach(button => button.classList.remove("selected"));
  els.controls.querySelectorAll("button").forEach(button => {
    button.disabled = false;
  });

  els.score.textContent = score;
  els.best.textContent = best;
  els.round.textContent = `ROUND ${round}`;
  els.result.textContent = "";
  els.result.className = "result";
  locked = false;
  els.leftCard.classList.remove("round-out");
  els.rightCard.classList.remove("round-out");
  els.leftCard.classList.remove("round-enter");
  els.rightCard.classList.remove("round-enter");
  void els.leftCard.offsetWidth;
  els.leftCard.classList.add("round-enter");
  els.rightCard.classList.add("round-enter");
}

function endGame() {
  if (score > best) {
    best = score;
    localStorage.setItem("mlb-higher-lower-best", best);
  }
  els.best.textContent = best;
  els.gameOverTitle.textContent = score;
  els.gameOverMessage.textContent = score === 0 ? "The call didn't go your way. Try another lineup." : `You guessed ${score} batting average ${score === 1 ? "call" : "calls"} correctly.`;
  els.gameOver.classList.remove("hidden");
}

function guess(answer) {
  if (locked) return;
  locked = true;

  const higher = rightPlayer.average > leftPlayer.average;
  const correct = (answer === "higher" && higher) || (answer === "lower" && !higher);
  const selectedButton = els.controls.querySelector(`[data-answer="${answer}"]`);
  selectedButton?.classList.add("selected");
  els.controls.querySelectorAll("button").forEach(button => button.disabled = true);
  els.controls.classList.add("resolved");
  els.rightStat.classList.remove("hidden");
  els.rightStat.classList.add("revealed");

  if (correct) {
    score += 1;
    els.result.textContent = "CORRECT!";
    els.result.className = "result correct";
  } else {
    els.result.textContent = "WRONG!";
    els.result.className = "result wrong";
  }

  els.score.textContent = score;
  setTimeout(() => {
    if (!correct) {
      endGame();
      return;
    }
    els.leftCard.classList.add("round-out");
    els.rightCard.classList.add("round-out");
    setTimeout(() => {
      round += 1;
      leftPlayer = rightPlayer;
      rightPlayer = takeDifferentPlayer(leftPlayer);
      render();
    }, 260);
  }, 850);
}

els.controls.addEventListener("click", event => {
  const button = event.target.closest(".guess-button");
  if (button) guess(button.dataset.answer);
});

els.playAgain.addEventListener("click", () => {
  score = 0;
  round = 1;
  els.gameOver.classList.add("hidden");
  resetDeck();
  leftPlayer = deck.pop();
  rightPlayer = takeDifferentPlayer(leftPlayer);
  render();
});

resetDeck();
leftPlayer = deck.pop();
rightPlayer = takeDifferentPlayer(leftPlayer);
render();
