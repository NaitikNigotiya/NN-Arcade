// Snake Game
export class SnakeGame {
    constructor(container, onGameEnd) {
        this.container = container;
        this.onGameEnd = onGameEnd;
        this.gridSize = 20;
        this.cellSize = 20;
        this.canvasSize = this.gridSize * this.cellSize;
        this.snake = [{ x: 10, y: 10 }];
        this.food = null;
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.score = 0;
        this.highScore = 0;
        this.gameOver = false;
        this.speed = 150;
        this.intervalId = null;
        this.started = false;
        this.render();
    }

    render() {
        this.container.innerHTML = `
            <div class="snake-container">
                <div class="snake-score-bar">
                    <span>🍎 Score: <strong id="snake-score">0</strong></span>
                    <span>🏆 Best: <strong id="snake-high">0</strong></span>
                </div>
                <canvas id="snake-canvas" class="snake-canvas"
                    width="${this.canvasSize}" height="${this.canvasSize}"></canvas>
                <p style="color:var(--text-muted); font-size:0.8rem" id="snake-hint">
                    Press arrow keys or WASD to start
                </p>
                <div class="snake-controls" id="snake-mobile-controls">
                    <div></div>
                    <button class="snake-btn" data-dir="up">▲</button>
                    <div></div>
                    <button class="snake-btn" data-dir="left">◄</button>
                    <button class="snake-btn" data-dir="down">▼</button>
                    <button class="snake-btn" data-dir="right">►</button>
                </div>
            </div>
        `;

        this.canvas = this.container.querySelector('#snake-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.spawnFood();
        this.draw();

        // Keyboard controls
        this.keyHandler = (e) => this.handleKey(e);
        document.addEventListener('keydown', this.keyHandler);

        // Mobile controls
        this.container.querySelectorAll('.snake-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const dirs = {
                    up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
                    left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
                };
                const d = dirs[btn.dataset.dir];
                if (d && !(d.x === -this.direction.x && d.y === -this.direction.y)) {
                    this.nextDirection = d;
                    if (!this.started) this.start();
                }
            });
        });
    }

    handleKey(e) {
        const keyMap = {
            ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
            ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
            w: { x: 0, y: -1 }, s: { x: 0, y: 1 },
            a: { x: -1, y: 0 }, d: { x: 1, y: 0 },
            W: { x: 0, y: -1 }, S: { x: 0, y: 1 },
            A: { x: -1, y: 0 }, D: { x: 1, y: 0 }
        };

        const dir = keyMap[e.key];
        if (!dir) return;
        e.preventDefault();

        // Prevent 180 turn
        if (!(dir.x === -this.direction.x && dir.y === -this.direction.y)) {
            this.nextDirection = dir;
        }

        if (!this.started) this.start();
    }

    start() {
        this.started = true;
        const hint = this.container.querySelector('#snake-hint');
        if (hint) hint.style.display = 'none';
        this.intervalId = setInterval(() => this.update(), this.speed);
    }

    spawnFood() {
        let pos;
        do {
            pos = {
                x: Math.floor(Math.random() * this.gridSize),
                y: Math.floor(Math.random() * this.gridSize)
            };
        } while (this.snake.some(s => s.x === pos.x && s.y === pos.y));
        this.food = pos;
    }

    update() {
        if (this.gameOver) return;

        this.direction = { ...this.nextDirection };
        const head = {
            x: this.snake[0].x + this.direction.x,
            y: this.snake[0].y + this.direction.y
        };

        // Wall collision
        if (head.x < 0 || head.x >= this.gridSize || head.y < 0 || head.y >= this.gridSize) {
            this.endGame();
            return;
        }

        // Self collision
        if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
            this.endGame();
            return;
        }

        this.snake.unshift(head);

        // Eat food
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.container.querySelector('#snake-score').textContent = this.score;
            this.spawnFood();

            // Speed up gradually
            if (this.speed > 80) {
                this.speed -= 2;
                clearInterval(this.intervalId);
                this.intervalId = setInterval(() => this.update(), this.speed);
            }
        } else {
            this.snake.pop();
        }

        this.draw();
    }

    draw() {
        const ctx = this.ctx;
        const cs = this.cellSize;

        // Clear
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, this.canvasSize, this.canvasSize);

        // Grid lines (subtle)
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= this.gridSize; i++) {
            ctx.beginPath();
            ctx.moveTo(i * cs, 0);
            ctx.lineTo(i * cs, this.canvasSize);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * cs);
            ctx.lineTo(this.canvasSize, i * cs);
            ctx.stroke();
        }

        // Snake
        this.snake.forEach((seg, i) => {
            const gradient = ctx.createLinearGradient(seg.x * cs, seg.y * cs, (seg.x + 1) * cs, (seg.y + 1) * cs);
            if (i === 0) {
                gradient.addColorStop(0, '#00f5d4');
                gradient.addColorStop(1, '#4361ee');
            } else {
                const alpha = 1 - (i / this.snake.length) * 0.5;
                gradient.addColorStop(0, `rgba(0, 245, 212, ${alpha})`);
                gradient.addColorStop(1, `rgba(67, 97, 238, ${alpha})`);
            }
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(seg.x * cs + 1, seg.y * cs + 1, cs - 2, cs - 2, 4);
            ctx.fill();
        });

        // Food
        if (this.food) {
            ctx.fillStyle = '#f72585';
            ctx.shadowColor = '#f72585';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(this.food.x * cs + cs / 2, this.food.y * cs + cs / 2, cs / 2 - 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    endGame() {
        this.gameOver = true;
        clearInterval(this.intervalId);
        document.removeEventListener('keydown', this.keyHandler);

        const won = this.score >= 50;
        const clampedScore = Math.min(this.score, 5000);
        setTimeout(() => this.onGameEnd(clampedScore, won), 500);
    }

    destroy() {
        clearInterval(this.intervalId);
        document.removeEventListener('keydown', this.keyHandler);
    }
}
