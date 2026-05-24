/* ----------------------------------------------------
   NN Arcade - Snake Game Module (ESM)
---------------------------------------------------- */

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  
  // State variables
  const gridSize = 20;
  const cellSize = canvas.width / gridSize;
  let snake = [{ x: 10, y: 10 }];
  let food = { x: 5, y: 5 };
  let direction = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };
  let score = 0;
  let gameOver = false;
  let speed = 150;
  let intervalId = null;

  // Spawns apple at random empty grid cell
  const spawnFood = () => {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize)
      };
    } while (snake.some(seg => seg.x === pos.x && seg.y === pos.y));
    food = pos;
  };

  const endGame = () => {
    gameOver = true;
    clearInterval(intervalId);
    document.removeEventListener("keydown", handleKeydown);
    // Remove custom mobile controller hooks if any
    const upBtn = document.getElementById("m-btn-up");
    const downBtn = document.getElementById("m-btn-down");
    const leftBtn = document.getElementById("m-btn-left");
    const rightBtn = document.getElementById("m-btn-right");
    if (upBtn) upBtn.replaceWith(upBtn.cloneNode(true));
    if (downBtn) downBtn.replaceWith(downBtn.cloneNode(true));
    if (leftBtn) leftBtn.replaceWith(leftBtn.cloneNode(true));
    if (rightBtn) rightBtn.replaceWith(rightBtn.cloneNode(true));

    const clampedScore = Math.min(score, 5000);
    setTimeout(() => onGameEnd(clampedScore), 800);
  };

  const draw = () => {
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid Lines (Dim neon)
    ctx.strokeStyle = "rgba(139, 92, 246, 0.04)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath(); ctx.moveTo(i * cellSize, 0); ctx.lineTo(i * cellSize, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cellSize); ctx.lineTo(canvas.width, i * cellSize); ctx.stroke();
    }

    // Draw Snake
    snake.forEach((seg, i) => {
      const gradient = ctx.createLinearGradient(seg.x * cellSize, seg.y * cellSize, (seg.x + 1) * cellSize, (seg.y + 1) * cellSize);
      if (i === 0) {
        gradient.addColorStop(0, "#00f5d4"); // Cyan head
        gradient.addColorStop(1, "#8b5cf6");
      } else {
        const alpha = 1 - (i / snake.length) * 0.5;
        gradient.addColorStop(0, `rgba(6, 182, 212, ${alpha})`); // Cyan/purple trailing body
        gradient.addColorStop(1, `rgba(139, 92, 246, ${alpha})`);
      }
      ctx.fillStyle = gradient;
      
      ctx.beginPath();
      // Rounded rectangles for smooth aesthetic
      ctx.roundRect(seg.x * cellSize + 1, seg.y * cellSize + 1, cellSize - 2, cellSize - 2, 4);
      ctx.fill();
    });

    // Draw Food
    if (food) {
      ctx.fillStyle = "#ef4444"; // Ruby red
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(food.x * cellSize + cellSize / 2, food.y * cellSize + cellSize / 2, cellSize / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow
    }
  };

  const update = () => {
    if (gameOver) return;

    direction = { ...nextDirection };
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Wall collision
    if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
      endGame();
      return;
    }

    // Body collision
    if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
      endGame();
      return;
    }

    snake.unshift(head);

    // Food collision
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      onScoreUpdate(score);
      spawnFood();
      // Increase speed
      if (speed > 70) {
        speed -= 2;
        clearInterval(intervalId);
        intervalId = setInterval(update, speed);
      }
    } else {
      snake.pop();
    }
    
    draw();
  };

  const handleKeydown = (e) => {
    const map = {
      ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
      w: { x: 0, y: -1 }, s: { x: 0, y: 1 }, a: { x: -1, y: 0 }, d: { x: 1, y: 0 }
    };
    
    const dir = map[e.key];
    if (!dir) return;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
    }

    // Prevent moving back into own body
    if (!(dir.x === -direction.x && dir.y === -direction.y)) {
      nextDirection = dir;
    }
  };

  const setupMobileControls = () => {
    const hookBtn = (btnId, dir) => {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener("click", () => {
          if (!(dir.x === -direction.x && dir.y === -direction.y)) {
            nextDirection = dir;
          }
        });
      }
    };

    hookBtn("m-btn-up", { x: 0, y: -1 });
    hookBtn("m-btn-down", { x: 0, y: 1 });
    hookBtn("m-btn-left", { x: -1, y: 0 });
    hookBtn("m-btn-right", { x: 1, y: 0 });
  };

  // Start the loops
  spawnFood();
  draw();
  document.addEventListener("keydown", handleKeydown);
  setupMobileControls();
  intervalId = setInterval(update, speed);
}
