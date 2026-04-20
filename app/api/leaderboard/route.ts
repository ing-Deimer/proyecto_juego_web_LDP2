import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const leaderboard = await prisma.score.findMany({
      orderBy: { score: 'desc' },
      take: 10,
      include: { player: true },
    });

    return NextResponse.json(
      leaderboard.map((item) => ({
        id: item.id,
        playerName: item.player.name,
        score: item.score,
        createdAt: item.createdAt,
      }))
    );
  } catch (error) {
    return NextResponse.json({ error: 'No se pudo conectar a la base de datos.' }, { status: 503 });
  }
}
