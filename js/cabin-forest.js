(() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function seeded(seed) {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function create(config) {
    const tileWidth = config.forest.tileWidth;
    let width = 0;
    let height = 0;
    let treeRows = [];
    let mountainTile = null;
    let skyTile = null;

    function makeTree(seed, scale, color, snowColor) {
      const random = seeded(seed);
      const tree = document.createElement("canvas");
      tree.width = Math.ceil(170 * scale);
      tree.height = Math.ceil(280 * scale);
      const context = tree.getContext("2d");
      if (!context) throw new Error("Unable to create the forest tree canvas.");
      context.scale(scale, scale);
      context.translate(85, 270);

      context.fillStyle = "#182532";
      context.fillRect(-4, -46, 8, 48);
      const tiers = [
        { y: -235, half: 19, bottom: -180 },
        { y: -193, half: 29, bottom: -128 },
        { y: -151, half: 40, bottom: -77 },
        { y: -110, half: 53, bottom: -33 },
      ];
      tiers.forEach((tier, index) => {
        const sway = (random() - 0.5) * 9;
        context.fillStyle = index % 2 ? color : "#142a37";
        context.beginPath();
        context.moveTo(sway, tier.y);
        context.quadraticCurveTo(-tier.half * 0.54, tier.y + 32, -tier.half, tier.bottom);
        context.quadraticCurveTo(0, tier.bottom - 8 + random() * 8, tier.half, tier.bottom);
        context.quadraticCurveTo(tier.half * 0.52, tier.y + 34, sway, tier.y);
        context.closePath();
        context.fill();

        context.strokeStyle = snowColor;
        context.globalAlpha = 0.64;
        context.lineWidth = 2.5 + index * 0.35;
        context.beginPath();
        context.moveTo(sway - tier.half * 0.53, tier.y + 30);
        context.quadraticCurveTo(sway, tier.y + 37, sway + tier.half * 0.52, tier.y + 29);
        context.stroke();
        context.globalAlpha = 0.46;
        context.lineWidth = 1.6;
        context.beginPath();
        context.moveTo(sway - tier.half * 0.75, tier.y + 48);
        context.quadraticCurveTo(sway, tier.y + 56, sway + tier.half * 0.77, tier.y + 47);
        context.stroke();
        context.globalAlpha = 1;
      });
      return tree;
    }

    function buildSky() {
      skyTile = document.createElement("canvas");
      skyTile.width = tileWidth;
      skyTile.height = Math.ceil(height);
      const context = skyTile.getContext("2d");
      if (!context) throw new Error("Unable to create the night-sky canvas.");
      const random = seeded(49201);
      for (let index = 0; index < 130; index += 1) {
        const x = random() * tileWidth;
        const y = random() * height * 0.68;
        const radius = 0.45 + random() * 1.15;
        context.fillStyle = `rgba(222,239,250,${0.25 + random() * 0.62})`;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
    }

    function buildMountains() {
      mountainTile = document.createElement("canvas");
      mountainTile.width = tileWidth;
      mountainTile.height = Math.ceil(height * 0.56);
      const context = mountainTile.getContext("2d");
      if (!context) throw new Error("Unable to create the mountain canvas.");
      const random = seeded(9713);
      context.fillStyle = "#172e41";
      context.beginPath();
      context.moveTo(0, height * 0.49);
      for (let x = 0; x <= tileWidth; x += 70) {
        const peak = height * (0.25 + random() * 0.15);
        context.lineTo(x + 35, peak);
        context.lineTo(x + 70, height * (0.43 + random() * 0.08));
      }
      context.lineTo(tileWidth, height * 0.56);
      context.lineTo(0, height * 0.56);
      context.closePath();
      context.fill();
      context.fillStyle = "#dce9ec";
      context.globalAlpha = 0.34;
      context.beginPath();
      context.moveTo(0, height * 0.49);
      for (let x = 0; x <= tileWidth; x += 70) {
        const peak = height * (0.25 + random() * 0.15);
        context.lineTo(x + 35, peak);
        context.lineTo(x + 70, height * (0.43 + random() * 0.08));
      }
      context.lineTo(tileWidth, height * 0.49);
      context.closePath();
      context.fill();
      context.globalAlpha = 1;
    }

    function buildTreeRows() {
      const definitions = [
        { scale: 0.45, parallax: 0.18, baseline: 0.67, color: "#1d4550", snow: "#c5e0df", spacing: 145, seed: 51, alpha: 0.62 },
        { scale: 0.63, parallax: 0.31, baseline: 0.75, color: "#173d48", snow: "#c7e4e3", spacing: 180, seed: 83, alpha: 0.76 },
        { scale: 0.82, parallax: 0.51, baseline: 0.81, color: "#123440", snow: "#d0e5e4", spacing: 225, seed: 121, alpha: 0.92 },
        { scale: 1.04, parallax: 0.75, baseline: 0.86, color: "#102e3a", snow: "#d7e8e5", spacing: 295, seed: 197, alpha: 0.98 },
      ];
      treeRows = definitions.map((definition, rowIndex) => {
        const random = seeded(definition.seed);
        const trees = [];
        for (let x = -definition.spacing; x < config.worldLength + definition.spacing; x += definition.spacing) {
          trees.push({
            x: x + random() * definition.spacing * 0.55,
            sway: random() * Math.PI * 2,
            sprite: makeTree(definition.seed + trees.length * 17 + rowIndex * 131, definition.scale, definition.color, definition.snow),
            scale: definition.scale,
          });
        }
        return { ...definition, trees };
      });
    }

    function resize(nextWidth, nextHeight) {
      width = nextWidth;
      height = nextHeight;
      buildSky();
      buildMountains();
      buildTreeRows();
    }

    function drawAurora(context, cameraX, time) {
      context.save();
      context.globalCompositeOperation = "screen";
      for (let band = 0; band < 3; band += 1) {
        const drift = Math.sin(time * 0.12 + band * 1.6) * width * 0.09;
        const offset = cameraX * (0.035 + band * 0.014);
        const startX = -width * 0.18 + band * width * 0.09 - offset % width + drift;
        const gradient = context.createLinearGradient(0, height * 0.04, 0, height * 0.48);
        gradient.addColorStop(0, "rgba(54,207,172,0)");
        gradient.addColorStop(0.45, `rgba(${band ? "64,192,168" : "83,207,157"},${0.07 + band * 0.012})`);
        gradient.addColorStop(1, "rgba(56,158,181,0)");
        context.fillStyle = gradient;
        context.beginPath();
        context.moveTo(startX, height * (0.13 + band * 0.038));
        context.bezierCurveTo(
          startX + width * 0.38,
          height * (0.06 + band * 0.035) + Math.sin(time * 0.12 + band) * 20,
          startX + width * 0.73,
          height * (0.38 + band * 0.02) + Math.sin(time * 0.11 + band * 2) * 22,
          startX + width * 1.4,
          height * (0.17 + band * 0.045) + Math.sin(time * 0.09 + band * 3) * 20,
        );
        context.lineTo(startX + width * 1.4, height * 0.43);
        context.bezierCurveTo(
          startX + width * 0.92,
          height * (0.49 + band * 0.01),
          startX + width * 0.38,
          height * (0.25 + band * 0.04),
          startX,
          height * 0.36,
        );
        context.closePath();
        context.fill();
      }
      context.restore();
    }

    function drawMoon(context, cameraX, time) {
      const x = width * 0.78 - cameraX * 0.045;
      const y = height * 0.22;
      const radius = Math.max(34, height * 0.072);
      const halo = context.createRadialGradient(x, y, radius * 0.2, x, y, radius * 3.8);
      halo.addColorStop(0, "rgba(204,231,236,0.22)");
      halo.addColorStop(1, "rgba(186,221,231,0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(x, y, radius * 3.8, 0, Math.PI * 2);
      context.fill();
      const moon = context.createRadialGradient(x - radius * 0.3, y - radius * 0.35, radius * 0.08, x, y, radius);
      moon.addColorStop(0, "#f5f2dc");
      moon.addColorStop(1, "#c4d9dd");
      context.fillStyle = moon;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#839ca8";
      context.globalAlpha = 0.16;
      context.beginPath();
      context.arc(x - radius * 0.25, y + radius * 0.1, radius * 0.16, 0, Math.PI * 2);
      context.arc(x + radius * 0.28, y - radius * 0.27, radius * 0.11, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;

      if (skyTile) {
        const tileOffset = -((cameraX * 0.035) % tileWidth);
        context.save();
        context.globalAlpha = 0.65;
        for (let xPos = tileOffset - tileWidth; xPos < width + tileWidth; xPos += tileWidth) {
          context.drawImage(skyTile, xPos, 0);
        }
        context.restore();
      }
      for (let index = 0; index < 18; index += 1) {
        const px = ((index * 179 + time * (index % 2 ? 3 : -2) - cameraX * 0.035) % (width + 20) + width + 20) % (width + 20);
        const py = (index * 79 + 37) % Math.max(1, height * 0.58);
        const alpha = 0.3 + (Math.sin(time * 1.5 + index) + 1) * 0.25;
        context.globalAlpha = alpha;
        context.fillStyle = "#e7f2ef";
        context.beginPath();
        context.arc(px, py, index % 5 === 0 ? 1.4 : 0.8, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function drawMountains(context, cameraX) {
      if (!mountainTile) return;
      const parallaxOffset = -((cameraX * 0.12) % tileWidth);
      for (let x = parallaxOffset - tileWidth; x < width + tileWidth; x += tileWidth) {
        context.drawImage(mountainTile, x, height * 0.19);
      }
    }

    function drawLake(context, cameraX, time) {
      const y = height * 0.69;
      const gradient = context.createLinearGradient(0, y, 0, height * 0.83);
      gradient.addColorStop(0, "rgba(91,151,167,0.25)");
      gradient.addColorStop(0.35, "rgba(139,191,198,0.16)");
      gradient.addColorStop(1, "rgba(36,76,96,0)");
      context.fillStyle = gradient;
      context.beginPath();
      context.moveTo(0, y);
      context.quadraticCurveTo(width * 0.48, y - 10, width, y + 4);
      context.lineTo(width, height * 0.84);
      context.quadraticCurveTo(width * 0.48, height * 0.78, 0, height * 0.84);
      context.closePath();
      context.fill();
      context.strokeStyle = "rgba(193,225,222,0.16)";
      context.lineWidth = 1;
      for (let index = 0; index < 7; index += 1) {
        const x = ((index * 137 + time * (index % 2 ? 4 : -3) - cameraX * 0.19) % (width + 100) + width + 100) % (width + 100) - 50;
        const lineY = y + 9 + index * 9;
        context.beginPath();
        context.moveTo(x, lineY);
        context.lineTo(x + 38 + (index % 3) * 19, lineY + Math.sin(time + index) * 1.4);
        context.stroke();
      }
    }

    function drawFog(context, cameraX, time) {
      context.save();
      for (let band = 0; band < 4; band += 1) {
        const y = height * (0.58 + band * 0.057);
        const offset = (time * (6 + band * 4) + cameraX * (0.14 + band * 0.04)) % (width + 280);
        const gradient = context.createLinearGradient(0, y, 0, y + height * 0.07);
        gradient.addColorStop(0, "rgba(180,211,213,0)");
        gradient.addColorStop(0.5, `rgba(161,194,201,${0.045 + (band % 2) * 0.02})`);
        gradient.addColorStop(1, "rgba(180,211,213,0)");
        context.fillStyle = gradient;
        context.beginPath();
        context.ellipse(offset - 140, y, width * 0.45, height * 0.032, 0, 0, Math.PI * 2);
        context.ellipse(offset + width * 0.55, y + height * 0.018, width * 0.4, height * 0.028, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    function drawTrees(context, cameraX, time, wind) {
      treeRows.forEach((row) => {
        context.save();
        context.globalAlpha = row.alpha;
        row.trees.forEach((tree) => {
          const x = tree.x - cameraX * row.parallax;
          if (x < -tree.sprite.width || x > width + tree.sprite.width) return;
          const baseline = height * row.baseline;
          const sway = Math.sin(time * 0.48 + tree.sway) * Math.min(0.025, Math.abs(wind) * 0.00022);
          context.save();
          context.translate(x, baseline);
          context.rotate(sway);
          context.drawImage(tree.sprite, -tree.sprite.width * 0.5, -tree.sprite.height);
          context.restore();
        });
        context.restore();
      });
    }

    function drawGround(context, time) {
      const groundY = height * 0.82;
      const gradient = context.createLinearGradient(0, groundY - 30, 0, height);
      gradient.addColorStop(0, "#e1edf0");
      gradient.addColorStop(0.08, "#c8dce2");
      gradient.addColorStop(0.3, "#a9c5d0");
      gradient.addColorStop(1, "#7696a8");
      context.fillStyle = gradient;
      context.beginPath();
      context.moveTo(0, groundY);
      context.lineTo(width, groundY);
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();
      context.fill();
      context.strokeStyle = "rgba(245,250,250,0.48)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(0, groundY);
      context.lineTo(width, groundY);
      context.stroke();

      for (let index = 0; index < 8; index += 1) {
        const x = (index * 233 + time * (index % 2 ? 1 : -0.5)) % (width + 60);
        const y = groundY + 25 + index * 13;
        context.fillStyle = `rgba(238,247,247,${0.11 + (index % 3) * 0.035})`;
        context.beginPath();
        context.ellipse(x, y, 45 + (index % 4) * 15, 2 + (index % 3), 0, 0, Math.PI * 2);
        context.fill();
      }
    }

    function drawStreetLantern(context, x, groundY, time, scale) {
      context.save();
      context.translate(x, groundY);
      context.scale(scale, scale);
      const pulse = 0.88 + Math.sin(time * 3.1 + x * 0.01) * 0.08;
      const glow = context.createRadialGradient(0, -89, 4, 0, -89, 88);
      glow.addColorStop(0, `rgba(255,215,140,${0.24 * pulse})`);
      glow.addColorStop(1, "rgba(255,194,107,0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(0, -89, 88, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#334351";
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(0, -84);
      context.quadraticCurveTo(0, -103, 14, -103);
      context.lineTo(22, -103);
      context.stroke();
      context.fillStyle = "#f4d293";
      context.shadowColor = "#ffd894";
      context.shadowBlur = 12 * pulse;
      context.fillRect(12, -112, 15, 23);
      context.shadowBlur = 0;
      context.strokeStyle = "#394b56";
      context.lineWidth = 3;
      context.strokeRect(12, -112, 15, 23);
      context.beginPath();
      context.moveTo(10, -115);
      context.lineTo(29, -115);
      context.moveTo(10, -86);
      context.lineTo(29, -86);
      context.stroke();
      context.restore();
    }

    function drawOwl(context, x, groundY, time) {
      if (x < -100 || x > width + 100) return;
      const blink = Math.sin(time * 0.72 + 1.6) > 0.986;
      context.save();
      context.translate(x, groundY);
      context.strokeStyle = "#273944";
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(-44, 2);
      context.quadraticCurveTo(-7, -9, 41, -2);
      context.stroke();
      context.fillStyle = "#a58b6d";
      context.beginPath();
      context.ellipse(4, -23, 16, 19, -0.1, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#776753";
      context.beginPath();
      context.arc(0, -40, 13, 0, Math.PI * 2);
      context.moveTo(-9, -48);
      context.lineTo(-14, -59);
      context.lineTo(-3, -51);
      context.moveTo(8, -49);
      context.lineTo(15, -58);
      context.lineTo(12, -47);
      context.fill();
      if (!blink) {
        context.fillStyle = "#e4c785";
        context.beginPath();
        context.arc(-5, -40, 3.5, 0, Math.PI * 2);
        context.arc(5, -40, 3.5, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#202a32";
        context.beginPath();
        context.arc(-5 + Math.sin(time * 0.3) * 1.4, -40, 1.5, 0, Math.PI * 2);
        context.arc(5 + Math.sin(time * 0.3) * 1.4, -40, 1.5, 0, Math.PI * 2);
        context.fill();
      } else {
        context.strokeStyle = "#e4c785";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(-9, -40);
        context.lineTo(-2, -40);
        context.moveTo(2, -40);
        context.lineTo(9, -40);
        context.stroke();
      }
      context.fillStyle = "#d6a467";
      context.beginPath();
      context.moveTo(-1, -35);
      context.lineTo(3, -35);
      context.lineTo(1, -31);
      context.closePath();
      context.fill();
      context.restore();
    }

    function drawDeer(context, cameraX, time) {
      const cycle = (time * 26) % (config.worldLength + 900);
      const worldX = cycle - 440;
      const x = worldX - cameraX * 0.31;
      if (x < -70 || x > width + 70) return;
      const y = height * 0.645;
      const step = Math.sin(time * 8) * 2;
      context.save();
      context.translate(x, y);
      context.fillStyle = "rgba(13,31,42,0.8)";
      context.beginPath();
      context.ellipse(0, -10, 20, 9, 0, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(10, -16);
      context.lineTo(18, -30);
      context.lineTo(25, -31);
      context.lineTo(30, -25);
      context.lineTo(22, -22);
      context.lineTo(17, -16);
      context.closePath();
      context.fill();
      context.strokeStyle = "rgba(13,31,42,0.8)";
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(-11, -7);
      context.lineTo(-13 + step, 0);
      context.moveTo(-4, -7);
      context.lineTo(-3 - step, 0);
      context.moveTo(9, -8);
      context.lineTo(9 + step, 0);
      context.moveTo(15, -8);
      context.lineTo(14 - step, 0);
      context.stroke();
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(25, -31);
      context.quadraticCurveTo(33, -39, 31, -45);
      context.moveTo(27, -33);
      context.quadraticCurveTo(37, -37, 39, -43);
      context.stroke();
      context.restore();
    }

    function drawCabin(context, cameraX, groundY, time, doorProgress) {
      const { cabinX, cabinWidth, cabinHeight, doorLocalX, doorWidth, doorHeight, cabinChimneyOffsetX, cabinChimneyOffsetY } = config.forest;
      const x = cabinX - cameraX;
      const base = groundY;
      const verticalScale = Math.min(1, height * 0.68 / (cabinHeight + 55));
      const wallTop = base - cabinHeight + 112;
      const wallBottom = base - 34;
      const wallLeft = 70;
      const wallRight = cabinWidth - 68;
      const warm = 0.86 + Math.sin(time * 4.2) * 0.08;

      context.save();
      context.translate(x, base);
      context.scale(1, verticalScale);
      context.translate(0, -base);
      context.fillStyle = "rgba(8,19,25,0.34)";
      context.beginPath();
      context.ellipse(cabinWidth * 0.51, base + 7, cabinWidth * 0.53, 17, 0, 0, Math.PI * 2);
      context.fill();
      const windowGlow = context.createRadialGradient(cabinWidth * 0.46, wallTop + 120, 10, cabinWidth * 0.46, wallTop + 120, 260);
      windowGlow.addColorStop(0, `rgba(255,177,89,${0.11 * warm})`);
      windowGlow.addColorStop(1, "rgba(255,177,89,0)");
      context.fillStyle = windowGlow;
      context.fillRect(0, wallTop - 140, cabinWidth, cabinHeight + 200);

      context.fillStyle = "#4a352b";
      context.fillRect(wallLeft, wallTop, wallRight - wallLeft, wallBottom - wallTop);
      for (let log = 0; log < 8; log += 1) {
        const logY = wallTop + 14 + log * 37;
        context.fillStyle = log % 2 ? "#604431" : "#6b4c36";
        context.fillRect(wallLeft, logY, wallRight - wallLeft, 34);
        context.strokeStyle = "rgba(28,30,31,0.38)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(wallLeft, logY + 34);
        context.lineTo(wallRight, logY + 34);
        context.stroke();
        context.strokeStyle = "rgba(197,152,100,0.16)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(wallLeft + 25, logY + 9);
        context.quadraticCurveTo(wallLeft + 45, logY + 5, wallLeft + 62, logY + 10);
        context.moveTo(wallRight - 94, logY + 19);
        context.quadraticCurveTo(wallRight - 72, logY + 23, wallRight - 50, logY + 19);
        context.stroke();
      }
      context.fillStyle = "#493b35";
      context.fillRect(wallLeft, wallBottom, wallRight - wallLeft, 34);
      const doorwayLeft = doorLocalX - 18;
      const doorwayRight = doorLocalX + doorWidth + 18;
      let stoneIndex = 0;
      for (let stoneX = wallLeft; stoneX < wallRight; stoneX += 56) {
        const stoneWidth = Math.min(54, wallRight - stoneX);
        if (stoneX + stoneWidth < doorwayLeft || stoneX > doorwayRight) {
          context.fillStyle = ["#6c7778", "#77817f", "#59676c"][stoneIndex % 3];
          context.fillRect(stoneX, wallBottom, stoneWidth, 34);
          context.strokeStyle = "rgba(24,35,39,0.46)";
          context.lineWidth = 2;
          context.strokeRect(stoneX, wallBottom, stoneWidth, 34);
          context.fillStyle = "rgba(221,231,224,0.2)";
          context.fillRect(stoneX + 5, wallBottom + 5, Math.max(8, stoneWidth * 0.45), 2);
          stoneIndex += 1;
        }
      }

      context.fillStyle = "#533c2e";
      context.fillRect(doorLocalX - 112, base - 180, doorWidth + 224, 13);
      context.fillStyle = "#9c754f";
      context.fillRect(doorLocalX - 116, base - 186, doorWidth + 232, 8);
      context.fillStyle = "#654832";
      context.fillRect(doorLocalX - 94, base - 173, 12, 173);
      context.fillRect(doorLocalX + doorWidth + 82, base - 173, 12, 173);
      context.fillStyle = "#513a2d";
      context.fillRect(doorLocalX - 104, base - 16, doorWidth + 208, 12);
      context.fillStyle = "#a07a54";
      context.fillRect(doorLocalX - 104, base - 17, doorWidth + 208, 4);

      context.fillStyle = "#e3eef0";
      context.beginPath();
      context.ellipse(70, base - 3, 92, 12, 0, Math.PI, Math.PI * 2);
      context.ellipse(cabinWidth - 60, base - 2, 103, 14, 0, Math.PI, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(247,251,250,0.62)";
      context.beginPath();
      context.ellipse(56, base - 8, 60, 5, 0, Math.PI, Math.PI * 2);
      context.ellipse(cabinWidth - 74, base - 9, 69, 6, 0, Math.PI, Math.PI * 2);
      context.fill();

      context.fillStyle = "#253842";
      context.beginPath();
      context.moveTo(28, wallTop + 8);
      context.lineTo(cabinWidth * 0.48, wallTop - 145);
      context.lineTo(cabinWidth - 25, wallTop + 8);
      context.lineTo(cabinWidth - 52, wallTop + 28);
      context.lineTo(cabinWidth * 0.48, wallTop - 100);
      context.lineTo(54, wallTop + 29);
      context.closePath();
      context.fill();
      context.fillStyle = "#d8e6e5";
      context.beginPath();
      context.moveTo(6, wallTop + 10);
      context.lineTo(cabinWidth * 0.48, wallTop - 167);
      context.lineTo(cabinWidth - 5, wallTop + 9);
      context.lineTo(cabinWidth - 78, wallTop + 2);
      context.lineTo(cabinWidth * 0.48, wallTop - 128);
      context.lineTo(80, wallTop + 5);
      context.closePath();
      context.fill();
      context.fillStyle = "#829ba4";
      context.globalAlpha = 0.36;
      context.beginPath();
      context.moveTo(80, wallTop + 5);
      context.lineTo(cabinWidth * 0.48, wallTop - 128);
      context.lineTo(cabinWidth - 78, wallTop + 2);
      context.lineTo(cabinWidth - 115, wallTop + 4);
      context.lineTo(cabinWidth * 0.48, wallTop - 112);
      context.closePath();
      context.fill();
      context.globalAlpha = 1;

      context.fillStyle = "#46362f";
      context.fillRect(cabinChimneyOffsetX - 18, wallTop - cabinChimneyOffsetY, 62, 132);
      context.fillStyle = "#8b9997";
      context.fillRect(cabinChimneyOffsetX - 25, wallTop - cabinChimneyOffsetY - 7, 76, 15);
      for (let icicle = 0; icicle < 12; icicle += 1) {
        const ix = 55 + icicle * (cabinWidth - 110) / 11;
        const roofY = wallTop + 10 - Math.abs(ix - cabinWidth * 0.48) * 0.35;
        context.fillStyle = "rgba(231,247,247,0.76)";
        context.beginPath();
        context.moveTo(ix, roofY);
        context.lineTo(ix + 2, roofY + 13 + (icicle % 3) * 6);
        context.lineTo(ix + 5, roofY);
        context.closePath();
        context.fill();
      }

      for (let windowIndex = 0; windowIndex < 3; windowIndex += 1) {
        const wx = wallLeft + 116 + windowIndex * 220;
        const wy = wallTop + 65 + (windowIndex === 1 ? 2 : 21);
        context.fillStyle = "#292f30";
        context.fillRect(wx - 6, wy - 6, 74, 81);
        context.fillStyle = `rgba(255,192,113,${warm})`;
        context.shadowColor = "#ffc16b";
        context.shadowBlur = 18;
        context.fillRect(wx, wy, 62, 69);
        context.shadowBlur = 0;
        context.fillStyle = "rgba(255,232,174,0.38)";
        context.fillRect(wx + 5, wy + 5, 22, 59);
        context.fillStyle = "#533d30";
        context.fillRect(wx + 29, wy, 5, 69);
        context.fillRect(wx, wy + 32, 62, 5);
      }

      context.fillStyle = "#3e3029";
      context.fillRect(wallLeft + 40, wallBottom - 42, wallRight - wallLeft - 80, 46);
      context.fillStyle = "#805a3b";
      context.fillRect(wallLeft + 55, wallBottom - 53, wallRight - wallLeft - 110, 16);
      context.fillStyle = "#32424a";
      context.fillRect(wallLeft + 145, wallBottom - 34, 96, 34);
      context.fillRect(wallRight - 255, wallBottom - 34, 96, 34);
      context.fillStyle = "#4c392e";
      context.fillRect(wallLeft + 130, wallBottom - 40, 125, 10);
      context.fillRect(wallRight - 270, wallBottom - 40, 125, 10);

      const doorX = doorLocalX;
      const doorY = base - doorHeight;
      context.fillStyle = "#2d2826";
      context.fillRect(doorX - 12, doorY - 10, doorWidth + 24, doorHeight + 10);
      context.save();
      context.translate(doorX, doorY);
      const swing = clamp(doorProgress, 0, 1) * 1.15;
      context.rotate(-swing);
      context.fillStyle = "#714a31";
      context.fillRect(0, 0, doorWidth, doorHeight);
      context.strokeStyle = "#9c7048";
      context.lineWidth = 3;
      context.strokeRect(6, 7, doorWidth - 12, doorHeight - 14);
      context.strokeStyle = "rgba(39,29,25,0.7)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(17, 18);
      context.lineTo(17, doorHeight - 18);
      context.moveTo(doorWidth - 18, 18);
      context.lineTo(doorWidth - 18, doorHeight - 18);
      context.stroke();
      context.fillStyle = "#dab878";
      context.beginPath();
      context.arc(doorWidth - 14, doorHeight * 0.53, 3, 0, Math.PI * 2);
      context.fill();
      context.restore();

      const doorLight = context.createRadialGradient(doorX + doorWidth * 0.45, doorY + 62, 3, doorX + doorWidth * 0.45, doorY + 62, 220);
      doorLight.addColorStop(0, `rgba(255,202,127,${clamp(doorProgress, 0, 1) * 0.54})`);
      doorLight.addColorStop(1, "rgba(255,202,127,0)");
      context.fillStyle = doorLight;
      context.fillRect(doorX - 180, doorY - 120, 400, 310);

      context.restore();

      drawStreetLantern(context, x + 24, groundY, time, 0.9);
      drawStreetLantern(context, x + cabinWidth - 20, groundY, time + 1.4, 0.85);
    }

    function draw(context, cameraX, time, wind, doorProgress, particles) {
      const groundY = height * 0.82;
      const skyGradient = context.createLinearGradient(0, 0, 0, height);
      skyGradient.addColorStop(0, "#081725");
      skyGradient.addColorStop(0.42, "#102b3c");
      skyGradient.addColorStop(0.77, "#1c3b4b");
      skyGradient.addColorStop(1, "#8da9b5");
      context.fillStyle = skyGradient;
      context.fillRect(0, 0, width, height);
      drawMoon(context, cameraX, time);
      drawAurora(context, cameraX, time);
      drawMountains(context, cameraX);
      drawLake(context, cameraX, time);
      drawDeer(context, cameraX, time);
      drawFog(context, cameraX, time);
      drawTrees(context, cameraX, time, wind);
      drawGround(context, time);

      const owlX = config.forest.owlX - cameraX * 0.55;
      drawOwl(context, owlX, height * 0.49, time);

      const lanternPositions = [450, 870];
      lanternPositions.forEach((worldX, index) => {
        const screenX = worldX - cameraX * 0.85;
        if (screenX > -80 && screenX < width + 80) drawStreetLantern(context, screenX, groundY, time + index, 0.78);
      });

      const cabinScreenX = config.forest.cabinX - cameraX;
      if (cabinScreenX < width + config.forest.cabinWidth && cabinScreenX > -config.forest.cabinWidth) {
        drawCabin(context, cameraX, groundY, time, doorProgress);
      }

      return { groundY };
    }

    return { resize, draw };
  }

  window.CABIN_FOREST = { create };
})();
