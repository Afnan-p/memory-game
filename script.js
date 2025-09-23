const board = document.getElementById("game-board");
const timeDisplay = document.getElementById("time");
const movesDisplay = document.getElementById("moves");
const restartBtn = document.getElementById("restart");
const bestTimeDisplay = document.getElementById("best-time");
const bestMovesDisplay = document.getElementById("best-moves");
const levelSelect = document.getElementById("level");
const scoreDisplay = document.getElementById("score");//score
// Modal elements
const winModal = document.getElementById("winModal");
const winStats = document.getElementById("winStats");
const closeModal = document.getElementById("closeModal");
const playAgain = document.getElementById("playAgain");
const nextLevelBtn = document.getElementById("nextLevel"); //  added
// 🏆 Final Modal Logic
const finalModal = document.getElementById("finalModal");
const restartAll = document.getElementById("restartAll");
const replayHard = document.getElementById("replayHard");

function showWinModal() {
  winStats.textContent = `⏱ ${time} sec | 🎯 ${moves} moves | ⭐ ${score} points`;
  winModal.style.display = "flex";
   // 🎉 Confetti Effect
  var duration = 2 * 1000; // 2 sec
  var end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0 }
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1 }
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
  
    // // ✅ Auto switch to next level after 1.5 sec
    // setTimeout(() => {
    //   if (currentLevel === "easy") {
    //     levelSelect.value = "medium";
    //     initGame();
    //   } else if (currentLevel === "medium") {
    //     levelSelect.value = "hard";
    //     initGame();
    //   }
    //   // Hard level handled by finalModal in checkMatch()
    // }, 1500);
}

closeModal.addEventListener("click", () => {
  winModal.style.display = "none";
});

playAgain.addEventListener("click", () => {
  winModal.style.display = "none";
  initGame();
});

// ✅ Next Level Button
nextLevelBtn.addEventListener("click", () => {
  winModal.style.display = "none";

  // auto-increase difficulty
  if (currentLevel === "easy") {
    levelSelect.value = "medium";
  } else if (currentLevel === "medium") {
    levelSelect.value = "hard";
  } else {
    // if already hard, restart hard
    levelSelect.value = "hard";
  }

  initGame();
});


function showFinalModal() {
  finalModal.style.display = "flex";

  // 🎉 Big confetti blast
  var duration = 3 * 1000;
  var end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 10,
      angle: 60,
      spread: 70,
      origin: { x: 0 }
    });
    confetti({
      particleCount: 10,
      angle: 120,
      spread: 70,
      origin: { x: 1 }
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

restartAll.addEventListener("click", () => {
  finalModal.style.display = "none";
  levelSelect.value = "easy"; // restart from Easy
  initGame();
});

replayHard.addEventListener("click", () => {
  finalModal.style.display = "none";
  levelSelect.value = "hard"; // replay Hard
  initGame();
});
//scorefunction
let score = 0;


function calculateScore() {
  let levelMultiplier = currentLevel === "easy" ? 1 : currentLevel === "medium" ? 2 : 3;
  score = (levelMultiplier * 1000) - (time * 5 + moves * 10);
  if (score < 0) score = 0;
  scoreDisplay.textContent = score;
}



// Load sounds (correct paths)
const flipSound = new Audio("sounds/flipcard.mp3");
const matchSound = new Audio("sounds/match.mp3");
const winSound = new Audio("sounds/win.mp3");


// Themes: each has at least 18 emojis for "hard" mode
const themes = {
  fruits: ["🍎","🍌","🍇","🍊","🍒","🥝","🍍","🍉","🥑","🍓","🥥","🍐","🍋","🍈","🍏","🍅","🥕","🌽"],
  animals: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷","🐸","🐵","🐔","🦉","🦄"],
  flags:   ["🇮🇳","🇺🇸","🇬🇧","🇨🇦","🇩🇪","🇫🇷","🇯🇵","🇰🇷","🇨🇳","🇧🇷","🇦🇺","🇮🇹","🇪🇸","🇳🇱","🇸🇪","🇳🇴","🇲🇽","🇿🇦"]
};

// Default theme
let currentTheme = "fruits";






// Emoji pool (enough for hard level)
let emojiPool = ["🍎", "🍌", "🍇", "🍊", "🍒", "🥝", "🍍", "🍉", "🥑", "🍓", "🥥", "🍐", "🍋", "🍈", "🍏", "🍅", "🥕", "🌽"];
let cards, flippedCards, lockBoard, moves, timer, time, gameStarted, currentLevel;

function initGame() {
  board.innerHTML = "";
  flippedCards = [];
  lockBoard = false;
  moves = 0;
  time = 0;
  score = 0;
  gameStarted = false;
  clearInterval(timer);

  
  // ✅ Reset progress bar
  const progressBar = document.getElementById("progress-bar");
  if (progressBar) {
    progressBar.style.width = "100%"; 
    // progressBar.style.background = "lime"; 
  }

scoreDisplay.textContent = score;
  timeDisplay.textContent = time;
  movesDisplay.textContent = moves;

  // Pick level
  currentLevel = levelSelect.value;
  let pairs;
  if (currentLevel === "easy") {
    pairs = 2; // 2x2 grid
    board.className = "easy";
  } else if (currentLevel === "medium") {
    pairs = 8; // 4x4 grid
    board.className = "medium";
  } else {
    pairs = 18; // 6x6 grid
    board.className = "hard";
  }

// Pick required emojis based on current theme
let themeEmojis = themes[currentTheme];
let selectedEmojis = themeEmojis.slice(0, pairs);
  cards = [...selectedEmojis, ...selectedEmojis];
  cards.sort(() => 0.5 - Math.random());

  // Render cards with front & back
  cards.forEach((emoji) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.emoji = emoji;

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">❓</div>
        <div class="card-back">${emoji}</div>
      </div>
    `;

    board.appendChild(card);
  });

  displayLeaderboard(); // refresh leaderboard on new game
}

function startTimer() {
  timer = setInterval(() => {
    time++;
    timeDisplay.textContent = time;
    calculateScore(); // ✅ update score every sec
  }, 1000);
}


board.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card || lockBoard || card.classList.contains("flipped")) return;

  if (!gameStarted) {
    gameStarted = true;
    startTimer();
  }

  // Play flip sound
  flipSound.currentTime = 0;
  flipSound.play();

  card.classList.add("flipped");
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    movesDisplay.textContent = moves;
     calculateScore(); // ✅ update score after move
    checkMatch();
  }
});

function checkMatch() {
  const [card1, card2] = flippedCards;
  if (card1.dataset.emoji === card2.dataset.emoji) {
    // Play match sound
    matchSound.currentTime = 0;
    matchSound.play();

    flippedCards = [];
    // ✅ Update progress bar
  let matchedPairs = document.querySelectorAll(".flipped").length / 2;
  let totalPairs = cards.length / 2;
  document.getElementById("progress").style.width = `${(matchedPairs / totalPairs) * 100}%`;

    if (document.querySelectorAll(".flipped").length === cards.length) {
      clearInterval(timer);
      updateLeaderboard();
      // Play win sound
      winSound.play();

      // ✅ Show modal instead of alert
 
  setTimeout(() => {
    if (currentLevel === "hard") {
      showFinalModal();  // 🏆 All levels finished
    } else {
      showWinModal();    // normal win
    }
  }, 300);
}
  } else {
    lockBoard = true;
    setTimeout(() => {
      card1.classList.remove("flipped");
      card2.classList.remove("flipped");
      flippedCards = [];
      lockBoard = false;
    }, 1000);
  }
}


function updateLeaderboard() {
  let bestTimeKey = `bestTime-${currentLevel}`;
  let bestMovesKey = `bestMoves-${currentLevel}`;
    let bestStarsKey = `bestStars-${currentLevel}`;


  let bestTime = localStorage.getItem(bestTimeKey);
  let bestMoves = localStorage.getItem(bestMovesKey);
    let bestStars = localStorage.getItem(bestStarsKey);

  // Save best time
if (!bestTime || time < Number(bestTime)) {
  localStorage.setItem(bestTimeKey, time);
}

  // Save best moves
if (!bestMoves || moves < Number(bestMoves)) {
  localStorage.setItem(bestMovesKey, moves);
}

  // Save best stars
  let stars = calculateStars(time, moves);
  if (!bestStars || stars > Number(bestStars)) {
    localStorage.setItem(bestStarsKey, stars);
  }


  displayLeaderboard();
}

function displayLeaderboard() {
  let bestTime = localStorage.getItem(`bestTime-${currentLevel}`) || "--";
  let bestMoves = localStorage.getItem(`bestMoves-${currentLevel}`) || "--";
  let bestStars = localStorage.getItem(`bestStars-${currentLevel}`) || "--";

  bestTimeDisplay.textContent = bestTime;
  bestMovesDisplay.textContent = bestMoves;

  // Show stars visually ⭐
  let starHTML = "";
  if (bestStars !== "--") {
    for (let i = 0; i < bestStars; i++) {
      starHTML += "⭐";
    }
  } else {
    starHTML = "--";
  }

  document.getElementById("best-stars").textContent = starHTML;
}


// Restart game button
restartBtn.addEventListener("click", initGame);
// Change level
levelSelect.addEventListener("change", initGame);





// Restart game button
restartBtn.addEventListener("click", initGame);
// Change level
levelSelect.addEventListener("change", initGame);



// ✅ Change theme
const themeSelect = document.getElementById("themeSelect");
themeSelect.addEventListener("change", (e) => {
  currentTheme = e.target.value;
  initGame();
});


// Initialize
initGame();


////stars

function calculateStars(time, moves) {
  if (time <= 30 && moves <= 15) {
    return 3; // ⭐⭐⭐
  } else if (time <= 60 && moves <= 30) {
    return 2; // ⭐⭐
  } else {
    return 1; // ⭐
  }
}

// dark mode
document.getElementById("darkModeBtn").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
});
