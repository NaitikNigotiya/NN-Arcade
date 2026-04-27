import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [tab, setTab] = useState('email');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        try {
            const email = e.target.email.value;
            const password = e.target.password.value;
            const res = await api.post('/auth/login', { email, password });
            await login(res.token, res.username, res.userId);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Invalid credentials');
        }
    };

    const handlePhoneSubmit = async (e) => {
        e.preventDefault();
        try {
            const phone = e.target.phone.value;
            const otp = e.target.otp.value;
            const res = await api.post('/auth/login/phone', { phone, otp });
            await login(res.token, res.username, res.userId);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Invalid OTP or phone number');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-logo">
                    <h1>🎮 NessGames</h1>
                    <p>Your Mini Games Arcade Hub</p>
                </div>
                <div className="auth-tabs">
                    <button className={`auth-tab ${tab === 'email' ? 'active' : ''}`} onClick={() => setTab('email')}>📧 Email</button>
                    <button className={`auth-tab ${tab === 'phone' ? 'active' : ''}`} onClick={() => setTab('phone')}>📱 Phone</button>
                </div>
                {error && <div className="auth-error">{error}</div>}
                
                {tab === 'email' ? (
                    <form onSubmit={handleEmailSubmit}>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" name="email" placeholder="you@example.com" required />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input type="password" name="password" placeholder="••••••••" required />
                        </div>
                        <button type="submit" className="btn btn-primary">Sign In</button>
                    </form>
                ) : (
                    <form onSubmit={handlePhoneSubmit}>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input type="tel" name="phone" placeholder="+1234567890" required />
                        </div>
                        <div className="form-group">
                            <label>OTP Code</label>
                            <input type="text" name="otp" placeholder="123456 (any 6 digits)" required maxLength="6" />
                        </div>
                        <button type="submit" className="btn btn-primary">Verify & Sign In</button>
                    </form>
                )}
                
                <div className="auth-switch">
                    Don't have an account? <Link to="/signup">Sign Up</Link>
                </div>
            </div>
        </div>
    );
}
