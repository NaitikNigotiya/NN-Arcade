/* ----------------------------------------------------
   NN Arcade - Racing Game Module (ESM)
---------------------------------------------------- */

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  // Track / Vehicle stats
  let carX = width / 2;
  const carY = height - 80;
  const carWidth = 26;
  const carHeight = 44;

  let speed = 0; // current speed
  const maxSpeed = 12;
  const accel = 0.15;
  const friction = 0.05;
  let steerDir = 0; // -1 = Left, 0 = Center, 1 = Right
  let accelerating = false;

  // Curvature track logic
  let roadSegments = [];
  const roadWidth = 140;
  let trackCurve = 0;
  let segmentHeight = 4;
  let numSegments = height / segmentHeight;

  // Game flow
  let score = 0;
  let timeLeft = 60; // 60 seconds time trial
  let timerId = null;
  let gameOver = false;
  let animationId = null;

  // Initialize track segments
  const setupTrack = () => {
    for (let i = 0; i < numSegments; i++) {
      roadSegments.push({
        y: i * segmentHeight,
        centerX: width / 2,
        curve: 0
      });
    }

    timerId = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        endGame();
      }
    }, 1000);
  };

  const endGame = () => {
    gameOver = true;
    clearInterval(timerId);
    cancelAnimationFrame(animationId);
    document.removeEventListener("keydown", handleKeydown);
    document.removeEventListener("keyup", handleKeyup);

    const clampedScore = Math.min(score, 10000);
    setTimeout(() => onGameEnd(clampedScore), 800);
  };

  const draw = () => {
    // Clear Green grass fields
    ctx.fillStyle = "#064e3b"; // Dark green field
    ctx.fillRect(0, 0, width, height);

    // Draw scrolling curved road
    ctx.strokeStyle = "#334155"; // Slate road
    ctx.lineWidth = roadWidth;

    ctx.beginPath();
    roadSegments.forEach((seg, idx) => {
      if (idx === 0) {
        ctx.moveTo(seg.centerX, seg.y);
      } else {
        ctx.lineTo(seg.centerX, seg.y);
      }
    });
    ctx.stroke();

    // Draw lane lines (Dashed white center)
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 15]);
    ctx.beginPath();
    roadSegments.forEach((seg, idx) => {
      if (idx === 0) {
        ctx.moveTo(seg.centerX, seg.y);
      } else {
        ctx.lineTo(seg.centerX, seg.y);
      }
    });
    ctx.stroke();
    ctx.setLineDash([]); // Reset dash

    // Draw red/white track borders (Rumble strips)
    ctx.strokeStyle = "#ef4444"; // Red border
    ctx.lineWidth = 6;
    ctx.beginPath();
    roadSegments.forEach((seg, idx) => {
      if (idx % 4 < 2) ctx.strokeStyle = "#ffffff"; // Alternating white strip
      else ctx.strokeStyle = "#ef4444";
      
      const lx = seg.centerX - roadWidth / 2 - 3;
      if (idx === 0) ctx.moveTo(lx, seg.y);
      else ctx.lineTo(lx, seg.y);
    });
    ctx.stroke();

    ctx.beginPath();
    roadSegments.forEach((seg, idx) => {
      if (idx % 4 < 2) ctx.strokeStyle = "#ffffff";
      else ctx.strokeStyle = "#ef4444";

      const rx = seg.centerX + roadWidth / 2 + 3;
      if (idx === 0) ctx.moveTo(rx, seg.y);
      else ctx.lineTo(rx, seg.y);
    });
    ctx.stroke();

    // Draw Player Car (Gleaming yellow sports racer)
    ctx.fillStyle = "#eab308"; // Amber
    ctx.shadowColor = "#eab308";
    ctx.shadowBlur = 10;
    
    ctx.beginPath();
    ctx.roundRect(carX - carWidth / 2, carY, carWidth, carHeight, 6);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Cockpit and tires
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(carX - carWidth / 2 + 4, carY + 12, carWidth - 8, 14); // glass cockpit
    ctx.fillRect(carX - carWidth / 2 - 2, carY + 4, 3, 8); // front left tire
    ctx.fillRect(carX + carWidth / 2 - 1, carY + 4, 3, 8); // front right tire
    ctx.fillRect(carX - carWidth / 2 - 2, carY + 30, 3, 10); // rear left tire
    ctx.fillRect(carX + carWidth / 2 - 1, carY + 30, 3, 10); // rear right tire

    // Dashboard HUD overlay
    ctx.fillStyle = "rgba(10, 10, 15, 0.8)";
    ctx.fillRect(10, 10, 150, 60);
    ctx.strokeStyle = "rgba(139, 92, 246, 0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 150, 60);

    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.font = "10px JetBrains Mono";
    ctx.textAlign = "left";
    ctx.fillText(`TIME LEFT: ${timeLeft}s`, 18, 26);
    ctx.fillText(`SPEED: ${Math.round(speed * 15)} KM/H`, 18, 42);
    ctx.fillText(`SCORE: ${score}`, 18, 58);
  };

  const update = () => {
    if (gameOver) return;

    // Apply acceleration and steer physics
    if (accelerating) {
      speed = Math.min(speed + accel, maxSpeed);
    } else {
      speed = Math.max(speed - friction, 0);
    }

    // Apply steering
    carX += steerDir * (speed * 0.45);

    // Keep player in bounds of screen
    carX = Math.max(carWidth, Math.min(width - carWidth, carX));

    // Dynamic curve offset logic
    trackCurve += Math.sin(Date.now() / 2000) * 0.15; // Road curvature wave

    // Scroll track segments
    for (let i = roadSegments.length - 1; i > 0; i--) {
      roadSegments[i].centerX = roadSegments[i - 1].centerX;
    }
    // Update top segment center to create turns
    roadSegments[0].centerX = width / 2 + Math.sin(Date.now() / 1500) * 110;

    // Check off-road penalties
    // Get corresponding segment center at player's Y coordinate
    const playerSegIndex = Math.floor(carY / segmentHeight);
    const roadCenter = roadSegments[playerSegIndex]?.centerX || width / 2;

    const offRoadOffset = Math.abs(carX - roadCenter);
    if (offRoadOffset > roadWidth / 2 - 10) {
      // Off-road penalty! Drop speed, flash screen slightly
      speed = Math.max(speed - 0.25, 2.5);
      ctx.fillStyle = "rgba(239, 68, 68, 0.08)";
      ctx.fillRect(0, 0, width, height);
    }

    // Update Distance Score based on speed over time
    if (speed > 0.5) {
      score += Math.round(speed * 0.15);
      onScoreUpdate(score);
    }

    draw();
    animationId = requestAnimationFrame(update);
  };

  const handleKeydown = (e) => {
    if (e.key === "ArrowUp" || e.key === "w") {
      e.preventDefault();
      accelerating = true;
    } else if (e.key === "ArrowLeft" || e.key === "a") {
      e.preventDefault();
      steerDir = -1;
    } else if (e.key === "ArrowRight" || e.key === "d") {
      e.preventDefault();
      steerDir = 1;
    }
  };

  const handleKeyup = (e) => {
    if (e.key === "ArrowUp" || e.key === "w") {
      accelerating = false;
    } else if (
      e.key === "ArrowLeft" || e.key === "a" ||
      e.key === "ArrowRight" || e.key === "d"
    ) {
      steerDir = 0;
    }
  };

  // Bind input listeners
  document.addEventListener("keydown", handleKeydown);
  document.addEventListener("keyup", handleKeyup);

  setupTrack();
  update();
}
