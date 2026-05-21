import { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { LandingPage } from './components/LandingPage';
import { CategorySelect } from './components/CategorySelect';
import { GameBoard } from './components/GameBoard';
import { WinScreen } from './components/WinScreen';
import type { CategoryId } from './types';

type Screen = 'landing' | 'category' | 'game' | 'win';

function AppInner() {
  const { startGame, resetGame, game } = useGame();
  const [screen, setScreen] = useState<Screen>(() => {
    if (game.status === 'won') return 'win';
    if (game.status === 'playing') return 'game';
    return 'landing';
  });

  const handleStart = () => setScreen('category');

  const handleCategorySelect = (id: CategoryId) => {
    startGame(id);
    setScreen('game');
  };

  const handleWin = () => setScreen('win');

  const handlePlayAgain = () => setScreen('category');

  const handleBackToHome = () => {
    resetGame();
    setScreen('landing');
  };

  // "New Game" from GameBoard: reset state and go to category picker
  const handleNewGame = () => {
    resetGame();
    setScreen('category');
  };

  return (
    <div className="min-h-screen bg-gray-50 transition-opacity duration-150">
      {screen === 'landing' && <LandingPage onStart={handleStart} />}
      {screen === 'category' && (
        <CategorySelect onSelect={handleCategorySelect} onBack={handleBackToHome} />
      )}
      {screen === 'game' && game.card && (
        <GameBoard onWin={handleWin} onHome={handleNewGame} />
      )}
      {screen === 'game' && !game.card && <LandingPage onStart={handleStart} />}
      {screen === 'win' && <WinScreen onPlayAgain={handlePlayAgain} onHome={handleBackToHome} />}
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AppInner />
    </GameProvider>
  );
}
