(() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const smoothstep = (value) => {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
  };

  function createExperience(root) {
    const config = window.CABIN_CONFIG;
    const canvas = root.querySelector("[data-cabin-canvas]");
    if (!(canvas instanceof HTMLCanvasElement)) throw new Error("The cabin experience needs a canvas element.");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This browser could not create the cabin experience canvas.");

    const forest = window.CABIN_FOREST.create(config);
    const interior = window.CABIN_INTERIOR.create(config);
    const mobile = window.matchMedia("(max-width: 700px)").matches || navigator.maxTouchPoints > 0;
    root.classList.toggle("is-touch-layout", mobile);
    const particles = window.CABIN_PARTICLES.create(config, mobile);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const interiorCanvas = document.createElement("canvas");
    const interiorContext = interiorCanvas.getContext("2d", { alpha: false });
    if (!interiorContext) throw new Error("Unable to create the cabin interior render surface.");

    let width = 1;
    let height = 1;
    let dpr = 1;
    let visible = false;
    let listMode = false;
    let motionListMode = reducedMotion.matches;
    let destroyed = false;
    let rafId = 0;
    let time = 0;
    let lastFrame = 0;
    let lastStepX = config.startX;
    let footprintSide = 0;
    let breathTimer = 1.4;
    let smokeTimer = 0;
    let fireTimer = 0;
    let slowFrameTime = 0;
    let recoveryTime = 0;
    let quality = reducedMotion.matches ? 0.6 : 1;
    let pointer = null;
    let dragging = false;
    let mode = "forest";
    let entryTime = 0;
    let entryOriginX = 0;
    let entryFade = 0;
    let doorProgress = 0;
    let entryZoom = 1;
    let finishReached = false;
    const keys = new Set();
    const footprints = [];
    const controlDirections = new Map();
    const player = {
      x: config.startX,
      velocity: 0,
      facing: 1,
      step: 0,
      lanternPower: 1,
    };
    const forestCamera = { x: 0 };
    const roomCamera = { x: 0 };
    const entryTargetX = config.forest.cabinX
      + config.forest.doorLocalX
      - config.forest.doorApproachOffset;
    const totalPathLength = entryTargetX + config.interior.finishX;

    let ui;

    function scheduleFrame() {
      if (!rafId && !destroyed && !document.hidden && !listMode && !reducedMotion.matches) {
        rafId = requestAnimationFrame(frame);
      }
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      interiorCanvas.width = canvas.width;
      interiorCanvas.height = canvas.height;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      interiorContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      forest.resize(width, height);
      particles.resize(width, height);
    }

    function isEditable(target) {
      return target instanceof HTMLElement
        && (target.isContentEditable || target.matches("input, textarea, select, button, a"));
    }

    function handleKeyDown(event) {
      if (!visible || document.hidden || listMode || reducedMotion.matches) return;
      if (!["ArrowRight", "ArrowLeft", "d", "D", "a", "A"].includes(event.key)) return;
      const walkingButton = event.target instanceof Element && event.target.closest("[data-direction]");
      if (isEditable(event.target) && event.target !== canvas && !walkingButton) return;
      keys.add(event.key.toLowerCase());
      if (event.key.startsWith("Arrow")) keys.add(event.key);
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") ui.setKeyPressed("left", true);
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") ui.setKeyPressed("right", true);
      event.preventDefault();
      if (event.target !== walkingButton) canvas.focus({ preventScroll: true });
    }

    function handleKeyUp(event) {
      keys.delete(event.key.toLowerCase());
      keys.delete(event.key);
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        ui.setKeyPressed("left", keys.has("arrowleft") || keys.has("a"));
      }
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        ui.setKeyPressed("right", keys.has("arrowright") || keys.has("d"));
      }
    }

    function clearKeys() {
      keys.clear();
      controlDirections.clear();
      ui?.setKeyPressed("left", false);
      ui?.setKeyPressed("right", false);
      ui?.clearControls();
    }

    function controlDown(direction, id) {
      if (!visible || document.hidden || listMode || reducedMotion.matches) return false;
      controlDirections.set(id, direction);
      scheduleFrame();
      return true;
    }

    function controlUp(id) {
      controlDirections.delete(id);
    }

    function handlePointerDown(event) {
      if (!visible || listMode || mode === "entry") return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      pointer = {
        id: event.pointerId,
        startX: event.clientX,
        startPlayerX: player.x,
        goalX: player.x,
      };
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event) {
      if (!dragging || !pointer || event.pointerId !== pointer.id) return;
      const deltaX = event.clientX - pointer.startX;
      const multiplier = mobile ? 2.8 : 2;
      const maxX = mode === "forest" ? config.worldLength - 30 : config.interior.length - 30;
      pointer.goalX = clamp(pointer.startPlayerX + deltaX * multiplier, 0, maxX);
    }

    function releasePointer(event) {
      if (!pointer || (event && event.pointerId !== pointer.id)) return;
      dragging = false;
      pointer = null;
    }

    function getDirection() {
      const controlled = [...controlDirections.values()];
      return Number(keys.has("arrowright") || keys.has("d") || controlled.includes("right"))
        - Number(keys.has("arrowleft") || keys.has("a") || controlled.includes("left"));
    }

    function addFootprint() {
      footprints.push({
        x: player.x - player.facing * 12,
        age: 0,
        side: footprintSide,
      });
      footprintSide = 1 - footprintSide;
      if (footprints.length > config.effects.footprintCap) footprints.shift();
    }

    function drawFootprints(cameraX) {
      context.save();
      footprints.forEach((footprint) => {
        const x = footprint.x - cameraX;
        if (x < -40 || x > width + 40) return;
        context.globalAlpha = clamp(1 - footprint.age / 20, 0, 1) * 0.32;
        context.fillStyle = mode === "forest" || mode === "entry" ? "#637f8e" : "#392b27";
        context.beginPath();
        context.ellipse(x, height * 0.82 + footprint.side * 2, 5, 2.1, -0.16, 0, Math.PI * 2);
        context.fill();
      });
      context.restore();
    }

    function clearEntryState() {
      entryTime = 0;
      entryFade = 0;
      doorProgress = 0;
      entryZoom = 1;
    }

    function startEntry() {
      mode = "entry";
      entryTime = 0;
      entryOriginX = entryTargetX - 70;
      player.x = entryTargetX;
      player.velocity = 0;
      dragging = false;
      pointer = null;
    }

    function findStepIndex(x) {
      const steps = config.interior.steps;
      let index = 0;
      for (let nextIndex = 1; nextIndex < steps.length; nextIndex += 1) {
        const midpoint = (steps[nextIndex - 1].x + steps[nextIndex].x) / 2;
        if (x < midpoint) break;
        index = nextIndex;
      }
      return index;
    }

    function triggerFinish() {
      if (finishReached) return;
      finishReached = true;
      const groundY = height * 0.82;
      particles.emitSparks(config.interior.treeX, groundY - 250, 78);
      for (let burst = 0; burst < 8; burst += 1) {
        particles.emitSnowPuff(config.interior.treeX + (burst - 4) * 24, groundY - 130 - (burst % 3) * 22, burst % 2 ? 1 : -1);
      }
    }

    function resetJourney() {
      clearKeys();
      mode = "forest";
      player.x = config.startX;
      player.velocity = 0;
      player.facing = 1;
      player.step = 0;
      player.lanternPower = 1;
      forestCamera.x = 0;
      roomCamera.x = 0;
      lastStepX = player.x;
      footprints.length = 0;
      finishReached = false;
      smokeTimer = 0;
      fireTimer = 0;
      listMode = false;
      clearEntryState();
      ui.reset();
      lastFrame = 0;
      scheduleFrame();
    }

    function updateMovement(delta, maxX) {
      const direction = getDirection();
      let desiredVelocity = direction * config.movement.maxSpeed;
      if (dragging && pointer) {
        desiredVelocity = clamp((pointer.goalX - player.x) * 3.2, -config.movement.maxSpeed, config.movement.maxSpeed);
      }
      if (desiredVelocity !== 0) ui.setStarted();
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
      player.x = clamp(player.x + player.velocity * delta, 0, maxX);
      if (Math.abs(player.velocity) > 5) player.facing = Math.sign(player.velocity);
      player.step += Math.abs(player.velocity) * delta * 0.038;

      if (Math.abs(player.x - lastStepX) > 18 && player.velocity !== 0) {
        addFootprint();
        if (mode === "forest") particles.emitSnowPuff(player.x, height * 0.82 - 2, player.facing);
        lastStepX = player.x;
      }
    }

    function update(delta, frameMs) {
      time += delta;
      particles.update(delta, time, mode === "forest" || mode === "entry" ? forestCamera.x : roomCamera.x);
      footprints.forEach((footprint) => {
        footprint.age += delta;
      });
      while (footprints.length && footprints[0].age > 20) footprints.shift();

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

      if (mode === "forest") {
        updateMovement(delta, config.worldLength - 30);
        breathTimer -= delta;
        if (breathTimer <= 0) {
          particles.emitBreath(player.x, height * 0.82 - 57, player.facing);
          breathTimer = 2.1 + Math.random() * 1.2;
        }
        smokeTimer -= delta;
        if (smokeTimer <= 0) {
          const groundY = height * 0.82;
          const verticalScale = Math.min(1, height * 0.68 / (config.forest.cabinHeight + 55));
          const wallTop = groundY - config.forest.cabinHeight + 112;
          const chimneyY = groundY + (wallTop - config.forest.cabinChimneyOffsetY - 8 - groundY) * verticalScale;
          particles.emitSmoke(
            config.forest.cabinX + config.forest.cabinChimneyOffsetX + 12,
            chimneyY,
          );
          smokeTimer = 0.12;
        }
        if (player.x >= entryTargetX) startEntry();
      } else if (mode === "entry") {
        entryTime += delta;
        doorProgress = clamp(entryTime / 0.5, 0, 1);
        const stepIn = smoothstep((entryTime - 0.18) / 0.76);
        player.x = entryTargetX + stepIn * 49;
        player.velocity = stepIn < 1 ? 49 / 0.76 : 0;
        entryFade = smoothstep((entryTime - 0.3) / (config.movement.entryDuration - 0.3));
        entryZoom = 1 + smoothstep(entryTime / config.movement.entryDuration) * (config.camera.zoom - 1);
        if (entryTime >= config.movement.entryDuration) {
          mode = "room";
          player.x = clamp(player.x - entryOriginX, 0, config.interior.length - 30);
          player.velocity = 0;
          entryFade = 1;
          entryZoom = 1;
          roomCamera.x = 0;
          lastStepX = player.x;
        }
      } else if (mode === "room") {
        updateMovement(delta, config.interior.finishX);
        fireTimer -= delta;
        if (fireTimer <= 0) {
          particles.emitSparks(config.interior.fireplaceX, height * 0.82 - 104, 7);
          fireTimer = 0.62;
        }
        if (player.x >= config.interior.finishX && !finishReached) triggerFinish();
        if (player.x < config.interior.finishX - 12) finishReached = false;
      }

      if (mode === "forest" || mode === "entry") {
        const target = clamp(
          player.x - width * config.camera.followAt,
          0,
          Math.max(0, config.worldLength - width),
        );
        forestCamera.x += (target - forestCamera.x) * (1 - Math.exp(-config.camera.easing * delta));
      }
      if (mode === "entry" || mode === "room") {
        const roomPlayerX = mode === "entry" ? player.x - entryOriginX : player.x;
        const target = clamp(
          roomPlayerX - width * config.camera.followAt,
          0,
          Math.max(0, config.interior.length - width),
        );
        roomCamera.x += (target - roomCamera.x) * (1 - Math.exp(-config.camera.easing * delta));
      }

      const progressX = mode === "forest"
        ? player.x
        : mode === "entry"
          ? entryTargetX
          : entryTargetX + player.x;
      const progress = finishReached ? 1 : progressX / totalPathLength;
      const stepIndex = mode === "room" ? findStepIndex(player.x) : -1;
      ui.update(
        progress,
        mode === "room" ? config.interior.steps[stepIndex] : null,
        stepIndex,
      );
    }

    function drawInteriorLayer() {
      interiorContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      interiorContext.clearRect(0, 0, width, height);
      interior.draw(interiorContext, width, height, roomCamera.x, time);
      const localX = mode === "entry" ? player.x - entryOriginX : player.x;
      window.CABIN_CHARACTER.draw(
        interiorContext,
        localX - roomCamera.x,
        height * 0.82,
        time,
        mode === "entry" ? player.velocity : player.velocity,
        player.facing,
        particles.wind,
        player.lanternPower,
      );
      particles.drawSnowPuffs(interiorContext, roomCamera.x);
      particles.drawSparks(interiorContext, roomCamera.x);
    }

    function draw() {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      context.save();
      context.translate(width * 0.5, height * 0.5);
      context.scale(entryZoom, entryZoom);
      context.translate(-width * 0.5, -height * 0.5);

      if (mode === "forest" || mode === "entry") {
        particles.drawBackSnow(context);
        forest.draw(context, forestCamera.x, time, particles.wind, doorProgress, particles);
        particles.drawMidSnow(context);
        drawFootprints(forestCamera.x);
        window.CABIN_CHARACTER.draw(
          context,
          player.x - forestCamera.x,
          height * 0.82,
          time,
          player.velocity,
          player.facing,
          particles.wind,
          player.lanternPower,
        );
        particles.drawWorld(context, forestCamera.x);
        if (mode === "entry") {
          drawInteriorLayer();
          context.save();
          context.globalAlpha = entryFade;
          context.drawImage(interiorCanvas, 0, 0, width, height);
          context.restore();
          if (entryFade < 0.85) {
            context.save();
            context.globalAlpha = 1 - entryFade;
            particles.drawFrontSnow(context);
            context.restore();
          }
        } else {
          particles.drawFrontSnow(context);
        }
      } else if (mode === "room") {
        drawInteriorLayer();
        context.drawImage(interiorCanvas, 0, 0, width, height);
        drawFootprints(roomCamera.x);
      }
      context.restore();
    }

    function frame(timestamp) {
      rafId = 0;
      if (destroyed || listMode || reducedMotion.matches || document.hidden) return;
      if (!lastFrame) lastFrame = timestamp;
      const frameMs = Math.max(0, timestamp - lastFrame);
      const delta = Math.min(0.05, frameMs / 1000);
      lastFrame = timestamp;
      update(delta, frameMs);
      draw();
      scheduleFrame();
    }

    function onSkip() {
      listMode = true;
      clearKeys();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    ui = window.CABIN_UI.create(root, config, {
      onSkip,
      onReplay: resetJourney,
      onControlDown: controlDown,
      onControlUp: controlUp,
    });

    function onVisibilityChange() {
      lastFrame = 0;
      if (document.hidden) {
        clearKeys();
        dragging = false;
        pointer = null;
      } else {
        scheduleFrame();
      }
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        motionListMode = true;
        ui.showList(true);
      } else if (motionListMode) {
        motionListMode = false;
        resetJourney();
      }
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (!visible) {
        clearKeys();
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
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("lostpointercapture", releasePointer);
    reducedMotion.addEventListener("change", onMotionChange);

    resize();
    if (reducedMotion.matches) {
      ui.showList(true);
    } else {
      scheduleFrame();
    }

    return {
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        observer.disconnect();
        resizeObserver.disconnect();
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("keyup", handleKeyUp);
        window.removeEventListener("blur", clearKeys);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        canvas.removeEventListener("pointerdown", handlePointerDown);
        canvas.removeEventListener("pointermove", handlePointerMove);
        canvas.removeEventListener("pointerup", releasePointer);
        canvas.removeEventListener("pointercancel", releasePointer);
        canvas.removeEventListener("lostpointercapture", releasePointer);
        reducedMotion.removeEventListener("change", onMotionChange);
        ui.destroy();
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
