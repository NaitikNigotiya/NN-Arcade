import React, { useState } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SpinWheel() {
    const { user, setUser, notifications, setNotifications } = useAuth();
    const { showToast } = useToast();
    const [spinning, setSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [result, setResult] = useState(null);
    const [canSpin, setCanSpin] = useState(notifications?.spinAvailable || false);

    const rewards = [
        { label: '50 Coins', val: 50, color: '#f72585' },
        { label: '10 Coins', val: 10, color: '#4361ee' },
        { label: '100 Coins', val: 100, color: '#7b2ff7' },
        { label: 'Nothing', val: 0, color: '#3f3f3f' },
        { label: '25 Coins', val: 25, color: '#00f5d4' },
        { label: 'Try Again', val: 0, color: '#f8961e' },
        { label: '500 Coins', val: 500, color: '#ffd700' },
        { label: '5 Coins', val: 5, color: '#4cc9f0' }
    ];

    const segmentAngle = 360 / rewards.length;

    const handleSpin = async () => {
        if (!canSpin || spinning) return;
        
        try {
            const res = await api.post('/rewards/spin');
            
            const targetIndex = rewards.findIndex(r => r.val === res.coinsAwarded);
            const finalIndex = targetIndex !== -1 ? targetIndex : 3; 
            
            const extraRotations = 360 * 5;
            const targetRotation = extraRotations + (360 - (finalIndex * segmentAngle)) - (segmentAngle / 2);
            
            setSpinning(true);
            setRotation(prev => prev + targetRotation); 
            
            setTimeout(() => {
                setSpinning(false);
                setCanSpin(false);
                setResult(res.coinsAwarded);
                
                setUser(prev => ({ ...prev, coins: res.totalCoins }));
                setNotifications(prev => ({ ...prev, spinAvailable: false }));
                
                if (res.coinsAwarded > 0) {
                    showToast(`🎉 You won ${res.coinsAwarded} coins!`, 'reward');
                } else {
                    showToast('Better luck next time!', 'error');
                }
            }, 4000); 
            
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    return (
        <>
            <Navbar />
            <div className="spin-page">
                <h2>🎰 Fortune Wheel</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                    Spin the wheel to win free coins!
                </p>

                <div className="wheel-container">
                    <div className="wheel-pointer"></div>
                    <div 
                        className="wheel" 
                        style={{ transform: `rotate(${rotation}deg)` }}
                    >
                        {rewards.map((reward, i) => (
                            <div 
                                key={i} 
                                className="wheel-segment"
                                style={{
                                    transform: `rotate(${i * segmentAngle}deg)`,
                                    backgroundColor: reward.color
                                }}
                            >
                                <span>{reward.label}</span>
                            </div>
                        ))}
                    </div>
                    <div 
                        className="wheel-center" 
                        onClick={handleSpin}
                        style={{
                            cursor: canSpin && !spinning ? 'pointer' : 'not-allowed',
                            opacity: canSpin && !spinning ? 1 : 0.8
                        }}
                    >
                        {canSpin ? 'SPIN' : 'WAIT'}
                    </div>
                </div>

                {!canSpin && !spinning && result !== null && (
                    <div className="spin-result">
                        {result > 0 ? `🎊 You won ${result} coins! 🎊` : '😢 Better luck next time...'}
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                            Next free spin available tomorrow!
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
