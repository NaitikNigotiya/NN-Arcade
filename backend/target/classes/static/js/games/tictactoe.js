// Tic Tac Toe Game
export class TicTacToe {
    constructor(container, onGameEnd) {
        this.container = container;
        this.onGameEnd = onGameEnd;
        this.board = Array(9).fill(null);
        this.playerTurn = true; // true = X (player), false = O (AI)
        this.gameOver = false;
        this.render();
    }

    render() {
        this.container.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%">
                <div class="ttt-status" id="ttt-status">Your turn! (X)</div>
                <div class="ttt-board" id="ttt-board"></div>
                <div class="ttt-controls">
                    <button class="btn btn-secondary" id="ttt-restart">🔄 Restart</button>
                </div>
            </div>
        `;

        const board = this.container.querySelector('#ttt-board');
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.className = 'ttt-cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.handleClick(i));
            board.appendChild(cell);
        }

        this.container.querySelector('#ttt-restart').addEventListener('click', () => {
            this.board = Array(9).fill(null);
            this.playerTurn = true;
            this.gameOver = false;
            this.render();
        });
    }

    handleClick(index) {
        if (this.gameOver || !this.playerTurn || this.board[index]) return;

        this.board[index] = 'X';
        this.updateUI();

        const winner = this.checkWinner();
        if (winner) {
            this.endGame(winner);
            return;
        }

        if (!this.board.includes(null)) {
            this.endGame('draw');
            return;
        }

        // AI turn
        this.playerTurn = false;
        this.updateStatus('AI thinking...');

        setTimeout(() => {
            const move = this.aiMove();
            this.board[move] = 'O';
            this.updateUI();

            const w = this.checkWinner();
            if (w) {
                this.endGame(w);
                return;
            }

            if (!this.board.includes(null)) {
                this.endGame('draw');
                return;
            }

            this.playerTurn = true;
            this.updateStatus('Your turn! (X)');
        }, 500);
    }

    aiMove() {
        // Simple AI: try to win, then block, then take center, then random
        const lines = [
            [0,1,2],[3,4,5],[6,7,8],
            [0,3,6],[1,4,7],[2,5,8],
            [0,4,8],[2,4,6]
        ];

        // Try to win
        for (const line of lines) {
            const [a,b,c] = line;
            const vals = [this.board[a], this.board[b], this.board[c]];
            if (vals.filter(v => v === 'O').length === 2 && vals.includes(null)) {
                return line[vals.indexOf(null)];
            }
        }

        // Block player
        for (const line of lines) {
            const [a,b,c] = line;
            const vals = [this.board[a], this.board[b], this.board[c]];
            if (vals.filter(v => v === 'X').length === 2 && vals.includes(null)) {
                return line[vals.indexOf(null)];
            }
        }

        // Take center
        if (!this.board[4]) return 4;

        // Random corner
        const corners = [0,2,6,8].filter(i => !this.board[i]);
        if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

        // Any empty
        const empty = this.board.map((v,i) => v === null ? i : -1).filter(i => i >= 0);
        return empty[Math.floor(Math.random() * empty.length)];
    }

    checkWinner() {
        const lines = [
            [0,1,2],[3,4,5],[6,7,8],
            [0,3,6],[1,4,7],[2,5,8],
            [0,4,8],[2,4,6]
        ];
        for (const [a,b,c] of lines) {
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                return this.board[a];
            }
        }
        return null;
    }

    updateUI() {
        const cells = this.container.querySelectorAll('.ttt-cell');
        cells.forEach((cell, i) => {
            cell.textContent = this.board[i] || '';
            cell.className = 'ttt-cell';
            if (this.board[i]) {
                cell.classList.add(this.board[i].toLowerCase());
                cell.classList.add('taken');
            }
        });
    }

    updateStatus(text) {
        const el = this.container.querySelector('#ttt-status');
        if (el) el.textContent = text;
    }

    endGame(result) {
        this.gameOver = true;
        let score, won;

        if (result === 'X') {
            this.updateStatus('🎉 You Win!');
            score = 100;
            won = true;
        } else if (result === 'O') {
            this.updateStatus('😅 AI Wins!');
            score = 10;
            won = false;
        } else {
            this.updateStatus('🤝 Draw!');
            score = 50;
            won = false;
        }

        setTimeout(() => this.onGameEnd(score, won), 1500);
    }
}
