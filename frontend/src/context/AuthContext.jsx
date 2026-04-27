import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [games, setGames] = useState([]);
    const [notifications, setNotifications] = useState({});
    const [loading, setLoading] = useState(true);

    const loadUserData = async () => {
        try {
            const profile = await api.get('/user/profile');
            const notifs = await api.get('/user/notifications');
            const gamesList = await api.get('/games');
            
            setUser(profile);
            setNotifications(notifs);
            setGames(gamesList);
            return true;
        } catch (e) {
            if (e.message === 'SESSION_EXPIRED' || e.status === 401) {
                logout();
            }
            return false;
        }
    };

    useEffect(() => {
        if (api.token) {
            loadUserData().finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = (token, username, userId) => {
        api.setToken(token);
        localStorage.setItem('username', username);
        localStorage.setItem('userId', userId);
        return loadUserData();
    };

    const logout = () => {
        api.clearToken();
        setUser(null);
        setGames([]);
        setNotifications({});
    };

    const value = {
        user, setUser,
        games, setGames,
        notifications, setNotifications,
        loading,
        login,
        logout,
        loadUserData
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
