// ============================================
// NessGames Arcade Hub - SPA Router & App
// ============================================

import { api } from './api.js';
import { renderLogin, renderSignup } from './pages/auth.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderGamePage } from './pages/game.js';
import { renderLeaderboard } from './pages/leaderboard.js';
import { renderSpinWheel } from './pages/spin.js';
import { renderProfile } from './pages/profile.js';

// ============ State Management ============
export const state = {
    user: null,
    games: [],
    notifications: {},
    currentPage: '',
};

// ============ Router ============
export function navigate(page, params = {}) {
    state.currentPage = page;
    const app = document.getElementById('app');
    app.innerHTML = '';

    if (!api.token && !['login', 'signup'].includes(page)) {
        navigate('login');
        return;
    }

    switch (page) {
        case 'login': renderLogin(app); break;
        case 'signup': renderSignup(app); break;
        case 'dashboard': renderDashboard(app); break;
        case 'game': renderGamePage(app, params); break;
        case 'leaderboard': renderLeaderboard(app); break;
        case 'spin': renderSpinWheel(app); break;
        case 'profile': renderProfile(app); break;
        default: renderDashboard(app);
    }
}

// ============ Toast Notifications ============
let toastContainer;

export function showToast(message, type = 'success') {
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ============ Level Up Animation ============
export function showLevelUp(level) {
    const overlay = document.createElement('div');
    overlay.className = 'level-up-overlay';
    overlay.innerHTML = `
        <div class="level-up-content">
            <h2>⭐ LEVEL UP!</h2>
            <p>You reached Level ${level}! (+50 bonus coins)</p>
        </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', () => overlay.remove());
    setTimeout(() => overlay.remove(), 3000);
}

// ============ Navbar ============
export function renderNavbar(container) {
    const nav = document.createElement('nav');
    nav.className = 'navbar';
    const noti = state.notifications || {};
    const spinDotClass = noti.spinAvailable ? ' notification-dot' : '';
    const rewardDotClass = noti.dailyRewardAvailable ? ' notification-dot' : '';

    nav.innerHTML = `
        <div class="nav-brand" id="nav-home">🎮 NessGames</div>
        <div class="nav-links">
            <button class="nav-link ${state.currentPage === 'dashboard' ? 'active' : ''}" data-page="dashboard">🏠 Home</button>
            <button class="nav-link ${state.currentPage === 'leaderboard' ? 'active' : ''}" data-page="leaderboard">🏆 Ranks</button>
            <button class="nav-link${spinDotClass} ${state.currentPage === 'spin' ? 'active' : ''}" data-page="spin">🎰 Spin</button>
            <button class="nav-link ${state.currentPage === 'profile' ? 'active' : ''}" data-page="profile">👤 Profile</button>
        </div>
        <div class="nav-profile">
            <div class="nav-coins">🪙 <span id="nav-coin-count">${state.user?.coins || 0}</span></div>
            <div class="nav-avatar" data-page="profile">${getAvatarEmoji(state.user?.avatar)}</div>
        </div>
    `;

    container.appendChild(nav);

    // Nav events
    nav.querySelector('#nav-home').addEventListener('click', () => navigate('dashboard'));
    nav.querySelectorAll('[data-page]').forEach(el => {
        el.addEventListener('click', () => navigate(el.dataset.page));
    });
}

// ============ Utilities ============
export function getAvatarEmoji(avatar) {
    const avatars = {
        avatar_01: '🎮', avatar_02: '🚀', avatar_03: '⚡',
        avatar_04: '🔥', avatar_05: '🎯', avatar_06: '🏆',
        avatar_07: '💎', avatar_08: '🌟', avatar_09: '🎪',
        avatar_10: '🦊'
    };
    return avatars[avatar] || '🎮';
}

export function getGameEmoji(slug) {
    const emojis = {
        'tic-tac-toe': '❌', 'snake': '🐍', 'memory-cards': '🃏',
        'flappy-bird': '🐦', 'endless-runner': '🏃', 'car-dodger': '🚗',
        'snake-ladder': '🎲', 'racing': '🏎️', 'drawing': '🎨'
    };
    return emojis[slug] || '🎮';
}

// ============ Init ============
async function loadUserData() {
    try {
        state.user = await api.get('/user/profile');
        state.notifications = await api.get('/user/notifications');
        state.games = await api.get('/games');
    } catch (e) {
        if (e.status === 401) {
            api.clearToken();
            navigate('login');
            return false;
        }
    }
    return true;
}

export { loadUserData };

// Boot
if (api.token) {
    loadUserData().then(ok => navigate(ok ? 'dashboard' : 'login'));
} else {
    navigate('login');
}
