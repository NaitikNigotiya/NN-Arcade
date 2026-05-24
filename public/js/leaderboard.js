/* ----------------------------------------------------
   NN Arcade Global Leaderboards Sync
---------------------------------------------------- */

import { auth, db } from "./firebase-config.js";
import { initAuthGuard } from "./auth.js";
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  getDocs, 
  where 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  initAuthGuard();

  auth.onAuthStateChanged((user) => {
    if (user) {
      setupLeaderboardSync(user);
    }
  });
});

function setupLeaderboardSync(currentUser) {
  const lbQuery = query(
    collection(db, "leaderboard"), 
    orderBy("coins", "desc"), 
    limit(20)
  );

  onSnapshot(lbQuery, async (snapshot) => {
    const entries = [];
    snapshot.forEach((doc) => {
      entries.push({ uid: doc.id, ...doc.data() });
    });

    renderPodium(entries.slice(0, 3));
    renderRankingsTable(entries, currentUser.uid);
    await syncCurrentUserStats(currentUser, entries);
  });
}

// Renders Top 3 player pedestal
function renderPodium(top3) {
  const container = document.getElementById("pedestal-wrapper");
  if (!container) return;

  container.innerHTML = "";

  // Make sure we have 3 slots populated
  const places = [
    { rank: 2, class: "rank-2", medal: "🥈", title: "2ND PLACE", defaultEmoji: "🦊" },
    { rank: 1, class: "rank-1", medal: "👑", title: "CHAMPION", defaultEmoji: "🦁" },
    { rank: 3, class: "rank-3", medal: "🥉", title: "3RD PLACE", defaultEmoji: "🐼" }
  ];

  places.forEach((p) => {
    const entry = top3.find((e, index) => index + 1 === p.rank);
    const card = document.createElement("div");
    card.className = `pedestal-card ${p.class}`;

    if (entry) {
      card.innerHTML = `
        <div class="pedestal-crown">${p.medal}</div>
        <div class="pedestal-avatar">${getAvatarEmoji(entry.level % 12)}</div>
        <div class="pedestal-username">${entry.username}</div>
        <div class="pedestal-score">🪙 ${entry.coins}</div>
        <div class="pedestal-level">LEVEL ${entry.level || 1}</div>
      `;
    } else {
      // Empty slot placeholder
      card.innerHTML = `
        <div class="pedestal-crown">🔒</div>
        <div class="pedestal-avatar">${p.defaultEmoji}</div>
        <div class="pedestal-username" style="color:var(--color-text-muted);">VACANT</div>
        <div class="pedestal-score" style="color:var(--color-text-muted);">🪙 ---</div>
        <div class="pedestal-level">LEVEL -</div>
      `;
    }
    container.appendChild(card);
  });
}

// Renders Top 20 tabular entries
function renderRankingsTable(entries, currentUserUid) {
  const tbody = document.getElementById("rankings-tbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (entries.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; color: var(--color-text-muted); padding: 32px;">
          No player records exist yet. Play games to claim the throne!
        </td>
      </tr>
    `;
    return;
  }

  // Render entries
  entries.forEach((player, index) => {
    const rank = index + 1;
    const isSelf = player.uid === currentUserUid;

    const row = document.createElement("tr");
    if (isSelf) row.className = "highlight-row";

    row.innerHTML = `
      <td class="rankings-rank">#${rank}</td>
      <td>
        <div class="rankings-row-user">
          <div class="avatar-circle">${getAvatarEmoji(player.level % 12)}</div>
          <span class="rankings-username">${player.username} ${isSelf ? " <span style='color:var(--color-accent-secondary)'>[YOU]</span>" : ""}</span>
        </div>
      </td>
      <td>
        <span class="badge badge-purple">LVL ${player.level || 1}</span>
      </td>
      <td class="rankings-score-cell">
        🪙 ${player.coins}
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Custom standing checker for users below the top 20 list
async function syncCurrentUserStats(currentUser, entries) {
  const currentStandingRef = document.getElementById("footer-rank-card");
  if (!currentStandingRef) return;

  const userIndex = entries.findIndex(e => e.uid === currentUser.uid);
  
  if (userIndex !== -1) {
    // Already in top 20!
    renderFooterRankCard(userIndex + 1, entries[userIndex]);
  } else {
    // Outside top 20, fetch count of users with higher coin values
    try {
      const userRef = doc(db, "users", currentUser.uid);
      const userSnap = await getDocs(query(collection(db, "users"), where("uid", "==", currentUser.uid)));
      
      // Let's get the active user document to see their current coins
      let myCoins = 0;
      let myLevel = 1;
      let myUsername = currentUser.displayName || "Player";
      
      const userDocSnap = await getDocs(query(collection(db, "users")));
      // To be safe let's query the specific user doc
      // Wait, we can get doc(db, "users", currentUser.uid)
      const userDocRef = doc(db, "users", currentUser.uid);
      const mySnap = await getDocs(query(collection(db, "users"), where("__name__", "==", currentUser.uid)));
      
      if (mySnap.docs.length > 0) {
        const d = mySnap.docs[0].data();
        myCoins = d.coins || 0;
        myLevel = d.level || 1;
        myUsername = d.username || "Player";
      }

      // Query total players with more coins
      const higherCoinsQuery = query(
        collection(db, "users"), 
        where("coins", ">", myCoins)
      );
      const higherSnap = await getDocs(higherCoinsQuery);
      const myRank = higherSnap.size + 1;

      renderFooterRankCard(myRank, { username: myUsername, coins: myCoins, level: myLevel });

    } catch (err) {
      console.error("Failed to fetch custom standing:", err);
      // Fallback
      renderFooterRankCard("---", { username: "Player", coins: 0, level: 1 });
    }
  }
}

function renderFooterRankCard(rank, data) {
  const footerRankVal = document.getElementById("footer-rank-val");
  const footerCoinsVal = document.getElementById("footer-coins-val");
  const footerLevelVal = document.getElementById("footer-level-val");

  if (footerRankVal) footerRankVal.innerText = `#${rank}`;
  if (footerCoinsVal) footerCoinsVal.innerText = `🪙 ${data.coins}`;
  if (footerLevelVal) footerLevelVal.innerText = `Level ${data.level}`;
}

function getAvatarEmoji(index) {
  const emojis = ["🎮", "🦊", "🚀", "⚡", "🤖", "🎨", "👾", "🏆", "🌟", "😎", "🐱", "🐲"];
  return emojis[index] || "🎮";
}
