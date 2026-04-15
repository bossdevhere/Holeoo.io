import React from 'react';
import { useGameContext } from '../context/GameContext';

const Home = () => {
    const { playerName, setPlayerName, setGameState } = useGameContext();

    const handleStart = () => {
        if (playerName.trim()) {
            setGameState('PLAYING');
        }
    };

    return (
        <div className="home">
            <h1>HOLEOO.IO</h1>
            <div className="input-container">
                <input 
                    type="text" 
                    className="nickname-input"
                    placeholder="Enter nickname..."
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    maxLength={15}
                />
                <button className="start-btn" onClick={handleStart}>
                    PLAY
                </button>
            </div>
            <div className="glass-panel" style={{ width: '400px', textAlign: 'center' }}>
                <p>Eat everything smaller than you.</p>
                <p>Avoid bombs and bigger holes!</p>
                <p style={{ marginTop: '10px', fontSize: '0.8rem', opacity: 0.6 }}>
                    WASD or Mouse to Move | ESC to Pause
                </p>
            </div>
        </div>
    );
};

export default Home;
