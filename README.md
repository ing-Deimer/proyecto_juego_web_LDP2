# Dino Action

Juego 2D de acción en navegador construido con Next.js y PostgreSQL.

## Estructura principal

- `app/page.tsx` — entrada del juego y lógica de pantallas.
- `components/GameCanvas.tsx` — renderizado en canvas y loop del juego.
- `components/HUD.tsx` — vidas y puntaje.
- `components/StartScreen.tsx` — pantalla de inicio.
- `components/GameOverScreen.tsx` — pantalla de fin de juego.
- `app/api/score/route.ts` — endpoint para guardar puntaje.
- `app/api/leaderboard/route.ts` — endpoint para ranking.
- `prisma/schema.prisma` — esquema de PostgreSQL.

## Uso

1. Copia `.env.example` a `.env` y ajusta `DATABASE_URL`.
2. Instala dependencias: `npm install`
3. Genera Prisma: `npm run prisma:generate`
4. Aplica migraciones: `npm run prisma:migrate`
5. Ejecuta el proyecto: `npm run dev`
