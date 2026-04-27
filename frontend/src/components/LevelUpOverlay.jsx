import React, { useEffect } from 'react';

export default function LevelUpOverlay({ level, onClose }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="level-up-overlay" onClick={onClose}>
            <div className="level-up-content">
                <h2>⭐ LEVEL UP!</h2>
                <p>You reached Level {level}! (+50 bonus coins)</p>
            </div>
        </div>
    );
}
