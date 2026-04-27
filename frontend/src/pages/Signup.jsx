import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/signup', {
                username: e.target.username.value,
                email: e.target.email.value,
                password: e.target.password.value,
                phone: e.target.phone.value || null
            });
            await login(res.token, res.username, res.userId);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Signup failed');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-logo">
                    <h1>🎮 NessGames</h1>
                    <p>Create your arcade account</p>
                </div>
                {error && <div className="auth-error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input type="text" name="username" placeholder="CoolGamer42" required minLength="3" maxLength="30" />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" name="email" placeholder="you@example.com" required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" name="password" placeholder="••••••••" required minLength="6" />
                    </div>
                    <div className="form-group">
                        <label>Phone (optional)</label>
                        <input type="tel" name="phone" placeholder="+1234567890" />
                    </div>
                    <button type="submit" className="btn btn-primary">Create Account</button>
                </form>
                <div className="auth-switch">
                    Already have an account? <Link to="/login">Sign In</Link>
                </div>
            </div>
        </div>
    );
}
