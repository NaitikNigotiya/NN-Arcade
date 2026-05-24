/* ----------------------------------------------------
   NN Arcade - Memory Cards Game Module (ESM)
---------------------------------------------------- */

const EMOJIS = ["🎮", "🚀", "⚡", "🔥", "🎯", "🏆", "💎", "🌟"];

export function init(canvas, onScoreUpdate, onGameEnd) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const cols = 4;
  const rows = 4;
  const cardPadding = 12;
  const cardWidth = (size - (cardPadding * (cols + 1))) / cols;
  const cardHeight = (size - (cardPadding * (rows + 1))) / rows;

  let cards = [];
  let flippedIdx = [];
  let matchedPairs = 0;
  let moves = 0;
  let locked = false;
  const startTime = Date.now();
  let elapsed = 0;
  let timerId = null;

  // Initialize pairs and shuffle
  const setupGame = () => {
    const pairs = [...EMOJIS, ...EMOJIS];
    // Fisher-Yates shuffle
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }

    cards = pairs.map((emoji, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = cardPadding + col * (cardWidth + cardPadding);
      const y = cardPadding + row * (cardHeight + cardPadding);

      return {
        id: index,
        emoji,
        x,
        y,
        flipped: false,
        matched: false
      };
    });

    timerId = setInterval(() => {
      elapsed = Math.floor((Date.now() - startTime) / 1000);
      draw();
    }, 1000);
  };

  const endGame = () => {
    clearInterval(timerId);
    canvas.removeEventListener("click", handleCanvasClick);
    
    const moveBonus = Math.max(0, 5000 - (moves * 100));
    const timeBonus = Math.max(0, 5000 - (elapsed * 50));
    const finalScore = Math.min(moveBonus + timeBonus, 10000);

    onScoreUpdate(finalScore);
    setTimeout(() => onGameEnd(finalScore), 1000);
  };

  const draw = () => {
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, size, size);

    // Draw Stats Bar (Top)
    ctx.fillStyle = "rgba(255,255,255,0.02)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    
    // Draw Cards
    cards.forEach((card) => {
      // Card Container
      ctx.fillStyle = card.flipped || card.matched ? "#131326" : "#1a1a2e";
      ctx.strokeStyle = card.matched 
        ? "#10b981" // Emerald
        : card.flipped 
          ? "#8b5cf6" // Violet
          : "rgba(255, 255, 255, 0.08)";
          
      ctx.lineWidth = 2;
      
      // Shadow glow for selected/matched
      if (card.matched) {
        ctx.shadowColor = "#10b981";
        ctx.shadowBlur = 8;
      } else if (card.flipped) {
        ctx.shadowColor = "#8b5cf6";
        ctx.shadowBlur = 8;
      }

      ctx.beginPath();
      ctx.roundRect(card.x, card.y, cardWidth, cardHeight, 8);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset

      // Card Content
      if (card.flipped || card.matched) {
        ctx.fillStyle = "#ffffff";
        ctx.font = `${cardWidth * 0.4}px Inter`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(card.emoji, card.x + cardWidth / 2, card.y + cardHeight / 2);
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
        ctx.font = `bold ${cardWidth * 0.35}px Orbitron`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", card.x + cardWidth / 2, card.y + cardHeight / 2);
      }
    });

    // Sub-text Stats inside canvas overlay
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.font = "12px JetBrains Mono";
    ctx.textAlign = "left";
    ctx.fillText(`MOVES: ${moves}  |  PAIRS: ${matchedPairs}/${EMOJIS.length}  |  TIME: ${formatTime(elapsed)}`, 16, size - 12);
  };

  const formatTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleCanvasClick = (e) => {
    if (locked) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * size;
    const y = ((e.clientY - rect.top) / rect.height) * size;

    // Find clicked card
    const clickedCard = cards.find(
      (c) => x >= c.x && x <= c.x + cardWidth && y >= c.y && y <= c.y + cardHeight
    );

    if (!clickedCard || clickedCard.flipped || clickedCard.matched) return;

    clickedCard.flipped = true;
    draw();

    flippedIdx.push(clickedCard.id);

    if (flippedIdx.length === 2) {
      moves++;
      onScoreUpdate(Math.max(0, 10000 - (moves * 100) - (elapsed * 50)));
      locked = true;
      
      const [first, second] = flippedIdx;
      if (cards[first].emoji === cards[second].emoji) {
        // Match!
        setTimeout(() => {
          cards[first].matched = true;
          cards[second].matched = true;
          matchedPairs++;
          flippedIdx = [];
          locked = false;
          
          if (matchedPairs === EMOJIS.length) {
            endGame();
          }
          draw();
        }, 300);
      } else {
        // No match
        setTimeout(() => {
          cards[first].flipped = false;
          cards[second].flipped = false;
          flippedIdx = [];
          locked = false;
          draw();
        }, 1000);
      }
    }
  };

  canvas.addEventListener("click", handleCanvasClick);
  setupGame();
  draw();
}
