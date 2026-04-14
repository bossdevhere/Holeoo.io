import React, { useState, useEffect } from 'react';
import { useGameContext } from '../context/GameContext';
import Leaderboard from './Leaderboard';

const HUD = () => {
    const { score, killCount, playerName, setIsPaused, isPaused } = useGameContext();
    const [warningTime, setWarningTime] = useState(null);

    useEffect(() => {
        const handleWarning = (e) => {
            setWarningTime(e.detail.seconds);
        };
        window.addEventListener('boundaryWarning', handleWarning);
        return () => window.removeEventListener('boundaryWarning', handleWarning);
    }, []);

    return (
        <div className="hud">
            <div className="score-badge">
                <div style={{ fontWeight: 'bold', fontSize: '1rem', borderBottom: '1px solid #444', marginBottom: '5px' }}>{playerName}</div>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <div>
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>SCORE</span>
                        <div style={{ color: 'var(--primary-color)', fontSize: '1rem', fontWeight: 'bold' }}>{Math.floor(score).toLocaleString()}</div>
                    </div>
                    <div>
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>KILLS</span>
                        <div style={{ color: '#f44336', fontSize: '1rem', fontWeight: 'bold' }}>{killCount}</div>
                    </div>
                </div>
            </div>

            {warningTime !== null && warningTime > 0 && (
                <div className="warning-overlay">
                    BOUNDARY SHRINKING IN {warningTime}s
                </div>
            )}

            <div className="timer-badge">
                <button 
                    onClick={() => setIsPaused(true)}
                    style={{
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        color: 'white',
                        borderRadius: '50%',
                        width: '25px',
                        height: '25px',
                        cursor: 'pointer',
                        pointerEvents: 'auto',
                        fontSize: '12px',
                        marginRight: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    II
                </button>
                <div style={{ fontSize: '0.8rem' }}>BATTLE ROYALE</div>
            </div>

            <Leaderboard />
        </div>
    );
};

export default HUD;
