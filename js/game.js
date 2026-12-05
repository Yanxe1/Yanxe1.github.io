(() => {
  const maxLateralSpeed = 0.18; // Screen widths per second.
  const acceleration = 0.55; // Screen widths per second squared.
  const damping = 5; // Exponential slowdown per second.
  const lineWidth = 40; // Canvas pixels.
  const offLineGracePeriod = 0.3; // Seconds outside the forgiving hit area.
  const mobileFollowRate = 4.2; // Exponential pointer-follow rate.
  const baseSpeed = 155;
  const speedGrowth = 0.0075;
  const initialCurveAmount = 0.02;
  const curveGrowth = 0.000008;

  const section = document.querySelector(".line-runner");
  if (!section) return;

  const canvas = section.querySelector("[data-line-runner]");
  const context = canvas.getContext("2d");
  const startButton = section.querySelector("[data-game-start]");
  const restartButton = section.querySelector("[data-game-restart]");
  const playAgainButton = section.querySelector("[data-game-play-again]");
  const livesCount = section.querySelector("[data-lives]");
  const factsCount = section.querySelector("[data-facts-found]");
  const screens = [...section.querySelectorAll("[data-game-screen]")];
  const factCard = section.querySelector("[data-fact-card]");
  const factCopy = section.querySelector("[data-fact-copy]");
  const errorMessage = section.querySelector("[data-game-error]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!context) {
    errorMessage.hidden = false;
    startButton.disabled = true;
    return;
  }

  const segmentLength = 420;
  const itemFacts = [
    { icon: "gem", fact: "My favorite color is black." },
    { icon: "sushi", fact: "My favorite food is sushi." },
    { icon: "wand", fact: "My favorite movie is Harry Potter." },
    { icon: "headphones", fact: "I always listen to music when I study or code. My favorites are The Weeknd and Justin Bieber." },
    { icon: "cube", fact: "Fun fact: I can solve a Rubik's cube." },
  ];
  const keyState = { left: false, right: false };
  const particles = [];

  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let state = "start";
  let lives = 3;
  let factsFound = 0;
  let progress = 0;
  let playerX = 0.5;
  let lateralVelocity = 0;
  let pointerTarget = null;
  let isDragging = false;
  let offLineTime = 0;
  let invulnerability = 0;
  let lastFrame = 0;
  let factTimeout = 0;
  let pathPoints = [];
  let items = [];

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // Extend a gently winding route ahead of the camera.
  function ensurePath(endY) {
    while (pathPoints[pathPoints.length - 1].y < endY) {
      const previous = pathPoints[pathPoints.length - 1];
      const nextY = previous.y + segmentLength;
      const curveAmount = initialCurveAmount + Math.min(0.13, nextY * curveGrowth);
      const nextX = clamp(previous.x + (Math.random() * 2 - 1) * curveAmount, 0.16, 0.84);
      pathPoints.push({ y: nextY, x: nextX });
    }
  }

  function centerAt(worldY) {
    if (worldY <= 0) return pathPoints[0].x;

    const segmentIndex = Math.floor(worldY / segmentLength);
    ensurePath((segmentIndex + 1) * segmentLength);
    const start = pathPoints[segmentIndex];
    const end = pathPoints[segmentIndex + 1];
    const rawProgress = (worldY - start.y) / segmentLength;
    const easedProgress = rawProgress * rawProgress * (3 - 2 * rawProgress);
    return start.x + (end.x - start.x) * easedProgress;
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function updateCounters() {
    livesCount.textContent = String(lives);
    factsCount.textContent = `${factsFound} / ${itemFacts.length}`;
  }

  function showScreen(name) {
    screens.forEach((screen) => {
      screen.hidden = screen.dataset.gameScreen !== name;
    });
  }

  function clearFactCard() {
    window.clearTimeout(factTimeout);
    factCard.classList.remove("is-showing");
    factCard.hidden = true;
  }

  function startGame() {
    state = "running";
    lives = 3;
    factsFound = 0;
    progress = 0;
    playerX = 0.5;
    lateralVelocity = 0;
    pointerTarget = null;
    isDragging = false;
    offLineTime = 0;
    invulnerability = 0;
    keyState.left = false;
    keyState.right = false;
    pathPoints = [{ y: 0, x: 0.5 }];
    ensurePath(1800);
    items = itemFacts.map((item, index) => ({
      ...item,
      worldY: 560 + index * 920,
      collected: false,
    }));
    particles.length = 0;
    updateCounters();
    clearFactCard();
    showScreen(null);
    canvas.focus({ preventScroll: true });
  }

  function showFact(fact) {
    factCopy.textContent = fact;
    factCard.hidden = false;
    factCard.classList.remove("is-showing");
    void factCard.offsetWidth;
    factCard.classList.add("is-showing");
    window.clearTimeout(factTimeout);
    factTimeout = window.setTimeout(clearFactCard, 3200);
  }

  function loseLife() {
    lives -= 1;
    offLineTime = 0;
    invulnerability = 1.1;
    playerX = centerAt(progress);
    lateralVelocity = 0;
    updateCounters();

    if (lives <= 0) {
      state = "game-over";
      showScreen("game-over");
      restartButton.focus({ preventScroll: true });
    }
  }

  function finishGame() {
    state = "complete";
    showScreen("complete");
    playAgainButton.focus({ preventScroll: true });
  }

  function makeParticles(x, y) {
    if (prefersReducedMotion) return;

    for (let index = 0; index < 18; index += 1) {
      const angle = (Math.PI * 2 * index) / 18 + Math.random() * 0.2;
      const speed = 45 + Math.random() * 95;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  function update(deltaTime) {
    if (state === "running") {
      // Advancing the camera makes the road scroll down beneath the robot.
      const speed = prefersReducedMotion ? 125 : baseSpeed + Math.min(90, progress * speedGrowth);
      progress += speed * deltaTime;
      ensurePath(progress + 1800);

      const direction = Number(keyState.right) - Number(keyState.left);
      if (pointerTarget !== null) {
        const follow = 1 - Math.exp(-mobileFollowRate * deltaTime);
        playerX += (pointerTarget - playerX) * follow;
        lateralVelocity = 0;
      } else {
        if (direction !== 0) {
          lateralVelocity = clamp(
            lateralVelocity + direction * acceleration * deltaTime,
            -maxLateralSpeed,
            maxLateralSpeed,
          );
        } else {
          lateralVelocity *= Math.exp(-damping * deltaTime);
        }

        if (Math.abs(lateralVelocity) < 0.001) lateralVelocity = 0;
        playerX += lateralVelocity * deltaTime;
      }
      const boundedPlayerX = clamp(playerX, 0.04, 0.96);
      if (boundedPlayerX !== playerX) lateralVelocity = 0;
      playerX = boundedPlayerX;

      if (invulnerability > 0) {
        invulnerability = Math.max(0, invulnerability - deltaTime);
        offLineTime = 0;
      } else {
        const distanceFromLine = Math.abs(playerX - centerAt(progress)) * width;

        if (distanceFromLine > lineWidth * 0.85) {
          offLineTime += deltaTime;
          if (offLineTime >= offLineGracePeriod) loseLife();
        } else {
          offLineTime = Math.max(0, offLineTime - deltaTime * 2);
        }
      }

      if (state === "running") {
        const playerY = height * 0.78;
        const scale = clamp(height / 430, 0.58, 0.82);

        for (const item of items) {
          if (item.collected || Math.abs(item.worldY - progress) > 24) continue;

          const itemX = centerAt(item.worldY);
          if (Math.abs(playerX - itemX) * width > lineWidth * 0.85) continue;

          item.collected = true;
          factsFound += 1;
          updateCounters();
          makeParticles(itemX * width, playerY - (item.worldY - progress) * scale);
          showFact(item.fact);

          if (factsFound === itemFacts.length) finishGame();
          break;
        }
      }
    }

    particles.forEach((particle) => {
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      particle.vy += 75 * deltaTime;
      particle.life -= deltaTime;
    });
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      if (particles[index].life <= 0) particles.splice(index, 1);
    }
  }

  function drawBackground() {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#bac4ae");
    gradient.addColorStop(1, "#929e89");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const offset = (progress * 0.34) % 46;
    context.fillStyle = "#68756238";
    for (let y = -46 + offset; y < height + 46; y += 46) {
      for (let x = 20; x < width; x += 54) {
        context.beginPath();
        context.arc(x, y, 1.2, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  function drawTrack() {
    const playerY = height * 0.78;
    const scale = clamp(height / 430, 0.58, 0.82);
    ensurePath(progress + (playerY + height) / scale);

    context.beginPath();
    for (let screenY = -12; screenY <= height + 12; screenY += 7) {
      const worldY = Math.max(0, progress + (playerY - screenY) / scale);
      const x = centerAt(worldY) * width;
      if (screenY === -12) context.moveTo(x, screenY);
      else context.lineTo(x, screenY);
    }
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#e3ead8";
    context.lineWidth = lineWidth + 10;
    context.stroke();
    context.strokeStyle = "#111510";
    context.lineWidth = lineWidth;
    context.stroke();
  }

  function drawGem(x, y, radius) {
    context.beginPath();
    context.moveTo(x, y - radius * 0.56);
    context.lineTo(x + radius * 0.42, y - radius * 0.3);
    context.lineTo(x + radius * 0.52, y - radius * 0.02);
    context.lineTo(x + radius * 0.31, y + radius * 0.42);
    context.lineTo(x - radius * 0.31, y + radius * 0.42);
    context.lineTo(x - radius * 0.52, y - radius * 0.02);
    context.lineTo(x - radius * 0.42, y - radius * 0.3);
    context.closePath();
    context.fillStyle = "#080a0c";
    context.fill();
    context.strokeStyle = "#c4f06b";
    context.lineWidth = 1.5;
    context.stroke();

    context.beginPath();
    context.moveTo(x, y - radius * 0.56);
    context.lineTo(x - radius * 0.12, y - radius * 0.02);
    context.lineTo(x - radius * 0.31, y + radius * 0.42);
    context.moveTo(x, y - radius * 0.56);
    context.lineTo(x + radius * 0.12, y - radius * 0.02);
    context.lineTo(x + radius * 0.31, y + radius * 0.42);
    context.moveTo(x - radius * 0.52, y - radius * 0.02);
    context.lineTo(x + radius * 0.52, y - radius * 0.02);
    context.strokeStyle = "#6e777c";
    context.lineWidth = 1;
    context.stroke();
  }

  function drawSushi(x, y, radius) {
    context.beginPath();
    context.ellipse(x, y, radius * 0.6, radius * 0.43, 0, 0, Math.PI * 2);
    context.fillStyle = "#16251d";
    context.fill();
    context.strokeStyle = "#d4ded0";
    context.lineWidth = 1.5;
    context.stroke();

    context.beginPath();
    context.ellipse(x, y, radius * 0.43, radius * 0.3, 0, 0, Math.PI * 2);
    context.fillStyle = "#f0e9d8";
    context.fill();
    context.beginPath();
    context.ellipse(x, y - radius * 0.03, radius * 0.28, radius * 0.19, 0, 0, Math.PI * 2);
    context.fillStyle = "#e58a5b";
    context.fill();
    context.beginPath();
    context.arc(x - radius * 0.09, y - radius * 0.08, radius * 0.045, 0, Math.PI * 2);
    context.fillStyle = "#fff7e8";
    context.fill();
  }

  function drawWand(x, y, radius) {
    context.beginPath();
    context.moveTo(x - radius * 0.45, y + radius * 0.43);
    context.lineTo(x + radius * 0.2, y - radius * 0.22);
    context.lineCap = "round";
    context.strokeStyle = "#9a6844";
    context.lineWidth = radius * 0.18;
    context.stroke();
    context.beginPath();
    context.moveTo(x - radius * 0.43, y + radius * 0.4);
    context.lineTo(x + radius * 0.19, y - radius * 0.22);
    context.strokeStyle = "#e8c99a";
    context.lineWidth = radius * 0.07;
    context.stroke();

    context.beginPath();
    context.moveTo(x + radius * 0.1, y - radius * 0.12);
    context.lineTo(x + radius * 0.35, y - radius * 0.53);
    context.lineTo(x + radius * 0.29, y - radius * 0.22);
    context.lineTo(x + radius * 0.52, y - radius * 0.28);
    context.lineTo(x + radius * 0.19, y + radius * 0.08);
    context.lineTo(x + radius * 0.25, y - radius * 0.13);
    context.closePath();
    context.fillStyle = "#c4f06b";
    context.fill();
  }

  function drawHeadphones(x, y, radius) {
    context.beginPath();
    context.arc(x, y + radius * 0.04, radius * 0.47, Math.PI, 0);
    context.lineCap = "round";
    context.strokeStyle = "#d5dced";
    context.lineWidth = radius * 0.16;
    context.stroke();

    context.fillStyle = "#94a7d1";
    context.fillRect(x - radius * 0.58, y - radius * 0.03, radius * 0.23, radius * 0.52);
    context.fillRect(x + radius * 0.35, y - radius * 0.03, radius * 0.23, radius * 0.52);
    context.fillStyle = "#d5dced";
    context.fillRect(x - radius * 0.53, y + radius * 0.02, radius * 0.13, radius * 0.42);
    context.fillRect(x + radius * 0.4, y + radius * 0.02, radius * 0.13, radius * 0.42);
  }

  function drawRubiksCube(x, y, radius) {
    const colors = [
      ["#e64b42", "#f0eee2", "#2f9d61"],
      ["#f1bd42", "#3269c8", "#f0eee2"],
      ["#2f9d61", "#e64b42", "#f1bd42"],
    ];
    const cellSize = radius * 0.3;
    const gap = Math.max(1, radius * 0.035);
    const size = cellSize * 3 + gap * 2;
    const left = x - size / 2;
    const top = y - size / 2;

    colors.forEach((row, rowIndex) => {
      row.forEach((color, columnIndex) => {
        context.fillStyle = color;
        context.fillRect(
          left + columnIndex * (cellSize + gap),
          top + rowIndex * (cellSize + gap),
          cellSize,
          cellSize,
        );
      });
    });

    context.strokeStyle = "#101310";
    context.lineWidth = 1.5;
    context.strokeRect(left - 1, top - 1, size + 2, size + 2);
  }

  function drawItems(time) {
    const playerY = height * 0.78;
    const scale = clamp(height / 430, 0.58, 0.82);

    items.forEach((item) => {
      if (item.collected) return;
      const screenY = playerY - (item.worldY - progress) * scale;
      if (screenY < -36 || screenY > height + 36) return;

      const x = centerAt(item.worldY) * width;
      const radius = clamp(width * 0.045, 15, 20);
      const pulse = prefersReducedMotion ? 1 : 1 + Math.sin(time * 0.004 + item.worldY) * 0.06;

      context.save();
      context.shadowColor = "#c4f06b";
      context.shadowBlur = 12;
      context.fillStyle = "#20281d";
      context.beginPath();
      context.arc(x, screenY, radius * pulse, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.strokeStyle = "#c4f06b";
      context.lineWidth = 2;
      context.stroke();

      if (item.icon === "gem") drawGem(x, screenY, radius);
      if (item.icon === "sushi") drawSushi(x, screenY, radius);
      if (item.icon === "wand") drawWand(x, screenY, radius);
      if (item.icon === "headphones") drawHeadphones(x, screenY, radius);
      if (item.icon === "cube") drawRubiksCube(x, screenY, radius);
      context.restore();
    });
  }

  function drawRobot(time) {
    const bob = prefersReducedMotion ? 0 : Math.sin(time * 0.008) * 1.2;
    const x = playerX * width;
    const y = height * 0.78 + bob;
    const blinking = invulnerability > 0 && Math.floor(time / 90) % 2 === 0;

    context.save();
    if (blinking) context.globalAlpha = 0.38;
    context.translate(x, y);
    context.fillStyle = "#10151055";
    context.beginPath();
    context.ellipse(0, 13, 16, 6, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#20251f";
    context.fillRect(-13, -10, 5, 23);
    context.fillRect(8, -10, 5, 23);
    context.fillStyle = "#dce7d2";
    context.fillRect(-9, -15, 18, 29);
    context.fillStyle = "#c4f06b";
    context.fillRect(-7, -12, 14, 15);
    context.fillStyle = "#20251f";
    context.fillRect(-7, -22, 14, 9);
    context.fillStyle = "#c4f06b";
    context.fillRect(-4, -19, 3, 3);
    context.fillRect(2, -19, 3, 3);
    context.fillStyle = "#72805f";
    context.fillRect(-3, -27, 6, 5);
    context.restore();
  }

  function drawParticles() {
    particles.forEach((particle) => {
      context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = "#d7f69a";
      context.beginPath();
      context.arc(particle.x, particle.y, 2.2, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  }

  function render(time) {
    drawBackground();
    drawTrack();
    drawItems(time);
    drawRobot(time);
    drawParticles();
  }

  function frame(time) {
    const deltaTime = Math.min((time - lastFrame) / 1000, 0.05);
    lastFrame = time;

    if (!document.hidden) {
      update(deltaTime);
    }
    render(time);
    window.requestAnimationFrame(frame);
  }

  function setPointerTarget(event) {
    const bounds = canvas.getBoundingClientRect();
    pointerTarget = clamp((event.clientX - bounds.left) / bounds.width, 0.04, 0.96);
  }

  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  playAgainButton.addEventListener("click", startGame);

  window.addEventListener("keydown", (event) => {
    if (state !== "running") return;
    const key = event.key.toLowerCase();
    if (key !== "arrowleft" && key !== "arrowright" && key !== "a" && key !== "d") return;

    event.preventDefault();
    if (key === "arrowleft" || key === "a") keyState.left = true;
    if (key === "arrowright" || key === "d") keyState.right = true;
  });

  window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") keyState.left = false;
    if (key === "arrowright" || key === "d") keyState.right = false;
  });

  window.addEventListener("blur", () => {
    keyState.left = false;
    keyState.right = false;
    lateralVelocity = 0;
    isDragging = false;
    pointerTarget = null;
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (state !== "running") return;
    isDragging = true;
    lateralVelocity = 0;
    // Keep drag steering active if a finger moves outside the canvas.
    canvas.setPointerCapture(event.pointerId);
    setPointerTarget(event);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (isDragging) setPointerTarget(event);
  });

  canvas.addEventListener("pointerup", () => {
    isDragging = false;
    pointerTarget = null;
  });

  canvas.addEventListener("pointercancel", () => {
    isDragging = false;
    pointerTarget = null;
  });

  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    lastFrame = 0;
    keyState.left = false;
    keyState.right = false;
    lateralVelocity = 0;
    isDragging = false;
    pointerTarget = null;
  });

  pathPoints = [{ y: 0, x: 0.5 }];
  ensurePath(1800);
  items = itemFacts.map((item, index) => ({
    ...item,
    worldY: 560 + index * 920,
    collected: false,
  }));
  resizeCanvas();
  updateCounters();
  showScreen("start");
  window.requestAnimationFrame(frame);
})();
