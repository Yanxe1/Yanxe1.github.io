(() => {
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function createExperience(root) {
    const canvas = root.querySelector("[data-cabin-canvas]");
    if (!(canvas instanceof HTMLCanvasElement)) throw new Error("The cabin experience needs a canvas element.");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This browser could not create the cabin experience canvas.");

    const config = window.CABIN_CONFIG;
    const forest = window.CABIN_FOREST.create(config);
    const mobile = window.matchMedia("(max-width: 700px)").matches || navigator.maxTouchPoints > 0;
    const particles = window.CABIN_PARTICLES.create(config, mobile);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 1;
    let height = 1;
    let dpr = 1;
    let inView = false;
    let time = 0;
    let lastFrame = 0;
    let lastStepX = config.startX;
    let footprintSide = 0;
    let footprintTimer = 0;
    let breathTimer = 1.4;
    let smokeTimer = 0;
    let slowFrameTime = 0;
    let recoveryTime = 0;
    let quality = 1;
    let pointer = null;
    let dragging = false;
    let destroyed = false;
    let entryTime = 0;
    let entryStarted = false;
    let entryComplete = false;
    let doorProgress = 0;
    let entryFade = 0;
    let entryZoom = 1;
    const keys = new Set();
    const footprints = [];
    const player = {
      x: config.startX,
      velocity: 0,
      facing: 1,
      step: 0,
      lanternPower: 1,
    };
    const camera = { x: 0 };

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      forest.resize(width, height);
      particles.resize(width, height);
    }

    function isEditable(target) {
      return target instanceof HTMLElement
        && (target.isContentEditable || target.matches("input, textarea, select, button, a"));
    }

    function handleKeyDown(event) {
      if (!inView || document.hidden || !["ArrowRight", "ArrowLeft", "d", "D", "a", "A"].includes(event.key)) return;
      if (isEditable(event.target) && event.target !== canvas) return;
      keys.add(event.key.toLowerCase());
      if (event.key.startsWith("Arrow")) keys.add(event.key);
      event.preventDefault();
      canvas.focus({ preventScroll: true });
    }

    function handleKeyUp(event) {
      keys.delete(event.key.toLowerCase());
      keys.delete(event.key);
    }

    function clearKeys() {
      keys.clear();
    }

    function handleVisibilityChange() {
      lastFrame = 0;
      if (document.hidden) clearKeys();
    }

    function handlePointerDown(event) {
      if (entryStarted || !inView) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      pointer = {
        id: event.pointerId,
        startX: event.clientX,
        lastX: event.clientX,
        startPlayerX: player.x,
        goalX: player.x,
      };
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event) {
      if (!dragging || !pointer || event.pointerId !== pointer.id) return;
      const deltaX = event.clientX - pointer.startX;
      pointer.goalX = clamp(
        pointer.startPlayerX + deltaX * (mobile ? 2.8 : 2),
        0,
        config.worldLength - 80,
      );
      pointer.lastX = event.clientX;
    }

    function releasePointer(event) {
      if (!pointer || (event && event.pointerId !== pointer.id)) return;
      dragging = false;
      pointer = null;
    }

    function getDirection() {
      const right = keys.has("arrowright") || keys.has("d");
      const left = keys.has("arrowleft") || keys.has("a");
      return Number(right) - Number(left);
    }

    function addFootprint() {
      footprints.push({
        x: player.x - player.facing * 12,
        y: height * 0.82 - 1,
        side: footprintSide,
        age: 0,
      });
      footprintSide = 1 - footprintSide;
      if (footprints.length > config.effects.footprintCap) footprints.shift();
    }

    function updateFootprints(delta) {
      footprints.forEach((footprint) => {
        footprint.age += delta;
      });
      while (footprints.length && footprints[0].age > 20) footprints.shift();
    }

    function drawFootprints() {
      context.save();
      footprints.forEach((footprint) => {
        const x = footprint.x - camera.x;
        if (x < -40 || x > width + 40) return;
        const alpha = clamp(1 - footprint.age / 20, 0, 1) * 0.34;
        context.globalAlpha = alpha;
        context.fillStyle = "#637f8e";
        context.beginPath();
        context.ellipse(x, footprint.y + footprint.side * 2, 5, 2.1, -0.16, 0, Math.PI * 2);
        context.fill();
      });
      context.restore();
    }

    function startEntry() {
      if (entryStarted) return;
      entryStarted = true;
      entryTime = 0;
      keys.clear();
      dragging = false;
      pointer = null;
    }

    function updateEntry(delta) {
      entryTime += delta;
      doorProgress = clamp(entryTime / 0.5, 0, 1);
      const stepIn = clamp((entryTime - 0.24) / 0.68, 0, 1);
      player.x = entryTargetX + stepIn * 49;
      player.velocity = stepIn < 1 ? 49 / 0.68 : 0;
      entryFade = clamp((entryTime - 0.48) / 0.72, 0, 1);
      entryZoom = 1 + clamp(entryTime / 1.2, 0, 1) * (config.camera.zoom - 1);
      if (entryTime >= config.movement.entryDuration) {
        entryComplete = true;
        player.velocity = 0;
      }
    }

    const entryTargetX = config.forest.cabinX
      + config.forest.doorLocalX
      - config.forest.doorApproachOffset;

    function update(delta, frameMs) {
      time += delta;
      particles.update(delta, time, camera.x);
      updateFootprints(delta);

      if (frameMs > 24) {
        slowFrameTime += delta;
        recoveryTime = 0;
        if (slowFrameTime > 1.4 && quality > 0.55) {
          quality = Math.max(0.55, quality - 0.15);
          particles.setQuality(quality);
          slowFrameTime = 0;
        }
      } else {
        slowFrameTime = Math.max(0, slowFrameTime - delta * 0.6);
        recoveryTime += delta;
        if (recoveryTime > 6 && quality < 1) {
          quality = Math.min(1, quality + 0.1);
          particles.setQuality(quality);
          recoveryTime = 0;
        }
      }

      if (!entryStarted) {
        const keyboardDirection = getDirection();
        let desiredVelocity = keyboardDirection * config.movement.maxSpeed;
        if (dragging && pointer) {
          const error = pointer.goalX - player.x;
          desiredVelocity = clamp(error * 3.2, -config.movement.maxSpeed, config.movement.maxSpeed);
        }
        if (desiredVelocity !== 0) {
          player.velocity += clamp(
            desiredVelocity - player.velocity,
            -config.movement.acceleration * delta,
            config.movement.acceleration * delta,
          );
        } else {
          player.velocity *= Math.exp(-config.movement.friction * delta);
          if (Math.abs(player.velocity) < 3) player.velocity = 0;
        }
        player.x = clamp(player.x + player.velocity * delta, 0, config.worldLength - 30);
        if (Math.abs(player.velocity) > 5) player.facing = Math.sign(player.velocity);
        player.step += Math.abs(player.velocity) * delta * 0.038;

        if (Math.abs(player.x - lastStepX) > 18 && player.velocity !== 0) {
          addFootprint();
          particles.emitSnowPuff(player.x, height * 0.82 - 2, player.facing);
          lastStepX = player.x;
        }
        breathTimer -= delta;
        if (breathTimer <= 0) {
          particles.emitBreath(player.x, height * 0.82 - 57, player.facing);
          breathTimer = 2.1 + Math.random() * 1.2;
        }
        if (player.x >= entryTargetX) startEntry();
      } else if (!entryComplete) {
        updateEntry(delta);
      }

      smokeTimer -= delta;
      if (smokeTimer <= 0) {
        const groundY = height * 0.82;
        const wallTop = groundY + 2 - config.forest.cabinHeight + 112;
        const chimneyY = wallTop - config.forest.cabinChimneyOffsetY - 8;
        particles.emitSmoke(
          config.forest.cabinX + config.forest.cabinChimneyOffsetX + 12,
          chimneyY,
        );
        smokeTimer = 0.12;
      }

      const desiredCameraX = clamp(
        player.x - width * config.camera.followAt,
        0,
        Math.max(0, config.worldLength - width),
      );
      const cameraEase = 1 - Math.exp(-config.camera.easing * delta);
      camera.x += (desiredCameraX - camera.x) * cameraEase;
    }

    function drawEntryFade() {
      if (entryFade <= 0) return;
      context.save();
      context.globalAlpha = entryFade;
      const warm = context.createRadialGradient(width * 0.52, height * 0.52, 4, width * 0.52, height * 0.52, Math.max(width, height) * 0.8);
      warm.addColorStop(0, "#8c5734");
      warm.addColorStop(0.62, "#362c2c");
      warm.addColorStop(1, "#101d26");
      context.fillStyle = warm;
      context.fillRect(0, 0, width, height);
      context.restore();
    }

    function draw() {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      context.save();
      context.translate(width * 0.5, height * 0.5);
      context.scale(entryZoom, entryZoom);
      context.translate(-width * 0.5, -height * 0.5);
      particles.drawBackSnow(context);
      forest.draw(context, camera.x, time, particles.wind, doorProgress, particles);
      particles.drawMidSnow(context);
      drawFootprints();
      window.CABIN_CHARACTER.draw(
        context,
        player.x - camera.x,
        height * 0.82,
        time,
        player.velocity,
        player.facing,
        particles.wind,
        player.lanternPower,
      );
      particles.drawWorld(context, camera.x);
      particles.drawFrontSnow(context);
      drawEntryFade();
      context.restore();
    }

    function frame(timestamp) {
      if (destroyed) return;
      if (document.hidden) {
        lastFrame = 0;
        requestAnimationFrame(frame);
        return;
      }
      if (!lastFrame) lastFrame = timestamp;
      const frameMs = Math.max(0, timestamp - lastFrame);
      const delta = Math.min(0.05, frameMs / 1000);
      lastFrame = timestamp;
      update(delta, frameMs);
      draw();
      requestAnimationFrame(frame);
    }

    const observer = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (!inView) {
        keys.clear();
        dragging = false;
        pointer = null;
      }
    }, { threshold: 0.05 });
    observer.observe(root);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearKeys);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("lostpointercapture", releasePointer);
    const handleMotionChange = () => {
      quality = reducedMotion.matches ? 0.6 : 1;
      particles.setQuality(quality);
    };
    if (reducedMotion.matches) handleMotionChange();
    reducedMotion.addEventListener("change", handleMotionChange);

    resize();
    requestAnimationFrame(frame);
    return {
      destroy() {
        destroyed = true;
        observer.disconnect();
        resizeObserver.disconnect();
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("keyup", handleKeyUp);
        window.removeEventListener("blur", clearKeys);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        reducedMotion.removeEventListener("change", handleMotionChange);
        canvas.removeEventListener("pointerdown", handlePointerDown);
        canvas.removeEventListener("pointermove", handlePointerMove);
        canvas.removeEventListener("pointerup", releasePointer);
        canvas.removeEventListener("pointercancel", releasePointer);
        canvas.removeEventListener("lostpointercapture", releasePointer);
      },
    };
  }

  function initialize() {
    document.querySelectorAll("[data-cabin-experience]").forEach((root) => {
      if (!root.cabinExperience) root.cabinExperience = createExperience(root);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
