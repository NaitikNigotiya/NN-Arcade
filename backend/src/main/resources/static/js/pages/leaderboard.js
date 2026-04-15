// Leaderboard Page
import { api } from '../api.js';
import { state, navigate, renderNavbar, getAvatarEmoji } from '../app.js';

export async function renderLeaderboard(app) {
    renderNavbar(app);

    const page = document.createElement('div');
    page.className = 'leaderboard-page';
    page.innerHTML = `
        <h2 style="font-size:1.8rem; font-weight:700; margin-bottom:24px">🏆 Leaderboards</h2>
        <div class="leaderboard-tabs" id="lb-tabs">
            <button class="leaderboard-tab active" data-type="global">🌍 Global</button>
        </div>
        <div class="leaderboard-list" id="lb-list">
            <div class="loading"><div class="spinner"></div></div>
        </div>
    `;
    app.appendChild(page);

    // Add game tabs
    const tabsEl = page.querySelector('#lb-tabs');
    (state.games || []).forEach(game => {
        const tab = document.createElement('button');
        tab.className = 'leaderboard-tab';
        tab.dataset.type = `game-${game.id}`;
        tab.textContent = game.name;
        tabsEl.appendChild(tab);
    });

    // Tab click handler
    tabsEl.addEventListener('click', (e) => {
        if (!e.target.classList.contains('leaderboard-tab')) return;
        tabsEl.querySelectorAll('.leaderboard-tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        loadLeaderboard(e.target.dataset.type, page.querySelector('#lb-list'));
    });

    loadLeaderboard('global', page.querySelector('#lb-list'));
}

async function loadLeaderboard(type, container) {
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        const endpoint = type === 'global'
            ? '/leaderboard/global'
            : `/leaderboard/${type.replace('game-', '')}`;
        const data = await api.get(endpoint);

        if (!data.entries || data.entries.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:40px">No entries yet. Play some games!</p>';
            return;
        }

        container.innerHTML = '';
        data.entries.forEach((entry, i) => {
            const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
            const medals = ['🥇', '🥈', '🥉'];
            container.innerHTML += `
                <div class="lb-entry">
                    <div class="lb-rank ${rankClass}">${medals[i] || '#' + entry.rank}</div>
                    <div class="lb-avatar">${getAvatarEmoji(entry.avatar)}</div>
                    <div class="lb-info">
                        <div class="lb-name">${entry.username}</div>
                    </div>
                    <div class="lb-score">🪙 ${entry.score}</div>
                </div>
            `;
        });
    } catch (err) {
        container.innerHTML = `<p style="color:var(--accent-pink)">Failed to load leaderboard</p>`;
    }
}
