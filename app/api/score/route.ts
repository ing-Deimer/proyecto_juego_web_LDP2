import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { playerName, score } = body;

    if (!playerName || typeof score !== 'number') {
      return NextResponse.json({ error: 'Parámetros inválidos.' }, { status: 400 });
    }

    const player = await prisma.player.upsert({
      where: { name: playerName },
      update: {},
      create: { name: playerName },
    });

    await prisma.score.create({
      data: {
        playerId: player.id,
        score,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error del servidor o base de datos.' }, { status: 503 });
  }
}
