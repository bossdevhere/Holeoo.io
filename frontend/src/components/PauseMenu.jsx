import React from 'react';
import { useGameContext } from '../context/GameContext';

const PauseMenu = () => {
    const { setIsPaused, setGameState, setScore } = useGameContext();

    const handleResume = () => {
        setIsPaused(false);
    };

    const handleQuit = () => {
        setIsPaused(false);
        setScore(0);
        setGameState('HOME');
    };

    return (
        <div className="game-over-overlay" style={{ zIndex: 2000 }}>
            <div className="game-over-content" style={{ border: '2px solid var(--primary-color)', boxShadow: '0 0 30px rgba(76, 175, 80, 0.3)' }}>
                <h2 className="bungee" style={{ color: 'var(--primary-color)' }}>PAUSED</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '20px' }}>
                    <button 
                        className="play-btn" 
                        onClick={handleResume}
                    >
                        RESUME
                    </button>
                    <button 
                        className="play-btn" 
                        style={{ background: 'linear-gradient(to right, #666, #444)' }}
                        onClick={handleQuit}
                    >
                        QUIT TO MENU
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PauseMenu;
