import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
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
}
