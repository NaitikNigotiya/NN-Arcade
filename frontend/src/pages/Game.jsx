import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LevelUpOverlay from '../components/LevelUpOverlay';
import TicTacToe from '../games/TicTacToe';
import Snake from '../games/Snake';
import MemoryCards from '../games/MemoryCards';

export default function Game() {
    const { slug } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { loadUserData } = useAuth();
    const { showToast } = useToast();
    
    const [game, setGame] = useState(location.state?.game || null);
    const [sessionId, setSessionId] = useState(null);
    const [gameOver, setGameOver] = useState(false);
    const [result, setResult] = useState(null);
    const [levelUpData, setLevelUpData] = useState(null);
    const [loading, setLoading] = useState(true);

    const gameContainerRef = useRef(null);

    useEffect(() => {
        const initGame = async () => {
            try {
                let currentGame = game;
                if (!currentGame) {
                    const games = await api.get('/games');
                    currentGame = games.find(g => g.slug === slug);
                    if (!currentGame) throw new Error('Game not found');
                    if (currentGame.isLocked && !currentGame.isUnlocked) {
                        throw new Error('Game is locked');
                    }
                    setGame(currentGame);
                }

                const res = await api.post(`/games/${currentGame.id}/session/start`);
                setSessionId(res.sessionId);
                setLoading(false);
            } catch (err) {
                showToast(err.message, 'error');
                navigate('/');
            }
        };
        initGame();
    }, [slug, game, navigate, showToast]);

    const handleGameEnd = async (score, won) => {
        if (gameOver) return;
        setGameOver(true);
        
        try {
            const resultData = await api.post('/games/session/end', {
                sessionId,
                score,
                won
            });
            
            setResult(resultData);
            
            if (resultData.levelUp) {
                setLevelUpData({ level: resultData.newLevel });
            }
            
            loadUserData();
        } catch (err) {
            showToast('Failed to save score: ' + err.message, 'error');
        }
    };

    const handleLevelUpClose = () => {
        setLevelUpData(null);
    };

    if (loading) return <div className="game-page"><div className="loading"><div className="spinner"></div></div></div>;

    return (
        <div className="game-page">
            <div className="game-page-header">
                <h2>{game?.name}</h2>
                <button className="back-btn" onClick={() => navigate('/')}>
                    ◀ Back to Arcade
                </button>
            </div>
            
            <div className="game-canvas-container" ref={gameContainerRef}>
                {!gameOver && (
                    <>
                        {slug === 'tic-tac-toe' && <TicTacToe onGameEnd={handleGameEnd} />}
                        {slug === 'snake' && <Snake onGameEnd={handleGameEnd} />}
                        {slug === 'memory-cards' && <MemoryCards onGameEnd={handleGameEnd} />}
                        
                        {!['tic-tac-toe', 'snake', 'memory-cards'].includes(slug) && (
                            <div className="coming-soon">
                                <div className="icon">🚧</div>
                                <h3>Coming Soon</h3>
                                <p>This game is currently in development. Check back later!</p>
                            </div>
                        )}
                    </>
                )}

                {gameOver && result && (
                    <div className="game-over-overlay">
                        <h3>{result.won ? '🎉 VICTORY!' : 'GAME OVER'}</h3>
                        <div className="game-score-display">Score: {result.score}</div>
                        <div className="game-rewards-display">
                            <span>🪙 +{result.coinsEarned} Coins</span>
                            <span>⭐ +{result.xpEarned} XP</span>
                        </div>
                        {result.isHighScore && (
                            <div style={{ color: 'var(--accent-gold)', fontWeight: 'bold', marginTop: '10px' }}>
                                🏆 NEW HIGH SCORE!
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                            <button className="btn btn-primary" onClick={() => window.location.reload()}>
                                Play Again
                            </button>
                            <button className="btn btn-secondary" onClick={() => navigate('/')}>
                                Exit
                            </button>
                        </div>
                    </div>
                )}
            </div>
            
            {levelUpData && (
                <LevelUpOverlay level={levelUpData.level} onClose={handleLevelUpClose} />
            )}
        </div>
    );
}
