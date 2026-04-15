import React from 'react';
import Leaderboard from './Leaderboard';
import { useGameContext } from '../context/GameContext';

const HUD = () => {
    const { score, killCount, playerName } = useGameContext();

    return (
        <div className="hud">
            <div className="hud-left">
                <div className="stats-panel">
                    <div className="stat-item">PLAYER: <span className="stat-value">{playerName}</span></div>
                    <div className="stat-item">SCORE: <span className="stat-value">{Math.floor(score)}</span></div>
                    <div className="stat-item">KILLS: <span className="stat-value">{killCount}</span></div>
                </div>
            </div>
            
            <div className="hud-right">
                <Leaderboard />
            </div>
        </div>
    );
};

export default HUD;
