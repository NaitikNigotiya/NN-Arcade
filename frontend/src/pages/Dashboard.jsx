import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import GameCard from '../components/GameCard';
import { getAvatarEmoji } from '../utils/helpers';

export default function Dashboard() {
    const { user, setUser, games, setGames, notifications, setNotifications } = useAuth();
    const { showToast } = useToast();
    const [missions, setMissions] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const m = await api.get('/rewards/missions');
                setMissions(m);
                try {
                    const lb = await api.get('/leaderboard/global');
                    setLeaderboard((lb.entries || []).slice(0, 5));
                } catch (e) {
                    // Ignore lb error
                }
            } catch (err) {
                showToast('Failed to load some dashboard data', 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [showToast]);

    const handleUnlock = async (gameId) => {
        try {
            await api.post(`/games/unlock/${gameId}`);
            showToast('🔓 Game unlocked!', 'success');
            const newGames = await api.get('/games');
            const newProfile = await api.get('/user/profile');
            setGames(newGames);
            setUser(newProfile);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleClaimDaily = async () => {
        try {
            const res = await api.post('/rewards/daily');
            showToast(`🪙 +${res.coinsAwarded} coins! Streak: ${res.loginStreak} days`, 'reward');
            setUser(prev => ({ ...prev, coins: res.totalCoins }));
            setNotifications(prev => ({ ...prev, dailyRewardAvailable: false }));
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    if (loading) return <div className="dashboard"><div className="loading"><div className="spinner"></div></div></div>;

    const xpInCurrentLevel = user.xp % 100;
    const noti = notifications || {};

    return (
        <>
            <Navbar />
            <div className="dashboard">
                <div className="dashboard-header">
                    <h2>Welcome back, {user.username}! 👋</h2>
                </div>
                <div className="dashboard-grid">
                    <div className="dashboard-main">
                        <div className="card">
                            <div className="card-header">
                                <h3>🎮 Game Library</h3>
                                <span className="card-badge badge-cyan">{games.length} Games</span>
                            </div>
                            <div className="games-grid">
                                {games.map(game => (
                                    <GameCard key={game.id} game={game} onUnlock={handleUnlock} />
                                ))}
                            </div>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3>🎯 Daily Missions</h3>
                            </div>
                            <div>
                                {missions.map(m => {
                                    const pct = Math.min((m.progress / m.target) * 100, 100);
                                    const icons = { PLAY_GAMES: '🎮', EARN_SCORE: '🎯', WIN_GAMES: '🏆' };
                                    return (
                                        <div className="mission-item" key={m.id}>
                                            <div className="mission-icon">{icons[m.missionType] || '📋'}</div>
                                            <div className="mission-info">
                                                <h4>{m.description}</h4>
                                                <div className="mission-progress-bar">
                                                    <div className="mission-progress-fill" style={{ width: `${pct}%` }}></div>
                                                </div>
                                            </div>
                                            {m.completed ? (
                                                <div className="mission-complete">✅ Done</div>
                                            ) : (
                                                <div className="mission-reward">🪙 {m.rewardCoins}</div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <div className="dashboard-sidebar">
                        <div className="card profile-card">
                            <div className="profile-avatar">{getAvatarEmoji(user.avatar)}</div>
                            <div className="profile-name">{user.username}</div>
                            <div className="profile-level">Level {user.level} · {user.xp} XP</div>
                            <div className="xp-bar-container">
                                <div className="xp-bar" style={{ width: `${xpInCurrentLevel}%` }}></div>
                            </div>
                            <div className="profile-stats">
                                <div className="stat-item">
                                    <div className="stat-value">{user.coins}</div>
                                    <div className="stat-label">Coins</div>
                                </div>
                                <div className="stat-item">
                                    <div className="stat-value">{user.level}</div>
                                    <div className="stat-label">Level</div>
                                </div>
                                <div className="stat-item">
                                    <div className="stat-value">{user.loginStreak || 0}</div>
                                    <div className="stat-label">Streak</div>
                                </div>
                                <div className="stat-item">
                                    <div className="stat-value">{user.xp}</div>
                                    <div className="stat-label">Total XP</div>
                                </div>
                            </div>
                        </div>
                        <div className="card reward-card">
                            <div className="card-header">
                                <h3>🎁 Daily Reward</h3>
                                {noti.dailyRewardAvailable ? (
                                    <span className="card-badge badge-gold">Available!</span>
                                ) : (
                                    <span className="card-badge badge-cyan">Claimed ✓</span>
                                )}
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '12px' }}>
                                Log in daily to earn bonus coins!
                            </p>
                            <button 
                                className="reward-btn" 
                                disabled={!noti.dailyRewardAvailable}
                                onClick={handleClaimDaily}
                            >
                                {noti.dailyRewardAvailable ? '🪙 Claim +50 Coins' : '✓ Already Claimed'}
                            </button>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3>🏆 Top Players</h3>
                            </div>
                            <div>
                                {leaderboard.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '16px' }}>No players yet. Be the first!</p>
                                ) : (
                                    leaderboard.map((entry, i) => {
                                        const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
                                        return (
                                            <div className="lb-entry" style={{ padding: '10px 14px', marginBottom: '6px' }} key={i}>
                                                <div className={`lb-rank ${rankClass}`}>#{entry.rank}</div>
                                                <div className="lb-info">
                                                    <div className="lb-name">{entry.username}</div>
                                                </div>
                                                <div className="lb-score">🪙 {entry.score}</div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
