'use client';

import { useEffect, useRef } from 'react';

type GameCanvasProps = {
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelUpdate: (level: number) => void;
  onEnemiesRemainingUpdate: (remaining: number) => void;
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
    if ((input.Space || input.ArrowUp) && !this.jumping) {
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

type EnemyType = {
  src: string;
  width: number;
  height: number;
  color: string;
};

const enemyTypes: EnemyType[] = [
  { src: '/images/dino.png', width: 72, height: 72, color: '#ff5f5f' },
  { src: '/images/dino.png', width: 68, height: 68, color: '#6ad3ff' },
  { src: '/images/dino.png', width: 76, height: 76, color: '#ffe05b' },
];

class Enemy extends Entity {
  vx: number;
  typeIndex: number;

  constructor(x: number, y: number, typeIndex: number, speed = 2) {
    const type = enemyTypes[typeIndex % enemyTypes.length];
    super(x, y, type.width, type.height, type.color);
    this.vx = speed;
    this.typeIndex = typeIndex % enemyTypes.length;
  }

  update() {
    this.x += this.vx;
    if (this.x < 0 || this.x > 760 - this.width) {
      this.vx *= -1;
    }
  }

  setSpeed(speed: number) {
    const direction = Math.sign(this.vx) || 1;
    this.vx = speed * direction;
  }
}

class Obstacle extends Entity {}

export default function GameCanvas({ onGameOver, onScoreUpdate, onLivesUpdate, onLevelUpdate, onEnemiesRemainingUpdate }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const input: Record<string, boolean> = {};
    const player = new Player(100, 280);
    let projectiles: Projectile[] = [];
    const enemies: Enemy[] = [];
    const obstacles = [new Obstacle(320, 320, 80, 32, '#7b5f22'), new Obstacle(220, 240, 100, 24, '#8c6d39')];
    let lives = 3;
    let score = 0;
    let level = 1;
    let kills = 0;
    let nextLevelKills = 5;
    let lastShot = 0;
    let animationFrameId: number;

    const enemyCountForLevel = (currentLevel: number) => Math.min(6, 2 + Math.floor(currentLevel / 2));
    const enemySpeedForLevel = (currentLevel: number) => 2 + currentLevel * 0.3;

    const createEnemy = (x: number, y: number, typeIndex: number, speed?: number) => {
      return new Enemy(x, y, typeIndex, speed ?? enemySpeedForLevel(level));
    };

    const fillEnemies = () => {
      const targetCount = enemyCountForLevel(level);
      while (enemies.length < targetCount) {
        enemies.push(createEnemy(520 + enemies.length * 90, 288, enemies.length % enemyTypes.length));
      }
    };

    const updateEnemySpeed = () => {
      const speed = enemySpeedForLevel(level);
      enemies.forEach((enemy) => enemy.setSpeed(speed));
    };

    const updateEnemiesRemaining = () => {
      onEnemiesRemainingUpdate(Math.max(0, nextLevelKills - kills));
    };

    const handleLevelUp = () => {
      level += 1;
      kills = 0;
      nextLevelKills = 5 + level * 2;
      onLevelUpdate(level);
      updateEnemySpeed();
      fillEnemies();
      updateEnemiesRemaining();
    };

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const floorY = 340;
    const gravity = 0.65;

    const playerSprite = new Image();
    playerSprite.src = '/images/player.png';
    const enemySprite = new Image();
    enemySprite.src = '/images/dino.png';
    const fireSprite = new Image();
    fireSprite.src = '/images/fireball.png';

    const handleKey = (event: KeyboardEvent, value: boolean) => {
      if (
        event.code === 'ArrowLeft' ||
        event.code === 'ArrowRight' ||
        event.code === 'Space' ||
        event.code === 'ArrowUp'
      ) {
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

    let respawnTimeout: ReturnType<typeof setTimeout> | null = null;
    let enemyHitCooldown = 0;

    const resetGame = () => {
      if (respawnTimeout) {
        clearTimeout(respawnTimeout);
        respawnTimeout = null;
      }
      projectiles = [];
      enemies.splice(0, enemies.length);
      level = 1;
      kills = 0;
      nextLevelKills = 5;
      fillEnemies();
      updateEnemySpeed();
      lives = 3;
      score = 0;
      enemyHitCooldown = 0;
      onLevelUpdate(level);
      onLivesUpdate(lives);
      onScoreUpdate(score);
      updateEnemiesRemaining();
    };

    const spawnEnemies = () => {
      fillEnemies();
      respawnTimeout = null;
    };

    const update = () => {
      player.move(input);
      player.update(gravity, floorY);

      projectiles.forEach((projectile) => projectile.update());
      projectiles = projectiles.filter((projectile) => projectile.x >= -20 && projectile.x <= 780);

      enemies.forEach((enemy) => {
        enemy.update();
        if (player.intersects(enemy)) {
          const now = Date.now();
          if (now > enemyHitCooldown) {
            enemyHitCooldown = now + 800;
            lives -= 1;
            onLivesUpdate(lives);
          }
        }
      });

      for (let enemyIndex = enemies.length - 1; enemyIndex >= 0; enemyIndex -= 1) {
        const enemy = enemies[enemyIndex];
        for (const projectile of projectiles) {
          if (projectile.intersects(enemy)) {
            projectiles = projectiles.filter((item) => item !== projectile);
            score += 150;
            kills += 1;
            onScoreUpdate(score);
            updateEnemiesRemaining();
            const nextType = Math.floor(Math.random() * enemyTypes.length);
            enemies[enemyIndex] = createEnemy(Math.random() * 600 + 80, 288, nextType);
            if (kills >= nextLevelKills) {
              handleLevelUp();
            }
            break;
          }
        }
      }

      obstacles.forEach((obstacle) => {
        if (player.intersects(obstacle)) {
          if (player.y + player.height <= obstacle.y + 12) {
            player.y = obstacle.y - player.height;
            player.vy = 0;
            player.jumping = false;
          } else if (player.x + player.width - player.vx <= obstacle.x) {
            player.x = obstacle.x - player.width;
          } else if (player.x - player.vx >= obstacle.x + obstacle.width) {
            player.x = obstacle.x + obstacle.width;
          } else {
            player.y = obstacle.y + obstacle.height;
            player.vy = 0;
          }
        }
      });

      if (lives <= 0) {
        onGameOver(score);
      }

      if (enemies.length === 0 && respawnTimeout === null) {
        respawnTimeout = setTimeout(spawnEnemies, 2200);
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

      if (playerSprite.complete && playerSprite.naturalWidth > 0) {
        ctx.drawImage(playerSprite, player.x, player.y, player.width, player.height);
      } else {
        player.draw(ctx);
      }

      projectiles.forEach((projectile) => {
        if (fireSprite.complete && fireSprite.naturalWidth > 0) {
          ctx.drawImage(fireSprite, projectile.x, projectile.y, projectile.width, projectile.height);
        } else {
          projectile.draw(ctx);
        }
      });

      enemies.forEach((enemy) => {
        if (enemySprite.complete && enemySprite.naturalWidth > 0) {
          ctx.drawImage(enemySprite, enemy.x, enemy.y - 4, enemy.width, enemy.height);
        } else {
          enemy.draw(ctx);
        }
      });

      ctx.fillStyle = '#fff';
      ctx.font = '14px Inter, sans-serif';
      ctx.fillText('Presiona Z para disparar', 16, 18);
      ctx.fillText('Flechas para moverte y ArrowUp para saltar', 16, 36);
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
