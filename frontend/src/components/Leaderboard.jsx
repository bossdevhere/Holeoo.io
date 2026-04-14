import React from 'react';
import { useGameContext } from '../context/GameContext';

const Leaderboard = () => {
    const { leaderboard, playerName } = useGameContext();

    return (
        <div className="leaderboard-overlay" style={{ maxHeight: '200px', overflowY: 'auto' }}>
            <h4 className="leaderboard-title">Current Session</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {leaderboard.length === 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Waiting for players...</div>
                ) : (
                    leaderboard.map((item, index) => (
                        <li key={index} className={`leaderboard-item ${item.playerName === playerName ? 'highlight' : ''}`}>
                            <span>{index + 1}. {item.playerName}</span>
                            <span style={{ marginLeft: '10px' }}>{Math.floor(item.score).toLocaleString()}</span>
                        </li>
                    ))
                )}
            </ul>
        </div>
    );
};

export default Leaderboard;
