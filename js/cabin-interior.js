(() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const colors = ["#ffd16f", "#ff7180", "#69cbe4", "#e7f2dc", "#c08bff"];

  function create(config) {
    const pictures = config.content.projects.map((project) => {
      const image = new Image();
      image.decoding = "async";
      image.addEventListener("error", () => {
        console.error(`Unable to load cabin project image: ${project.image}`);
      }, { once: true });
      image.src = project.image;
      return image;
    });

    function withAlpha(color, alpha) {
      if (color.includes("ALPHA")) return color.replace("ALPHA", String(alpha));
      const value = Number.parseInt(color.slice(1), 16);
      const red = (value >> 16) & 255;
      const green = (value >> 8) & 255;
      const blue = value & 255;
      return `rgba(${red},${green},${blue},${alpha})`;
    }

    function glow(context, x, y, radius, color, strength = 1) {
      const gradient = context.createRadialGradient(x, y, 1, x, y, radius);
      gradient.addColorStop(0, withAlpha(color, 0.24 * strength));
      gradient.addColorStop(1, withAlpha(color, 0));
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }

    function drawBackground(context, width, height, cameraX, time) {
      const groundY = height * 0.82;
      const wallGradient = context.createLinearGradient(0, 0, 0, groundY);
      wallGradient.addColorStop(0, "#593b2e");
      wallGradient.addColorStop(0.53, "#765039");
      wallGradient.addColorStop(1, "#9a6b45");
      context.fillStyle = wallGradient;
      context.fillRect(0, 0, width, groundY);

      context.save();
      context.translate(-cameraX * 0.74, 0);
      for (let row = 0; row < Math.ceil(groundY / 54); row += 1) {
        const y = row * 54;
        const shade = row % 2 ? "#704a35" : "#80563c";
        context.fillStyle = shade;
        context.fillRect(cameraX * 0.74 - 100, y, width + 260, 52);
        context.strokeStyle = "rgba(35,25,22,0.42)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(cameraX * 0.74 - 100, y + 52);
        context.lineTo(cameraX * 0.74 + width + 160, y + 52);
        context.stroke();
        context.strokeStyle = "rgba(229,178,120,0.16)";
        context.lineWidth = 1;
        for (let grain = 0; grain < 4; grain += 1) {
          const x = cameraX * 0.74 + ((row * 173 + grain * 127) % (width + 130)) - 60;
          context.beginPath();
          context.moveTo(x, y + 12 + grain * 8);
          context.bezierCurveTo(x + 24, y + 9 + grain * 8, x + 47, y + 16 + grain * 8, x + 72, y + 11 + grain * 8);
          context.stroke();
        }
        const knotX = cameraX * 0.74 + ((row * 311 + 210) % (width + 120)) - 60;
        context.strokeStyle = "rgba(40,26,22,0.3)";
        context.beginPath();
        context.ellipse(knotX, y + 26, 8, 3.3, -0.15, 0, Math.PI * 2);
        context.stroke();
      }

      const ceilingHeight = height * 0.13;
      const ceilingGradient = context.createLinearGradient(0, 0, 0, ceilingHeight);
      ceilingGradient.addColorStop(0, "#3d2c28");
      ceilingGradient.addColorStop(1, "#63432f");
      context.fillStyle = ceilingGradient;
      context.fillRect(cameraX * 0.74 - 100, 0, width + 220, ceilingHeight);
      for (let beam = 0; beam < Math.ceil(width / 190) + 2; beam += 1) {
        const x = cameraX * 0.74 - 120 + beam * 190;
        context.fillStyle = "#493128";
        context.fillRect(x, 0, 20, ceilingHeight);
        context.fillStyle = "rgba(222,171,117,0.17)";
        context.fillRect(x + 4, 0, 2, ceilingHeight);
      }
      context.restore();

      const floorGradient = context.createLinearGradient(0, groundY, 0, height);
      floorGradient.addColorStop(0, "#95653f");
      floorGradient.addColorStop(0.28, "#70472f");
      floorGradient.addColorStop(1, "#4d332c");
      context.fillStyle = floorGradient;
      context.fillRect(0, groundY, width, height - groundY);
      context.save();
      context.translate(-cameraX, 0);
      for (let x = Math.floor(cameraX / 130) * 130 - 130; x < cameraX + width + 130; x += 130) {
        context.strokeStyle = "rgba(40,26,21,0.43)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(x, groundY);
        context.lineTo(x, height);
        context.stroke();
        context.strokeStyle = "rgba(224,175,121,0.11)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x + 7, groundY + 28);
        context.lineTo(x + 7, height - 12);
        context.stroke();
      }
      for (let row = 0; row < 4; row += 1) {
        const y = groundY + 16 + row * 26;
        context.strokeStyle = "rgba(228,185,134,0.1)";
        context.beginPath();
        context.moveTo(cameraX - 40, y);
        context.lineTo(cameraX + width + 40, y);
        context.stroke();
      }
      context.restore();

      context.strokeStyle = "#e2d2b4";
      context.lineWidth = 6;
      context.beginPath();
      context.moveTo(0, groundY);
      context.lineTo(width, groundY);
      context.stroke();
      context.strokeStyle = "rgba(255,235,194,0.25)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(0, groundY + 5);
      context.lineTo(width, groundY + 5);
      context.stroke();

      const flicker = 0.88 + Math.sin(time * 4.1) * 0.06 + Math.sin(time * 7.3) * 0.04;
      const roomGlow = context.createRadialGradient(width * 0.48, height * 0.4, 20, width * 0.48, height * 0.4, width * 0.88);
      roomGlow.addColorStop(0, `rgba(255,190,115,${0.13 * flicker})`);
      roomGlow.addColorStop(1, "rgba(49,26,18,0.08)");
      context.fillStyle = roomGlow;
      context.fillRect(0, 0, width, height);
      return groundY;
    }

    function drawWoodSign(context, x, y, width, height) {
      context.save();
      context.translate(x, y);
      context.strokeStyle = "#bc9664";
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(14, -55);
      context.lineTo(14, 0);
      context.moveTo(width - 14, -55);
      context.lineTo(width - 14, 0);
      context.stroke();
      context.fillStyle = "#493025";
      context.fillRect(0, 0, width, height);
      context.fillStyle = "#855a3b";
      context.fillRect(7, 7, width - 14, height - 14);
      context.strokeStyle = "rgba(229,184,127,0.34)";
      context.lineWidth = 2;
      context.strokeRect(10, 10, width - 20, height - 20);
      for (let line = 0; line < 4; line += 1) {
        context.strokeStyle = "rgba(47,30,24,0.25)";
        context.beginPath();
        context.moveTo(18, 19 + line * 14);
        context.quadraticCurveTo(width * 0.5, 23 + line * 14, width - 20, 17 + line * 14);
        context.stroke();
      }
      context.restore();
    }

    function drawBookshelf(context, x, groundY, time) {
      const top = groundY - 250;
      context.fillStyle = "#493027";
      context.fillRect(x, top, 210, 250);
      context.fillStyle = "#885b39";
      context.fillRect(x + 9, top + 10, 192, 230);
      for (let shelf = 0; shelf < 4; shelf += 1) {
        const y = top + 55 + shelf * 53;
        context.fillStyle = "#493128";
        context.fillRect(x + 4, y, 202, 9);
        context.fillStyle = "#b47d4d";
        context.fillRect(x + 6, y, 198, 3);
        let bookX = x + 17;
        for (let book = 0; book < 7; book += 1) {
          const bookHeight = 24 + ((book + shelf) % 3) * 6;
          const bookWidth = 14 + (book % 2) * 3;
          context.fillStyle = ["#35514d", "#8d5543", "#b28a50", "#3b4d60", "#76503c"][(book + shelf) % 5];
          context.fillRect(bookX, y - bookHeight, bookWidth, bookHeight);
          context.fillStyle = "rgba(241,206,150,0.26)";
          context.fillRect(bookX + 3, y - bookHeight + 5, 2, bookHeight - 10);
          bookX += bookWidth + 4;
        }
      }
      glow(context, x + 190, top + 8, 100, "rgba(255,190,112,ALPHA)", 0.65 + Math.sin(time * 3) * 0.1);
      context.fillStyle = "#342c25";
      context.beginPath();
      context.ellipse(x + 190, top + 3, 10, 4, 0, Math.PI, 0);
      context.fill();
      context.fillStyle = "#ffd381";
      context.shadowColor = "#ffd381";
      context.shadowBlur = 12;
      context.beginPath();
      context.ellipse(x + 190, top - 4, 3, 7, 0, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    }

    function drawWindow(context, x, height, time) {
      const y = height * 0.25;
      const windowWidth = 210;
      const windowHeight = 160;
      glow(context, x + windowWidth / 2, y + windowHeight / 2, 220, "rgba(255,196,129,ALPHA)", 0.65);
      context.fillStyle = "#3e2d27";
      context.fillRect(x - 12, y - 12, windowWidth + 24, windowHeight + 24);
      context.fillStyle = "#1c3545";
      context.fillRect(x, y, windowWidth, windowHeight);
      const night = context.createLinearGradient(0, y, 0, y + windowHeight);
      night.addColorStop(0, "#20394b");
      night.addColorStop(1, "#718c91");
      context.fillStyle = night;
      context.fillRect(x + 8, y + 8, windowWidth - 16, windowHeight - 16);
      context.fillStyle = "#d6e8e7";
      context.beginPath();
      context.moveTo(x + 8, y + windowHeight - 44);
      context.quadraticCurveTo(x + 70, y + windowHeight - 60, x + 122, y + windowHeight - 44);
      context.quadraticCurveTo(x + 167, y + windowHeight - 62, x + windowWidth - 8, y + windowHeight - 47);
      context.lineTo(x + windowWidth - 8, y + windowHeight - 8);
      context.lineTo(x + 8, y + windowHeight - 8);
      context.closePath();
      context.fill();
      for (let flake = 0; flake < 17; flake += 1) {
        const fx = x + 14 + ((flake * 37 + time * (8 + flake % 3)) % (windowWidth - 28));
        const fy = y + 16 + ((flake * 29 + time * (12 + flake % 4)) % (windowHeight - 66));
        context.fillStyle = "rgba(241,250,247,0.75)";
        context.beginPath();
        context.arc(fx, fy, flake % 4 === 0 ? 2 : 1.2, 0, Math.PI * 2);
        context.fill();
      }
      context.strokeStyle = "#a57850";
      context.lineWidth = 12;
      context.strokeRect(x, y, windowWidth, windowHeight);
      context.lineWidth = 8;
      context.beginPath();
      context.moveTo(x + windowWidth / 2, y);
      context.lineTo(x + windowWidth / 2, y + windowHeight);
      context.moveTo(x, y + windowHeight * 0.54);
      context.lineTo(x + windowWidth, y + windowHeight * 0.54);
      context.stroke();
      context.fillStyle = "#93653f";
      context.fillRect(x - 20, y + windowHeight, windowWidth + 40, 16);
    }

    function drawGarland(context, x1, x2, y, time) {
      context.strokeStyle = "#426043";
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(x1, y);
      context.bezierCurveTo(
        x1 + (x2 - x1) * 0.3,
        y + 62 + Math.sin(time * 0.7) * 4,
        x1 + (x2 - x1) * 0.68,
        y + 62 + Math.sin(time * 0.7 + 1) * 4,
        x2,
        y,
      );
      context.stroke();
      for (let index = 0; index < 17; index += 1) {
        const t = index / 16;
        const x = x1 + (x2 - x1) * t;
        const sag = Math.sin(t * Math.PI) * 54 + Math.sin(time * 0.7 + t * 5) * 4;
        const pulse = 0.7 + (Math.sin(time * 2.8 + index * 1.7) + 1) * 0.15;
        glow(context, x, y + sag + 5, 38, "rgba(255,206,123,ALPHA)", 0.4 + pulse * 0.35);
        context.fillStyle = colors[index % colors.length];
        context.shadowColor = colors[index % colors.length];
        context.shadowBlur = 9 * pulse;
        context.beginPath();
        context.arc(x, y + sag + 5, 3.1, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;
    }

    function drawStockings(context, x, y, index) {
      const tint = ["#a84f48", "#4d735f", "#b77e45"][index % 3];
      context.strokeStyle = "#385343";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x, y - 13);
      context.lineTo(x, y);
      context.stroke();
      context.fillStyle = "#e4d6ba";
      context.fillRect(x - 10, y, 20, 6);
      context.fillStyle = tint;
      context.beginPath();
      context.moveTo(x - 9, y + 5);
      context.lineTo(x + 9, y + 5);
      context.lineTo(x + 8, y + 28);
      context.lineTo(x + 18, y + 36);
      context.quadraticCurveTo(x + 13, y + 44, x + 1, y + 37);
      context.lineTo(x - 8, y + 29);
      context.closePath();
      context.fill();
    }

    function drawMedalShelf(context, x, groundY) {
      const shelfY = groundY - 178;
      context.fillStyle = "#50382b";
      context.fillRect(x, shelfY, 300, 12);
      context.fillStyle = "#a47a4f";
      context.fillRect(x - 4, shelfY - 4, 308, 7);
      for (let index = 0; index < 5; index += 1) {
        const itemX = x + 32 + index * 54;
        context.strokeStyle = "#473229";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(itemX, shelfY);
        context.lineTo(itemX, shelfY + 20);
        context.stroke();
        context.fillStyle = ["#b78248", "#839b8d", "#aa6052"][index % 3];
        context.beginPath();
        context.arc(itemX, shelfY + 32, 12, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#ead6aa";
        context.beginPath();
        context.arc(itemX, shelfY + 32, 4, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = index % 2 ? "#b35b4e" : "#56786b";
        context.beginPath();
        context.moveTo(itemX - 6, shelfY + 43);
        context.lineTo(itemX, shelfY + 64);
        context.lineTo(itemX + 6, shelfY + 43);
        context.closePath();
        context.fill();
      }
    }

    function drawFrame(context, x, groundY, image, index, time, cameraX, width) {
      const y = groundY * 0.35 + (index % 2) * 12;
      const frameWidth = 178;
      const frameHeight = 132;
      const screenX = x - cameraX;
      if (screenX < -frameWidth - 30 || screenX > width + frameWidth + 30) return;
      const reveal = clamp((width + 220 - screenX) / 250, 0, 1);
      const sway = Math.sin(time * 1.2 + index * 0.8) * 0.045 * (0.65 + reveal * 0.35);
      context.save();
      context.globalAlpha = reveal;
      context.translate(x, y);
      context.rotate(sway);
      context.strokeStyle = "#d2b37c";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-frameWidth * 0.35, -groundY * 0.35 - 22);
      context.lineTo(-frameWidth * 0.35, -frameHeight / 2);
      context.moveTo(frameWidth * 0.35, -groundY * 0.35 - 22);
      context.lineTo(frameWidth * 0.35, -frameHeight / 2);
      context.stroke();
      context.fillStyle = "#3c2b26";
      context.fillRect(-frameWidth / 2 - 8, -frameHeight / 2 - 8, frameWidth + 16, frameHeight + 16);
      context.fillStyle = "#a97c4f";
      context.fillRect(-frameWidth / 2 - 3, -frameHeight / 2 - 3, frameWidth + 6, frameHeight + 6);
      context.fillStyle = "#202d33";
      context.fillRect(-frameWidth / 2 + 3, -frameHeight / 2 + 3, frameWidth - 6, frameHeight - 6);
      if (image.complete && image.naturalWidth > 0) {
        context.save();
        context.beginPath();
        context.rect(-frameWidth / 2 + 5, -frameHeight / 2 + 5, frameWidth - 10, frameHeight - 10);
        context.clip();
        context.drawImage(image, -frameWidth / 2 + 5, -frameHeight / 2 + 5, frameWidth - 10, frameHeight - 10);
        context.restore();
      }
      context.restore();
    }

    function drawRug(context, x, groundY) {
      context.save();
      context.translate(x, groundY + 35);
      context.fillStyle = "#672f33";
      context.beginPath();
      context.ellipse(0, 0, 230, 48, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#d2ab6e";
      context.lineWidth = 4;
      context.beginPath();
      context.ellipse(0, 0, 208, 38, 0, 0, Math.PI * 2);
      context.stroke();
      context.strokeStyle = "rgba(233,201,146,0.52)";
      context.lineWidth = 1.5;
      for (let index = -4; index <= 4; index += 1) {
        context.beginPath();
        context.moveTo(index * 38, -30);
        context.lineTo(index * 38 + 18, 30);
        context.stroke();
      }
      context.restore();
    }

    function drawArmchair(context, x, groundY) {
      context.fillStyle = "#69433b";
      context.beginPath();
      context.moveTo(x - 76, groundY - 124);
      context.quadraticCurveTo(x - 86, groundY - 176, x - 46, groundY - 188);
      context.lineTo(x + 47, groundY - 188);
      context.quadraticCurveTo(x + 85, groundY - 174, x + 76, groundY - 124);
      context.lineTo(x + 68, groundY - 42);
      context.lineTo(x - 68, groundY - 42);
      context.closePath();
      context.fill();
      context.fillStyle = "#9b6850";
      context.beginPath();
      context.roundRect(x - 61, groundY - 145, 122, 72, 18);
      context.fill();
      context.fillStyle = "#755044";
      context.beginPath();
      context.roundRect(x - 78, groundY - 91, 156, 50, 17);
      context.fill();
      context.fillStyle = "#422e28";
      context.fillRect(x - 62, groundY - 43, 13, 30);
      context.fillRect(x + 49, groundY - 43, 13, 30);
    }

    function drawCandle(context, x, y, time, index) {
      const flicker = 0.8 + Math.sin(time * 5 + index) * 0.12;
      glow(context, x, y - 24, 126, "rgba(255,184,100,ALPHA)", flicker);
      context.fillStyle = "#e6d3ad";
      context.fillRect(x - 8, y - 22, 16, 23);
      context.fillStyle = "#41312b";
      context.fillRect(x - 1, y - 28, 2, 8);
      context.fillStyle = "#ffd16f";
      context.shadowColor = "#ffd16f";
      context.shadowBlur = 12 * flicker;
      context.beginPath();
      context.ellipse(x, y - 31, 4, 8 + Math.sin(time * 8 + index) * 1.5, 0, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    }

    function drawFactShelf(context, xs, groundY, time) {
      const shelfX = xs[0] - 70;
      const shelfWidth = xs[xs.length - 1] - xs[0] + 140;
      const shelfY = groundY - 112;
      context.fillStyle = "#4d3428";
      context.fillRect(shelfX, shelfY, shelfWidth, 16);
      context.fillStyle = "#b17d4d";
      context.fillRect(shelfX - 9, shelfY - 6, shelfWidth + 18, 9);
      context.fillStyle = "#614431";
      context.fillRect(shelfX + 25, shelfY + 16, 14, 88);
      context.fillRect(shelfX + shelfWidth - 39, shelfY + 16, 14, 88);

      const mugX = xs[0];
      context.fillStyle = "#15181c";
      context.beginPath();
      context.roundRect(mugX - 17, shelfY - 40, 31, 38, 4);
      context.fill();
      context.strokeStyle = "#25292d";
      context.lineWidth = 5;
      context.beginPath();
      context.arc(mugX + 18, shelfY - 21, 10, -Math.PI / 2, Math.PI / 2);
      context.stroke();
      context.fillStyle = "rgba(248,222,174,0.35)";
      context.fillRect(mugX - 11, shelfY - 34, 3, 22);

      const plateX = xs[1];
      context.fillStyle = "#ddd9ca";
      context.beginPath();
      context.ellipse(plateX, shelfY - 5, 42, 8, 0, 0, Math.PI * 2);
      context.fill();
      for (let piece = 0; piece < 5; piece += 1) {
        context.fillStyle = piece % 2 ? "#f5f0df" : "#e4e1d3";
        context.beginPath();
        context.ellipse(plateX - 26 + piece * 13, shelfY - 12, 10, 7, -0.12, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#e57c77";
        context.fillRect(plateX - 32 + piece * 13, shelfY - 14, 12, 4);
      }

      const wandX = xs[2];
      context.strokeStyle = "#926244";
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(wandX - 22, shelfY - 8);
      context.lineTo(wandX + 21, shelfY - 44);
      context.stroke();
      for (let spark = 0; spark < 4; spark += 1) {
        const angle = time * 1.6 + spark * Math.PI / 2;
        const sx = wandX + 21 + Math.cos(angle) * (8 + spark * 2);
        const sy = shelfY - 47 + Math.sin(angle) * (7 + spark * 2);
        context.fillStyle = "#ffd36f";
        context.shadowColor = "#ffd36f";
        context.shadowBlur = 7;
        context.beginPath();
        context.arc(sx, sy, 2, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;

      const headphonesX = xs[3];
      context.strokeStyle = "#34383c";
      context.lineWidth = 7;
      context.beginPath();
      context.arc(headphonesX, shelfY - 21, 22, Math.PI, 0);
      context.stroke();
      context.fillStyle = "#20252a";
      context.beginPath();
      context.roundRect(headphonesX - 29, shelfY - 27, 11, 24, 5);
      context.roundRect(headphonesX + 18, shelfY - 27, 11, 24, 5);
      context.fill();
      context.fillStyle = "#8b5b42";
      context.fillRect(headphonesX - 12, shelfY - 44, 24, 5);

      const cubeX = xs[4];
      context.save();
      context.translate(cubeX, shelfY - 22);
      context.rotate(-0.08);
      const cubeColors = ["#d95d4d", "#e0bd57", "#4d87a1", "#e1e3d8", "#517951", "#d78845"];
      for (let row = 0; row < 3; row += 1) {
        for (let column = 0; column < 3; column += 1) {
          context.fillStyle = cubeColors[(row * 3 + column) % cubeColors.length];
          context.fillRect(-22 + column * 15, -22 + row * 15, 14, 14);
          context.strokeStyle = "#29343a";
          context.lineWidth = 1;
          context.strokeRect(-22 + column * 15, -22 + row * 15, 14, 14);
        }
      }
      context.restore();

      drawCandle(context, shelfX + shelfWidth - 20, shelfY - 1, time, 2);
    }

    function drawFireplace(context, x, groundY, time) {
      const y = groundY - 300;
      context.fillStyle = "#635850";
      context.fillRect(x - 138, y, 276, 300);
      context.fillStyle = "#928377";
      context.fillRect(x - 120, y + 16, 240, 278);
      context.strokeStyle = "rgba(54,41,34,0.58)";
      context.lineWidth = 2;
      for (let row = 0; row < 7; row += 1) {
        const rowY = y + 38 + row * 36;
        context.beginPath();
        context.moveTo(x - 116, rowY);
        context.lineTo(x + 115, rowY);
        context.stroke();
        context.beginPath();
        context.moveTo(x - 54 + (row % 2) * 38, rowY - 34);
        context.lineTo(x - 54 + (row % 2) * 38, rowY);
        context.stroke();
      }
      context.fillStyle = "#392b27";
      context.beginPath();
      context.moveTo(x - 87, groundY - 18);
      context.lineTo(x - 87, y + 105);
      context.quadraticCurveTo(x - 70, y + 72, x, y + 80);
      context.quadraticCurveTo(x + 70, y + 72, x + 87, y + 105);
      context.lineTo(x + 87, groundY - 18);
      context.closePath();
      context.fill();
      const fireGlow = 0.84 + Math.sin(time * 8) * 0.11 + Math.sin(time * 13) * 0.05;
      glow(context, x, groundY - 106, 250, "rgba(255,133,57,ALPHA)", fireGlow);
      context.fillStyle = "#704531";
      context.fillRect(x - 96, groundY - 27, 192, 15);
      context.fillStyle = "#392a26";
      context.fillRect(x - 70, groundY - 34, 140, 10);
      for (let flame = 0; flame < 5; flame += 1) {
        const flicker = Math.sin(time * (8 + flame) + flame * 1.8);
        const flameX = x - 52 + flame * 26;
        context.fillStyle = flame % 2 ? "#f18542" : "#ffd06a";
        context.beginPath();
        context.moveTo(flameX - 15, groundY - 37);
        context.quadraticCurveTo(flameX - 24, groundY - 76 - flicker * 7, flameX + flicker * 9, groundY - 103 - Math.abs(flicker) * 13);
        context.quadraticCurveTo(flameX + 29, groundY - 67 + flicker * 5, flameX + 16, groundY - 37);
        context.closePath();
        context.fill();
      }
      context.fillStyle = "#f9d27f";
      context.fillRect(x - 48, groundY - 35, 96, 7);
    }

    function drawTree(context, x, groundY, time) {
      const top = groundY - 430;
      glow(context, x, top + 208, 300, "rgba(255,188,105,ALPHA)", 0.62);
      context.fillStyle = "#70472e";
      context.fillRect(x - 18, groundY - 92, 36, 92);
      for (let tier = 0; tier < 7; tier += 1) {
        const tierTop = top + tier * 50;
        const half = 36 + tier * 23;
        context.fillStyle = tier % 2 ? "#24513f" : "#1d4539";
        context.beginPath();
        context.moveTo(x, tierTop);
        context.quadraticCurveTo(x - half * 0.48, tierTop + 29, x - half, tierTop + 86);
        context.quadraticCurveTo(x, tierTop + 72, x + half, tierTop + 86);
        context.quadraticCurveTo(x + half * 0.48, tierTop + 29, x, tierTop);
        context.closePath();
        context.fill();
        context.strokeStyle = "rgba(221,239,222,0.42)";
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(x - half * 0.58, tierTop + 52);
        context.quadraticCurveTo(x, tierTop + 61, x + half * 0.58, tierTop + 52);
        context.stroke();
      }
      context.strokeStyle = "#e7bd72";
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(x - 118, top + 113);
      context.bezierCurveTo(x + 110, top + 147, x - 120, top + 224, x + 135, top + 276);
      context.bezierCurveTo(x - 105, top + 319, x + 78, top + 361, x - 35, top + 406);
      context.stroke();
      for (let index = 0; index < 36; index += 1) {
        const tier = index % 7;
        const lightX = x + Math.sin(index * 2.3) * (38 + tier * 19);
        const lightY = top + 43 + tier * 50 + (index % 5) * 5;
        const pulse = 0.62 + (Math.sin(time * 3.2 + index * 1.9) + 1) * 0.19;
        const color = colors[index % colors.length];
        glow(context, lightX, lightY, 35, color, pulse);
        context.fillStyle = color;
        context.shadowColor = color;
        context.shadowBlur = 7 + pulse * 8;
        context.beginPath();
        context.arc(lightX, lightY, 3.2, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;
      const ornaments = [
        [-70, top + 145, "#c85254"],
        [83, top + 204, "#e4bd5f"],
        [-112, top + 269, "#6fb5c3"],
        [100, top + 322, "#c85254"],
        [-40, top + 355, "#d5a74a"],
      ];
      ornaments.forEach(([ox, oy, color]) => {
        context.fillStyle = color;
        context.beginPath();
        context.arc(x + ox, oy, 8, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "rgba(255,255,255,0.42)";
        context.beginPath();
        context.arc(x + ox - 2, oy - 3, 2.2, 0, Math.PI * 2);
        context.fill();
      });
      glow(context, x, top - 2, 75, "rgba(255,223,142,ALPHA)", 1);
      context.fillStyle = "#ffe6a0";
      context.shadowColor = "#ffda84";
      context.shadowBlur = 22;
      context.beginPath();
      context.moveTo(x, top - 23);
      context.lineTo(x + 7, top - 7);
      context.lineTo(x + 24, top - 5);
      context.lineTo(x + 11, top + 6);
      context.lineTo(x + 15, top + 22);
      context.lineTo(x, top + 13);
      context.lineTo(x - 15, top + 22);
      context.lineTo(x - 11, top + 6);
      context.lineTo(x - 24, top - 5);
      context.lineTo(x - 7, top - 7);
      context.closePath();
      context.fill();
      context.shadowBlur = 0;
      drawGift(context, x - 92, groundY - 2, 61, 45, "#9f4b43", "#e7c674");
      drawGift(context, x - 29, groundY - 2, 56, 38, "#3e7160", "#e5d19c");
      drawGift(context, x + 31, groundY - 2, 69, 49, "#b47c42", "#e8d08c");
    }

    function drawGift(context, x, groundY, width, height, color, ribbon) {
      context.fillStyle = color;
      context.fillRect(x, groundY - height, width, height);
      context.fillStyle = ribbon;
      context.fillRect(x + width * 0.44, groundY - height, width * 0.12, height);
      context.fillRect(x, groundY - height * 0.58, width, 5);
      context.beginPath();
      context.ellipse(x + width * 0.4, groundY - height - 2, 9, 5, -0.4, 0, Math.PI * 2);
      context.ellipse(x + width * 0.6, groundY - height - 2, 9, 5, 0.4, 0, Math.PI * 2);
      context.fill();
    }

    function drawFinishSign(context, x, groundY, time) {
      const y = groundY - 315;
      glow(context, x, y + 15, 205, "rgba(255,202,119,ALPHA)", 0.75 + Math.sin(time * 3.4) * 0.08);
      drawWoodSign(context, x - 132, y - 16, 264, 92);
      context.strokeStyle = "#d4b477";
      context.lineWidth = 6;
      context.beginPath();
      context.moveTo(x - 111, y + 80);
      context.lineTo(x - 111, groundY - 12);
      context.moveTo(x + 111, y + 80);
      context.lineTo(x + 111, groundY - 12);
      context.stroke();
    }

    function draw(context, width, height, cameraX, time) {
      const groundY = drawBackground(context, width, height, cameraX, time);
      context.save();
      context.translate(-cameraX, 0);
      const roomLeft = Math.floor(cameraX / config.interior.roomWidth) * config.interior.roomWidth - config.interior.roomWidth;
      const roomRight = cameraX + width + config.interior.roomWidth;
      drawGarland(context, roomLeft, roomRight, height * 0.2, time);
      for (let index = 0; index < 7; index += 1) {
        const stockingX = roomLeft + 100 + index * 220;
        drawStockings(context, stockingX, height * 0.22, index);
      }
      drawWoodSign(context, 430, height * 0.3, 260, 72);
      drawBookshelf(context, 840, groundY, time);
      drawCandle(context, 1100, groundY - 180, time, 0);
      drawWindow(context, 2840, height, time);
      drawMedalShelf(context, 2080, groundY);
      drawArmchair(context, 2360, groundY);
      drawRug(context, 4100, groundY);
      drawFactShelf(context, config.interior.factXs, groundY, time);
      config.interior.pictureXs.forEach((pictureX, index) => {
        drawFrame(context, pictureX, groundY, pictures[index], index, time, cameraX, width);
      });
      drawCandle(context, 4480, groundY - 60, time, 1);
      drawBookshelf(context, 6060, groundY, time + 1);
      drawFireplace(context, config.interior.fireplaceX, groundY, time);
      drawCandle(context, config.interior.fireplaceX - 205, groundY - 145, time, 2);
      drawTree(context, config.interior.treeX, groundY, time);
      drawFinishSign(context, config.interior.treeX - 160, groundY, time);
      context.restore();

      const flicker = 0.86 + Math.sin(time * 4.3) * 0.07;
      const vignette = context.createRadialGradient(width * 0.51, height * 0.48, width * 0.12, width * 0.51, height * 0.48, width * 0.78);
      vignette.addColorStop(0, `rgba(255,195,124,${0.09 * flicker})`);
      vignette.addColorStop(1, "rgba(22,16,15,0.25)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);
      return { groundY };
    }

    return { draw };
  }

  window.CABIN_INTERIOR = { create };
})();
