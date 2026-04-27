import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getGameEmoji } from '../utils/helpers';

export default function GameCard({ game, onUnlock }) {
    const navigate = useNavigate();
    const emoji = getGameEmoji(game.slug);

    const handleClick = () => {
        if (game.isLocked && !game.isUnlocked) {
            if (window.confirm(`Unlock ${game.name} for ${game.unlockCost} coins?`)) {
                onUnlock(game.id);
            }
        } else {
            navigate(`/game/${game.slug}`, { state: { game } });
        }
    };

    return (
        <div className="game-card" onClick={handleClick}>
            <div className={`game-card-thumb ${game.slug}`}>
                {emoji}
                {game.isLocked && !game.isUnlocked && (
                    <div className="game-locked-overlay">
                        <div className="lock-icon">🔒</div>
                        <div className="lock-text">{game.unlockCost} coins or Lvl {game.unlockLevel}</div>
                    </div>
                )}
            </div>
            <div className="game-card-info">
                <h4>{game.name}</h4>
                <p>{game.description}</p>
            </div>
        </div>
    );
}
