'use client';

type GameOverScreenProps = {
  score: number;
  onRetry: () => void;
};

export default function GameOverScreen({ score, onRetry }: GameOverScreenProps) {
  return (
    <div className="section-card" style={{ textAlign: 'center' }}>
      <h1 style={{ margin: 0, fontSize: '4rem', color: '#fff' }}>GAME OVER</h1>
      <p style={{ color: '#d6d6d6', margin: '16px 0 28px' }}>Has quedado sin vidas. Tu puntuación final fue:</p>
      <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '32px' }}>{score}</div>
      <button className="primary" onClick={onRetry}>RETRY</button>
    </div>
  );
}
