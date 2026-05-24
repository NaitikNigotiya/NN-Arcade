/* ----------------------------------------------------
   NN Arcade Game Loader & Canvas Manager
---------------------------------------------------- */

import { auth, db, functions } from "./firebase-config.js";
import { initAuthGuard } from "./auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-functions.js";
import { showToast, showRewardModal } from "./ui.js";

// Game configurations matching dashboard
const GAMES_CONFIG = {
  snake: { title: "Snake", emoji: "🍎", maxScore: 5000, desc: "Press Arrow Keys or WASD to start moving. Eat apples and avoid tail!" },
  tictactoe: { title: "Tic Tac Toe", emoji: "❌", maxScore: 100, desc: "Place X in turns. Connect 3 in a line to beat the AI!" },
  memory: { title: "Memory Cards", emoji: "🃏", maxScore: 10000, desc: "Click cards to flip and match pairs of emojis as fast as possible!" },
  flappybird: { title: "Flappy Bird", emoji: "🐦", maxScore: 500, desc: "Press SPACEBAR, click, or tap screen to flap upwards and dodge pipes!" },
  endlessrunner: { title: "Endless Runner", emoji: "🏃", maxScore: 99999, desc: "Press SPACEBAR or UP arrow to jump over incoming blocks!" },
  cardodger: { title: "Car Dodger", emoji: "🚗", maxScore: 99999, desc: "Press LEFT/RIGHT arrows or A/D keys to steer and dodge oncoming cars!" },
  racing: { title: "Racing Game", emoji: "🏎️", maxScore: 10000, desc: "Press LEFT/RIGHT to steer and hold UP to accelerate along curves!" },
  drawing: { title: "Drawing Game", emoji: "🎨", maxScore: 200, desc: "Click and drag inside canvas to trace the requested shape before time runs out!" }
};

document.addEventListener("DOMContentLoaded", () => {
  initAuthGuard();

  const urlParams = new URLSearchParams(window.location.search);
  const gameId = urlParams.get("id");

  if (!gameId || !GAMES_CONFIG[gameId]) {
    showToast("❌ Invalid Game Selected!", "error");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1500);
    return;
  }

  // Load configuration
  const config = GAMES_CONFIG[gameId];
  
  // Set titles
  document.getElementById("game-title-text").innerText = `${config.emoji} ${config.title}`;
  document.title = `NN Arcade | Play ${config.title}`;

  auth.onAuthStateChanged((user) => {
    if (user) {
      bootstrapGame(user, gameId, config);
    }
  });
});

async function bootstrapGame(user, gameId, config) {
  // Load High Score stats for this user
  let personalBest = 0;
  try {
    const docSnap = await getDoc(doc(db, "users", user.uid));
    if (docSnap.exists()) {
      const data = docSnap.data();
      personalBest = data.gameStats?.[gameId]?.highestScore || 0;
    }
  } catch (err) {
    console.error("Failed to load user best score:", err);
  }

  document.getElementById("game-high-score-val").innerText = personalBest;

  const canvas = document.getElementById("game-canvas");
  const overlay = document.getElementById("game-instructions-overlay");
  const startBtn = document.getElementById("game-start-btn");

  // Show instructions
  document.getElementById("instructions-emoji").innerText = config.emoji;
  document.getElementById("instructions-title").innerText = config.title;
  document.getElementById("instructions-text").innerText = config.desc;

  let gameStarted = false;
  let gameStartTime = null;

  // Handles canvas initialization and loading
  const launchActiveGame = async () => {
    if (gameStarted) return;
    gameStarted = true;
    gameStartTime = Date.now();

    // Hide instructions overlay
    overlay.classList.add("hidden");
    canvas.parentElement.classList.add("active");

    try {
      // Dynamic import of game module from local repository
      const gameModule = await import(`./games/${gameId}.js`);
      
      const onScoreUpdate = (currentScore) => {
        document.getElementById("game-live-score-val").innerText = currentScore;
      };

      const onGameEnd = async (finalScore) => {
        canvas.parentElement.classList.remove("active");
        
        // Calculate duration
        const durationSeconds = Math.max(1, Math.round((Date.now() - gameStartTime) / 1000));
        
        // Show submission toast
        showToast("💾 Transmitting score securely...", "info");
        
        try {
          const submitScoreFn = httpsCallable(functions, "submitScore");
          const res = await submitScoreFn({
            gameId,
            score: finalScore,
            durationSeconds
          });

          const data = res.data;

          // Trigger reward celebration modal popup
          showRewardModal({
            gameTitle: config.title,
            score: finalScore,
            coinsEarned: data.coinsEarned,
            xpEarned: data.xpEarned,
            leveledUp: data.leveledUp,
            newLevel: data.newLevel,
            missionsCompleted: data.missionsCompleted || []
          });

          // Update High Score Display if new record
          if (finalScore > personalBest) {
            document.getElementById("game-high-score-val").innerText = finalScore;
            showToast("🏆 New Personal Best Record!", "success");
          }
        } catch (err) {
          console.error("Score submission error:", err);
          showToast(err.message || "Failed to submit score safely", "error");
        }
      };

      // Call module initializer
      gameModule.init(canvas, onScoreUpdate, onGameEnd);

    } catch (err) {
      console.error("Game loading crashed:", err);
      showToast("❌ Failed to launch game library module!", "error");
    }
  };

  // Keyboard start hook
  const handleKeydownStart = (e) => {
    if (!gameStarted && (e.key === "Enter" || e.key === " " || e.key === "ArrowUp" || e.key === "w")) {
      e.preventDefault();
      document.removeEventListener("keydown", handleKeydownStart);
      launchActiveGame();
    }
  };

  document.addEventListener("keydown", handleKeydownStart);
  startBtn.addEventListener("click", () => {
    document.removeEventListener("keydown", handleKeydownStart);
    launchActiveGame();
  });
}
