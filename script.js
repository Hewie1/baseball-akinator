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
  rightStatWrap: document.querySelector("#rightStatWrap"),
  controls: document.querySelector("#guessControls"),
  result: document.querySelector("#result"),
  gameOver: document.querySelector("#gameOver"),
  gameOverTitle: document.querySelector("#gameOverTitle"),
  gameOverMessage: document.querySelector("#gameOverMessage"),
  playAgain: document.querySelector("#playAgain"),
  soundToggle: document.querySelector("#soundToggle"),
  soundLabel: document.querySelector("#soundLabel")
};

let deck = [];
let leftPlayer;
let rightPlayer;
let score = 0;
let round = 1;
let locked = false;
let best = Number(localStorage.getItem("mlb-higher-lower-best") || 0);

let audioContext;
let musicTimer;
let musicStep = 0;
let soundEnabled = true;

const musicNotes = [392, 392, 440, 392, 523, 494, 392, 392, 440, 392, 587, 523, 392, 392, 784, 659];

function ensureAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(frequency, duration, volume = 0.035, type = "square", delay = 0) {
  if (!soundEnabled) return;
  const context = ensureAudio();
  if (!context) return;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playMusicStep() {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
  const frequency = musicNotes[musicStep % musicNotes.length];
  tone(frequency, 0.18, 0.018, "triangle");
  if (musicStep % 4 === 0) tone(frequency / 2, 0.32, 0.012, "triangle", 0.02);
  musicStep += 1;
}

function startMusic() {
  ensureAudio();
  if (musicTimer || !soundEnabled) return;
  musicTimer = window.setInterval(playMusicStep, 245);
  playMusicStep();
}

function stopMusic() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = undefined;
}

function playSfx(name) {
  if (!soundEnabled) return;
  ensureAudio();
  if (name === "correct") {
    tone(523.25, .16, .045, "triangle");
    tone(659.25, .18, .045, "triangle", .09);
    tone(783.99, .22, .045, "triangle", .18);
  } else if (name === "wrong") {
    tone(196, .24, .04, "sawtooth");
    tone(164.81, .32, .035, "sawtooth", .16);
  } else if (name === "click") {
    tone(330, .08, .025, "triangle");
  } else if (name === "gameOver") {
    tone(392, .22, .04, "triangle");
    tone(311.13, .22, .04, "triangle", .18);
    tone(261.63, .38, .045, "triangle", .36);
  }
}

function setSound(enabled) {
  soundEnabled = enabled;
  els.soundToggle.setAttribute("aria-pressed", String(enabled));
  els.soundToggle.setAttribute("aria-label", enabled ? "Turn sound off" : "Turn sound on");
  els.soundLabel.textContent = enabled ? "SOUND ON" : "SOUND OFF";
  if (enabled) startMusic();
  else stopMusic();
}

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
  els.rightStatWrap.classList.add("hidden");
  els.controls.classList.remove("hidden");
  els.controls.querySelectorAll("button").forEach(button => {
    button.disabled = false;
  });

  els.score.textContent = score;
  els.best.textContent = best;
  els.round.textContent = `ROUND ${round}`;
  els.result.textContent = "";
  els.result.className = "result";
  locked = false;
}

function endGame() {
  if (score > best) {
    best = score;
    localStorage.setItem("mlb-higher-lower-best", best);
  }
  playSfx("gameOver");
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
  els.controls.querySelectorAll("button").forEach(button => button.disabled = true);
  els.controls.classList.add("hidden");
  els.rightStatWrap.classList.remove("hidden");

  if (correct) {
    score += 1;
    els.result.textContent = "CORRECT!";
    els.result.className = "result correct";
    playSfx("correct");
  } else {
    els.result.textContent = "WRONG!";
    els.result.className = "result wrong";
    playSfx("wrong");
  }

  els.score.textContent = score;
  setTimeout(() => {
    if (!correct) {
      endGame();
      return;
    }
    round += 1;
    leftPlayer = rightPlayer;
    rightPlayer = takeDifferentPlayer(leftPlayer);
    render();
  }, 1100);
}

els.controls.addEventListener("click", event => {
  const button = event.target.closest(".guess-button");
  if (button) {
    playSfx("click");
    guess(button.dataset.answer);
  }
});

els.playAgain.addEventListener("click", () => {
  playSfx("click");
  score = 0;
  round = 1;
  els.gameOver.classList.add("hidden");
  resetDeck();
  leftPlayer = deck.pop();
  rightPlayer = takeDifferentPlayer(leftPlayer);
  render();
});

els.soundToggle.addEventListener("click", () => {
  setSound(!soundEnabled);
});

document.addEventListener("pointerdown", () => {
  if (soundEnabled) startMusic();
}, { once: true });

resetDeck();
leftPlayer = deck.pop();
rightPlayer = takeDifferentPlayer(leftPlayer);
render();
