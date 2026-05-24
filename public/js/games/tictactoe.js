/* ----------------------------------------------------
   NN Arcade - Tic Tac Toe Game Module (ESM)
---------------------------------------------------- */

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  
  const size = canvas.width;
  const cellSize = size / 3;
  let board = Array(9).fill(null);
  let playerTurn = true;
  let gameOver = false;
  let statusText = "YOUR TURN! (X)";

  // Render Status Text inside canvas or HTML
  const updateStatusText = (text) => {
    statusText = text;
    // We also search for a status DOM element if it exists in the page
    const statusEl = document.getElementById("ttt-status-label");
    if (statusEl) statusEl.innerText = text;
  };

  const checkWinner = (b) => {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (const [a, b_idx, c] of lines) {
      if (b[a] && b[a] === b[b_idx] && b[a] === b[c]) return b[a];
    }
    return null;
  };

  const endGame = (result) => {
    gameOver = true;
    canvas.removeEventListener("click", handleCanvasClick);
    
    let score = 0;
    if (result === "X") {
      updateStatusText("🎉 YOU WIN!");
      score = 100;
    } else if (result === "O") {
      updateStatusText("😅 AI WINS!");
      score = 10;
    } else {
      updateStatusText("🤝 DRAW!");
      score = 50;
    }
    
    draw();
    onScoreUpdate(score);
    setTimeout(() => onGameEnd(score), 1500);
  };

  const draw = () => {
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, size, size);

    // Draw grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    // Vertical lines
    ctx.beginPath();
    ctx.moveTo(cellSize, 20); ctx.lineTo(cellSize, size - 20);
    ctx.moveTo(cellSize * 2, 20); ctx.lineTo(cellSize * 2, size - 20);
    // Horizontal lines
    ctx.moveTo(20, cellSize); ctx.lineTo(size - 20, cellSize);
    ctx.moveTo(20, cellSize * 2); ctx.lineTo(size - 20, cellSize * 2);
    ctx.stroke();

    // Draw Marks (X and O)
    board.forEach((cell, idx) => {
      if (!cell) return;

      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = col * cellSize + cellSize / 2;
      const y = row * cellSize + cellSize / 2;
      const offset = cellSize * 0.25;

      ctx.lineWidth = 10;
      ctx.lineCap = "round";

      if (cell === "X") {
        ctx.strokeStyle = "#06b6d4"; // Electric Cyan
        ctx.shadowColor = "#06b6d4";
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.moveTo(x - offset, y - offset);
        ctx.lineTo(x + offset, y + offset);
        ctx.moveTo(x + offset, y - offset);
        ctx.lineTo(x - offset, y + offset);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "#8b5cf6"; // Violet
        ctx.shadowColor = "#8b5cf6";
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(x, y, cellSize * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.shadowBlur = 0; // Reset
    });
  };

  const aiMove = (b) => {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    
    // 1. Can AI Win?
    for (const line of lines) {
      const vals = line.map(i => b[i]);
      if (vals.filter(v => v === "O").length === 2 && vals.includes(null)) {
        return line[vals.indexOf(null)];
      }
    }
    
    // 2. Can AI Block Player?
    for (const line of lines) {
      const vals = line.map(i => b[i]);
      if (vals.filter(v => v === "X").length === 2 && vals.includes(null)) {
        return line[vals.indexOf(null)];
      }
    }
    
    // 3. Play center if free
    if (!b[4]) return 4;
    
    // 4. Play corners
    const corners = [0,2,6,8].filter(i => !b[i]);
    if (corners.length) {
      return corners[Math.floor(Math.random() * corners.length)];
    }
    
    // 5. Play remaining
    const empty = b.map((v,i) => v === null ? i : -1).filter(i => i >= 0);
    return empty[Math.floor(Math.random() * empty.length)];
  };

  const handleCanvasClick = (e) => {
    if (gameOver || !playerTurn) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const cellX = Math.floor(x / (rect.width / 3));
    const cellY = Math.floor(y / (rect.height / 3));
    const idx = cellY * 3 + cellX;

    if (board[idx]) return;

    board[idx] = "X";
    draw();

    let w = checkWinner(board);
    if (w) {
      endGame(w);
      return;
    }
    if (!board.includes(null)) {
      endGame("draw");
      return;
    }

    playerTurn = false;
    updateStatusText("AI IS THINKING...");

    // AI move timer delay
    setTimeout(() => {
      if (gameOver) return;
      const move = aiMove(board);
      board[move] = "O";
      draw();

      w = checkWinner(board);
      if (w) {
        endGame(w);
        return;
      }
      if (!board.includes(null)) {
        endGame("draw");
        return;
      }

      playerTurn = true;
      updateStatusText("YOUR TURN! (X)");
    }, 600);
  };

  // Bind and paint
  canvas.addEventListener("click", handleCanvasClick);
  updateStatusText("YOUR TURN! (X)");
  draw();
}
