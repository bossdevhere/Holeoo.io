import React from 'react';
import Home from './Home';
import GameCanvas from '../components/GameCanvas';
import HUD from '../components/HUD';
import GameOver from '../components/GameOver';
import PauseMenu from '../components/PauseMenu';
import { useGameContext } from '../context/GameContext';

const GamePage = () => {
    const { gameState, isPaused } = useGameContext();

    return (
        <div className="game-page">
            {gameState === 'HOME' && <Home />}
            
            {(gameState === 'PLAYING' || gameState === 'END') && (
                <>
                    <GameCanvas />
                    <HUD />
                </>
            )}
            
            {gameState === 'END' && <GameOver />}
            {isPaused && <PauseMenu />}
        </div>
    );
};

export default GamePage;
