import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvatarEmoji } from '../utils/helpers';

export default function Navbar() {
    const { user, notifications } = useAuth();
    const navigate = useNavigate();

    const noti = notifications || {};
    const spinDotClass = noti.spinAvailable ? ' notification-dot' : '';
    // reward dot is usually handled on dashboard

    return (
        <nav className="navbar">
            <div className="nav-brand" onClick={() => navigate('/')}>🎮 NessGames</div>
            <div className="nav-links">
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>🏠 Home</NavLink>
                <NavLink to="/leaderboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>🏆 Ranks</NavLink>
                <NavLink to="/spin" className={({ isActive }) => `nav-link${spinDotClass} ${isActive ? 'active' : ''}`}>🎰 Spin</NavLink>
                <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>👤 Profile</NavLink>
            </div>
            <div className="nav-profile">
                <div className="nav-coins">🪙 <span>{user?.coins || 0}</span></div>
                <div className="nav-avatar" onClick={() => navigate('/profile')}>
                    {getAvatarEmoji(user?.avatar)}
                </div>
            </div>
        </nav>
    );
}
