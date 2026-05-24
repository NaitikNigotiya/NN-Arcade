/* ----------------------------------------------------
   NN Arcade - Drawing Speed Game (ESM)
---------------------------------------------------- */

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;

  // Shapes and keypoints
  const SHAPES = [
    {
      name: "CIRCLE",
      hint: "Trace a circular path along the dots",
      getTargets: () => {
        const points = [];
        const cx = size / 2;
        const cy = size / 2 - 20;
        const r = 90;
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
          points.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
        }
        return points;
      }
    },
    {
      name: "SQUARE",
      hint: "Trace a box contour along the dots",
      getTargets: () => {
        const points = [];
        const x1 = 100, x2 = 300;
        const y1 = 80, y2 = 280;
        // Interpolate edges
        for (let x = x1; x <= x2; x += 15) {
          points.push({ x, y: y1 });
          points.push({ x, y: y2 });
        }
        for (let y = y1; y <= y2; y += 15) {
          points.push({ x: x1, y });
          points.push({ x: x2, y });
        }
        return points;
      }
    },
    {
      name: "TRIANGLE",
      hint: "Trace a pyramid contour along the dots",
      getTargets: () => {
        const points = [];
        const p1 = { x: 200, y: 70 };
        const p2 = { x: 90, y: 280 };
        const p3 = { x: 310, y: 280 };
        
        const lerp = (start, end, t) => ({
          x: start.x + (end.x - start.x) * t,
          y: start.y + (end.y - start.y) * t
        });

        for (let t = 0; t <= 1; t += 0.06) {
          points.push(lerp(p1, p2, t));
          points.push(lerp(p2, p3, t));
          points.push(lerp(p3, p1, t));
        }
        return points;
      }
    }
  ];

  // Pick random shape
  const activeShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const targetKeypoints = activeShape.getTargets();

  // Active drawing paths
  let drawnPoints = [];
  let isDrawing = false;
  let timeLeft = 12; // 12 seconds countdown
  let timerId = null;
  let gameOver = false;

  // Custom Button regions drawn directly on canvas bottom
  const clearBtn = { x: 20, y: size - 60, w: 160, h: 42, text: "CLEAR CANVAS" };
  const submitBtn = { x: size - 180, y: size - 60, w: 160, h: 42, text: "SUBMIT TRACE" };

  const setupGame = () => {
    timerId = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        evaluateAndSubmit();
      }
      draw();
    }, 1000);
  };

  const evaluateAndSubmit = () => {
    if (gameOver) return;
    gameOver = true;
    clearInterval(timerId);

    // Unbind listeners
    canvas.removeEventListener("mousedown", handleMouseDown);
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
    
    canvas.removeEventListener("touchstart", handleTouchStart);
    window.removeEventListener("touchmove", handleTouchMove);
    window.removeEventListener("touchend", handleTouchEnd);

    // Calculate accuracy
    if (drawnPoints.length < 5) {
      // Didn't draw anything significant
      onScoreUpdate(0);
      onGameEnd(0);
      return;
    }

    let totalMinDist = 0;
    targetKeypoints.forEach((tgt) => {
      // Find closest drawn point
      let minDist = Infinity;
      drawnPoints.forEach((drn) => {
        const d = Math.hypot(drn.x - tgt.x, drn.y - tgt.y);
        if (d < minDist) minDist = d;
      });
      totalMinDist += minDist;
    });

    const avgDist = totalMinDist / targetKeypoints.length;
    // Score out of 100 accuracy, multiplier makes max 200 score
    const accuracy = Math.max(0, Math.round(100 - (avgDist / 1.8)));
    const finalScore = accuracy * 2;

    onScoreUpdate(finalScore);
    drawResultOverlay(accuracy, finalScore);
    setTimeout(() => onGameEnd(finalScore), 1500);
  };

  const draw = () => {
    // Void background
    ctx.fillStyle = "#05050f";
    ctx.fillRect(0, 0, size, size);

    // Draw Template Skeleton (Dim Neon Dots)
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    targetKeypoints.forEach((tgt) => {
      ctx.beginPath();
      ctx.arc(tgt.x, tgt.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw User Trace line (Vibrant Cyan Glow brush)
    if (drawnPoints.length > 1) {
      ctx.strokeStyle = "#06b6d4"; // Cyan
      ctx.shadowColor = "#06b6d4";
      ctx.shadowBlur = 8;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(drawnPoints[0].x, drawnPoints[0].y);
      for (let i = 1; i < drawnPoints.length; i++) {
        ctx.lineTo(drawnPoints[i].x, drawnPoints[i].y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset
    }

    // Divider Line above buttons
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, size - 80);
    ctx.lineTo(size, size - 80);
    ctx.stroke();

    // Draw Bottom Buttons
    // 1. Clear Button
    ctx.fillStyle = "#1e1b4b";
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.roundRect(clearBtn.x, clearBtn.y, clearBtn.w, clearBtn.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 10px Orbitron";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(clearBtn.text, clearBtn.x + clearBtn.w / 2, clearBtn.y + clearBtn.h / 2);

    // 2. Submit Button
    ctx.fillStyle = "#7c3aed"; // Violet
    ctx.beginPath();
    ctx.roundRect(submitBtn.x, submitBtn.y, submitBtn.w, submitBtn.h, 6);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillText(submitBtn.text, submitBtn.x + submitBtn.w / 2, submitBtn.y + submitBtn.h / 2);

    // Shape Instructions & Countdown text (HUD top)
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.font = "bold 13px Orbitron";
    ctx.textAlign = "center";
    ctx.fillText(`TASK: TRACE A ${activeShape.name}`, size / 2, 28);
    
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.font = "10px Inter";
    ctx.fillText(activeShape.hint, size / 2, 44);

    ctx.fillStyle = timeLeft <= 3 ? "#ef4444" : "#10b981"; // Red flash warning
    ctx.font = "bold 12px JetBrains Mono";
    ctx.textAlign = "right";
    ctx.fillText(`TIME: ${timeLeft}s`, size - 20, 30);
  };

  const drawResultOverlay = (accuracy, finalScore) => {
    ctx.fillStyle = "rgba(10, 10, 15, 0.9)";
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 1.8rem Orbitron";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DRAWING SUBMITTED!", size / 2, size / 2 - 40);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 2.5rem Orbitron";
    ctx.fillText(`${accuracy}% ACCURACY`, size / 2, size / 2 + 10);

    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.font = "1.1rem JetBrains Mono";
    ctx.fillText(`+${finalScore} XP / Coins`, size / 2, size / 2 + 50);
  };

  // Drawing event handlers
  const startDraw = (clientX, clientY) => {
    if (gameOver) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * size;
    const y = ((clientY - rect.top) / rect.height) * size;

    // Check button click hits first
    if (y >= size - 80) {
      handleButtonClick(x, y);
      return;
    }

    isDrawing = true;
    drawnPoints.push({ x, y });
    draw();
  };

  const moveDraw = (clientX, clientY) => {
    if (!isDrawing || gameOver) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * size;
    const y = ((clientY - rect.top) / rect.height) * size;

    // Boundary check to prevent drawing over button HUD
    if (y < size - 80) {
      drawnPoints.push({ x, y });
      draw();
    }
  };

  const stopDraw = () => {
    isDrawing = false;
  };

  const handleButtonClick = (x, y) => {
    // Clear check
    if (
      x >= clearBtn.x && x <= clearBtn.x + clearBtn.w &&
      y >= clearBtn.y && y <= clearBtn.y + clearBtn.h
    ) {
      drawnPoints = [];
      draw();
    }
    // Submit check
    else if (
      x >= submitBtn.x && x <= submitBtn.x + submitBtn.w &&
      y >= submitBtn.y && y <= submitBtn.y + submitBtn.h
    ) {
      evaluateAndSubmit();
    }
  };

  // Mouse hooks
  const handleMouseDown = (e) => startDraw(e.clientX, e.clientY);
  const handleMouseMove = (e) => moveDraw(e.clientX, e.clientY);
  const handleMouseUp = () => stopDraw();

  // Touch hooks
  const handleTouchStart = (e) => {
    if (e.touches.length) {
      startDraw(e.touches[0].clientX, e.touches[0].clientY);
    }
  };
  const handleTouchMove = (e) => {
    if (e.touches.length) {
      moveDraw(e.touches[0].clientX, e.touches[0].clientY);
    }
  };
  const handleTouchEnd = () => stopDraw();

  // Bind all event listeners
  canvas.addEventListener("mousedown", handleMouseDown);
  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mouseup", handleMouseUp);

  canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
  window.addEventListener("touchmove", handleTouchMove, { passive: true });
  window.addEventListener("touchend", handleTouchEnd);

  setupGame();
  draw();
}
