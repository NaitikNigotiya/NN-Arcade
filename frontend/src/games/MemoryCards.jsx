import React, { useState, useEffect } from 'react';

const EMOJIS = ['🎮', '🚀', '⚡', '🔥', '🎯', '🏆', '💎', '🌟'];

export default function MemoryCards({ onGameEnd }) {
    const [cards, setCards] = useState([]);
    const [flippedIdx, setFlippedIdx] = useState([]);
    const [matchedPairs, setMatchedPairs] = useState(0);
    const [moves, setMoves] = useState(0);
    const [locked, setLocked] = useState(false);
    const [startTime] = useState(Date.now());
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        const pairs = [...EMOJIS, ...EMOJIS];
        for (let i = pairs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
        }
        setCards(pairs.map((e, i) => ({ id: i, emoji: e, flipped: false, matched: false })));
        
        const timer = setInterval(() => {
            setElapsed(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);
        return () => clearInterval(timer);
    }, [startTime]);

    const flipCard = (index) => {
        if (locked || cards[index].flipped || cards[index].matched) return;
        
        const newCards = [...cards];
        newCards[index].flipped = true;
        setCards(newCards);
        
        const newFlipped = [...flippedIdx, index];
        setFlippedIdx(newFlipped);

        if (newFlipped.length === 2) {
            setMoves(m => m + 1);
            setLocked(true);
            const [first, second] = newFlipped;
            if (newCards[first].emoji === newCards[second].emoji) {
                setTimeout(() => {
                    setCards(c => {
                        const nextCards = [...c];
                        nextCards[first].matched = true;
                        nextCards[second].matched = true;
                        return nextCards;
                    });
                    setMatchedPairs(p => {
                        const newPairs = p + 1;
                        if (newPairs === EMOJIS.length) {
                            endGame(moves + 1);
                        }
                        return newPairs;
                    });
                    setFlippedIdx([]);
                    setLocked(false);
                }, 300);
            } else {
                setTimeout(() => {
                    setCards(c => {
                        const nextCards = [...c];
                        nextCards[first].flipped = false;
                        nextCards[second].flipped = false;
                        return nextCards;
                    });
                    setFlippedIdx([]);
                    setLocked(false);
                }, 1000);
            }
        }
    };

    const endGame = (finalMoves) => {
        const elapsedSec = Math.floor((Date.now() - startTime) / 1000);
        const moveBonus = Math.max(0, 5000 - (finalMoves * 100));
        const timeBonus = Math.max(0, 5000 - (elapsedSec * 50));
        const score = Math.min(moveBonus + timeBonus, 10000);
        setTimeout(() => onGameEnd(score, true), 1000);
    };

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60).toString().padStart(2, '0');
        const s = (secs % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    return (
        <div className="memory-container">
            <div className="memory-stats">
                <span>🃏 Pairs: <strong>{matchedPairs}/{EMOJIS.length}</strong></span>
                <span>📊 Moves: <strong>{moves}</strong></span>
                <span>⏱️ Time: <strong>{formatTime(elapsed)}</strong></span>
            </div>
            <div className="memory-grid">
                {cards.map((card, i) => (
                    <div 
                        key={card.id}
                        className={`memory-card ${card.flipped || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
                        onClick={() => flipCard(i)}
                    >
                        <div className="memory-card-inner">
                            <div className="memory-card-front">?</div>
                            <div className="memory-card-back">{card.emoji}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
