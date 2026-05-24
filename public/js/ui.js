/* ----------------------------------------------------
   NN Arcade Shared UI presentation layer
---------------------------------------------------- */

// Ensure toast container exists
function getOrCreateToastContainer() {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  return container;
}

// Display high-fidelity toast notification
export function showToast(message, type = "info") {
  const container = getOrCreateToastContainer();
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  // Icon selector
  let icon = "🔔";
  if (type === "success") icon = "✅";
  if (type === "error") icon = "❌";
  if (type === "reward") icon = "🪙";

  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  // Trigger sound effect optionally if we want
  
  // Fade out and cleanup
  setTimeout(() => {
    toast.classList.add("fade-out");
    toast.addEventListener("transitionend", () => {
      toast.remove();
    });
  }, 4000);
}

// Full-screen Level Up Celebration
export function showLevelUpCelebration(newLevel) {
  const overlay = document.createElement("div");
  overlay.className = "levelup-overlay";
  overlay.innerHTML = `
    <div class="levelup-banner">
      <div>LEVEL UP!</div>
      <div class="levelup-number">${newLevel}</div>
      <div style="font-size: 1rem; color: var(--color-text-secondary); margin-top: 16px;">
        YOU ARE UNSTOPPABLE! 🚀
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Trigger reflow
  setTimeout(() => overlay.classList.add("active"), 50);

  // Play a mock sound effect or flash
  
  // Auto remove
  setTimeout(() => {
    overlay.classList.remove("active");
    overlay.addEventListener("transitionend", () => {
      overlay.remove();
    });
  }, 4000);
}

// Counting up number animation helper
function animateValue(element, start, end, duration, prefix = "", suffix = "") {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const value = Math.floor(progress * (end - start) + start);
    element.innerHTML = `${prefix}${value}${suffix}`;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// High-fidelity Reward Modal Popup
export function showRewardModal({
  gameTitle = "Game Over",
  score = 0,
  coinsEarned = 0,
  xpEarned = 0,
  leveledUp = false,
  newLevel = 1,
  missionsCompleted = []
}) {
  // Remove existing modals if any
  const existing = document.getElementById("reward-modal-backdrop");
  if (existing) existing.remove();

  const backdrop = document.createElement("div");
  backdrop.id = "reward-modal-backdrop";
  backdrop.className = "modal-backdrop";
  
  const missionsListHTML = missionsCompleted.length > 0 
    ? `<div class="reward-missions-alert">
         <div style="font-weight:700; margin-bottom:4px;">🎯 Mission Completed!</div>
         ${missionsCompleted.map(m => `
           <div class="reward-mission-line">
             <span>✓</span> <span>${m.title} (+🪙${m.coinReward} / +⚡${m.xpReward})</span>
           </div>
         `).join("")}
       </div>`
    : "";

  backdrop.innerHTML = `
    <div class="modal-content">
      <div class="reward-splash">🏆</div>
      <div class="reward-title">${gameTitle} Completed</div>
      
      <div style="font-family: var(--font-heading); font-size: 1.1rem; margin-bottom: 20px; color: var(--color-text-secondary);">
        SCORE: <span style="font-family: var(--font-mono); color: var(--color-text-primary); font-weight:700;">${score}</span>
      </div>

      <div class="reward-stats-grid">
        <div class="reward-stat-card">
          <div id="reward-modal-coins" class="reward-stat-val coins">0</div>
          <div class="reward-stat-lbl">Coins Earned</div>
        </div>
        <div class="reward-stat-card">
          <div id="reward-modal-xp" class="reward-stat-val xp">0</div>
          <div class="reward-stat-lbl">XP Earned</div>
        </div>
      </div>

      ${missionsListHTML}

      <button id="reward-close-btn" class="btn btn-primary" style="width: 100%;">
        CLAIM REWARDS
      </button>
    </div>
  `;

  document.body.appendChild(backdrop);

  // Trigger animation entry
  setTimeout(() => backdrop.classList.add("active"), 50);

  // Animate counter values
  const coinsEl = document.getElementById("reward-modal-coins");
  const xpEl = document.getElementById("reward-modal-xp");
  setTimeout(() => {
    animateValue(coinsEl, 0, coinsEarned, 1500, "+🪙 ");
    animateValue(xpEl, 0, xpEarned, 1500, "+⚡ ");
  }, 300);

  // Close handler
  const closeBtn = document.getElementById("reward-close-btn");
  closeBtn.addEventListener("click", () => {
    backdrop.classList.remove("active");
    backdrop.addEventListener("transitionend", () => {
      backdrop.remove();
      if (leveledUp) {
        showLevelUpCelebration(newLevel);
      }
    });
  });
}
