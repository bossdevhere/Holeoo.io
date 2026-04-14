import { useEffect, useState } from 'react';
import { useGameContext } from '../context/GameContext';

export const useGame = () => {
    const { score, setScore, gameState, setGameState } = useGameContext();
    
    // This hook can be used to add more complex game interaction logic
    // For now it just exposes the context values
    
    return {
        score,
        setScore,
        gameState,
        setGameState
    };
};
