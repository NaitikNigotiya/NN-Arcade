import React, { useState } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
    const { user, setUser, logout } = useAuth();
    const { showToast } = useToast();
    const [editing, setEditing] = useState(false);
    const [newUsername, setNewUsername] = useState(user?.username || '');

    const avatars = [
        'avatar_01', 'avatar_02', 'avatar_03', 'avatar_04', 'avatar_05',
        'avatar_06', 'avatar_07', 'avatar_08', 'avatar_09', 'avatar_10'
    ];
    
    const getEmoji = (a) => {
        const m = {
            avatar_01: '🎮', avatar_02: '🚀', avatar_03: '⚡',
            avatar_04: '🔥', avatar_05: '🎯', avatar_06: '🏆',
            avatar_07: '💎', avatar_08: '🌟', avatar_09: '🎪',
            avatar_10: '🦊'
        };
        return m[a] || '🎮';
    };

    const handleUpdate = async (updateData) => {
        try {
            const res = await api.put('/user/profile', updateData);
            setUser(res);
            showToast('Profile updated!', 'success');
            setEditing(false);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const saveUsername = () => {
        if (newUsername.trim() && newUsername !== user.username) {
            handleUpdate({ username: newUsername });
        } else {
            setEditing(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="profile-page">
                <div className="card">
                    <div className="card-header">
                        <h3>👤 Player Profile</h3>
                        <button className="btn btn-secondary" onClick={logout} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                            🚪 Logout
                        </button>
                    </div>

                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <div className="profile-avatar" style={{ margin: '0 auto 16px', width: '100px', height: '100px', fontSize: '3rem' }}>
                            {getEmoji(user.avatar)}
                        </div>
                        
                        {editing ? (
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                <input 
                                    type="text" 
                                    value={newUsername} 
                                    onChange={e => setNewUsername(e.target.value)}
                                    style={{ padding: '8px', borderRadius: '4px', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', color: 'white' }}
                                />
                                <button className="btn btn-primary" style={{ padding: '8px 16px', width: 'auto', marginTop: 0 }} onClick={saveUsername}>Save</button>
                                <button className="btn btn-secondary" style={{ padding: '8px 16px' }} onClick={() => setEditing(false)}>Cancel</button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                                <h2 style={{ fontSize: '2rem' }}>{user.username}</h2>
                                <button className="btn btn-secondary" style={{ padding: '4px 8px' }} onClick={() => setEditing(true)}>✏️</button>
                            </div>
                        )}
                        
                        <div className="profile-level" style={{ fontSize: '1.1rem', marginTop: '8px' }}>
                            Level {user.level} · {user.xp} XP
                        </div>
                    </div>

                    <div className="profile-stats" style={{ marginBottom: '32px' }}>
                        <div className="stat-item">
                            <div className="stat-value">{user.gamesPlayed}</div>
                            <div className="stat-label">Games Played</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{user.gamesWon}</div>
                            <div className="stat-label">Games Won</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{user.coins}</div>
                            <div className="stat-label">Total Coins</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{user.loginStreak}</div>
                            <div className="stat-label">Login Streak</div>
                        </div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '24px' }}>
                        <h4>Choose Avatar</h4>
                        <div className="avatar-grid">
                            {avatars.map(a => (
                                <div 
                                    key={a}
                                    className={`avatar-option ${user.avatar === a ? 'selected' : ''}`}
                                    onClick={() => handleUpdate({ avatar: a })}
                                >
                                    {getEmoji(a)}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
