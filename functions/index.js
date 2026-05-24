/* ----------------------------------------------------
   NN Arcade - Serverless Cloud Functions (Node.js)
---------------------------------------------------- */

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

// Game configurations matching Phase 7 & 10
const GAMES_CONFIG = {
  snake: { maxScore: 5000, baseCoins: 10, baseXP: 15 },
  tictactoe: { maxScore: 100, baseCoins: 20, baseXP: 25 },
  memory: { maxScore: 10000, baseCoins: 15, baseXP: 20 },
  flappybird: { maxScore: 500, baseCoins: 10, baseXP: 10 },
  endlessrunner: { maxScore: 99999, baseCoins: 8, baseXP: 12 },
  cardodger: { maxScore: 99999, baseCoins: 8, baseXP: 12 },
  racing: { maxScore: 10000, baseCoins: 12, baseXP: 18 },
  drawing: { maxScore: 200, baseCoins: 25, baseXP: 30 }
};

// Level XP Threshold mappings
const XP_THRESHOLDS = [0, 100, 250, 500, 900, 1400, 2000, 2700, 3500, 4400, 5400, 6500, 7800, 9200, 10700];

function calculateLevel(xp) {
  let lvl = 1;
  for (let i = 1; i < XP_THRESHOLDS.length; i++) {
    if (xp >= XP_THRESHOLDS[i]) {
      lvl = i + 1;
    } else {
      break;
    }
  }
  return lvl;
}

// Helper to get YYYY-MM-DD string
function getTodayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${day}-${m}`; // YYYY-MM-DD format
}

function getYesterdayString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${day}-${m}`;
}

// Dynamic Daily Mission Pool (10 items)
const MISSION_POOL = [
  { title: "Play 3 games today", type: "play_count", gameId: null, goal: 3, coinReward: 30, xpReward: 20 },
  { title: "Play Snake once", type: "play_specific", gameId: "snake", goal: 1, coinReward: 30, xpReward: 20 },
  { title: "Score 100 in Tic Tac Toe", type: "score_target", gameId: "tictactoe", goal: 100, coinReward: 40, xpReward: 25 },
  { title: "Win Tic Tac Toe once", type: "win_game", gameId: "tictactoe", goal: 1, coinReward: 50, xpReward: 30 },
  { title: "Score 50 in Snake", type: "score_target", gameId: "snake", goal: 50, coinReward: 30, xpReward: 20 },
  { title: "Play Flappy Bird twice", type: "play_specific", gameId: "flappybird", goal: 2, coinReward: 30, xpReward: 20 },
  { title: "Score 10 in Flappy Bird", type: "score_target", gameId: "flappybird", goal: 10, coinReward: 40, xpReward: 25 },
  { title: "Score 1000 in Memory Cards", type: "score_target", gameId: "memory", goal: 1000, coinReward: 40, xpReward: 25 },
  { title: "Play Car Dodger once", type: "play_specific", gameId: "cardodger", goal: 1, coinReward: 30, xpReward: 20 },
  { title: "Play Racing Game once", type: "play_specific", gameId: "racing", goal: 1, coinReward: 35, xpReward: 25 }
];

/* ----------------------------------------------------
   1. submitScore: Validate score and calculate rewards
---------------------------------------------------- */
exports.submitScore = onCall(async (request) => {
  // Check auth
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated.");
  }

  const { gameId, score, durationSeconds } = request.data;
  const uid = request.auth.uid;

  if (!gameId || score === undefined || durationSeconds === undefined) {
    throw new HttpsError("invalid-argument", "Missing session metrics.");
  }

  const gameConf = GAMES_CONFIG[gameId];
  if (!gameConf) {
    throw new HttpsError("not-found", "Selected game library does not exist.");
  }

  // Anti-Cheat: Validate score caps
  if (score > gameConf.maxScore) {
    throw new HttpsError("failed-precondition", "❌ IMPOSSIBLE SCORE DETECTED. Submission rejected.");
  }

  // Base rewards calculations
  let baseCoinsEarned = 0;
  let baseRangeXP = 0;
  
  if (gameId === "tictactoe") {
    // 100 score represents victory
    baseCoinsEarned = score === 100 ? 20 : score === 50 ? 10 : 5;
    baseRangeXP = score === 100 ? 30 : score === 50 ? 15 : 10;
  } else if (gameId === "drawing") {
    // Trace accuracy scoring scale
    baseCoinsEarned = Math.floor(score / 8) + gameConf.baseCoins;
    baseRangeXP = Math.floor(score / 4) + gameConf.baseXP;
  } else {
    baseCoinsEarned = Math.floor(score / 10) + gameConf.baseCoins;
    baseRangeXP = Math.floor(score / 5) + gameConf.baseXP;
  }

  // Cap max base rewards per session to prevent extreme inflation
  const coinsEarned = Math.min(baseCoinsEarned, 250);
  const xpEarned = Math.min(baseRangeXP, 300);

  const todayStr = getTodayString();
  const userRef = db.collection("users").doc(uid);
  const missionDocId = `${uid}_${todayStr}`;
  const missionRef = db.collection("user_missions").doc(missionDocId);

  let leveledUp = false;
  let newLevel = 1;
  let completedMissions = [];

  // Run all Firestore modifications inside an atomic transaction
  await db.runTransaction(async (transaction) => {
    // A. Read user document
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists) {
      throw new HttpsError("not-found", "User profile document not found.");
    }
    const userData = userSnap.data();

    // B. Calculate score updates
    let updatedCoins = (userData.coins || 0) + coinsEarned;
    let updatedXP = (userData.xp || 0) + xpEarned;
    
    // Check level progression
    const currentLvl = userData.level || 1;
    const computedLvl = calculateLevel(updatedXP);
    if (computedLvl > currentLvl) {
      leveledUp = true;
      newLevel = computedLvl;
      // level up coin bonus!
      updatedCoins += (computedLvl - currentLvl) * 50;
    } else {
      newLevel = currentLvl;
    }

    // High score checks
    const pbScore = userData.gameStats?.[gameId]?.highestScore || 0;
    const isNewPB = score > pbScore;
    const newPbValue = isNewPB ? score : pbScore;

    // Track favorite games (most played)
    const stats = userData.gameStats || {};
    const gamePlayCount = (stats[gameId]?.playCount || 0) + 1;
    stats[gameId] = {
      highestScore: newPbValue,
      playCount: gamePlayCount,
      lastPlayed: admin.firestore.FieldValue.serverTimestamp()
    };

    let favoriteGame = userData.favouriteGame || gameId;
    let maxPlays = gamePlayCount;
    Object.keys(stats).forEach(k => {
      if (stats[k].playCount > maxPlays) {
        maxPlays = stats[k].playCount;
        favoriteGame = k;
      }
    });

    // C. Read and update missions in the transaction
    const missionSnap = await transaction.get(missionRef);
    let activeMissions = [];
    if (missionSnap.exists) {
      activeMissions = missionSnap.data().missions || [];
      activeMissions.forEach((m) => {
        if (m.completed) return;

        let increment = 0;
        if (m.type === "play_count") {
          increment = 1;
        } else if (m.type === "play_specific" && m.gameId === gameId) {
          increment = 1;
        } else if (m.type === "score_target" && m.gameId === gameId && score >= m.goal) {
          m.progress = m.goal;
        } else if (m.type === "win_game" && m.gameId === gameId) {
          const isWin = (gameId === "tictactoe" && score === 100) || (gameId === "snake" && score >= 80) || (gameId === "memory" && score >= 2000);
          if (isWin) increment = 1;
        }

        if (increment > 0) {
          m.progress = Math.min(m.progress + increment, m.goal);
        }

        // Newly completed trigger
        if (m.progress >= m.goal && !m.completed) {
          m.completed = true;
          updatedCoins += m.coinReward;
          updatedXP += m.xpReward;
          completedMissions.push(m);
        }
      });
    }

    // D. Log the game session document
    const sessionRef = db.collection("game_sessions").doc();
    transaction.set(sessionRef, {
      uid,
      gameId,
      score,
      coinsEarned,
      xpEarned,
      durationSeconds,
      playedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // E. Mutate User document
    transaction.update(userRef, {
      coins: updatedCoins,
      xp: updatedXP,
      level: newLevel,
      totalGamesPlayed: (userData.totalGamesPlayed || 0) + 1,
      totalWins: (gameId === "tictactoe" && score === 100) ? (userData.totalWins || 0) + 1 : (userData.totalWins || 0),
      highestScore: score > (userData.highestScore || 0) ? score : (userData.highestScore || 0),
      favouriteGame: favoriteGame,
      gameStats: stats
    });

    // F. Mutate Daily Missions document
    if (activeMissions.length > 0) {
      transaction.update(missionRef, { missions: activeMissions });
    }
  });

  return {
    coinsEarned,
    xpEarned,
    leveledUp,
    newLevel,
    missionsCompleted: completedMissions
  };
});

/* ----------------------------------------------------
   2. claimDailyReward: Custom calendar claims with streaks
---------------------------------------------------- */
exports.claimDailyReward = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated.");
  }

  const uid = request.auth.uid;
  const todayStr = getTodayString();
  const yesterdayStr = getYesterdayString();

  const rewardRef = db.collection("daily_rewards").doc(uid);
  const userRef = db.collection("users").doc(uid);

  let coinsReward = 0;
  let newStreak = 1;
  let newDayNumber = 1;

  await db.runTransaction(async (transaction) => {
    const rewardSnap = await transaction.get(rewardRef);
    const userSnap = await transaction.get(userRef);

    if (!userSnap.exists) {
      throw new HttpsError("not-found", "User profile not found.");
    }
    const userData = userSnap.data();

    let lastClaimDate = "";
    let dayNumber = 1;

    if (rewardSnap.exists) {
      const data = rewardSnap.data();
      lastClaimDate = data.lastClaim || "";
      dayNumber = data.dayNumber || 1;
    }

    // Double claim check
    if (lastClaimDate === todayStr) {
      throw new HttpsError("already-exists", "❌ Reward already claimed today. Come back tomorrow!");
    }

    // Calculate streak days
    if (lastClaimDate === yesterdayStr) {
      newStreak = (userData.streakCount || 0) + 1;
      // Day cycle 1-7 days
      newDayNumber = dayNumber >= 7 ? 1 : dayNumber + 1;
    } else {
      // Missed a day
      newStreak = 1;
      newDayNumber = 1;
    }

    // Reward formula: base 50 + (dayNumber * 10)
    coinsReward = 50 + (newDayNumber * 10);

    // Save Daily reward record
    transaction.set(rewardRef, {
      lastClaim: todayStr,
      dayNumber: newDayNumber,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Update user coins and streaks
    transaction.update(userRef, {
      coins: (userData.coins || 0) + coinsReward,
      streakCount: newStreak,
      lastLoginDate: todayStr
    });
  });

  return {
    coinsReward,
    newStreak,
    dayNumber: newDayNumber
  };
});

/* ----------------------------------------------------
   3. resetMissions: Reset and assign 3 randomized daily missions
---------------------------------------------------- */
async function selectAndAssignMissions(uid) {
  const todayStr = getTodayString();
  const missionRef = db.collection("user_missions").doc(`${uid}_${todayStr}`);

  // Randomize 3 non-duplicate missions from pool
  const pool = [...MISSION_POOL];
  const selected = [];
  
  for (let i = 0; i < 3; i++) {
    const randIdx = Math.floor(Math.random() * pool.length);
    const mission = pool.splice(randIdx, 1)[0];
    selected.push({
      ...mission,
      progress: 0,
      completed: false
    });
  }

  await missionRef.set({
    uid,
    date: todayStr,
    missions: selected,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
}

// A. Trigger resets daily at 00:00 UTC automatically
exports.resetMissionsSchedule = onSchedule("0 0 * * *", async (event) => {
  const usersSnap = await db.collection("users").get();
  const promises = [];
  usersSnap.forEach((userDoc) => {
    promises.push(selectAndAssignMissions(userDoc.id));
  });
  await Promise.all(promises);
  console.log(`Successfully reset and randomized missions for ${usersSnap.size} players!`);
});

// B. HTTPS Callable so clients can auto-trigger mission bootstrapping if not initialized
exports.resetMissions = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated.");
  }
  const uid = request.auth.uid;
  await selectAndAssignMissions(uid);
  return { success: true };
});

/* ----------------------------------------------------
   4. updateProfile: Secure username and avatar modifiers
---------------------------------------------------- */
exports.updateProfile = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated.");
  }

  const uid = request.auth.uid;
  const { username, avatarIndex } = request.data;
  const userRef = db.collection("users").doc(uid);

  const updates = {};
  if (username !== undefined) {
    const cleanUsername = username.trim();
    if (cleanUsername.length < 3) {
      throw new HttpsError("invalid-argument", "Username must be at least 3 characters long.");
    }
    updates.username = cleanUsername;
  }

  if (avatarIndex !== undefined) {
    const index = parseInt(avatarIndex);
    if (isNaN(index) || index < 0 || index > 11) {
      throw new HttpsError("invalid-argument", "Invalid avatar configuration.");
    }
    updates.avatar = index;
  }

  if (Object.keys(updates).length === 0) {
    throw new HttpsError("invalid-argument", "No profile updates supplied.");
  }

  await userRef.update(updates);
  return { success: true };
});

/* ----------------------------------------------------
   5. unlockGame: Secure spend coin locks
---------------------------------------------------- */
exports.unlockGame = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated.");
  }

  const uid = request.auth.uid;
  const { gameId } = request.data;
  const userRef = db.collection("users").doc(uid);

  if (!gameId || !GAMES_CONFIG[gameId]) {
    throw new HttpsError("not-found", "Game does not exist.");
  }

  const gameConf = GAMES_CONFIG[gameId];
  if (gameConf.unlockType !== "coins" && gameConf.unlockValue === undefined) {
    throw new HttpsError("failed-precondition", "This game is unlocked differently.");
  }

  await db.runTransaction(async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists) {
      throw new HttpsError("not-found", "User profile not found.");
    }

    const userData = userSnap.data();
    const unlockedGames = userData.unlockedGames || ["snake", "tictactoe", "memory"];

    if (unlockedGames.includes(gameId)) {
      throw new HttpsError("already-exists", "Game is already unlocked.");
    }

    const cost = gameConf.unlockValue || 200;
    if ((userData.coins || 0) < cost) {
      throw new HttpsError("failed-precondition", "Insufficient coins balance.");
    }

    unlockedGames.push(gameId);

    transaction.update(userRef, {
      coins: userData.coins - cost,
      unlockedGames
    });
  });

  return { success: true };
});

/* ----------------------------------------------------
   6. updateLeaderboard: Maintain top 20 players in cache
---------------------------------------------------- */
exports.updateLeaderboard = onDocumentWritten("users/{userId}", async (event) => {
  const userDoc = event.data.after;
  if (!userDoc.exists) {
    // Document deleted, clear leaderboard entry
    await db.collection("leaderboard").doc(event.params.userId).delete();
    return;
  }

  const userData = userDoc.data();
  const userId = event.params.userId;
  const newCoins = userData.coins || 0;

  const leaderboardRef = db.collection("leaderboard");
  
  // Update this user's entry in the leaderboard collection
  await leaderboardRef.doc(userId).set({
    username: userData.username || "Player",
    coins: newCoins,
    level: userData.level || 1,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  // Keep only the top 30 elements in database to prevent collection overflow
  const snap = await leaderboardRef.orderBy("coins", "desc").get();
  if (snap.size > 30) {
    const promises = [];
    let idx = 0;
    snap.forEach((doc) => {
      idx++;
      if (idx > 30) {
        promises.push(doc.ref.delete());
      }
    });
    await Promise.all(promises);
  }
});
