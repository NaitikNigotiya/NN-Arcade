import React, { useState, useEffect, useRef } from 'react';

export default function Snake({ onGameEnd }) {
    const canvasRef = useRef(null);
    const [score, setScore] = useState(0);
    const [highScore] = useState(0);
    const [started, setStarted] = useState(false);
    
    const state = useRef({
        gridSize: 20,
        cellSize: 20,
        snake: [{ x: 10, y: 10 }],
        food: { x: 5, y: 5 },
        direction: { x: 1, y: 0 },
        nextDirection: { x: 1, y: 0 },
        score: 0,
        gameOver: false,
        speed: 150,
        intervalId: null
    });

    const spawnFood = () => {
        let pos;
        const s = state.current;
        do {
            pos = {
                x: Math.floor(Math.random() * s.gridSize),
                y: Math.floor(Math.random() * s.gridSize)
            };
        } while (s.snake.some(seg => seg.x === pos.x && seg.y === pos.y));
        s.food = pos;
    };

    const endGame = () => {
        const s = state.current;
        s.gameOver = true;
        clearInterval(s.intervalId);
        
        const won = s.score >= 50;
        const clampedScore = Math.min(s.score, 5000);
        setTimeout(() => onGameEnd(clampedScore, won), 500);
    };

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const s = state.current;
        const cs = s.cellSize;
        const size = s.gridSize * cs;

        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, size, size);

        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= s.gridSize; i++) {
            ctx.beginPath(); ctx.moveTo(i * cs, 0); ctx.lineTo(i * cs, size); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i * cs); ctx.lineTo(size, i * cs); ctx.stroke();
        }

        s.snake.forEach((seg, i) => {
            const gradient = ctx.createLinearGradient(seg.x * cs, seg.y * cs, (seg.x + 1) * cs, (seg.y + 1) * cs);
            if (i === 0) {
                gradient.addColorStop(0, '#00f5d4');
                gradient.addColorStop(1, '#4361ee');
            } else {
                const alpha = 1 - (i / s.snake.length) * 0.5;
                gradient.addColorStop(0, `rgba(0, 245, 212, ${alpha})`);
                gradient.addColorStop(1, `rgba(67, 97, 238, ${alpha})`);
            }
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(seg.x * cs + 1, seg.y * cs + 1, cs - 2, cs - 2, 4);
            ctx.fill();
        });

        if (s.food) {
            ctx.fillStyle = '#f72585';
            ctx.shadowColor = '#f72585';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(s.food.x * cs + cs / 2, s.food.y * cs + cs / 2, cs / 2 - 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    };

    const update = () => {
        const s = state.current;
        if (s.gameOver) return;

        s.direction = { ...s.nextDirection };
        const head = { x: s.snake[0].x + s.direction.x, y: s.snake[0].y + s.direction.y };

        if (head.x < 0 || head.x >= s.gridSize || head.y < 0 || head.y >= s.gridSize) return endGame();
        if (s.snake.some(seg => seg.x === head.x && seg.y === head.y)) return endGame();

        s.snake.unshift(head);

        if (head.x === s.food.x && head.y === s.food.y) {
            s.score += 10;
            setScore(s.score);
            spawnFood();
            if (s.speed > 80) {
                s.speed -= 2;
                clearInterval(s.intervalId);
                s.intervalId = setInterval(update, s.speed);
            }
        } else {
            s.snake.pop();
        }
        draw();
    };

    const startGame = () => {
        if (started) return;
        setStarted(true);
        state.current.intervalId = setInterval(update, state.current.speed);
    };

    useEffect(() => {
        spawnFood();
        draw();

        const handleKey = (e) => {
            const map = {
                ArrowUp: {x:0, y:-1}, ArrowDown: {x:0, y:1}, ArrowLeft: {x:-1, y:0}, ArrowRight: {x:1, y:0},
                w: {x:0, y:-1}, s: {x:0, y:1}, a: {x:-1, y:0}, d: {x:1, y:0}
            };
            const dir = map[e.key];
            if (!dir) return;
            
            if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }

            const s = state.current;
            if (!(dir.x === -s.direction.x && dir.y === -s.direction.y)) {
                s.nextDirection = dir;
            }
            if (!state.current.intervalId) startGame();
        };

        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('keydown', handleKey);
            clearInterval(state.current.intervalId);
        };
    }, []); 

    const handleMobileControl = (dirStr) => {
        const map = {
            up: {x:0, y:-1}, down: {x:0, y:1}, left: {x:-1, y:0}, right: {x:1, y:0}
        };
        const dir = map[dirStr];
        const s = state.current;
        if (!(dir.x === -s.direction.x && dir.y === -s.direction.y)) {
            s.nextDirection = dir;
        }
        if (!state.current.intervalId) startGame();
    };

    const canvasSize = 400;

    return (
        <div className="snake-container">
            <div className="snake-score-bar">
                <span>🍎 Score: <strong>{score}</strong></span>
                <span>🏆 Best: <strong>{highScore}</strong></span>
            </div>
            <canvas 
                ref={canvasRef} 
                className="snake-canvas"
                width={canvasSize} 
                height={canvasSize}
            />
            {!started && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    Press arrow keys or WASD to start
                </p>
            )}
            <div className="snake-controls">
                <div></div>
                <button className="snake-btn" onClick={() => handleMobileControl('up')}>▲</button>
                <div></div>
                <button className="snake-btn" onClick={() => handleMobileControl('left')}>◄</button>
                <button className="snake-btn" onClick={() => handleMobileControl('down')}>▼</button>
                <button className="snake-btn" onClick={() => handleMobileControl('right')}>►</button>
            </div>
        </div>
    );
}
