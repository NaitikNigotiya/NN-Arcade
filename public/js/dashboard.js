/* ----------------------------------------------------
   NN Arcade Dashboard Manager
---------------------------------------------------- */

import { auth, db, functions } from "./firebase-config.js";
import { initAuthGuard, logoutUser } from "./auth.js";
import { 
  doc, 
  onSnapshot 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-functions.js";
import { showToast } from "./ui.js";

// Hardcoded Game configurations matching Phase 7
const GAMES_LIST = [
  { id: "snake", title: "Snake", emoji: "🍎", desc: "Classic snake game. Eat apples, grow longer, avoid walls and your own tail.", maxScore: 5000, coins: 10, xp: 15, unlockType: "free" },
  { id: "tictactoe", title: "Tic Tac Toe", emoji: "❌", desc: "Beat the intelligent AI in this classic 3x3 grids challenge.", maxScore: 100, coins: 20, xp: 25, unlockType: "free" },
  { id: "memory", title: "Memory Cards", emoji: "🃏", desc: "Test your mental speed. Find matching pairs of emojis under pressure.", maxScore: 1000, coins: 15, xp: 20, unlockType: "free" },
  { id: "flappybird", title: "Flappy Bird", emoji: "🐦", desc: "Navigate through green pipes by flapping your wings carefully.", maxScore: 500, coins: 10, xp: 10, unlockType: "level", unlockValue: 2 },
  { id: "endlessrunner", title: "Endless Runner", emoji: "🏃", desc: "Jump over incoming blockades at progressive speed settings.", maxScore: 99999, coins: 8, xp: 12, unlockType: "coins", unlockValue: 200 },
  { id: "cardodger", title: "Car Dodger", emoji: "🚗", desc: "Steer your sports car left and right avoiding incoming highway traffic.", maxScore: 99999, coins: 8, xp: 12, unlockType: "level", unlockValue: 3 },
  { id: "racing", title: "Racing Game", emoji: "🏎️", desc: "Race against the clock keeping your high-speed vehicle on track.", maxScore: 10000, coins: 12, xp: 18, unlockType: "coins", unlockValue: 500 },
  { id: "drawing", title: "Drawing Game", emoji: "🎨", desc: "Speed sketching! Re-draw the shape correctly before time runs dry.", maxScore: 200, coins: 25, xp: 30, unlockType: "level", unlockValue: 4 }
];

// Helper to get YYYY-MM-DD string
function getTodayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// XP Threshold Calculator matching LevelService.java / Cloud Function
function getXPProgress(xp, level) {
  const thresholds = [0, 100, 250, 500, 900, 1400, 2000, 2700, 3500, 4400, 5400];
  const currentThreshold = thresholds[level - 1] || 0;
  const nextThreshold = thresholds[level] || (currentThreshold + 1000);
  const range = nextThreshold - currentThreshold;
  const currentProgress = xp - currentThreshold;
  const percentage = Math.min(Math.max((currentProgress / range) * 100, 0), 100);
  return { percentage, current: currentProgress, target: range };
}

// Initialize Dashboard DOM and Listeners
document.addEventListener("DOMContentLoaded", () => {
  initAuthGuard();

  // Bind Logout Button
  const logoutBtn = document.getElementById("nav-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logoutUser);
  }

  auth.onAuthStateChanged((user) => {
    if (user) {
      setupRealtimeListeners(user);
    }
  });
});

let unsubUser = null;
let unsubMissions = null;
let unsubRewards = null;

function setupRealtimeListeners(user) {
  const todayStr = getTodayDateString();

  // 1. Listen to users/{uid} document
  unsubUser = onSnapshot(doc(db, "users", user.uid), (snap) => {
    if (snap.exists()) {
      const userData = snap.data();
      updateNavbarAndSidebar(userData);
      renderGameLibrary(userData);
    }
  });

  // 2. Listen to user_missions/{uid_YYYY-MM-DD}
  const missionDocId = `${user.uid}_${todayStr}`;
  unsubMissions = onSnapshot(doc(db, "user_missions", missionDocId), (snap) => {
    if (snap.exists()) {
      const missionData = snap.data();
      renderDailyMissions(missionData.missions || []);
    } else {
      renderMissionsEmptyState();
    }
  });

  // 3. Listen to daily_rewards/{uid}
  unsubRewards = onSnapshot(doc(db, "daily_rewards", user.uid), (snap) => {
    let dayNumber = 1;
    let lastClaimDate = "";
    
    if (snap.exists()) {
      const rewardData = snap.data();
      dayNumber = rewardData.dayNumber || 1;
      lastClaimDate = rewardData.lastClaim || "";
    }
    
    updateDailyRewardCalendar(dayNumber, lastClaimDate);
  });
}

// Update Navbar profile widgets & sidebar stats
function updateNavbarAndSidebar(userData) {
  // Navbar elements
  const avatarEl = document.getElementById("nav-avatar");
  const usernameEl = document.getElementById("nav-username");
  const levelEl = document.getElementById("nav-level");
  const coinsEl = document.getElementById("nav-coins-val");
  const streakEl = document.getElementById("nav-streak-val");

  if (avatarEl) avatarEl.innerText = getAvatarEmoji(userData.avatar || 0);
  if (usernameEl) usernameEl.innerText = userData.username;
  if (levelEl) levelEl.innerText = `LVL ${userData.level}`;
  if (coinsEl) coinsEl.innerText = userData.coins;
  
  if (streakEl) {
    streakEl.innerText = userData.streakCount;
    const streakIcon = streakEl.parentElement;
    if (userData.streakCount > 0) {
      streakIcon.classList.add("streak-pulse");
    } else {
      streakIcon.classList.remove("streak-pulse");
    }
  }

  // Welcome banner & stats cards
  const welcomeName = document.getElementById("welcome-username");
  const totalGamesVal = document.getElementById("stat-total-games");
  const winRateVal = document.getElementById("stat-win-rate");
  const highScoreVal = document.getElementById("stat-high-score");
  const favGameVal = document.getElementById("stat-fav-game");

  if (welcomeName) welcomeName.innerText = userData.username;
  if (totalGamesVal) totalGamesVal.innerText = userData.totalGamesPlayed || 0;
  if (highScoreVal) highScoreVal.innerText = userData.highestScore || 0;
  if (favGameVal) favGameVal.innerText = userData.favouriteGame 
    ? userData.favouriteGame.toUpperCase() 
    : "NONE";

  if (winRateVal) {
    const wins = userData.totalWins || 0;
    const total = userData.totalGamesPlayed || 0;
    const pct = total > 0 ? Math.round((wins / total) * 100) : 0;
    winRateVal.innerText = `${pct}%`;
  }

  // Sidebar profile card details
  const sbAvatar = document.getElementById("sb-profile-avatar");
  const sbUsername = document.getElementById("sb-username");
  const sbLvlXp = document.getElementById("sb-level-xp");
  const xpProgressFill = document.getElementById("sb-xp-progress-fill");
  const xpText = document.getElementById("sb-xp-text");

  if (sbAvatar) sbAvatar.innerText = getAvatarEmoji(userData.avatar || 0);
  if (sbUsername) sbUsername.innerText = userData.username;
  if (sbLvlXp) sbLvlXp.innerText = `Level ${userData.level} · ${userData.xp} XP`;
  
  if (xpProgressFill && xpText) {
    const progress = getXPProgress(userData.xp, userData.level);
    xpProgressFill.style.width = `${progress.percentage}%`;
    xpText.innerText = `${progress.current} / ${progress.target} XP`;
  }
}

// Render the entire game library (unlocking checked on clientside using profile stats)
function renderGameLibrary(userData) {
  const grid = document.getElementById("games-library-grid");
  if (!grid) return;

  grid.innerHTML = "";

  GAMES_LIST.forEach((game) => {
    // Check locked status
    let isLocked = false;
    let lockReqText = "";
    
    // Check custom unlocks if present in inventory or parameters
    const unlockedGames = userData.unlockedGames || ["snake", "tictactoe", "memory"];
    
    if (!unlockedGames.includes(game.id)) {
      if (game.unlockType === "level" && userData.level < game.unlockValue) {
        isLocked = true;
        lockReqText = `🔒 Requires Level ${game.unlockValue}`;
      } else if (game.unlockType === "coins") {
        isLocked = true;
        lockReqText = `🪙 Unlock with ${game.unlockValue} Coins`;
      }
    }

    const card = document.createElement("div");
    card.className = `game-card ${isLocked ? "locked" : ""}`;
    
    const pbScore = userData.gameStats?.[game.id]?.highestScore || 0;

    card.innerHTML = `
      <div class="game-thumb">${game.emoji}</div>
      <div class="game-info">
        <div class="game-title-row">
          <h4>${game.title}</h4>
          ${isLocked 
            ? `<span class="badge badge-purple">LOCKED</span>` 
            : `<span class="badge badge-cyan">PLAYABLE</span>`
          }
        </div>
        <p class="game-desc">${game.desc}</p>
        <div class="game-rewards-row">
          <span class="badge badge-gold">🪙 +${game.coins}</span>
          <span class="badge badge-xp">⚡ +${game.xp}</span>
        </div>
        <div class="game-pb">
          🏆 Personal Best: <strong>${pbScore}</strong>
        </div>
      </div>
      
      ${isLocked 
        ? `<div class="game-locked-overlay">
             <div class="lock-icon">🔒</div>
             <div class="lock-reqs">${lockReqText}</div>
             ${game.unlockType === "coins" 
               ? `<button class="btn btn-primary btn-unlock" data-game-id="${game.id}" data-coins="${game.unlockValue}">
                    UNLOCK NOW
                  </button>`
               : `<div style="font-size:0.75rem; color:var(--color-accent-secondary)">Level up to unlock automatically!</div>`
             }
           </div>`
        : `<a href="game.html?id=${game.id}" class="btn btn-primary" style="margin: 0 20px 20px 20px;">PLAY GAME</a>`
      }
    `;

    grid.appendChild(card);
  });

  // Bind unlocks
  document.querySelectorAll(".btn-unlock").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const gameId = e.target.dataset.gameId;
      const coinsCost = parseInt(e.target.dataset.coins);
      
      if (userData.coins < coinsCost) {
        showToast("❌ Insufficient coins to unlock this game!", "error");
        return;
      }

      try {
        e.target.disabled = true;
        e.target.innerText = "UNLOCKING...";
        
        // Secure server-side unlock function
        const unlockGameFn = httpsCallable(functions, "unlockGame");
        const res = await unlockGameFn({ gameId });
        
        if (res.data.success) {
          showToast(`🔓 Unlocked ${gameId.toUpperCase()} successfully!`, "success");
        }
      } catch (err) {
        console.error("Unlock failed:", err);
        showToast(err.message || "Failed to unlock game", "error");
        e.target.disabled = false;
        e.target.innerText = "UNLOCK NOW";
      }
    });
  });
}

// Render Active Daily Missions List
function renderDailyMissions(missions) {
  const container = document.getElementById("daily-missions-container");
  if (!container) return;

  container.innerHTML = "";

  if (missions.length === 0) {
    renderMissionsEmptyState();
    return;
  }

  missions.forEach((m) => {
    const pct = Math.min((m.progress / m.goal) * 100, 100);
    const item = document.createElement("div");
    item.className = "mission-item";
    
    // Select icon
    let icon = "🎯";
    if (m.type === "play_count") icon = "🎮";
    if (m.type === "play_specific") icon = "👾";
    if (m.type === "win_game") icon = "🏆";
    if (m.type === "streak_login") icon = "🔥";

    item.innerHTML = `
      <div class="mission-icon">${icon}</div>
      <div class="mission-info">
        <h4>${m.title}</h4>
        <div class="mission-progress-container">
          <div class="xp-bar-outer" style="height: 10px; max-width: 250px;">
            <div class="xp-bar-inner" style="width: ${pct}%; background: linear-gradient(90deg, var(--color-accent-primary), var(--color-accent-secondary)); box-shadow: 0 0 5px rgba(6,182,212,0.5)"></div>
          </div>
          <span class="mission-progress-text">${m.progress} / ${m.goal}</span>
        </div>
      </div>
      <div class="mission-reward-side">
        ${m.completed 
          ? `<span class="badge badge-xp">CLAIMED ✓</span>` 
          : `<span class="badge badge-gold" style="font-size:0.75rem">🪙 +${m.coinReward}</span>
             <span class="badge badge-xp" style="font-size:0.6rem; margin-top:4px;">⚡ +${m.xpReward}</span>`
        }
      </div>
    `;

    container.appendChild(item);
  });
}

function renderMissionsEmptyState() {
  const container = document.getElementById("daily-missions-container");
  if (!container) return;
  container.innerHTML = `
    <div style="text-align: center; color: var(--color-text-secondary); padding: 24px; font-size: 0.85rem;">
      ⏳ Missions are being initialized for the day. Please play a game or wait!
    </div>
  `;
}

// Render streak bonus calendar items and claim button
function updateDailyRewardCalendar(dayNumber, lastClaimDate) {
  const strip = document.getElementById("rewards-calendar-strip");
  const claimBtn = document.getElementById("claim-daily-btn");
  if (!strip || !claimBtn) return;

  strip.innerHTML = "";
  const todayStr = getTodayDateString();
  const claimedToday = lastClaimDate === todayStr;

  // Render 7 days calendar grid
  for (let i = 1; i <= 7; i++) {
    const dayCard = document.createElement("div");
    
    // Status identification
    let status = "upcoming";
    let icon = "🔒";
    
    if (i < dayNumber || (i === dayNumber && claimedToday)) {
      status = "claimed";
      icon = "✅";
    } else if (i === dayNumber && !claimedToday) {
      status = "today";
      icon = "🪙";
    }
    
    const coinAmt = 50 + (i * 10); // matching claimDailyReward formula

    dayCard.className = `rewards-day ${status}`;
    dayCard.innerHTML = `
      <div class="rewards-day-num">DAY ${i}</div>
      <div style="font-size: 1.15rem; margin: 2px 0;">${icon}</div>
      <div style="font-family: var(--font-mono); font-weight:700;">+${coinAmt}</div>
    `;
    strip.appendChild(dayCard);
  }

  // Update button action state
  if (claimedToday) {
    claimBtn.disabled = true;
    claimBtn.innerHTML = "✓ REWARD CLAIMED TODAY";
    claimBtn.classList.remove("btn-gold");
    claimBtn.classList.add("btn-secondary");
    startDailyCountdown();
  } else {
    claimBtn.disabled = false;
    claimBtn.innerHTML = "🪙 CLAIM DAILY REWARD";
    claimBtn.classList.add("btn-gold");
    claimBtn.classList.remove("btn-secondary");
    
    // Clear countdown if any
    const countdownEl = document.getElementById("countdown-timer-text");
    if (countdownEl) countdownEl.remove();
  }
}

// Starts countdown display to midnight UTC
let countdownInterval = null;
function startDailyCountdown() {
  const sidebar = document.querySelector(".reward-card");
  if (!sidebar) return;

  let countdownText = document.getElementById("countdown-timer-text");
  if (!countdownText) {
    countdownText = document.createElement("p");
    countdownText.id = "countdown-timer-text";
    countdownText.style.cssText = "color: var(--color-accent-secondary); font-size: 0.75rem; text-align: center; margin-top: 8px;";
    sidebar.appendChild(countdownText);
  }

  if (countdownInterval) clearInterval(countdownInterval);

  const updateCountdown = () => {
    const now = new Date();
    // Midnight tomorrow
    const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
    const diff = tomorrow.getTime() - now.getTime();
    
    if (diff <= 0) {
      countdownText.innerText = "Rewards resetting now! Refresh the page.";
      clearInterval(countdownInterval);
      return;
    }
    
    const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
    
    countdownText.innerText = `Come back in ${h}h ${m}m ${s}s`;
  };

  updateCountdown();
  countdownInterval = setInterval(updateCountdown, 1000);
}

// Claim button handler
const claimBtn = document.getElementById("claim-daily-btn");
if (claimBtn) {
  claimBtn.addEventListener("click", async () => {
    try {
      claimBtn.disabled = true;
      claimBtn.innerHTML = "CLAIMING REWARD...";
      
      const claimDailyRewardFn = httpsCallable(functions, "claimDailyReward");
      const res = await claimDailyRewardFn();
      
      const data = res.data;
      showToast(`🪙 +${data.coinsReward} Coins! Streak: ${data.newStreak} days!`, "reward");
    } catch (err) {
      console.error("Claim failed:", err);
      showToast(err.message || "Failed to claim reward", "error");
      claimBtn.disabled = false;
      claimBtn.innerHTML = "🪙 CLAIM DAILY REWARD";
    }
  });
}

// Avatar Helper Emoji Selector
function getAvatarEmoji(index) {
  const emojis = ["🎮", "🦊", "🚀", "⚡", "🤖", "🎨", "👾", "🏆", "🌟", "😎", "🐱", "🐲"];
  return emojis[index] || "🎮";
}
