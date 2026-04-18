import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dino Action',
  description: 'Juego 2D de acción con ataque de fuego y dinosaurios.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
