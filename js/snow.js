(() => {
  // Keep the entire snowfall in one capped-resolution canvas and one frame loop.
  const canvas = document.querySelector("[data-winter-snow]");
  const context = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !context) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileViewport = window.matchMedia("(max-width: 700px), (pointer: coarse)");
  const flakes = [];
  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let frameId = 0;
  let lastFrameTime = 0;
  let wind = 0;
  let targetWind = 0;

  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const flakeCount = () => mobileViewport.matches ? 42 : 120;

  function makeFlake(randomY = false) {
    return {
      x: randomBetween(0, width),
      y: randomY ? randomBetween(0, height) : randomBetween(-height * 0.15, -4),
      size: randomBetween(0.7, 2.8),
      speed: randomBetween(18, 62),
      drift: randomBetween(-10, 10),
      opacity: randomBetween(0.22, 0.78),
    };
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    while (flakes.length < flakeCount()) flakes.push(makeFlake(true));
    flakes.length = flakeCount();
  }

  function drawFrame(time) {
    frameId = 0;
    if (document.hidden || document.body.classList.contains("winter-snow-off") || reducedMotion.matches) return;

    const delta = Math.min((time - (lastFrameTime || time)) / 1000, 0.05);
    lastFrameTime = time;
    wind += (targetWind - wind) * Math.min(1, delta * 0.8);
    context.clearRect(0, 0, width, height);

    flakes.forEach((flake) => {
      flake.y += flake.speed * delta;
      flake.x += (flake.drift + wind) * delta;

      if (flake.y > height + 5) {
        flake.y = -5;
        flake.x = randomBetween(0, width);
      }
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;

      context.globalAlpha = flake.opacity;
      context.fillStyle = "#e9f5ff";
      context.beginPath();
      context.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
      context.fill();
    });

    context.globalAlpha = 1;
    frameId = window.requestAnimationFrame(drawFrame);
  }

  function stopSnow() {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrameTime = 0;
    context.clearRect(0, 0, width, height);
  }

  function syncSnow() {
    stopSnow();
    if (document.hidden || document.body.classList.contains("winter-snow-off") || reducedMotion.matches) return;
    frameId = window.requestAnimationFrame(drawFrame);
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || mobileViewport.matches) return;
    targetWind = ((event.clientX / Math.max(width, 1)) - 0.5) * 16;
  }, { passive: true });
  window.addEventListener("pointerleave", () => { targetWind = 0; }, { passive: true });
  document.addEventListener("visibilitychange", syncSnow);
  new MutationObserver(syncSnow).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  reducedMotion.addEventListener?.("change", syncSnow);
  mobileViewport.addEventListener?.("change", resizeCanvas);

  resizeCanvas();
  syncSnow();
})();
