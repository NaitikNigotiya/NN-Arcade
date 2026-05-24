/* ----------------------------------------------------
   NN Arcade Profile & Game History Manager
---------------------------------------------------- */

import { auth, db, functions } from "./firebase-config.js";
import { initAuthGuard } from "./auth.js";
import { 
  doc, 
  getDoc, 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-functions.js";
import { showToast } from "./ui.js";

const AVATARS = ["🎮", "🦊", "🚀", "⚡", "🤖", "🎨", "👾", "🏆", "🌟", "😎", "🐱", "🐲"];

document.addEventListener("DOMContentLoaded", () => {
  initAuthGuard();

  auth.onAuthStateChanged((user) => {
    if (user) {
      loadProfileData(user);
      loadGameHistory(user);
    }
  });
});

// Load profile statistics & render customizable avatar selection
async function loadProfileData(user) {
  try {
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      renderProfileStats(data);
      renderAvatarSelector(data.avatar || 0);
      setupProfileEditForm(data);
    }
  } catch (err) {
    console.error("Failed to load profile:", err);
    showToast("Failed to retrieve profile stats", "error");
  }
}

function renderProfileStats(data) {
  // Navigation elements
  const avatarEl = document.getElementById("nav-avatar");
  const usernameEl = document.getElementById("nav-username");
  const levelEl = document.getElementById("nav-level");
  const coinsEl = document.getElementById("nav-coins-val");
  const streakEl = document.getElementById("nav-streak-val");

  if (avatarEl) avatarEl.innerText = AVATARS[data.avatar || 0] || "🎮";
  if (usernameEl) usernameEl.innerText = data.username;
  if (levelEl) levelEl.innerText = `LVL ${data.level}`;
  if (coinsEl) coinsEl.innerText = data.coins;
  if (streakEl) streakEl.innerText = data.streakCount;

  // Banner details
  const welcomeName = document.getElementById("profile-header-name");
  const joinedDate = document.getElementById("profile-joined-date");
  if (welcomeName) welcomeName.innerText = data.username;
  
  if (joinedDate && data.createdAt) {
    const d = data.createdAt.toDate();
    joinedDate.innerText = `Joined ${d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`;
  }

  // Summary widgets
  const coinsStat = document.getElementById("stat-coins");
  const levelStat = document.getElementById("stat-level");
  const xpStat = document.getElementById("stat-xp");
  const streakStat = document.getElementById("stat-streak");

  if (coinsStat) coinsStat.innerText = data.coins;
  if (levelStat) levelStat.innerText = data.level;
  if (xpStat) xpStat.innerText = `${data.xp} XP`;
  if (streakStat) streakStat.innerText = `${data.streakCount} Days`;

  // Game metrics
  const gamesPlayed = document.getElementById("metrics-games-played");
  const gamesWon = document.getElementById("metrics-games-won");
  const highestScore = document.getElementById("metrics-highest-score");
  const favGame = document.getElementById("metrics-fav-game");

  if (gamesPlayed) gamesPlayed.innerText = data.totalGamesPlayed || 0;
  if (gamesWon) gamesWon.innerText = data.totalWins || 0;
  if (highestScore) highestScore.innerText = data.highestScore || 0;
  if (favGame) favGame.innerText = data.favouriteGame 
    ? data.favouriteGame.toUpperCase() 
    : "NONE";
}

// Render interactive avatar select grid
function renderAvatarSelector(currentAvatarIndex) {
  const container = document.getElementById("avatar-select-grid");
  if (!container) return;

  container.innerHTML = "";

  AVATARS.forEach((emoji, index) => {
    const option = document.createElement("button");
    option.className = `avatar-option ${index === currentAvatarIndex ? "active" : ""}`;
    option.type = "button";
    option.innerText = emoji;
    
    option.addEventListener("click", async () => {
      // Toggle selected avatar visual state
      document.querySelectorAll(".avatar-option").forEach(btn => btn.classList.remove("active"));
      option.classList.add("active");

      try {
        showToast("Saving avatar...", "info");
        const updateProfileFn = httpsCallable(functions, "updateProfile");
        const res = await updateProfileFn({ avatarIndex: index });
        
        if (res.data.success) {
          showToast("Avatar customized successfully!", "success");
          // Sync top navigation bar immediately
          const navAvatar = document.getElementById("nav-avatar");
          if (navAvatar) navAvatar.innerText = emoji;
        }
      } catch (err) {
        console.error("Failed to update avatar:", err);
        showToast(err.message || "Failed to update profile", "error");
      }
    });

    container.appendChild(option);
  });
}

function setupProfileEditForm(data) {
  const form = document.getElementById("profile-username-form");
  const input = document.getElementById("edit-username-input");
  
  if (!form || !input) return;

  input.value = data.username;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const newUsername = input.value.trim();

    if (!newUsername || newUsername.length < 3) {
      showToast("❌ Username must be at least 3 characters long", "error");
      return;
    }

    try {
      showToast("Saving username...", "info");
      const updateProfileFn = httpsCallable(functions, "updateProfile");
      const res = await updateProfileFn({ username: newUsername });

      if (res.data.success) {
        showToast("Profile username updated!", "success");
        // Sync Navbar & Header
        const navUsername = document.getElementById("nav-username");
        const headerName = document.getElementById("profile-header-name");
        if (navUsername) navUsername.innerText = newUsername;
        if (headerName) headerName.innerText = newUsername;
      }
    } catch (err) {
      console.error("Profile edit failed:", err);
      showToast(err.message || "Failed to save username", "error");
    }
  });
}

// Queries game history using composite indices
async function loadGameHistory(user) {
  const tbody = document.getElementById("history-tbody");
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 24px;">
        Loading game sessions...
      </td>
    </tr>
  `;

  try {
    const historyQuery = query(
      collection(db, "game_sessions"),
      where("uid", "==", user.uid),
      orderBy("playedAt", "desc"),
      limit(20)
    );

    const snapshot = await getDocs(historyQuery);
    tbody.innerHTML = "";

    if (snapshot.empty) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 24px;">
            No sessions played yet. Play games to track history!
          </td>
        </tr>
      `;
      return;
    }

    snapshot.forEach((doc) => {
      const session = doc.data();
      const row = document.createElement("tr");

      // Format Date
      let formattedDate = "---";
      if (session.playedAt) {
        const d = session.playedAt.toDate();
        formattedDate = d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }

      // Format Duration
      const m = String(Math.floor(session.durationSeconds / 60)).padStart(2, "0");
      const s = String(session.durationSeconds % 60).padStart(2, "0");
      const formattedDuration = `${m}:${s}`;

      row.innerHTML = `
        <td><strong>${session.gameId.toUpperCase()}</strong></td>
        <td>${formattedDate}</td>
        <td style="font-family: var(--font-mono); font-weight:700;">${session.score}</td>
        <td style="color:var(--color-accent-gold); font-family: var(--font-mono); font-weight:700;">+🪙 ${session.coinsEarned}</td>
        <td style="color:var(--color-accent-xp); font-family: var(--font-mono); font-weight:700;">+⚡ ${session.xpEarned}</td>
        <td>⏱️ ${formattedDuration}</td>
      `;
      tbody.appendChild(row);
    });

  } catch (err) {
    console.error("Game history query crashed:", err);
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--color-accent-danger); padding: 24px;">
          Failed to load game history. Make sure composite index is building or refresh.
        </td>
      </tr>
    `;
  }
}
