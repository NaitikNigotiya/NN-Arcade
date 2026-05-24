/* ----------------------------------------------------
   NN Arcade - Endless Runner Game (ESM)
---------------------------------------------------- */

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  // Ground level
  const groundY = height - 65;

  // Runner stats
  const runnerX = 60;
  let runnerY = groundY - 32;
  const runnerWidth = 24;
  const runnerHeight = 32;
  let velocityY = 0;
  const gravity = 0.5;
  const jumpStrength = -10.5;
  let doubleJumpAvailable = true;
  let isGrounded = true;

  // Obstacles
  let obstacles = [];
  let score = 0;
  let speed = 4.5;
  let spawnTimer = 0;
  let spawnInterval = 120;
  let gameOver = false;
  let animationId = null;

  const spawnObstacle = () => {
    // Random height or width to vary
    const size = Math.floor(Math.random() * (35 - 18)) + 18;
    const isDouble = Math.random() > 0.7; // Occasionally spawn consecutive blocks

    obstacles.push({
      x: width,
      y: groundY - size,
      width: size,
      height: size,
      passed: false
    });
  };

  const endGame = () => {
    gameOver = true;
    cancelAnimationFrame(animationId);
    document.removeEventListener("keydown", handleKeydown);
    canvas.removeEventListener("mousedown", handleAction);
    canvas.removeEventListener("touchstart", handleAction);

    const clampedScore = Math.min(score, 99999);
    setTimeout(() => onGameEnd(clampedScore), 800);
  };

  const draw = () => {
    // Clear Background
    ctx.fillStyle = "#05050f";
    ctx.fillRect(0, 0, width, height);

    // Draw Ground
    ctx.fillStyle = "#1e1b4b"; // Indigo
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.strokeStyle = "rgba(139, 92, 246, 0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(width, groundY); ctx.stroke();

    // Draw Runner (Vibrant Pink Glow block)
    ctx.fillStyle = "#ec4899"; // Pink
    ctx.shadowColor = "#ec4899";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(runnerX, runnerY, runnerWidth, runnerHeight, 6);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Running trail (dust particles behind)
    if (isGrounded && Math.random() > 0.5) {
      ctx.fillStyle = "rgba(236, 72, 153, 0.3)";
      ctx.beginPath();
      ctx.arc(runnerX - 6, groundY - 4 - Math.random() * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Obstacles (Spike / Cyber hurdles)
    obstacles.forEach((obs) => {
      ctx.fillStyle = "#ef4444"; // Ruby Red
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 8;
      
      // Draw spiked obstacle
      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y + obs.height);
      ctx.lineTo(obs.x + obs.width / 2, obs.y);
      ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Score HUD
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.font = "12px JetBrains Mono";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE: ${score}`, 16, height - 16);
  };

  const update = () => {
    if (gameOver) return;

    // Apply physics to runner
    velocityY += gravity;
    runnerY += velocityY;

    if (runnerY >= groundY - runnerHeight) {
      runnerY = groundY - runnerHeight;
      velocityY = 0;
      isGrounded = true;
      doubleJumpAvailable = true;
    }

    // Move hurdles
    obstacles.forEach((obs) => {
      obs.x -= speed;

      // Axis-Aligned Bounding Box (AABB) Collision detection
      // Shrink hitbox slightly for fair feel
      const shrinkX = 4;
      const shrinkY = 3;
      if (
        runnerX + runnerWidth - shrinkX > obs.x &&
        runnerX + shrinkX < obs.x + obs.width &&
        runnerY + runnerHeight - shrinkY > obs.y &&
        runnerY + shrinkY < obs.y + obs.height
      ) {
        endGame();
        return;
      }

      // Point scoring
      if (!obs.passed && obs.x + obs.width < runnerX) {
        obs.passed = true;
        score += 10;
        onScoreUpdate(score);
        
        // Speed up progressively
        speed += 0.15;
        spawnInterval = Math.max(70, 120 - Math.floor(speed * 3));
      }
    });

    // Remove old obstacles
    obstacles = obstacles.filter((o) => o.x + o.width > 0);

    // Spawning hurdles
    spawnTimer++;
    if (spawnTimer >= spawnInterval) {
      spawnObstacle();
      spawnTimer = 0;
    }

    draw();
    animationId = requestAnimationFrame(update);
  };

  const jump = () => {
    if (isGrounded) {
      velocityY = jumpStrength;
      isGrounded = false;
    } else if (doubleJumpAvailable) {
      velocityY = jumpStrength * 0.85; // slightly weaker double-jump
      doubleJumpAvailable = false;
    }
  };

  const handleAction = (e) => {
    if (e.cancelable) e.preventDefault();
    jump();
  };

  const handleKeydown = (e) => {
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w") {
      e.preventDefault();
      jump();
    }
  };

  // Bind input listeners
  document.addEventListener("keydown", handleKeydown);
  canvas.addEventListener("mousedown", handleAction);
  canvas.addEventListener("touchstart", handleAction);

  // Spawn first obstacle
  spawnObstacle();
  update();
}
