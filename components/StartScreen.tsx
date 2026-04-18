'use client';

type StartScreenProps = {
  onStart: () => void;
};

export default function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="section-card" style={{ textAlign: 'center' }}>
      <h1 style={{ margin: 0, fontSize: '4rem', letterSpacing: '-0.08em', color: '#b9ff7f' }}>DINO ACTION</h1>
      <p style={{ maxWidth: '640px', margin: '18px auto 28px', color: '#d8ffd6' }}>
        Controla a tu héroe, lanza fuego contra los dinosaurios y evita peligros en un mapa prehistórico.
      </p>
      <button className="primary" onClick={onStart} style={{ fontSize: '1rem' }}>
        START GAME
      </button>
    </div>
  );
}
