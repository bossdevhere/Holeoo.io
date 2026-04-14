import React, { useEffect } from 'react';
import { useGameContext } from '../context/GameContext';
import { saveScore } from '../services/api';

const GameOver = () => {
    const { score, playerName, setGameState, setScore, bestScore, setBestScore, wins, setWins, leaderboard } = useGameContext();
    // Get death reason from registry if available
    const deathReason = document.getElementById('game-container') ? 
        window.phaserGame?.registry?.get('deathReason') : null;

    const isWinner = deathReason === 'WINNER';

    useEffect(() => {
        const handleSave = async () => {
            if (score > 0 || isWinner) {
                await saveScore(playerName, score);
                
                // Update best score
                if (score > bestScore) {
                    setBestScore(score);
                    localStorage.setItem('bestScore', score);
                }
                
                // Increment wins if winner (Strict check)
                if (isWinner && !localStorage.getItem(`win_recorded_${Date.now()}`)) {
                    const currentWins = parseInt(localStorage.getItem('wins') || 0);
                    const newWins = currentWins + 1;
                    setWins(newWins);
                    localStorage.setItem('wins', newWins);
                    // Prevent double counting
                    localStorage.setItem(`win_recorded_${Date.now()}`, 'true');
                }
            }
        };
        handleSave();
    }, [isWinner]);

    const handleRestart = () => {
        setScore(0);
        setGameState('PLAYING');
    };

    const handleMenu = () => {
        setScore(0);
        setGameState('HOME');
    };

    const isLoss = score === 0 && !isWinner;

    return (
        <div className="game-over-overlay">
            <div className="game-over-content" style={{ border: isWinner ? '2px solid #ffdf00' : '' }}>
                <h2 className="bungee" style={{ color: isWinner ? '#ffdf00' : (deathReason === 'BOMBED' || deathReason === 'BOUNDARY' || isLoss ? '#f44336' : 'var(--accent-color)') }}>
                    {isWinner ? '👑 CHAMPION! 👑' : (deathReason === 'BOMBED' ? 'BLOWN UP!' : (deathReason === 'BOUNDARY' ? 'ELIMINATED!' : (isLoss ? 'YOU LOST!' : 'GAME OVER!')))}
                </h2>
                <div style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    {isWinner ? 'You are the last hole standing!' : (deathReason === 'BOMBED' ? 'Watch out for those bombs!' : (deathReason === 'BOUNDARY' ? 'Stay inside the red boundary!' : (isLoss ? 'Try again to climb the leaderboard!' : `Great job, ${playerName}!`)))}
                </div>
                
                <div className="final-score bungee" style={{ color: isLoss ? '#f44336' : 'var(--accent-color)' }}>
                    {score.toLocaleString()}
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                    <button 
                        className="play-btn" 
                        onClick={handleRestart}
                    >
                        PLAY AGAIN
                    </button>
                    <button 
                        className="play-btn" 
                        style={{ 
                            background: 'linear-gradient(to right, #666, #444)',
                            fontSize: '1rem',
                            padding: '10px'
                        }}
                        onClick={handleMenu}
                    >
                        MAIN MENU
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GameOver;
