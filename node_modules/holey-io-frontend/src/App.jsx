import React from 'react';
import GamePage from './pages/GamePage';
import { GameProvider } from './context/GameContext';
import './App.css';

function App() {
  return (
    <GameProvider>
      <div className="app">
        <GamePage />
      </div>
    </GameProvider>
  );
}

export default App;
