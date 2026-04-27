import React, { useState, useEffect } from 'react';

export default function TicTacToe({ onGameEnd }) {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [playerTurn, setPlayerTurn] = useState(true);
    const [gameOver, setGameOver] = useState(false);
    const [status, setStatus] = useState('Your turn! (X)');

    const checkWinner = (b) => {
        const lines = [
            [0,1,2],[3,4,5],[6,7,8],
            [0,3,6],[1,4,7],[2,5,8],
            [0,4,8],[2,4,6]
        ];
        for (const [a,b_idx,c] of lines) {
            if (b[a] && b[a] === b[b_idx] && b[a] === b[c]) return b[a];
        }
        return null;
    };

    const endGame = (result) => {
        setGameOver(true);
        let score, won;
        if (result === 'X') {
            setStatus('🎉 You Win!');
            score = 100; won = true;
        } else if (result === 'O') {
            setStatus('😅 AI Wins!');
            score = 10; won = false;
        } else {
            setStatus('🤝 Draw!');
            score = 50; won = false;
        }
        setTimeout(() => onGameEnd(score, won), 1500);
    };

    const aiMove = (b) => {
        const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (const line of lines) {
            const vals = line.map(i => b[i]);
            if (vals.filter(v => v === 'O').length === 2 && vals.includes(null)) return line[vals.indexOf(null)];
        }
        for (const line of lines) {
            const vals = line.map(i => b[i]);
            if (vals.filter(v => v === 'X').length === 2 && vals.includes(null)) return line[vals.indexOf(null)];
        }
        if (!b[4]) return 4;
        const corners = [0,2,6,8].filter(i => !b[i]);
        if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
        const empty = b.map((v,i) => v === null ? i : -1).filter(i => i >= 0);
        return empty[Math.floor(Math.random() * empty.length)];
    };

    const handleClick = (index) => {
        if (gameOver || !playerTurn || board[index]) return;

        const newBoard = [...board];
        newBoard[index] = 'X';
        setBoard(newBoard);

        let w = checkWinner(newBoard);
        if (w) return endGame(w);
        if (!newBoard.includes(null)) return endGame('draw');

        setPlayerTurn(false);
        setStatus('AI thinking...');
    };

    useEffect(() => {
        if (!playerTurn && !gameOver) {
            const timer = setTimeout(() => {
                const move = aiMove(board);
                const newBoard = [...board];
                newBoard[move] = 'O';
                setBoard(newBoard);
                
                const w = checkWinner(newBoard);
                if (w) return endGame(w);
                if (!newBoard.includes(null)) return endGame('draw');

                setPlayerTurn(true);
                setStatus('Your turn! (X)');
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [playerTurn, gameOver, board]);

    const handleRestart = () => {
        setBoard(Array(9).fill(null));
        setPlayerTurn(true);
        setGameOver(false);
        setStatus('Your turn! (X)');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '100%' }}>
            <div className="ttt-status">{status}</div>
            <div className="ttt-board">
                {board.map((cell, i) => (
                    <div 
                        key={i} 
                        className={`ttt-cell ${cell ? cell.toLowerCase() : ''} ${cell ? 'taken' : ''}`}
                        onClick={() => handleClick(i)}
                    >
                        {cell}
                    </div>
                ))}
            </div>
            <div className="ttt-controls">
                <button className="btn btn-secondary" onClick={handleRestart}>🔄 Restart</button>
            </div>
        </div>
    );
}
