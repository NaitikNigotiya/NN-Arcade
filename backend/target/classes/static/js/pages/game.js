// Game Page - loads and wraps individual games
import { api } from '../api.js';
import { navigate, renderNavbar, showToast, showLevelUp, state } from '../app.js';
import { TicTacToe } from '../games/tictactoe.js';
import { SnakeGame } from '../games/snake.js';
import { MemoryCardGame } from '../games/memory.js';

const PLAYABLE_GAMES = ['tic-tac-toe', 'snake', 'memory-cards'];

export async function renderGamePage(app, params = {}) {
    renderNavbar(app);

    const game = params.game;
    if (!game) { navigate('dashboard'); return; }

    const page = document.createElement('div');
    page.className = 'game-page';
    page.innerHTML = `
        <div class="game-page-header">
            <button class="back-btn" id="back-btn">← Back</button>
            <h2>${game.name}</h2>
            <div></div>
        </div>
        <div class="game-canvas-container" id="game-area"></div>
    `;
    app.appendChild(page);

    page.querySelector('#back-btn').addEventListener('click', () => navigate('dashboard'));

    const gameArea = page.querySelector('#game-area');

    if (!PLAYABLE_GAMES.includes(game.slug)) {
        gameArea.innerHTML = `
            <div class="coming-soon">
                <div class="icon">🚧</div>
                <h3>Coming Soon</h3>
                <p>${game.name} is under development. Check back later!</p>
            </div>
        `;
        return;
    }

    // Start session
    let sessionId;
    try {
        const session = await api.post('/games/session/start', { gameId: game.id });
        sessionId = session.sessionId;
    } catch (err) {
        showToast('Failed to start game session: ' + err.message, 'error');
        return;
    }

    // Game completion callback
    const onGameEnd = async (score, won) => {
        // ALWAYS show the game-over overlay first, regardless of API result
        let coinsEarned = won ? 20 : 5;
        let xpEarned = won ? 30 : 10;

        const overlay = document.createElement('div');
        overlay.className = 'game-over-overlay';
        overlay.innerHTML = `
            <h3>${won ? '🎉 Victory!' : '😅 Game Over'}</h3>
            <div class="game-score-display">Score: ${score}</div>
            <div class="game-rewards-display">
                <span>🪙 +${coinsEarned} coins</span>
                <span>⭐ +${xpEarned} XP</span>
            </div>
            <button class="btn btn-primary" style="width:auto; margin-top:12px" id="play-again-btn">Play Again</button>
            <button class="btn btn-secondary" id="go-home-btn">Back to Hub</button>
        `;
        gameArea.appendChild(overlay);

        overlay.querySelector('#play-again-btn').addEventListener('click', () => {
            navigate('game', { game });
        });
        overlay.querySelector('#go-home-btn').addEventListener('click', () => {
            navigate('dashboard');
        });

        // Submit score asynchronously — don't block UI on failure
        try {
            const result = await api.post('/games/session/end', {
                sessionId,
                score,
                won
            });

            // Update state with actual server values
            state.user.coins = result.totalCoins;
            state.user.xp = result.totalXp;
            state.user.level = result.level;
            const coinEl = document.getElementById('nav-coin-count');
            if (coinEl) coinEl.textContent = result.totalCoins;

            // Update overlay with actual rewards from server
            const rewardsEl = overlay.querySelector('.game-rewards-display');
            if (rewardsEl) {
                rewardsEl.innerHTML = `
                    <span>🪙 +${result.coinsEarned} coins</span>
                    <span>⭐ +${result.xpEarned} XP</span>
                `;
            }

            // Show level up
            if (result.leveledUp) {
                setTimeout(() => showLevelUp(result.level), 500);
            }
        } catch (err) {
            // Silently handle non-critical errors (DURATION_TOO_SHORT, RATE_LIMITED, etc.)
            // Only log to console for debugging — no user-facing toast
            console.warn('Score submission issue (non-critical):', err.message);
        }
    };

    // Load the appropriate game
    switch (game.slug) {
        case 'tic-tac-toe':
            new TicTacToe(gameArea, onGameEnd);
            break;
        case 'snake':
            new SnakeGame(gameArea, onGameEnd);
            break;
        case 'memory-cards':
            new MemoryCardGame(gameArea, onGameEnd);
            break;
    }
}
