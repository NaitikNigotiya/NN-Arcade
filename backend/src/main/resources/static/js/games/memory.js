// Memory Card Game
export class MemoryCardGame {
    constructor(container, onGameEnd) {
        this.container = container;
        this.onGameEnd = onGameEnd;
        this.emojis = ['🎮', '🚀', '⚡', '🔥', '🎯', '🏆', '💎', '🌟'];
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.totalPairs = 8;
        this.locked = false;
        this.startTime = Date.now();
        this.timerInterval = null;
        this.init();
    }

    init() {
        // Create pairs and shuffle
        const pairs = [...this.emojis, ...this.emojis];
        this.cards = pairs.map((emoji, index) => ({
            id: index,
            emoji,
            flipped: false,
            matched: false
        }));
        this.shuffle(this.cards);
        this.render();
        this.startTimer();
    }

    shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const secs = (elapsed % 60).toString().padStart(2, '0');
            const el = this.container.querySelector('#memory-time');
            if (el) el.textContent = `${mins}:${secs}`;
        }, 1000);
    }

    render() {
        this.container.innerHTML = `
            <div class="memory-container">
                <div class="memory-stats">
                    <span>🃏 Pairs: <strong id="memory-pairs">${this.matchedPairs}/${this.totalPairs}</strong></span>
                    <span>📊 Moves: <strong id="memory-moves">${this.moves}</strong></span>
                    <span>⏱️ Time: <strong id="memory-time">00:00</strong></span>
                </div>
                <div class="memory-grid" id="memory-grid"></div>
            </div>
        `;

        const grid = this.container.querySelector('#memory-grid');
        this.cards.forEach((card, index) => {
            const cardEl = document.createElement('div');
            cardEl.className = `memory-card ${card.flipped ? 'flipped' : ''} ${card.matched ? 'matched flipped' : ''}`;
            cardEl.dataset.index = index;
            cardEl.innerHTML = `
                <div class="memory-card-inner">
                    <div class="memory-card-front">?</div>
                    <div class="memory-card-back">${card.emoji}</div>
                </div>
            `;
            cardEl.addEventListener('click', () => this.flipCard(index));
            grid.appendChild(cardEl);
        });
    }

    flipCard(index) {
        const card = this.cards[index];
        if (this.locked || card.flipped || card.matched) return;

        card.flipped = true;
        this.flippedCards.push(index);
        this.updateCardUI(index);

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.container.querySelector('#memory-moves').textContent = this.moves;
            this.locked = true;

            const [first, second] = this.flippedCards;
            if (this.cards[first].emoji === this.cards[second].emoji) {
                // Match!
                this.cards[first].matched = true;
                this.cards[second].matched = true;
                this.matchedPairs++;
                this.container.querySelector('#memory-pairs').textContent =
                    `${this.matchedPairs}/${this.totalPairs}`;

                this.flippedCards = [];
                this.locked = false;

                // Update matched visual
                setTimeout(() => {
                    this.updateCardUI(first);
                    this.updateCardUI(second);
                }, 300);

                if (this.matchedPairs === this.totalPairs) {
                    this.endGame();
                }
            } else {
                // No match - flip back
                setTimeout(() => {
                    this.cards[first].flipped = false;
                    this.cards[second].flipped = false;
                    this.updateCardUI(first);
                    this.updateCardUI(second);
                    this.flippedCards = [];
                    this.locked = false;
                }, 1000);
            }
        }
    }

    updateCardUI(index) {
        const card = this.cards[index];
        const el = this.container.querySelectorAll('.memory-card')[index];
        if (!el) return;

        el.className = 'memory-card';
        if (card.flipped || card.matched) el.classList.add('flipped');
        if (card.matched) el.classList.add('matched');
    }

    endGame() {
        clearInterval(this.timerInterval);
        const elapsedSec = Math.floor((Date.now() - this.startTime) / 1000);

        // Score: based on moves and time (fewer = better)
        const moveBonus = Math.max(0, 5000 - (this.moves * 100));
        const timeBonus = Math.max(0, 5000 - (elapsedSec * 50));
        const score = Math.min(moveBonus + timeBonus, 10000);
        const won = true; // Completing the game = win

        setTimeout(() => this.onGameEnd(score, won), 1000);
    }

    destroy() {
        clearInterval(this.timerInterval);
    }
}
