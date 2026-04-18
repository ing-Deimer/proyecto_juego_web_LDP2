'use client';

import { useEffect, useRef } from 'react';

type GameCanvasProps = {
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
};

class Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;

  constructor(x: number, y: number, width: number, height: number, color: string) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  intersects(other: Entity) {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }
}

class Player extends Entity {
  vx = 0;
  vy = 0;
  speed = 4;
  jumping = false;
  direction: 'left' | 'right' = 'right';

  constructor(x: number, y: number) {
    super(x, y, 40, 48, '#9efc5c');
  }

  move(input: Record<string, boolean>) {
    this.vx = 0;
    if (input.ArrowLeft) {
      this.vx = -this.speed;
      this.direction = 'left';
    }
    if (input.ArrowRight) {
      this.vx = this.speed;
      this.direction = 'right';
    }
    if (input.Space && !this.jumping) {
      this.vy = -12;
      this.jumping = true;
    }
  }

  update(gravity: number, floorY: number) {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += gravity;
    if (this.y + this.height >= floorY) {
      this.y = floorY - this.height;
      this.vy = 0;
      this.jumping = false;
    }
    this.x = Math.max(0, Math.min(760 - this.width, this.x));
  }
}

class Projectile extends Entity {
  vx: number;

  constructor(x: number, y: number, direction: 'left' | 'right') {
    super(x, y, 12, 12, '#ff8c00');
    this.vx = direction === 'left' ? -8 : 8;
  }

  update() {
    this.x += this.vx;
  }
}

class Enemy extends Entity {
  vx: number;

  constructor(x: number, y: number) {
    super(x, y, 42, 42, '#ff5f5f');
    this.vx = 2;
  }

  update() {
    this.x += this.vx;
    if (this.x < 0 || this.x > 760 - this.width) {
      this.vx *= -1;
    }
  }
}

class Obstacle extends Entity {}

export default function GameCanvas({ onGameOver, onScoreUpdate, onLivesUpdate }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const input: Record<string, boolean> = {};
    const player = new Player(100, 280);
    let projectiles: Projectile[] = [];
    const enemies = [new Enemy(520, 288), new Enemy(660, 288)];
    const obstacles = [new Obstacle(320, 320, 80, 32, '#7b5f22'), new Obstacle(220, 240, 100, 24, '#8c6d39')];
    let lives = 3;
    let score = 0;
    let lastShot = 0;
    let animationFrameId: number;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const floorY = 340;
    const gravity = 0.65;

    const handleKey = (event: KeyboardEvent, value: boolean) => {
      if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
        input[event.code] = value;
      }
      if (event.code === 'KeyZ' && value) {
        const now = Date.now();
        if (now - lastShot > 300) {
          lastShot = now;
          const proj = new Projectile(
            player.direction === 'left' ? player.x - 14 : player.x + player.width + 2,
            player.y + player.height / 2 - 6,
            player.direction
          );
          projectiles.push(proj);
        }
      }
    };

    const resetGame = () => {
      projectiles = [];
      enemies.splice(0, enemies.length, new Enemy(520, 288), new Enemy(660, 288));
      lives = 3;
      score = 0;
      onLivesUpdate(lives);
      onScoreUpdate(score);
    };

    const update = () => {
      player.move(input);
      player.update(gravity, floorY);

      projectiles.forEach((projectile) => projectile.update());
      projectiles = projectiles.filter((projectile) => projectile.x >= -20 && projectile.x <= 780);

      enemies.forEach((enemy) => {
        enemy.update();
        if (player.intersects(enemy)) {
          enemy.x = Math.random() * 600 + 80;
          lives -= 1;
          onLivesUpdate(lives);
        }
      });

      enemies.forEach((enemy, enemyIndex) => {
        projectiles.forEach((projectile) => {
          if (projectile.intersects(enemy)) {
            projectiles = projectiles.filter((item) => item !== projectile);
            enemies.splice(enemyIndex, 1);
            score += 150;
            onScoreUpdate(score);
          }
        });
      });

      obstacles.forEach((obstacle) => {
        if (player.intersects(obstacle) && player.y + player.height <= obstacle.y + 10) {
          player.y = obstacle.y - player.height;
          player.vy = 0;
          player.jumping = false;
        }
        if (player.intersects(obstacle) && player.y + player.height > obstacle.y + 10) {
          lives -= 1;
          onLivesUpdate(lives);
          player.x = 50;
          player.y = 280;
        }
      });

      if (lives <= 0) {
        onGameOver(score);
      }

      if (enemies.length === 0) {
        enemies.push(new Enemy(520, 288));
        enemies.push(new Enemy(660, 288));
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#1f3321';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(165, 236, 155, 0.15)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#163e24';
      ctx.fillRect(0, floorY + 48, canvas.width, 80);

      obstacles.forEach((obstacle) => obstacle.draw(ctx));
      player.draw(ctx);
      projectiles.forEach((projectile) => projectile.draw(ctx));
      enemies.forEach((enemy) => enemy.draw(ctx));

      ctx.fillStyle = '#fff';
      ctx.font = '14px Inter, sans-serif';
      ctx.fillText('Presiona Z para disparar', 16, 18);
      ctx.fillText('Flechas para moverte y SPACE para saltar', 16, 36);
    };

    const loop = () => {
      update();
      draw();
      animationFrameId = requestAnimationFrame(loop);
    };

    const handleKeyDown = (event: KeyboardEvent) => handleKey(event, true);
    const handleKeyUp = (event: KeyboardEvent) => handleKey(event, false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    resetGame();
    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onGameOver, onLivesUpdate, onScoreUpdate]);

  return (
    <canvas
      ref={canvasRef}
      width={780}
      height={460}
      style={{ width: '100%', maxWidth: '780px', borderRadius: '18px', background: '#0e1c12' }}
    />
  );
}
