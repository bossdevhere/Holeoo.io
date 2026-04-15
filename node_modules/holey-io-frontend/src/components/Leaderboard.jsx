import React from 'react';
import { useGameContext } from '../context/GameContext';

const Leaderboard = () => {
    const { leaderboard, playerName } = useGameContext();

    return (
        <div className="leaderboard">
            <h3>TOP PLAYERS</h3>
            {leaderboard.slice(0, 10).map((entry, index) => (
                <div 
                    key={index} 
                    className={`lb-item ${entry.playerName === playerName ? 'is-player' : ''}`}
                >
                    <span>{index + 1}. {entry.playerName}</span>
                    <span>{Math.floor(entry.score)}</span>
                </div>
            ))}
        </div>
    );
};

export default Leaderboard;
