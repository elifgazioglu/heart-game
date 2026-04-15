import React, { useEffect, useRef, useState } from 'react';
import GameEngine from './GameEngine';
import StartScreen from './StartScreen';
import GameOverScreen from './GameOverScreen';
import './Game.css';

const Game = () => {
  const canvasRef = useRef(null);
  const gameEngineRef = useRef(null);
  const [gameState, setGameState] = useState('start');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [activePowerUps, setActivePowerUps] = useState([]);

  // Power-up system
  const powerUpTypes = {
    SHIELD: { duration: 5000, icon: '🛡️', name: 'Shield' },
    SPEED_BOOST: { duration: 3000, icon: '⚡', name: 'Speed Boost' },
    MULTIPLIER: { duration: 4000, icon: '✨', name: '2x Points' }
  };

  const activatePowerUp = (type) => {
    const powerUp = powerUpTypes[type];
    if (!powerUp) return;

    setActivePowerUps(prev => [...prev, { type, icon: powerUp.icon, name: powerUp.name, endTime: Date.now() + powerUp.duration }]);

    // Auto-deactivate after duration
    setTimeout(() => {
      setActivePowerUps(prev => prev.filter(p => p.type !== type));
    }, powerUp.duration);
  };

  useEffect(() => {
    if (gameState === 'playing' && canvasRef.current) {
      gameEngineRef.current = new GameEngine(
        canvasRef.current,
        {
          onScoreChange: setScore,
          onGameOver: () => setGameState('gameOver'),
          onVictory: () => setGameState('victory'),
          onLevelComplete: () => setLevel(prev => prev + 1),
          level: level
        }
      );
      gameEngineRef.current.start();
    }

    return () => {
      if (gameEngineRef.current) {
        gameEngineRef.current.stop();
      }
    };
  }, [gameState, level]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setLevel(1);
    setActivePowerUps([]);
  };

  const restartGame = () => {
    setGameState('start');
    setScore(0);
    setLevel(1);
    setActivePowerUps([]);
  };

  return (
    <div className="game-container">
      {gameState === 'start' && (
        <StartScreen onStart={startGame} />
      )}

      {gameState === 'playing' && (
        <div className="game-wrapper">
          {/* Power-up HUD */}
          <div className="game-ui">
            <div className="score">Hearts: {score}</div>
            <div className="level">Level: {level}</div>
            {/* Active Power-ups Display */}
            {activePowerUps.length > 0 && (
              <div className="active-powerups">
                {activePowerUps.map((powerUp, index) => (
                  <span key={index} className="powerup-badge" title={powerUp.name}>
                    {powerUp.icon}
                  </span>
                ))}
              </div>
            )}
          </div>
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="game-canvas"
          />
          <div className="game-instructions">
            <p>Use ARROW KEYS to move • SPACEBAR to jump</p>
            <p>Collect hearts and find your love! 💕</p>
            <p className="powerup-hint">💡 Collect special items for power-ups!</p>
          </div>
        </div>
      )}

      {(gameState === 'gameOver' || gameState === 'victory') && (
        <GameOverScreen
          isVictory={gameState === 'victory'}
          score={score}
          level={level}
          onRestart={restartGame}
        />
      )}
    </div>
  );
};

export default Game;