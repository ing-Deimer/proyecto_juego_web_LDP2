'use client';

type HUDProps = {
  score: number;
  lives: number;
};

export default function HUD({ score, lives }: HUDProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#e7ffe9' }}>
      <div>
        <strong>Vidas</strong>
        <div>{'❤️'.repeat(lives)}{'🤍'.repeat(Math.max(0, 3 - lives))}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <strong>Puntaje</strong>
        <div>{score}</div>
      </div>
    </div>
  );
}
