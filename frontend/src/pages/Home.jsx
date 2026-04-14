import React, { useState, useEffect } from 'react';
import { useGameContext } from '../context/GameContext';

const Home = () => {
    const { 
        setGameState, 
        setPlayerName, 
        playerName, 
        bestScore, 
        wins,
        selectedSkin,
        setSelectedSkin,
        selectedArena,
        setSelectedArena
    } = useGameContext();
    
    const [nameInput, setNameInput] = useState(playerName);
    const [activeTab, setActiveTab] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchProgress, setSearchProgress] = useState(0);
    const [playersFound, setPlayersFound] = useState(0);

    const handleStart = () => {
        if (nameInput.trim()) {
            setPlayerName(nameInput);
            setIsSearching(true);
        }
    };

    useEffect(() => {
        let interval;
        if (isSearching) {
            interval = setInterval(() => {
                setSearchProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(interval);
                        setGameState('PLAYING');
                        return 100;
                    }
                    // Simulate finding users
                    if (prev % 10 === 0) setPlayersFound(f => Math.min(50, f + Math.floor(Math.random() * 8)));
                    return prev + 1;
                });
            }, 100); // 10 seconds total
        }
        return () => clearInterval(interval);
    }, [isSearching, setGameState]);

    const skins = [
        { name: 'Classic Black', color: '#000000' },
        { name: 'Ocean Blue', color: '#0066ff' },
        { name: 'Sunset Orange', color: '#ff6600' },
        { name: 'Poison Purple', color: '#9900cc' },
        { name: 'Ghost White', color: '#eeeeee' },
        { name: 'Neon Green', color: '#33ff00' }
    ];

    const arenas = [
        { id: 'city', name: 'Metro City', color: '#222222' },
        { id: 'desert', name: 'Sandy Dunes', color: '#c2b280' },
        { id: 'neon', name: 'Synthwave Night', color: '#2d1b4e' }
    ];

    if (isSearching) {
        return (
            <div className="home-screen">
                <div className="home-content">
                    <h2 className="bungee" style={{ color: 'var(--primary-color)', marginBottom: '2rem' }}>
                        MATCHMAKING...
                    </h2>
                    <div style={{ 
                        width: '100%', 
                        height: '10px', 
                        background: '#333', 
                        borderRadius: '5px',
                        overflow: 'hidden',
                        marginBottom: '1rem'
                    }}>
                        <div style={{ 
                            width: `${searchProgress}%`, 
                            height: '100%', 
                            background: 'var(--primary-color)',
                            transition: 'width 0.1s linear'
                        }} />
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Searching for real players: <span style={{ color: 'white', fontWeight: 'bold' }}>{playersFound}/50</span>
                    </p>
                    <p style={{ fontSize: '0.8rem', marginTop: '2rem', color: '#666' }}>
                        If no players are found, AI bots will fill the slots.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="home-screen">
            <div className="home-content">
                <h1 className="game-title">Holey.io</h1>
                
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-around', 
                    marginBottom: '1rem',
                    background: 'rgba(0,0,0,0.3)',
                    padding: '10px',
                    borderRadius: '10px',
                    fontSize: '0.9rem'
                }}>
                    <div>🏆 WINS: <span style={{ color: 'var(--accent-color)' }}>{wins}</span></div>
                    <div>⭐ BEST: <span style={{ color: 'var(--primary-color)' }}>{Math.floor(bestScore).toLocaleString()}</span></div>
                </div>

                <input 
                    type="text" 
                    className="name-input"
                    placeholder="Enter Your Name" 
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleStart()}
                    maxLength={15}
                />
                
                <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
                    <button 
                        className="play-btn" 
                        style={{ background: 'linear-gradient(to right, #666, #444)', fontSize: '0.9rem', flex: 1 }}
                        onClick={() => setActiveTab(activeTab === 'skins' ? null : 'skins')}
                    >
                        SKINS
                    </button>
                    <button 
                        className="play-btn" 
                        style={{ background: 'linear-gradient(to right, #666, #444)', fontSize: '0.9rem', flex: 1 }}
                        onClick={() => setActiveTab(activeTab === 'arena' ? null : 'arena')}
                    >
                        ARENA
                    </button>
                </div>

                {activeTab === 'skins' && (
                    <div style={{ 
                        background: 'rgba(0,0,0,0.5)', 
                        padding: '15px', 
                        borderRadius: '10px', 
                        marginBottom: '1.5rem',
                        animation: 'fadeIn 0.3s'
                    }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem' }}>SELECT HOLE COLOR</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                            {skins.map(skin => (
                                <div 
                                    key={skin.color}
                                    onClick={() => setSelectedSkin(skin.color)}
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        backgroundColor: skin.color,
                                        borderRadius: '50%',
                                        margin: '0 auto',
                                        cursor: 'pointer',
                                        border: selectedSkin === skin.color ? '3px solid white' : '1px solid #333',
                                        transition: 'transform 0.2s'
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'arena' && (
                    <div style={{ 
                        background: 'rgba(0,0,0,0.5)', 
                        padding: '15px', 
                        borderRadius: '10px', 
                        marginBottom: '1.5rem',
                        animation: 'fadeIn 0.3s'
                    }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem' }}>SELECT ARENA</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            {arenas.map(arena => (
                                <button
                                    key={arena.id}
                                    onClick={() => setSelectedArena(arena.id)}
                                    style={{
                                        padding: '8px',
                                        background: selectedArena === arena.id ? 'var(--primary-color)' : '#333',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '5px',
                                        cursor: 'pointer',
                                        fontSize: '0.8rem',
                                        textAlign: 'left'
                                    }}
                                >
                                    {selectedArena === arena.id ? '✓ ' : ''}{arena.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                
                <button 
                    className="play-btn"
                    onClick={handleStart}
                >
                    PLAY NOW
                </button>
            </div>
        </div>
    );
};

export default Home;
