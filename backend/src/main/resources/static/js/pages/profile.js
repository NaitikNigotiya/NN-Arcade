// Profile Page
import { api } from '../api.js';
import { state, navigate, renderNavbar, getAvatarEmoji, showToast } from '../app.js';

const AVATARS = [
    'avatar_01', 'avatar_02', 'avatar_03', 'avatar_04', 'avatar_05',
    'avatar_06', 'avatar_07', 'avatar_08', 'avatar_09', 'avatar_10'
];

export async function renderProfile(app) {
    renderNavbar(app);

    const page = document.createElement('div');
    page.className = 'profile-page';
    page.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    app.appendChild(page);

    try {
        const user = state.user || await api.get('/user/profile');
        const stats = await api.get('/user/stats');

        page.innerHTML = `
            <h2 style="font-size:1.8rem; font-weight:700; margin-bottom:24px">👤 Profile</h2>
            <div class="card" style="margin-bottom:20px">
                <div style="text-align:center; margin-bottom:24px">
                    <div class="profile-avatar" style="font-size:3rem; width:100px; height:100px">${getAvatarEmoji(user.avatar)}</div>
                    <div class="profile-name" style="font-size:1.4rem; margin-top:12px">${user.username}</div>
                    <div class="profile-level">Level ${user.level} · ${user.xp} XP</div>
                </div>
                <div class="card-header"><h3>Choose Avatar</h3></div>
                <div class="avatar-grid" id="avatar-grid"></div>
                <div class="form-group" style="margin-top:20px">
                    <label>Username</label>
                    <input type="text" id="edit-username" value="${user.username}" maxlength="30">
                </div>
                <button class="btn btn-primary" id="save-profile-btn">Save Changes</button>
            </div>
            <div class="card" style="margin-bottom:20px">
                <div class="card-header"><h3>📊 Statistics</h3></div>
                <div class="profile-stats" style="grid-template-columns: repeat(3, 1fr)">
                    <div class="stat-item">
                        <div class="stat-value">${stats.totalGamesPlayed}</div>
                        <div class="stat-label">Games Played</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.totalWins}</div>
                        <div class="stat-label">Wins</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.totalCoinsEarned}</div>
                        <div class="stat-label">Total Coins</div>
                    </div>
                </div>
                ${stats.favoriteGame ? `<p style="color:var(--text-secondary); margin-top:16px; font-size:0.9rem">❤️ Favorite Game: <strong>${stats.favoriteGame}</strong></p>` : ''}
                ${Object.keys(stats.highScores || {}).length > 0 ? `
                    <div style="margin-top:20px">
                        <h4 style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:12px">🏅 High Scores</h4>
                        ${Object.entries(stats.highScores).map(([game, score]) =>
                            `<div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border-glass)">
                                <span>${game}</span>
                                <span style="color:var(--accent-gold); font-weight:600">${score}</span>
                            </div>`
                        ).join('')}
                    </div>
                ` : ''}
            </div>
            <div class="card">
                <button class="btn btn-secondary" id="logout-btn" style="width:100%; color:var(--accent-pink)">🚪 Logout</button>
            </div>
        `;

        // Render avatar grid
        const avatarGrid = page.querySelector('#avatar-grid');
        let selectedAvatar = user.avatar;
        AVATARS.forEach(av => {
            const opt = document.createElement('div');
            opt.className = `avatar-option ${av === user.avatar ? 'selected' : ''}`;
            opt.textContent = getAvatarEmoji(av);
            opt.addEventListener('click', () => {
                avatarGrid.querySelectorAll('.avatar-option').forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                selectedAvatar = av;
            });
            avatarGrid.appendChild(opt);
        });

        // Save profile
        page.querySelector('#save-profile-btn').addEventListener('click', async () => {
            try {
                const updated = await api.put('/user/profile', {
                    username: page.querySelector('#edit-username').value,
                    avatar: selectedAvatar
                });
                state.user = updated;
                showToast('Profile updated!', 'success');
                navigate('profile');
            } catch (err) {
                showToast(err.message, 'error');
            }
        });

        // Logout
        page.querySelector('#logout-btn').addEventListener('click', () => {
            api.clearToken();
            state.user = null;
            state.games = [];
            navigate('login');
        });

    } catch (err) {
        page.innerHTML = `<p style="color:var(--accent-pink); padding:40px">Failed to load profile: ${err.message}</p>`;
    }
}
