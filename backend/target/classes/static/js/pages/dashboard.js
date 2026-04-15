// Dashboard Page
import { api } from '../api.js';
import { state, navigate, renderNavbar, getAvatarEmoji, getGameEmoji, showToast } from '../app.js';

export async function renderDashboard(app) {
    renderNavbar(app);

    const dash = document.createElement('div');
    dash.className = 'dashboard';
    dash.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    app.appendChild(dash);

    try {
        if (!state.user) {
            const { loadUserData } = await import('../app.js');
            await loadUserData();
        }

        const user = state.user;
        const games = state.games;
        const noti = state.notifications || {};
        const missions = await api.get('/rewards/missions');
        const xpInCurrentLevel = user.xp % 100;

        dash.innerHTML = `
            <div class="dashboard-header">
                <h2>Welcome back, ${user.username}! 👋</h2>
            </div>
            <div class="dashboard-grid">
                <div class="dashboard-main">
                    <div class="card">
                        <div class="card-header">
                            <h3>🎮 Game Library</h3>
                            <span class="card-badge badge-cyan">${games.length} Games</span>
                        </div>
                        <div class="games-grid" id="games-grid"></div>
                    </div>
                    <div class="card">
                        <div class="card-header">
                            <h3>🎯 Daily Missions</h3>
                        </div>
                        <div id="missions-container"></div>
                    </div>
                </div>
                <div class="dashboard-sidebar">
                    <div class="card profile-card">
                        <div class="profile-avatar">${getAvatarEmoji(user.avatar)}</div>
                        <div class="profile-name">${user.username}</div>
                        <div class="profile-level">Level ${user.level} · ${user.xp} XP</div>
                        <div class="xp-bar-container">
                            <div class="xp-bar" style="width: ${xpInCurrentLevel}%"></div>
                        </div>
                        <div class="profile-stats">
                            <div class="stat-item">
                                <div class="stat-value">${user.coins}</div>
                                <div class="stat-label">Coins</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${user.level}</div>
                                <div class="stat-label">Level</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${user.loginStreak || 0}</div>
                                <div class="stat-label">Streak</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${user.xp}</div>
                                <div class="stat-label">Total XP</div>
                            </div>
                        </div>
                    </div>
                    <div class="card reward-card">
                        <div class="card-header">
                            <h3>🎁 Daily Reward</h3>
                            ${noti.dailyRewardAvailable ? '<span class="card-badge badge-gold">Available!</span>' : '<span class="card-badge badge-cyan">Claimed ✓</span>'}
                        </div>
                        <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 12px">
                            Log in daily to earn bonus coins!
                        </p>
                        <button class="reward-btn" id="claim-daily-btn" ${!noti.dailyRewardAvailable ? 'disabled' : ''}>
                            ${noti.dailyRewardAvailable ? '🪙 Claim +50 Coins' : '✓ Already Claimed'}
                        </button>
                    </div>
                    <div class="card">
                        <div class="card-header">
                            <h3>🏆 Top Players</h3>
                        </div>
                        <div id="mini-leaderboard"></div>
                    </div>
                </div>
            </div>
        `;

        // Render game cards
        const gamesGrid = dash.querySelector('#games-grid');
        games.forEach(game => {
            const card = document.createElement('div');
            card.className = 'game-card';
            const emoji = getGameEmoji(game.slug);
            card.innerHTML = `
                <div class="game-card-thumb ${game.slug}">
                    ${emoji}
                    ${game.isLocked && !game.isUnlocked ? `
                        <div class="game-locked-overlay">
                            <div class="lock-icon">🔒</div>
                            <div class="lock-text">${game.unlockCost} coins or Lvl ${game.unlockLevel}</div>
                        </div>
                    ` : ''}
                </div>
                <div class="game-card-info">
                    <h4>${game.name}</h4>
                    <p>${game.description}</p>
                </div>
            `;
            card.addEventListener('click', () => {
                if (game.isLocked && !game.isUnlocked) {
                    if (confirm(`Unlock ${game.name} for ${game.unlockCost} coins?`)) {
                        unlockGame(game.id);
                    }
                } else {
                    navigate('game', { game });
                }
            });
            gamesGrid.appendChild(card);
        });

        // Render missions
        const missionsContainer = dash.querySelector('#missions-container');
        missions.forEach(m => {
            const pct = Math.min((m.progress / m.target) * 100, 100);
            const icons = { PLAY_GAMES: '🎮', EARN_SCORE: '🎯', WIN_GAMES: '🏆' };
            missionsContainer.innerHTML += `
                <div class="mission-item">
                    <div class="mission-icon">${icons[m.missionType] || '📋'}</div>
                    <div class="mission-info">
                        <h4>${m.description}</h4>
                        <div class="mission-progress-bar">
                            <div class="mission-progress-fill" style="width: ${pct}%"></div>
                        </div>
                    </div>
                    ${m.completed
                        ? '<div class="mission-complete">✅ Done</div>'
                        : `<div class="mission-reward">🪙 ${m.rewardCoins}</div>`}
                </div>
            `;
        });

        // Mini leaderboard
        try {
            const lb = await api.get('/leaderboard/global');
            const miniLb = dash.querySelector('#mini-leaderboard');
            (lb.entries || []).slice(0, 5).forEach((entry, i) => {
                const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
                miniLb.innerHTML += `
                    <div class="lb-entry" style="padding: 10px 14px; margin-bottom: 6px;">
                        <div class="lb-rank ${rankClass}">#${entry.rank}</div>
                        <div class="lb-info">
                            <div class="lb-name">${entry.username}</div>
                        </div>
                        <div class="lb-score">🪙 ${entry.score}</div>
                    </div>
                `;
            });
            if (!lb.entries || lb.entries.length === 0) {
                miniLb.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem; text-align:center; padding:16px">No players yet. Be the first!</p>';
            }
        } catch(e) { /* ignore */ }

        // Daily reward claim
        const claimBtn = dash.querySelector('#claim-daily-btn');
        claimBtn?.addEventListener('click', async () => {
            try {
                const res = await api.post('/rewards/daily');
                showToast(`🪙 +${res.coinsAwarded} coins! Streak: ${res.loginStreak} days`, 'reward');
                state.user.coins = res.totalCoins;
                state.notifications.dailyRewardAvailable = false;
                navigate('dashboard');
            } catch (err) {
                showToast(err.message, 'error');
            }
        });

    } catch (err) {
        dash.innerHTML = `<p style="color:var(--accent-pink); padding:40px; text-align:center;">Failed to load dashboard. ${err.message}</p>`;
    }
}

async function unlockGame(gameId) {
    try {
        await api.post(`/games/unlock/${gameId}`);
        showToast('🔓 Game unlocked!', 'success');
        state.games = await api.get('/games');
        state.user = await api.get('/user/profile');
        navigate('dashboard');
    } catch (err) {
        showToast(err.message, 'error');
    }
}
