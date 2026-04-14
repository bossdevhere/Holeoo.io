import React, { createContext, useState, useContext } from 'react';

const GameContext = createContext();

export const useGameContext = () => {
    return useContext(GameContext);
};

export const GameProvider = ({ children }) => {
    const [gameState, setGameState] = useState('HOME'); // HOME, PLAYING, END
    const [isPaused, setIsPaused] = useState(false);
    const [score, setScore] = useState(0);
    const [killCount, setKillCount] = useState(0);
    const [playerName, setPlayerName] = useState('Player');
    const [leaderboard, setLeaderboard] = useState([]);
    
    // New persistent-like state
    const [bestScore, setBestScore] = useState(localStorage.getItem('bestScore') || 0);
    const [wins, setWins] = useState(localStorage.getItem('wins') || 0);
    const [selectedSkin, setSelectedSkin] = useState('#000000');
    const [selectedArena, setSelectedArena] = useState('city'); // city, desert, neon

    const value = {
        gameState,
        setGameState,
        isPaused,
        setIsPaused,
        score,
        setScore,
        killCount,
        setKillCount,
        playerName,
        setPlayerName,
        leaderboard,
        setLeaderboard,
        bestScore,
        setBestScore,
        wins,
        setWins,
        selectedSkin,
        setSelectedSkin,
        selectedArena,
        setSelectedArena
    };

    return (
        <GameContext.Provider value={value}>
            {children}
        </GameContext.Provider>
    );
};
