import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { config } from '../game/config';
import { useGameContext } from '../context/GameContext';

const GameCanvas = () => {
    const gameRef = useRef(null);
    const { 
        playerName, 
        setScore, 
        setGameState, 
        isPaused, 
        setIsPaused,
        selectedSkin,
        selectedArena,
        killCount,
        setKillCount,
        setLeaderboard
    } = useGameContext();

    useEffect(() => {
        const gameConfig = {
            ...config,
            callbacks: {
                preBoot: (game) => {
                    game.registry.set('playerName', playerName);
                    game.registry.set('setScore', setScore);
                    game.registry.set('setGameState', setGameState);
                    game.registry.set('isPaused', isPaused);
                    game.registry.set('setIsPaused', setIsPaused);
                    game.registry.set('selectedSkin', selectedSkin);
                    game.registry.set('selectedArena', selectedArena);
                    game.registry.set('killCount', killCount);
                    game.registry.set('setKillCount', setKillCount);
                    game.registry.set('setLeaderboard', setLeaderboard);
                }
            }
        };
        gameRef.current = new Phaser.Game(gameConfig);
        window.phaserGame = gameRef.current;

        return () => {
            if (gameRef.current) {
                gameRef.current.destroy(true);
                gameRef.current = null;
            }
        };
    }, []); // Only run once on mount

    useEffect(() => {
        if (gameRef.current) {
            gameRef.current.registry.set('isPaused', isPaused);
        }
    }, [isPaused]);

    useEffect(() => {
        if (gameRef.current) {
            gameRef.current.registry.set('killCount', killCount);
        }
    }, [killCount]);

    useEffect(() => {
        if (gameRef.current) {
            gameRef.current.registry.set('playerName', playerName);
        }
    }, [playerName]);

    return <div id="game-container" style={{ width: '100vw', height: '100vh' }} />;
};

export default GameCanvas;
