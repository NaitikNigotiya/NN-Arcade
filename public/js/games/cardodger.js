/* ----------------------------------------------------
   NN Arcade - Car Dodger Game (ESM)
---------------------------------------------------- */

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  // Lane metrics
  const laneWidth = width / 3;
  let playerLane = 1; // 0 = Left, 1 = Middle, 2 = Right
  const carWidth = laneWidth * 0.6;
  const carHeight = 70;
  const playerY = height - carHeight - 30;

  // Obstacles
  let enemies = [];
  let score = 0;
  let speed = 4.0;
  let spawnTimer = 0;
  let spawnInterval = 90;
  let gameOver = false;
  let animationId = null;

  const spawnEnemy = () => {
    const lane = Math.floor(Math.random() * 3);
    const color = lane === 0 ? "#ef4444" : lane === 1 ? "#3b82f6" : "#ec4899"; // Ruby Red, Blue, Pink

    enemies.push({
      lane,
      y: -carHeight,
      color,
      passed: false
    });
  };

  const endGame = () => {
    gameOver = true;
    cancelAnimationFrame(animationId);
    document.removeEventListener("keydown", handleKeydown);
    // Unbind custom mobile inputs if present
    const leftBtn = document.getElementById("m-btn-left");
    const rightBtn = document.getElementById("m-btn-right");
    if (leftBtn) leftBtn.replaceWith(leftBtn.cloneNode(true));
    if (rightBtn) rightBtn.replaceWith(rightBtn.cloneNode(true));

    const clampedScore = Math.min(score, 99999);
    setTimeout(() => onGameEnd(clampedScore), 800);
  };

  const draw = () => {
    // Clear Void Black road
    ctx.fillStyle = "#0a0a0f";
    ctx.fillRect(0, 0, width, height);

    // Draw Lane Boundaries (Dotted cyan neon)
    ctx.strokeStyle = "rgba(6, 182, 212, 0.15)";
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 20]);
    
    ctx.beginPath();
    ctx.moveTo(laneWidth, 0); ctx.lineTo(laneWidth, height);
    ctx.moveTo(laneWidth * 2, 0); ctx.lineTo(laneWidth * 2, height);
    ctx.stroke();
    ctx.setLineDash([]); // Reset dash

    // Draw Player Car (Bright Cyan glow racer)
    const px = playerLane * laneWidth + (laneWidth - carWidth) / 2;
    ctx.fillStyle = "#06b6d4"; // Cyan
    ctx.shadowColor = "#06b6d4";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.roundRect(px, playerY, carWidth, carHeight, 8);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw player cockpit / wheels details
    ctx.fillStyle = "#05050f";
    ctx.fillRect(px + carWidth * 0.2, playerY + carHeight * 0.3, carWidth * 0.6, carHeight * 0.2); // cockpit
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(px + carWidth * 0.1, playerY + carHeight * 0.15, carWidth * 0.2, 8); // headlights
    ctx.fillRect(px + carWidth * 0.7, playerY + carHeight * 0.15, carWidth * 0.2, 8);

    // Draw Enemy Cars
    enemies.forEach((enemy) => {
      const ex = enemy.lane * laneWidth + (laneWidth - carWidth) / 2;
      ctx.fillStyle = enemy.color;
      ctx.shadowColor = enemy.color;
      ctx.shadowBlur = 10;
      
      ctx.beginPath();
      ctx.roundRect(ex, enemy.y, carWidth, carHeight, 8);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Dark headlights
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(ex + carWidth * 0.1, enemy.y + carHeight * 0.75, carWidth * 0.2, 6);
      ctx.fillRect(ex + carWidth * 0.7, enemy.y + carHeight * 0.75, carWidth * 0.2, 6);
    });

    // Score HUD
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.font = "12px JetBrains Mono";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE: ${score}`, 16, height - 16);
  };

  const update = () => {
    if (gameOver) return;

    // Move enemy cars downwards
    enemies.forEach((enemy) => {
      enemy.y += speed;

      // Collision detection with player car
      if (enemy.lane === playerLane) {
        if (enemy.y + carHeight > playerY && enemy.y < playerY + carHeight) {
          endGame();
          return;
        }
      }

      // Point scoring
      if (!enemy.passed && enemy.y > playerY + carHeight) {
        enemy.passed = true;
        score += 10;
        onScoreUpdate(score);
        
        // Speed up progressively
        speed += 0.12;
        spawnInterval = Math.max(50, 90 - Math.floor(speed * 3));
      }
    });

    // Remove old off-screen cars
    enemies = enemies.filter((e) => e.y < height);

    // Spawn timer logic
    spawnTimer++;
    if (spawnTimer >= spawnInterval) {
      spawnEnemy();
      spawnTimer = 0;
    }

    draw();
    animationId = requestAnimationFrame(update);
  };

  const handleKeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "a") {
      e.preventDefault();
      if (playerLane > 0) playerLane--;
    } else if (e.key === "ArrowRight" || e.key === "d") {
      e.preventDefault();
      if (playerLane < 2) playerLane++;
    }
  };

  const setupMobileControls = () => {
    const leftBtn = document.getElementById("m-btn-left");
    const rightBtn = document.getElementById("m-btn-right");

    if (leftBtn) {
      leftBtn.addEventListener("click", () => {
        if (playerLane > 0) playerLane--;
      });
    }
    if (rightBtn) {
      rightBtn.addEventListener("click", () => {
        if (playerLane < 2) playerLane++;
      });
    }
  };

  // Bind input listeners
  document.addEventListener("keydown", handleKeydown);
  setupMobileControls();

  // Spawn first enemy
  spawnEnemy();
  update();
}
