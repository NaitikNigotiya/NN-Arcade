// Spin Wheel Page
import { api } from '../api.js';
import { state, navigate, renderNavbar, showToast } from '../app.js';

export async function renderSpinWheel(app) {
    renderNavbar(app);

    const noti = state.notifications || {};
    const canSpin = noti.spinAvailable !== false;

    const page = document.createElement('div');
    page.className = 'spin-page';
    page.innerHTML = `
        <h2 style="font-size:1.8rem; font-weight:700; margin-bottom:8px">🎰 Daily Spin</h2>
        <p style="color:var(--text-secondary); margin-bottom:16px">Spin the wheel for a chance to win coins!</p>
        <div class="wheel-container">
            <div class="wheel-pointer"></div>
            <div class="wheel" id="wheel">
                <div class="wheel-segment" style="background: linear-gradient(135deg, #f72585, #b5179e); transform: rotate(0deg) skewY(-45deg);">
                    <span>100 🪙</span>
                </div>
                <div class="wheel-segment" style="background: linear-gradient(135deg, #7b2ff7, #560bad); transform: rotate(90deg) skewY(-45deg);">
                    <span>50 🪙</span>
                </div>
                <div class="wheel-segment" style="background: linear-gradient(135deg, #4361ee, #3a0ca3); transform: rotate(180deg) skewY(-45deg);">
                    <span>10 🪙</span>
                </div>
                <div class="wheel-segment" style="background: linear-gradient(135deg, #4cc9f0, #4895ef); transform: rotate(270deg) skewY(-45deg);">
                    <span>0 😅</span>
                </div>
            </div>
            <div class="wheel-center" id="spin-btn">SPIN</div>
        </div>
        <div id="spin-result"></div>
        <p style="color:var(--text-muted); font-size:0.85rem; margin-top:16px">
            ${canSpin ? '1 free spin available today!' : 'Come back tomorrow for another spin!'}
        </p>
    `;
    app.appendChild(page);

    const wheel = page.querySelector('#wheel');
    const spinBtn = page.querySelector('#spin-btn');
    const resultDiv = page.querySelector('#spin-result');
    let spinning = false;
    let currentRotation = 0;

    spinBtn.addEventListener('click', async () => {
        if (spinning) return;
        if (!canSpin) {
            showToast('You already spun today! Come back tomorrow.', 'error');
            return;
        }

        spinning = true;
        spinBtn.style.pointerEvents = 'none';

        try {
            const res = await api.post('/rewards/spin');

            // Determine target segment based on reward
            let targetAngle;
            if (res.reward === 100) targetAngle = 0;
            else if (res.reward === 50) targetAngle = 90;
            else if (res.reward === 10) targetAngle = 180;
            else targetAngle = 270;

            // Add extra rotations for effect
            const spins = 5;
            const totalRotation = (spins * 360) + (360 - targetAngle);
            currentRotation += totalRotation;
            wheel.style.transform = `rotate(${currentRotation}deg)`;

            // Show result after animation
            setTimeout(() => {
                resultDiv.innerHTML = `
                    <div class="spin-result">
                        <div style="font-size:2rem; margin-bottom:8px">${res.reward > 0 ? '🎉' : '😅'}</div>
                        <div>${res.message}</div>
                        ${res.reward > 0 ? `<div style="color:var(--accent-gold); font-weight:700; margin-top:8px">+${res.reward} coins</div>` : ''}
                        <div style="color:var(--text-muted); font-size:0.85rem; margin-top:4px">Total: ${res.totalCoins} coins</div>
                    </div>
                `;
                state.user.coins = res.totalCoins;
                state.notifications.spinAvailable = false;
                document.getElementById('nav-coin-count').textContent = res.totalCoins;
                spinning = false;
            }, 4500);

        } catch (err) {
            showToast(err.message, 'error');
            spinning = false;
            spinBtn.style.pointerEvents = 'auto';
        }
    });
}
