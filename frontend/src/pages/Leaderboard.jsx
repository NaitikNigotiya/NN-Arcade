import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import { getAvatarEmoji } from '../utils/helpers';
import { useToast } from '../context/ToastContext';

export default function Leaderboard() {
    const [tab, setTab] = useState('global');
    const [games, setGames] = useState([]);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    useEffect(() => {
        const fetchGames = async () => {
            try {
                const g = await api.get('/games');
                setGames(g);
            } catch (err) {
                showToast('Failed to load games', 'error');
            }
        };
        fetchGames();
    }, [showToast]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setLoading(true);
            try {
                const url = tab === 'global' ? '/leaderboard/global' : `/leaderboard/game/${tab}`;
                const data = await api.get(url);
                setEntries(data.entries || []);
            } catch (err) {
                showToast('Failed to load leaderboard', 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, [tab, showToast]);

    return (
        <>
            <Navbar />
            <div className="leaderboard-page">
                <div className="dashboard-header">
                    <h2>🏆 Hall of Fame</h2>
                </div>
                
                <div className="leaderboard-tabs">
                    <button 
                        className={`leaderboard-tab ${tab === 'global' ? 'active' : ''}`}
                        onClick={() => setTab('global')}
                    >
                        🌍 Global Ranking
                    </button>
                    {games.map(game => (
                        <button 
                            key={game.id}
                            className={`leaderboard-tab ${tab === game.id ? 'active' : ''}`}
                            onClick={() => setTab(game.id)}
                        >
                            {game.name}
                        </button>
                    ))}
                </div>

                <div className="card">
                    {loading ? (
                        <div className="loading"><div className="spinner"></div></div>
                    ) : entries.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            No scores recorded yet. Time to set a record!
                        </div>
                    ) : (
                        <div className="leaderboard-list">
                            {entries.map((entry, i) => {
                                const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
                                return (
                                    <div className="lb-entry" key={i}>
                                        <div className={`lb-rank ${rankClass}`}>#{entry.rank}</div>
                                        <div className="lb-avatar">{getAvatarEmoji(entry.avatar)}</div>
                                        <div className="lb-info">
                                            <div className="lb-name">{entry.username}</div>
                                            {tab === 'global' && <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>Lvl {entry.level}</div>}
                                        </div>
                                        <div className="lb-score">🪙 {entry.score}</div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
