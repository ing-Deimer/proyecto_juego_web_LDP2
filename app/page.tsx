'use client';

import { useState } from 'react';
import GameCanvas from '../components/GameCanvas';
import HUD from '../components/HUD';
import StartScreen from '../components/StartScreen';
import GameOverScreen from '../components/GameOverScreen';

export default function Home() {
  const [stage, setStage] = useState<'start' | 'playing' | 'gameover'>('start');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [enemiesRemaining, setEnemiesRemaining] = useState(5);

  const handleStart = () => {
    setScore(0);
    setLives(3);
    setLevel(1);
    setEnemiesRemaining(5);
    setStage('playing');
  };

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore);
    setStage('gameover');
  };

  return (
    <main className="app-shell">
      {stage === 'start' && <StartScreen onStart={handleStart} />}
      {stage === 'playing' && (
        <section className="section-card">
          <HUD score={score} lives={lives} level={level} enemiesRemaining={enemiesRemaining} />
          <GameCanvas
            onGameOver={handleGameOver}
            onScoreUpdate={setScore}
            onLivesUpdate={setLives}
            onLevelUpdate={setLevel}
            onEnemiesRemainingUpdate={setEnemiesRemaining}
          />
        </section>
      )}
      {stage === 'gameover' && <GameOverScreen score={score} onRetry={handleStart} />}
    </main>
  );
}
