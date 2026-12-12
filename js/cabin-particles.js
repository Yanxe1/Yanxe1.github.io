(() => {
  const random = (min, max) => min + Math.random() * (max - min);

  function makePool(capacity) {
    return {
      items: Array.from({ length: capacity }, () => ({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        age: 0,
        life: 1,
        size: 1,
      })),
      cursor: 0,
    };
  }

  function spawn(pool, x, y, vx, vy, life, size) {
    const item = pool.items[pool.cursor];
    pool.cursor = (pool.cursor + 1) % pool.items.length;
    item.active = true;
    item.x = x;
    item.y = y;
    item.vx = vx;
    item.vy = vy;
    item.age = 0;
    item.life = life;
    item.size = size;
    return item;
  }

  function makeFlakes(count) {
    return Array.from({ length: count }, () => ({
      x: 0,
      y: 0,
      radius: 1,
      speed: 20,
      drift: 0,
      phase: random(0, Math.PI * 2),
    }));
  }

  function drawCircle(context, x, y, radius, alpha, color) {
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function create(config, mobile) {
    const totals = mobile ? [36, 50, 34] : [76, 100, 74];
    const flakes = totals.map(makeFlakes);
    const smoke = makePool(config.effects.smokeCap);
    const breath = makePool(config.effects.puffCap);
    const snowPuffs = makePool(24);
    const sparks = makePool(config.effects.sparkCap);
    const branchClumps = makePool(config.effects.branchClumpCap);
    let width = 0;
    let height = 0;
    let gustTimer = random(2.4, 5.2);
    let clumpTimer = random(3, 7);
    let quality = 1;
    let wind = 0;

    function resetFlakes() {
      flakes.forEach((layer, layerIndex) => {
        layer.forEach((flake) => {
          flake.x = random(0, Math.max(1, width));
          flake.y = random(0, Math.max(1, height));
          flake.radius = 0.6 + layerIndex * 0.55 + Math.random() * 0.7;
          flake.speed = 18 + layerIndex * 24 + Math.random() * 22;
          flake.drift = random(-9, 9);
          flake.phase = random(0, Math.PI * 2);
        });
      });
    }

    function resize(nextWidth, nextHeight) {
      width = nextWidth;
      height = nextHeight;
      resetFlakes();
    }

    function setQuality(nextQuality) {
      quality = Math.max(0.45, Math.min(1, nextQuality));
    }

    function emitSmoke(x, y) {
      spawn(smoke, x + random(-5, 5), y, random(-9, 9), random(-25, -12), random(2.8, 4.2), random(5, 11));
    }

    function emitBreath(x, y, direction) {
      spawn(breath, x + direction * 7, y, direction * random(15, 27) + wind * 0.15, random(-11, -4), 1.15, random(3, 5));
    }

    function emitSnowPuff(x, y, direction) {
      for (let index = 0; index < 4; index += 1) {
        spawn(snowPuffs, x - direction * random(4, 13), y + random(-2, 2), random(-18, 18), random(-25, -6), random(0.35, 0.65), random(2, 4));
      }
    }

    function emitSparks(x, y, count = 42) {
      for (let index = 0; index < count; index += 1) {
        const angle = random(-Math.PI, Math.PI);
        const speed = random(35, 145);
        spawn(sparks, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - random(10, 55), random(0.75, 1.8), random(1.2, 3));
      }
    }

    function updatePool(pool, delta, gravity = 0) {
      pool.items.forEach((item) => {
        if (!item.active) return;
        item.age += delta;
        if (item.age >= item.life) {
          item.active = false;
          return;
        }
        item.vy += gravity * delta;
        item.x += (item.vx + wind * 0.12) * delta;
        item.y += item.vy * delta;
      });
    }

    function update(delta, time, cameraX) {
      gustTimer -= delta;
      if (gustTimer <= 0) gustTimer = random(2.6, 5.5);
      const gustStrength = gustTimer < 0.75 ? (0.75 - gustTimer) / 0.75 : 0;
      wind = Math.sin(time * 0.21) * 21 + Math.sin(time * 0.09 + 2.4) * 12 + gustStrength * 58;

      flakes.forEach((layer, layerIndex) => {
        const visibleCount = Math.floor(layer.length * quality);
        for (let index = 0; index < visibleCount; index += 1) {
          const flake = layer[index];
          flake.phase += delta * (0.5 + layerIndex * 0.18);
          flake.x += (wind * (0.12 + layerIndex * 0.12) + flake.drift + Math.sin(flake.phase) * 5) * delta;
          flake.y += flake.speed * delta;
          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = random(0, Math.max(1, width));
          }
          if (flake.x < -8) flake.x = width + 8;
          else if (flake.x > width + 8) flake.x = -8;
        }
      });

      clumpTimer -= delta;
      if (clumpTimer <= 0) {
        clumpTimer = random(3.2, 8.5);
        spawn(branchClumps, cameraX + random(0, width), height * random(0.37, 0.59), random(-12, 12), random(12, 28), random(1.1, 1.8), random(3, 6));
      }

      updatePool(smoke, delta, -1.6);
      updatePool(breath, delta);
      updatePool(snowPuffs, delta, 48);
      updatePool(sparks, delta, 52);
      updatePool(branchClumps, delta, 155);
    }

    function drawSnowLayer(context, layerIndex, front = false) {
      const layer = flakes[layerIndex];
      const visibleCount = Math.floor(layer.length * quality);
      context.save();
      for (let index = 0; index < visibleCount; index += 1) {
        const flake = layer[index];
        const alpha = 0.32 + layerIndex * 0.17;
        if (front && flake.radius > 1.65) {
          context.globalAlpha = alpha * 0.7;
          context.strokeStyle = "#eff8ff";
          context.lineWidth = flake.radius;
          context.beginPath();
          context.moveTo(flake.x, flake.y);
          context.lineTo(flake.x - wind * 0.025, flake.y + 8 + layerIndex * 3);
          context.stroke();
        } else {
          drawCircle(context, flake.x, flake.y, flake.radius, alpha, "#eef7ff");
        }
      }
      context.restore();
      context.globalAlpha = 1;
    }

    function drawPool(context, pool, cameraX, kind) {
      pool.items.forEach((item) => {
        if (!item.active) return;
        const fade = Math.min(1, (item.life - item.age) * 1.8, item.age * 3);
        const x = item.x - cameraX;
        if (x < -40 || x > width + 40 || item.y < -40 || item.y > height + 40) return;
        if (kind === "smoke") {
          drawCircle(context, x, item.y, item.size * (0.7 + item.age * 0.12), fade * 0.19, "#dce6e4");
        } else if (kind === "puff") {
          drawCircle(context, x, item.y, item.size * (0.8 + item.age), fade * 0.42, "#eff8ff");
        } else if (kind === "spark") {
          context.globalAlpha = fade;
          context.strokeStyle = item.age < item.life * 0.45 ? "#ffe0a0" : "#f7f3e8";
          context.lineWidth = item.size;
          context.beginPath();
          context.moveTo(x, item.y);
          context.lineTo(x - item.vx * 0.018, item.y - item.vy * 0.018);
          context.stroke();
        } else if (kind === "clump") {
          drawCircle(context, x, item.y, item.size, fade * 0.82, "#f5fbfb");
        }
      });
      context.globalAlpha = 1;
    }

    return {
      resize,
      setQuality,
      update,
      emitSmoke,
      emitBreath,
      emitSnowPuff,
      emitSparks,
      drawBackSnow(context) {
        drawSnowLayer(context, 0);
      },
      drawMidSnow(context) {
        drawSnowLayer(context, 1);
      },
      drawFrontSnow(context) {
        drawSnowLayer(context, 2, true);
      },
      drawWorld(context, cameraX) {
        drawPool(context, branchClumps, cameraX, "clump");
        drawPool(context, smoke, cameraX, "smoke");
        drawPool(context, snowPuffs, cameraX, "puff");
        drawPool(context, breath, cameraX, "puff");
        drawPool(context, sparks, cameraX, "spark");
      },
      drawSparks(context, cameraX) {
        drawPool(context, sparks, cameraX, "spark");
      },
      drawSnowPuffs(context, cameraX) {
        drawPool(context, snowPuffs, cameraX, "puff");
      },
      get wind() {
        return wind;
      },
    };
  }

  window.CABIN_PARTICLES = { create };
})();
