/* ----------------------------------------------------
   NN Arcade - Flappy Bird Game Module (ESM)
---------------------------------------------------- */

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  // Game assets / physics
  let birdY = height / 2;
  let birdVelocity = 0;
  const birdGravity = 0.35;
  const birdJump = -6.5;
  const birdRadius = 14;

  let pipes = [];
  const pipeWidth = 50;
  const pipeGap = 110;
  let spawnTimer = 0;
  let score = 0;
  let gameOver = false;
  let animationId = null;

  // Spawns vertical pipes with randomized middle gap
  const spawnPipe = () => {
    const minHeight = 40;
    const maxHeight = height - pipeGap - minHeight - 30; // 30 offset for scoreboard
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;

    pipes.push({
      x: width,
      top: topHeight,
      bottom: height - topHeight - pipeGap,
      passed: false
    });
  };

  const endGame = () => {
    gameOver = true;
    cancelAnimationFrame(animationId);
    document.removeEventListener("keydown", handleKeydown);
    canvas.removeEventListener("mousedown", handleAction);
    canvas.removeEventListener("touchstart", handleAction);

    const clampedScore = Math.min(score, 500);
    setTimeout(() => onGameEnd(clampedScore), 800);
  };

  const draw = () => {
    // Clear Void Background
    ctx.fillStyle = "#05050f";
    ctx.fillRect(0, 0, width, height);

    // Draw scrolling background stars/lines (Aesthetic)
    ctx.strokeStyle = "rgba(139, 92, 246, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const lineX = (Date.now() / 20 + i * 100) % width;
      ctx.beginPath(); ctx.moveTo(lineX, 0); ctx.lineTo(lineX, height); ctx.stroke();
    }

    // Draw Pipes
    pipes.forEach((p) => {
      // Tube Gradient (Cyber Green / Neon)
      const grad = ctx.createLinearGradient(p.x, 0, p.x + pipeWidth, 0);
      grad.addColorStop(0, "#10b981");
      grad.addColorStop(1, "#047857");

      ctx.fillStyle = grad;
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.5;

      // Draw Top Pipe
      ctx.beginPath();
      ctx.roundRect(p.x, 0, pipeWidth, p.top, [0, 0, 4, 4]);
      ctx.fill();
      ctx.stroke();

      // Draw Bottom Pipe
      ctx.beginPath();
      ctx.roundRect(p.x, height - p.bottom, pipeWidth, p.bottom, [4, 4, 0, 0]);
      ctx.fill();
      ctx.stroke();
    });

    // Draw Bird (Neon Cyan Sphere)
    ctx.fillStyle = "#06b6d4"; // Cyan
    ctx.shadowColor = "#06b6d4";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(80, birdY, birdRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw eye for bird direction
    ctx.fillStyle = "#05050f";
    ctx.beginPath();
    ctx.arc(85, birdY - 4, 3, 0, Math.PI * 2);
    ctx.fill();

    // Stats HUD inside canvas
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.font = "12px JetBrains Mono";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE: ${score}`, 16, height - 16);
  };

  const update = () => {
    if (gameOver) return;

    // Apply gravity
    birdVelocity += birdGravity;
    birdY += birdVelocity;

    // Ceiling / floor collision
    if (birdY - birdRadius <= 0 || birdY + birdRadius >= height) {
      endGame();
      return;
    }

    // Move pipes
    pipes.forEach((p) => {
      p.x -= 2.2; // Pipe speed
      
      // Box Collisions
      if (80 + birdRadius > p.x && 80 - birdRadius < p.x + pipeWidth) {
        if (birdY - birdRadius < p.top || birdY + birdRadius > height - p.bottom) {
          endGame();
          return;
        }
      }

      // Point scoring
      if (!p.passed && p.x + pipeWidth < 80) {
        p.passed = true;
        score += 1;
        onScoreUpdate(score);
      }
    });

    // Remove out-of-screen pipes
    pipes = pipes.filter((p) => p.x + pipeWidth > 0);

    // Spawning timer
    spawnTimer++;
    if (spawnTimer >= 110) {
      spawnPipe();
      spawnTimer = 0;
    }

    draw();
    animationId = requestAnimationFrame(update);
  };

  const handleAction = (e) => {
    if (e.cancelable) e.preventDefault();
    birdVelocity = birdJump;
  };

  const handleKeydown = (e) => {
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w") {
      e.preventDefault();
      birdVelocity = birdJump;
    }
  };

  // Bind input listeners
  document.addEventListener("keydown", handleKeydown);
  canvas.addEventListener("mousedown", handleAction);
  canvas.addEventListener("touchstart", handleAction);

  // Spawn first pipe
  spawnPipe();
  update();
}
