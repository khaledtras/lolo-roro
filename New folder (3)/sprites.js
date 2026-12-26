// Crisp Procedural Top-Down Pixel Art Renderer (v2 — Chunky Action Figures & Animated Dioramas!)
// Native tile size: 16x16 pixels

const TILE = 16;

const Sprites = {
  px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  },

  drawFloorTile(ctx, tx, ty, style = 'wood') {
    const x = tx * TILE;
    const y = ty * TILE;
    if (style === 'snow') {
      // Cozy winter balcony / garden snow & wood deck planks
      if (ty === 5) {
        // Warm wooden balcony railing/deck edge
        this.px(ctx, x, y, 16, 16, '#593725');
        this.px(ctx, x, y, 16, 2, '#734a34');
        this.px(ctx, x, y + 14, 16, 2, '#3d2417');
      } else {
        this.px(ctx, x, y, 16, 16, '#23314a');
        this.px(ctx, x, y, 16, 16, (tx + ty) % 3 === 0 ? '#283854' : '#223047');
        // Soft snow patches
        if ((tx * 7 + ty * 13) % 5 === 0) {
          this.px(ctx, x + 3, y + 4, 6, 3, '#c8dbf0');
          this.px(ctx, x + 4, y + 3, 4, 1, '#e6f0fa');
        }
        if ((tx * 11 + ty * 3) % 7 === 0) {
          this.px(ctx, x + 9, y + 10, 4, 2, '#b8cfe8');
        }
      }
    } else if (style === 'wood' || style === 'bedroom_wood') {
      const base = style === 'bedroom_wood' ? '#66402d' : '#5c3a28';
      const dark = style === 'bedroom_wood' ? '#523121' : '#4a2d1e';
      const hi = style === 'bedroom_wood' ? '#754b35' : '#68432f';
      this.px(ctx, x, y, 16, 16, base);
      this.px(ctx, x, y, 16, 1, dark);
      this.px(ctx, x, y + 8, 16, 1, dark);
      this.px(ctx, x, y + 1, 16, 1, hi);
      this.px(ctx, x, y + 9, 16, 1, hi);
      const seamX = (ty % 2 === 0) ? 7 : 13;
      this.px(ctx, x + seamX, y, 1, 8, dark);
      this.px(ctx, x + ((seamX + 8) % 16), y + 8, 1, 8, dark);
    } else if (style === 'studio_wood') {
      this.px(ctx, x, y, 16, 16, '#47332b');
      this.px(ctx, x, y, 16, 1, '#36251f');
      this.px(ctx, x, y + 8, 16, 1, '#36251f');
      this.px(ctx, x, y + 1, 16, 1, '#543d34');
    } else if (style === 'cinema_carpet') {
      // Plush deep red cinema carpet with subtle gold stars
      this.px(ctx, x, y, 16, 16, '#4d1b24');
      if ((tx + ty) % 2 === 0) {
        this.px(ctx, x + 7, y + 7, 2, 2, '#692632');
      }
      if ((tx * 3 + ty * 5) % 9 === 0) {
        this.px(ctx, x + 4, y + 4, 1, 1, '#c9973e');
      }
    } else if (style === 'kitchen') {
      const alt = (tx + ty) % 2 === 0;
      this.px(ctx, x, y, 16, 16, alt ? '#8d664c' : '#734f3a');
      this.px(ctx, x, y, 16, 1, 'rgba(0,0,0,0.12)');
      this.px(ctx, x, y, 1, 16, 'rgba(0,0,0,0.12)');
    }
  },

  drawWallTile(ctx, tx, ty, wallType = 1) {
    const x = tx * TILE;
    const y = ty * TILE;
    if (wallType === 3) {
      // Wooden balcony fence / railing (snowy outdoor border)
      this.px(ctx, x, y, 16, 16, '#1c283d');
      this.px(ctx, x, y + 4, 16, 3, '#613c27');
      this.px(ctx, x, y + 11, 16, 2, '#4a2c1c');
      this.px(ctx, x + 2, y + 4, 3, 12, '#523220');
      this.px(ctx, x + 11, y + 4, 3, 12, '#523220');
      // Snow cap on fence!
      this.px(ctx, x, y + 3, 16, 2, '#e3effa');
      return;
    }
    if (wallType === 2) {
      this.px(ctx, x, y, 16, 16, '#271712');
      this.px(ctx, x, y + 13, 16, 3, '#3c241b');
      this.px(ctx, x, y + 15, 16, 1, '#1d100c');
    } else {
      this.px(ctx, x, y, 16, 16, '#4b2f23');
      this.px(ctx, x, y, 16, 2, '#3a2219');
      this.px(ctx, x, y + 11, 16, 5, '#3b241a');
      this.px(ctx, x, y + 11, 16, 1, '#634131');
      this.px(ctx, x + 7, y + 2, 1, 9, '#3f261c');
      this.px(ctx, x, y + 15, 16, 1, '#25150f');
    }
  },

  drawSnowWindow(ctx, x, y, time) {
    this.px(ctx, x, y + 1, 32, 14, '#361f16');
    this.px(ctx, x + 2, y + 3, 28, 10, '#142038');
    this.px(ctx, x + 2, y + 9, 28, 4, '#1d2d4d');
    this.px(ctx, x + 4, y + 9, 4, 4, '#243a5e');
    this.px(ctx, x + 22, y + 8, 5, 5, '#243a5e');
    for (let i = 0; i < 6; i++) {
      const sx = x + 3 + ((i * 5 + Math.floor(time * 3 + i)) % 26);
      const sy = y + 3 + ((Math.floor(time * 6) + i * 3) % 9);
      this.px(ctx, sx, sy, 1, 1, '#eef5ff');
    }
    this.px(ctx, x + 15, y + 2, 2, 12, '#4c2d20');
    this.px(ctx, x + 2, y + 7, 28, 1, '#4c2d20');
    this.px(ctx, x - 1, y + 13, 34, 2, '#69412e');
  },

  drawRug(ctx, rug) {
    const x = rug.x * TILE;
    const y = rug.y * TILE;
    const w = rug.w * TILE;
    const h = rug.h * TILE;

    if (rug.style === 'plaid') {
      this.px(ctx, x, y, w, h, '#7c2b2b');
      this.px(ctx, x + 2, y + 2, w - 4, h - 4, '#923535');
      for (let gx = x + 4; gx < x + w - 4; gx += 10) {
        this.px(ctx, gx, y + 2, 2, h - 4, 'rgba(30, 44, 72, 0.65)');
      }
      for (let gy = y + 4; gy < y + h - 4; gy += 10) {
        this.px(ctx, x + 2, gy, w - 4, 2, 'rgba(245, 229, 208, 0.35)');
      }
    } else if (rug.style === 'duo_bed') {
      // Half Batman Navy / Half Hello Kitty Pink cozy bedroom rug!
      this.px(ctx, x, y, w / 2, h, '#222c45');
      this.px(ctx, x + w / 2, y, w / 2, h, '#e89cb8');
      this.px(ctx, x + 2, y + 2, w / 2 - 2, h - 4, '#2c3959');
      this.px(ctx, x + w / 2, y + 2, w / 2 - 2, h - 4, '#f5bdd2');
      // Subtle bat & bow emblems
      this.px(ctx, x + w * 0.25 - 5, y + h / 2 - 2, 10, 4, '#e0b043');
      this.px(ctx, x + w * 0.75 - 4, y + h / 2 - 2, 8, 4, '#e04877');
    } else if (rug.style === 'studio') {
      this.px(ctx, x, y, w, h, '#2e3c4d');
      this.px(ctx, x + 2, y + 2, w - 4, h - 4, '#3a4c61');
      // Subtle blueprint grid lines
      for (let gx = x + 6; gx < x + w - 4; gx += 8) {
        this.px(ctx, gx, y + 3, 1, h - 6, 'rgba(180, 220, 255, 0.14)');
      }
    } else if (rug.style === 'match') {
      this.px(ctx, x, y, w, h, '#2c5c3b');
      this.px(ctx, x + 2, y + 2, w - 4, h - 4, '#367048');
      this.px(ctx, x + 3, y + 3, w - 6, 1, 'rgba(255,255,255,0.5)');
      this.px(ctx, x + 3, y + h - 4, w - 6, 1, 'rgba(255,255,255,0.5)');
      this.px(ctx, x + w / 2, y + 3, 1, h - 6, 'rgba(255,255,255,0.5)');
      // Left & Right Mini Pixel Soccer Goals!
      const gy = y + Math.floor(h / 2) - 14;
      // Left Goal (Khaled's / Blue accent)
      this.px(ctx, x, gy, 6, 28, 'rgba(255,255,255,0.22)');
      this.px(ctx, x, gy, 6, 2, '#ffffff');
      this.px(ctx, x, gy + 26, 6, 2, '#ffffff');
      this.px(ctx, x, gy, 2, 28, '#7ca7e8');
      // Right Goal (Reem's / Pink accent)
      this.px(ctx, x + w - 6, gy, 6, 28, 'rgba(255,255,255,0.22)');
      this.px(ctx, x + w - 6, gy, 6, 2, '#ffffff');
      this.px(ctx, x + w - 6, gy + 26, 6, 2, '#ffffff');
      this.px(ctx, x + w - 2, gy, 2, 28, '#f29ab8');
    }
  },

  // Characters: Khaled, Reem, Judy, Taco, Cinema
  drawCharacter(ctx, ent, time) {
    const cx = Math.round(ent.x);
    const cy = Math.round(ent.y);
    const moving = ent.moving;
    const step = moving ? Math.floor(time * 8) % 4 : 0;
    const bob = moving ? (step % 2 === 0 ? 0 : -1) : Math.round(Math.sin(time * 2.5 + ent.seed) * 0.4);
    const legL = moving ? (step === 1 ? -1 : step === 3 ? 1 : 0) : 0;
    const legR = -legL;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, ent.isCat ? 6 : 6.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (ent.id === 'him') {
      const ox = cx - 8;
      const oy = cy - 15 + bob;
      this.px(ctx, ox + 4, oy + 17 + legL, 3, 3, '#1a2236');
      this.px(ctx, ox + 9, oy + 17 + legR, 3, 3, '#1a2236');
      this.px(ctx, ox + 3, oy + 10, 10, 8, '#1f2d4d');
      this.px(ctx, ox + 2, oy + 11, 2, 5, '#192440');
      this.px(ctx, ox + 12, oy + 11, 2, 5, '#192440');
      // Teddy bear & snowflake details from photo
      this.px(ctx, ox + 6, oy + 12, 3, 3, '#b8824c');
      this.px(ctx, ox + 6, oy + 11, 1, 1, '#b8824c');
      this.px(ctx, ox + 8, oy + 11, 1, 1, '#b8824c');
      this.px(ctx, ox + 4, oy + 15, 1, 1, '#dce7f7');
      this.px(ctx, ox + 11, oy + 12, 1, 1, '#dce7f7');
      this.px(ctx, ox + 4, oy + 3, 8, 7, '#f0c097');
      this.px(ctx, ox + 3, oy + 1, 10, 4, '#2c1a12');
      this.px(ctx, ox + 4, oy + 0, 8, 2, '#3d251a');
      this.px(ctx, ox + 3, oy + 4, 1, 2, '#2c1a12');
      this.px(ctx, ox + 12, oy + 4, 1, 2, '#2c1a12');
      if (ent.dir !== 'up') {
        const ex = ent.dir === 'left' ? -1 : ent.dir === 'right' ? 1 : 0;
        this.px(ctx, ox + 5 + ex, oy + 6, 1, 2, '#1f1410');
        this.px(ctx, ox + 10 + ex, oy + 6, 1, 2, '#1f1410');
        this.px(ctx, ox + 7 + ex, oy + 8, 2, 1, '#c97b63');
      }
      // If holding a steaming coffee mug!
      if (ent.holdingDrink) {
        this.px(ctx, ox + 13, oy + 12, 4, 4, '#2f508c');
        const st = Math.floor(time * 5) % 2;
        this.px(ctx, ox + 14, oy + 9 - st, 1, 2, 'rgba(255,255,255,0.75)');
      }
    } else if (ent.id === 'reem') {
      const ox = cx - 8;
      const oy = cy - 15 + bob;
      this.px(ctx, ox + 4, oy + 17 + legL, 3, 3, '#523442');
      this.px(ctx, ox + 9, oy + 17 + legR, 3, 3, '#523442');
      this.px(ctx, ox + 1, oy + 2, 14, 10, '#3a2116');
      this.px(ctx, ox + 2, oy + 0, 12, 4, '#4c2c1e');
      this.px(ctx, ox + 0, oy + 4, 2, 7, '#321c12');
      this.px(ctx, ox + 14, oy + 4, 2, 7, '#321c12');
      this.px(ctx, ox + 3, oy + 10, 10, 8, '#e894b2');
      this.px(ctx, ox + 2, oy + 11, 2, 5, '#d67b9c');
      this.px(ctx, ox + 12, oy + 11, 2, 5, '#d67b9c');
      this.px(ctx, ox + 5, oy + 12, 2, 2, '#c76186');
      this.px(ctx, ox + 9, oy + 14, 2, 2, '#c76186');
      this.px(ctx, ox + 5, oy + 15, 1, 1, '#ffd4e4');
      this.px(ctx, ox + 4, oy + 3, 8, 7, '#f2c39c');
      this.px(ctx, ox + 3, oy + 2, 10, 2, '#3a2116');
      this.px(ctx, ox + 3, oy + 4, 2, 3, '#3a2116');
      this.px(ctx, ox + 11, oy + 4, 2, 3, '#3a2116');
      // Pink flower hairclip
      this.px(ctx, ox + 3, oy + 1, 3, 3, '#f7a2c4');
      this.px(ctx, ox + 4, oy + 2, 1, 1, '#ffe58f');
      if (ent.dir !== 'up') {
        const ex = ent.dir === 'left' ? -1 : ent.dir === 'right' ? 1 : 0;
        this.px(ctx, ox + 5 + ex, oy + 6, 1, 2, '#241410');
        this.px(ctx, ox + 10 + ex, oy + 6, 1, 2, '#241410');
        this.px(ctx, ox + 4 + ex, oy + 8, 1, 1, '#e8909c');
        this.px(ctx, ox + 11 + ex, oy + 8, 1, 1, '#e8909c');
        this.px(ctx, ox + 7 + ex, oy + 8, 2, 1, '#c96f7b');
      }
      // If holding a steaming hot cocoa mug!
      if (ent.holdingDrink) {
        this.px(ctx, ox + 13, oy + 12, 4, 4, '#e888aa');
        const st = Math.floor(time * 5) % 2;
        this.px(ctx, ox + 14, oy + 9 - st, 1, 2, 'rgba(255,255,255,0.75)');
      }
    } else if (ent.id === 'judy') {
      const ox = cx - 7;
      const oy = cy - 13 + bob;
      this.px(ctx, ox + 4, oy + 14 + legL, 2, 2, '#4a2920');
      this.px(ctx, ox + 8, oy + 14 + legR, 2, 2, '#4a2920');
      this.px(ctx, ox + 3, oy + 9, 8, 6, '#f2c572');
      this.px(ctx, ox + 4, oy + 10, 6, 4, '#f7d894');
      this.px(ctx, ox + 6, oy + 11, 2, 2, '#e86f8c');
      this.px(ctx, ox + 2, oy + 2, 10, 7, '#3f2418');
      this.px(ctx, ox + 3, oy + 1, 8, 3, '#543222');
      this.px(ctx, ox + 5, oy + 0, 4, 2, '#f06c90');
      this.px(ctx, ox + 4, oy + 3, 6, 6, '#f5c7a1');
      if (ent.dir !== 'up') {
        this.px(ctx, ox + 5, oy + 5, 1, 2, '#21130e');
        this.px(ctx, ox + 8, oy + 5, 1, 2, '#21130e');
        this.px(ctx, ox + 4, oy + 7, 1, 1, '#f097a3');
        this.px(ctx, ox + 9, oy + 7, 1, 1, '#f097a3');
      }
    } else if (ent.id === 'taco' || ent.id === 'cinema') {
      const isTaco = ent.id === 'taco';
      const furMain = isTaco ? '#8f939e' : '#e4be91';
      const furLight = isTaco ? '#b4b8c4' : '#f4d9b5';
      const furDark = isTaco ? '#666975' : '#bc9264';
      const sweaterMain = isTaco ? '#1e2c4a' : '#d96e94';
      const sweaterAccent = isTaco ? '#dce6f5' : '#f7b2cb';
      const ox = cx - 7;
      const oy = cy - 9 + (ent.sleeping ? 2 : bob);

      if (ent.sleeping) {
        this.px(ctx, ox + 2, oy + 5, 11, 6, furMain);
        this.px(ctx, ox + 4, oy + 6, 7, 4, sweaterMain);
        this.px(ctx, ox + 5, oy + 7, 1, 1, sweaterAccent);
        this.px(ctx, ox + 9, oy + 7, 1, 1, sweaterAccent);
        this.px(ctx, ox + 1, oy + 4, 6, 5, furLight);
        this.px(ctx, ox + 1, oy + 3, 2, 2, furDark);
        this.px(ctx, ox + 5, oy + 3, 2, 2, furDark);
        this.px(ctx, ox + 2, oy + 6, 2, 1, '#261b18');
        if (Math.floor(time * 2) % 2 === 0) {
          ctx.fillStyle = '#ffe7b3';
          ctx.font = 'bold 6px monospace';
          ctx.fillText('z', ox + 11, oy + 3);
        }
      } else {
        const tailWag = Math.round(Math.sin(time * 5 + ent.seed) * 1.2);
        this.px(ctx, ox + 11, oy + 6 + tailWag, 3, 2, furDark);
        this.px(ctx, ox + 12, oy + 4 + tailWag, 2, 3, furMain);
        this.px(ctx, ox + 3, oy + 6, 9, 6, furMain);
        this.px(ctx, ox + 4, oy + 7, 7, 4, sweaterMain);
        this.px(ctx, ox + 5, oy + 8, 1, 1, sweaterAccent);
        this.px(ctx, ox + 8, oy + 9, 1, 1, sweaterAccent);
        this.px(ctx, ox + 4, oy + 11 + legL, 2, 2, furLight);
        this.px(ctx, ox + 9, oy + 11 + legR, 2, 2, furLight);
        this.px(ctx, ox + 2, oy + 1, 8, 7, furLight);
        this.px(ctx, ox + 1, oy + 3, 10, 4, furMain);
        this.px(ctx, ox + 2, oy + 0, 2, 2, furDark);
        this.px(ctx, ox + 8, oy + 0, 2, 2, furDark);
        this.px(ctx, ox + 4, oy + 4, 1, 1, '#221712');
        this.px(ctx, ox + 7, oy + 4, 1, 1, '#221712');
        this.px(ctx, ox + 5, oy + 5, 2, 1, '#e895a0');
      }
    }
  },

  // Draw ALL Furniture, BIG Action Figures & Animated Dioramas!
  drawProp(ctx, prop, time, state, nearBoost = false) {
    const x = prop.x * TILE;
    const y = prop.y * TILE;
    const w = (prop.w || 1) * TILE;
    const h = (prop.h || 1) * TILE;
    const t = nearBoost ? time * 2.2 : time; // Excited faster animation when players are close!

    switch (prop.sprite) {
      // === SHARED MASTER BEDROOM ===
      case 'shared_bed': {
        // 4x3 (64x48) Shared Cozy Bed: Left = Khaled's Batman, Right = Reem's Hello Kitty!
        this.px(ctx, x + 2, y + 2, w - 4, h - 3, '#4f2f20'); // wooden headboard/frame
        this.px(ctx, x + 4, y, w - 8, 6, '#69402b');
        this.px(ctx, x + 4, y + 6, w - 8, h - 10, '#f2e8dc'); // crisp sheets
        // Left half: Khaled's Batman navy blanket & golden bat symbol
        this.px(ctx, x + 4, y + 17, (w - 8) / 2, h - 22, '#1d2842');
        this.px(ctx, x + 6, y + 19, (w - 8) / 2 - 4, h - 26, '#263557');
        this.px(ctx, x + 12, y + 24, 12, 6, '#f2c94c'); // yellow bat oval
        this.px(ctx, x + 14, y + 25, 8, 4, '#181e2e'); // bat wings
        this.px(ctx, x + 17, y + 24, 2, 5, '#181e2e');
        // Left pillow (navy + tiny bat)
        this.px(ctx, x + 8, y + 7, 18, 9, '#2e3e63');
        this.px(ctx, x + 14, y + 10, 6, 3, '#f2c94c');
        // Right half: Reem's Hello Kitty pink blanket & bow!
        this.px(ctx, x + w / 2, y + 17, (w - 8) / 2, h - 22, '#e88fb0');
        this.px(ctx, x + w / 2 + 2, y + 19, (w - 8) / 2 - 4, h - 26, '#f5adc8');
        this.px(ctx, x + w - 24, y + 23, 12, 8, '#ffffff'); // Hello Kitty silhouette
        this.px(ctx, x + w - 16, y + 22, 6, 4, '#e6396b'); // iconic pink/red bow!
        // Right pillow (pink + bow)
        this.px(ctx, x + w - 26, y + 7, 18, 9, '#ffd6e6');
        this.px(ctx, x + w - 20, y + 9, 6, 4, '#e6396b');
        break;
      }

      case 'batman_figure_case': {
        // 3x2 (48x32) BIG Detailed Batman Action Figure Display Case!
        this.px(ctx, x + 1, y + 1, w - 2, h - 2, '#242630'); // dark display cabinet
        this.px(ctx, x + 3, y + 3, w - 6, h - 8, '#171c29'); // lit interior
        this.px(ctx, x + 3, y + 3, w - 6, 2, '#ffe066'); // top warm showcase LED!
        // BIG Batman Action Figure (center-left)
        const bx = x + 8;
        const by = y + 5;
        // Flowing cape
        const capeSway = Math.round(Math.sin(t * 3) * 1);
        this.px(ctx, bx + 1 + capeSway, by + 9, 14, 14, '#111521');
        // Pointy Batman cowl & ears!
        this.px(ctx, bx + 4, by + 1, 2, 4, '#1b2236'); // left ear
        this.px(ctx, bx + 10, by + 1, 2, 4, '#1b2236'); // right ear
        this.px(ctx, bx + 4, by + 4, 8, 6, '#1b2236'); // mask
        this.px(ctx, bx + 5, by + 6, 2, 1, '#ffffff'); // glowing white bat eyes!
        this.px(ctx, bx + 9, by + 6, 2, 1, '#ffffff');
        this.px(ctx, bx + 6, by + 8, 4, 2, '#e6b896'); // chin
        // Broad heroic chest + yellow Bat Symbol + utility belt!
        this.px(ctx, bx + 3, by + 10, 10, 8, '#3b4359');
        this.px(ctx, bx + 5, by + 11, 6, 3, '#ffd54a'); // yellow oval
        this.px(ctx, bx + 6, by + 12, 4, 1, '#141824'); // bat logo
        this.px(ctx, bx + 3, by + 17, 10, 2, '#f2c94c'); // utility belt
        this.px(ctx, bx + 4, by + 19, 3, 5, '#1b2236'); // legs
        this.px(ctx, bx + 9, by + 19, 3, 5, '#1b2236');
        // Knightfall Comic & gleaming Batarang on the right!
        this.px(ctx, x + 28, y + 7, 14, 15, '#2b4f94');
        this.px(ctx, x + 30, y + 10, 10, 5, '#f2c94c');
        this.px(ctx, x + 31, y + 11, 8, 3, '#171c29');
        this.px(ctx, x + 29, y + 24, 12, 3, '#b8c4d9'); // silver batarang
        break;
      }

      case 'hellokitty_figure_case': {
        // 3x2 (48x32) BIG Adorable Hello Kitty Display Case!
        this.px(ctx, x + 1, y + 1, w - 2, h - 2, '#d6789c');
        this.px(ctx, x + 3, y + 3, w - 6, h - 8, '#ffe8f1');
        // BIG Hello Kitty Figure!
        const kx = x + 6;
        const ky = y + 4;
        const bounce = Math.round(Math.sin(t * 3.5) * 0.8);
        // Ears
        this.px(ctx, kx + 2, ky + 1 + bounce, 4, 4, '#ffffff');
        this.px(ctx, kx + 12, ky + 1 + bounce, 4, 4, '#ffffff');
        // Big round white head
        this.px(ctx, kx + 1, ky + 4 + bounce, 16, 11, '#ffffff');
        // Iconic RED/PINK BOW!
        this.px(ctx, kx + 10, ky + 2 + bounce, 7, 5, '#e8386a');
        this.px(ctx, kx + 12, ky + 3 + bounce, 3, 3, '#ff7aa3');
        // Cute eyes, yellow nose & whiskers
        this.px(ctx, kx + 4, ky + 9 + bounce, 2, 2, '#241a1e');
        this.px(ctx, kx + 12, ky + 9 + bounce, 2, 2, '#241a1e');
        this.px(ctx, kx + 8, ky + 11 + bounce, 2, 1, '#f7c948');
        this.px(ctx, kx - 1, ky + 9 + bounce, 2, 1, '#6e525c');
        this.px(ctx, kx + 17, ky + 9 + bounce, 2, 1, '#6e525c');
        // Pink overalls/dress
        this.px(ctx, kx + 4, ky + 15, 10, 9, '#f06c96');
        this.px(ctx, kx + 6, ky + 17, 6, 4, '#ff9ec0');
        // Cute glowing heart lamp beside her
        this.px(ctx, x + 30, y + 10, 11, 14, '#f7b2cb');
        this.px(ctx, x + 33, y + 13, 5, 5, '#ff4d84');
        break;
      }

      case 'zootopia_figure_case': {
        // 3x2 (48x32) BIG Judy Hopps & Nick Wilde Action Figures!
        this.px(ctx, x + 1, y + 1, w - 2, h - 2, '#694430');
        this.px(ctx, x + 3, y + 3, w - 6, h - 8, '#38574b');
        // JUDY HOPPS (Tall grey bunny ears + blue police uniform!)
        const jx = x + 6;
        const jy = y + 4;
        this.px(ctx, jx + 2, jy + 0, 2, 7, '#a8aebd'); // tall left ear
        this.px(ctx, jx + 7, jy + 0, 2, 7, '#a8aebd'); // tall right ear
        this.px(ctx, jx + 3, jy + 2, 1, 4, '#f2a2b8'); // pink inner ear
        this.px(ctx, jx + 2, jy + 7, 8, 6, '#c2c7d4'); // bunny head
        this.px(ctx, jx + 3, jy + 9, 2, 2, '#6845a8'); // purple eyes!
        this.px(ctx, jx + 7, jy + 9, 2, 2, '#6845a8');
        this.px(ctx, jx + 2, jy + 13, 8, 9, '#2b59a8'); // ZPD blue uniform
        this.px(ctx, jx + 7, jy + 15, 2, 2, '#f5d042'); // gold badge!
        // NICK WILDE (Orange fox + green Hawaiian shirt + tie!)
        const nx = x + 22;
        const ny = y + 5;
        this.px(ctx, nx + 1, ny + 0, 3, 4, '#e36f24'); // fox ears
        this.px(ctx, nx + 7, ny + 0, 3, 4, '#e36f24');
        this.px(ctx, nx + 1, ny + 4, 9, 7, '#f07f30'); // fox head
        this.px(ctx, nx + 2, ny + 8, 7, 3, '#f7d8b5'); // cream snout
        this.px(ctx, nx + 3, ny + 6, 2, 1, '#3b7a48'); // sly green eyes
        this.px(ctx, nx + 7, ny + 6, 2, 1, '#3b7a48');
        this.px(ctx, nx + 1, ny + 11, 9, 10, '#58a852'); // green shirt
        this.px(ctx, nx + 5, ny + 12, 2, 7, '#2d3b5e'); // dark striped tie
        // Giant glowing Carrot Recorder Pen!
        this.px(ctx, x + 36, y + 11, 5, 11, '#f58220');
        this.px(ctx, x + 36, y + 8, 5, 3, '#48ad45');
        break;
      }

      case 'love_letter_dresser': {
        // 2x2 Bedside Dresser: Khaled's Love Letter (💌) + Nobody (2021) Kitty Bracelet!
        this.px(ctx, x + 2, y + 4, w - 4, h - 6, '#5e3a26');
        this.px(ctx, x + 3, y + 5, w - 6, 10, '#7a4d34');
        // Glowing Sealed Love Letter Envelope!
        const lift = Math.round(Math.sin(t * 4) * 1);
        this.px(ctx, x + 5, y + 5 + lift, 12, 8, '#fff7eb');
        this.px(ctx, x + 10, y + 8 + lift, 3, 3, '#e83e6c'); // red wax heart seal!
        // Nobody (2021) Pink Kitty-Cat Bracelet + Cassette!
        this.px(ctx, x + 19, y + 6, 8, 5, '#f78fb8');
        this.px(ctx, x + 20, y + 4, 2, 2, '#ffd6e6'); // kitty ears
        this.px(ctx, x + 24, y + 4, 2, 2, '#ffd6e6');
        this.px(ctx, x + 19, y + 13, 8, 5, '#2b303d'); // cassette tape
        this.px(ctx, x + 21, y + 15, 4, 2, '#f2b84b');
        break;
      }

      // === SHARED ENGINEERING STUDIO (COMM + ARCH) ===
      case 'comm_desk': {
        // 4x2 (64x32) Khaled's Communications & Electronics Engineering Desk!
        this.px(ctx, x + 1, y + 6, w - 2, h - 8, '#4a3328');
        this.px(ctx, x + 2, y + 7, w - 4, h - 12, '#634537');
        // 1. OSCILLOSCOPE with LIVE ANIMATED GREEN SINE WAVE!
        this.px(ctx, x + 4, y + 2, 20, 14, '#2c313b');
        this.px(ctx, x + 6, y + 4, 14, 10, '#0d291b'); // CRT screen
        for (let sx = 0; sx < 13; sx++) {
          const sy = Math.round(Math.sin(sx * 0.75 + t * 7) * 3.5);
          this.px(ctx, x + 6 + sx, y + 9 + sy, 2, 1, '#39ff88'); // glowing sine wave!
        }
        this.px(ctx, x + 21, y + 5, 2, 2, '#f5c742'); // knobs
        this.px(ctx, x + 21, y + 9, 2, 2, '#e85d5d');
        // 2. BREADBOARD & CIRCUIT with blinking LEDs!
        this.px(ctx, x + 27, y + 9, 16, 11, '#e8e4d8'); // white breadboard
        this.px(ctx, x + 31, y + 12, 6, 4, '#242730'); // IC microcontroller chip
        const ledOn = Math.floor(t * 4) % 2 === 0;
        this.px(ctx, x + 29, y + 11, 2, 2, ledOn ? '#ff3b3b' : '#6e1c1c');
        this.px(ctx, x + 39, y + 11, 2, 2, ledOn ? '#246e36' : '#3dff6e');
        this.px(ctx, x + 29, y + 16, 12, 1, '#3a82e8'); // jumper wire
        // 3. RADIO ANTENNA / DISH emitting animated RF signal arcs!
        this.px(ctx, x + 48, y + 10, 10, 10, '#363d4a');
        this.px(ctx, x + 52, y + 4, 2, 8, '#c5d1e0'); // antenna mast
        const waveStep = Math.floor(t * 5) % 3;
        this.px(ctx, x + 50, y + 2 - waveStep, 6, 1, '#66e0ff');
        if (waveStep > 0) this.px(ctx, x + 48, y + 0, 10, 1, 'rgba(102, 224, 255, 0.7)');
        break;
      }

      case 'arch_desk': {
        // 4x2 (64x32) Reem's Architecture Engineering Studio!
        this.px(ctx, x + 1, y + 6, w - 2, h - 8, '#6e4934');
        this.px(ctx, x + 2, y + 7, w - 4, h - 12, '#8c6146');
        // 1. TILTED DRAFTING BOARD + BLUEPRINT + CLEAR T-SQUARE (مسطرة T)!
        this.px(ctx, x + 4, y + 3, 28, 20, '#f2ede4'); // drawing board
        this.px(ctx, x + 6, y + 5, 24, 16, '#235796'); // blue architecture blueprint!
        // Tiny floorplan white lines on blueprint
        this.px(ctx, x + 8, y + 7, 12, 8, '#3674bd');
        this.px(ctx, x + 8, y + 7, 12, 1, '#d9efff');
        this.px(ctx, x + 8, y + 15, 12, 1, '#d9efff');
        this.px(ctx, x + 8, y + 7, 1, 9, '#d9efff');
        this.px(ctx, x + 20, y + 7, 1, 9, '#d9efff');
        // BIG UNMISTAKABLE T-SQUARE (مسطرة T) sliding/resting across the board!
        const tSlide = Math.round(Math.sin(t * 1.8) * 2);
        this.px(ctx, x + 4, y + 7 + tSlide, 4, 12, '#2b1d17'); // T-head
        this.px(ctx, x + 7, y + 11 + tSlide, 23, 3, '#e8c484'); // long ruler blade!
        // 2. 3D ARCHITECTURAL SCALE MODEL (ماكيت مبنى)!
        this.px(ctx, x + 36, y + 12, 16, 11, '#588c52'); // green model base
        this.px(ctx, x + 38, y + 6, 8, 12, '#f5f0e6'); // white modern building
        this.px(ctx, x + 44, y + 9, 6, 9, '#e0d6c8'); // wing
        this.px(ctx, x + 40, y + 8, 2, 2, '#6cb4eb'); // glass windows
        this.px(ctx, x + 40, y + 12, 2, 2, '#6cb4eb');
        // 3. ROLLED BLUEPRINT SCROLLS!
        this.px(ctx, x + 54, y + 7, 6, 15, '#e8f1fa');
        this.px(ctx, x + 55, y + 8, 4, 2, '#2d68b0');
        break;
      }

      case 'conan_diorama': {
        // 3x2 (48x32) BIG Detective Conan Action Figure + Baker Street 221B!
        this.px(ctx, x + 1, y + 10, w - 2, h - 12, '#5e3c27');
        this.px(ctx, x + 2, y + 11, w - 4, h - 15, '#784e34');
        // BIG Detective Conan Action Figure (Left)
        const cx = x + 6;
        const cy = y + 3;
        this.px(ctx, cx + 2, cy + 0, 10, 5, '#2b1e19'); // spiky dark hair
        this.px(ctx, cx + 3, cy + 4, 8, 6, '#f5c7a1'); // face
        this.px(ctx, cx + 3, cy + 6, 3, 2, '#d4f1ff'); // iconic big round glasses!
        this.px(ctx, cx + 8, cy + 6, 3, 2, '#d4f1ff');
        this.px(ctx, cx + 2, cy + 10, 10, 9, '#2b559c'); // blue jacket
        this.px(ctx, cx + 5, cy + 10, 4, 5, '#ffffff'); // white shirt
        // Iconic RED BOW-TIE VOICE CHANGER!
        this.px(ctx, cx + 4, cy + 11, 6, 3, '#e62236');
        this.px(ctx, cx + 6, cy + 12, 2, 1, '#ff7a87');
        // Giant Golden Baker Street Magnifying Glass + 221B Book!
        this.px(ctx, x + 24, y + 6, 10, 10, '#e3b844');
        this.px(ctx, x + 26, y + 8, 6, 6, '#b8e8ff');
        this.px(ctx, x + 32, y + 14, 5, 5, '#3b2216');
        this.px(ctx, x + 36, y + 5, 8, 12, '#8c2f2f'); // Sherlock 221B book
        break;
      }

      case 'neverland_diorama': {
        // 2x2 Grace Field House + White Owl Book + Floating Paper Airplane
        this.px(ctx, x + 1, y + 8, w - 2, h - 10, '#593725');
        this.px(ctx, x + 4, y + 10, 14, 12, '#f0e8dc'); // White Owl Book
        this.px(ctx, x + 8, y + 13, 6, 6, '#8f6b47'); // Owl emblem
        // Floating animated paper airplane!
        const fly = Math.round(Math.sin(t * 4) * 2);
        this.px(ctx, x + 18, y + 4 + fly, 10, 4, '#ffffff');
        this.px(ctx, x + 20, y + 8 + fly, 6, 2, '#d9e3f0');
        break;
      }

      // === HOME THEATER / CINEMA ROOM ===
      case 'cinema_screen': {
        // 6x2 (96x32) GIANT Home Theater Screen playing animated Batman TAS!
        this.px(ctx, x, y, w, h, '#241418');
        // Red velvet theater curtains on sides
        this.px(ctx, x, y, 8, h, '#8a1e2e');
        this.px(ctx, x + w - 8, y, 8, h, '#8a1e2e');
        // Giant glowing Gotham red sky screen!
        const sky = Math.floor(t * 2.5) % 2 === 0 ? '#a82c2c' : '#942424';
        this.px(ctx, x + 9, y + 3, w - 18, h - 7, sky);
        // Sweeping Bat-Signal beam across the movie screen!
        const beamX = x + 20 + Math.round((Math.sin(t * 1.4) + 1) * 24);
        this.px(ctx, beamX, y + 5, 10, 8, 'rgba(255, 224, 102, 0.7)');
        this.px(ctx, beamX + 2, y + 8, 6, 2, '#1c151c');
        // Gotham gothic skyline + Batman silhouette with fluttering cape!
        this.px(ctx, x + 12, y + 16, 14, 12, '#17131c');
        this.px(ctx, x + 30, y + 12, 18, 16, '#17131c');
        this.px(ctx, x + 54, y + 15, 16, 13, '#17131c');
        this.px(ctx, x + 74, y + 13, 12, 15, '#17131c');
        // Batman standing on central roof
        const cape = Math.floor(t * 6) % 2;
        this.px(ctx, x + 36, y + 6, 6, 6, '#0d0b12');
        this.px(ctx, x + 34 - cape, y + 8, 4, 4, '#0d0b12');
        this.px(ctx, x + 37, y + 7, 1, 1, '#ffffff');
        this.px(ctx, x + 40, y + 7, 1, 1, '#ffffff');
        break;
      }

      case 'cinema_seats': {
        // 4x2 Plush Red Velvet Cinema Loveseat!
        this.px(ctx, x + 2, y + 4, w - 4, h - 6, '#7a1929');
        this.px(ctx, x + 4, y + 6, w - 8, 10, '#a32439');
        this.px(ctx, x + 6, y + 16, w - 12, 10, '#8f1e30');
        // Center armrest with 2 sodas
        this.px(ctx, x + w / 2 - 4, y + 10, 8, 14, '#4f101b');
        this.px(ctx, x + w / 2 - 2, y + 12, 4, 4, '#f5c742');
        break;
      }

      case 'popcorn_machine': {
        // 2x2 Classic Red/Gold Popcorn Cart!
        this.px(ctx, x + 4, y + 14, 24, 15, '#b82534');
        this.px(ctx, x + 6, y + 4, 20, 12, '#d4ecff'); // glass box
        this.px(ctx, x + 4, y + 2, 24, 4, '#d93040'); // red roof
        // Popping popcorn kernels!
        this.px(ctx, x + 8, y + 10, 16, 5, '#fff3b8');
        const pop = Math.floor(t * 7) % 3;
        this.px(ctx, x + 12 + pop * 3, y + 6 - (pop % 2), 3, 3, '#fff7cc');
        break;
      }

      case 'minions_dance': {
        // 4x2 (64x32) 3 CHUNKY YELLOW MINIONS DANCING TOGETHER!
        // Stage/rug base
        this.px(ctx, x + 2, y + 22, w - 4, 8, '#362647');
        const minions = [
          { dx: 6, tall: 16, eyes: 2, phase: 0 },
          { dx: 24, tall: 20, eyes: 1, phase: 1.4 },
          { dx: 42, tall: 15, eyes: 2, phase: 2.8 }
        ];
        minions.forEach(m => {
          const hop = Math.round(Math.abs(Math.sin(t * 6 + m.phase)) * 5);
          const armUp = Math.sin(t * 6 + m.phase) > 0 ? -3 : 1;
          const mx = x + m.dx;
          const my = y + 25 - m.tall - hop;
          // Yellow Minion pill body!
          this.px(ctx, mx + 2, my, 12, m.tall, '#f7d53b');
          this.px(ctx, mx + 3, my - 1, 10, 2, '#f7d53b');
          // Blue denim overalls
          this.px(ctx, mx + 2, my + m.tall - 7, 12, 7, '#2f5fa8');
          this.px(ctx, mx + 5, my + m.tall - 5, 6, 3, '#224780');
          // Dancing waving arms!
          this.px(ctx, mx - 1, my + 7 + armUp, 3, 4, '#f7d53b');
          this.px(ctx, mx + 14, my + 7 - armUp, 3, 4, '#f7d53b');
          // Silver goggles & big eyes!
          this.px(ctx, mx + 1, my + 4, 14, 3, '#2c2f38'); // strap
          if (m.eyes === 1) {
            this.px(ctx, mx + 5, my + 2, 6, 6, '#c7d2e0');
            this.px(ctx, mx + 6, my + 3, 4, 4, '#ffffff');
            this.px(ctx, mx + 7, my + 4, 2, 2, '#3b2416');
          } else {
            this.px(ctx, mx + 2, my + 3, 5, 5, '#c7d2e0');
            this.px(ctx, mx + 9, my + 3, 5, 5, '#c7d2e0');
            this.px(ctx, mx + 3, my + 4, 3, 3, '#ffffff');
            this.px(ctx, mx + 10, my + 4, 3, 3, '#ffffff');
            this.px(ctx, mx + 4, my + 5, 1, 1, '#3b2416');
            this.px(ctx, mx + 11, my + 5, 1, 1, '#3b2416');
          }
          // Happy mouth
          this.px(ctx, mx + 6, my + 10, 4, 1, '#4a2b1c');
        });
        // Pile of bananas!
        this.px(ctx, x + 56, y + 18, 6, 5, '#ffe14d');
        break;
      }

      case 'scooby_diorama': {
        // 4x2 (64x32) BIG MYSTERY MACHINE VAN + SCOOBY-DOO!
        const bounce = Math.floor(t * 5) % 2;
        // Big teal Mystery Machine van
        this.px(ctx, x + 4, y + 4 + bounce, 38, 20, '#32b8a6');
        this.px(ctx, x + 4, y + 15 + bounce, 38, 5, '#72cf44'); // lime stripe
        this.px(ctx, x + 8, y + 7 + bounce, 10, 7, '#cceeff'); // windshield
        this.px(ctx, x + 22, y + 7 + bounce, 14, 7, '#279c8c');
        this.px(ctx, x + 26, y + 12 + bounce, 6, 5, '#f58427'); // orange flower!
        this.px(ctx, x + 10, y + 23, 7, 5, '#1e1f26'); // wheels
        this.px(ctx, x + 31, y + 23, 7, 5, '#1e1f26');
        // Scooby-Doo standing right beside the van!
        const sx = x + 46;
        const sy = y + 8;
        this.px(ctx, sx + 2, sy + 0, 2, 4, '#995c2d'); // ears
        this.px(ctx, sx + 8, sy + 0, 2, 4, '#995c2d');
        this.px(ctx, sx + 2, sy + 4, 8, 6, '#b56e36'); // Scooby head
        this.px(ctx, sx + 4, sy + 10, 6, 2, '#3bb8e8'); // iconic blue collar!
        this.px(ctx, sx + 6, sy + 11, 2, 2, '#f5d042'); // SD tag
        this.px(ctx, sx + 2, sy + 12, 10, 10, '#b56e36'); // body
        this.px(ctx, sx + 5, sy + 15, 2, 2, '#3b2416'); // spots
        break;
      }

      // === WINTER BALCONY / GARDEN ===
      case 'coyote_chase': {
        // 7x2 (112x32) LIVE ANIMATED WILE E. COYOTE & ROAD RUNNER CHASE WITH ACME ROCKET!
        // Snow track line
        this.px(ctx, x + 2, y + 25, w - 4, 4, 'rgba(220, 238, 255, 0.35)');
        // Ping-pong horizontal chase across the 112px track!
        const cycle = (t * 0.55) % 2;
        const goingRight = cycle < 1;
        const progress = goingRight ? cycle : (2 - cycle);
        const rrX = x + 16 + Math.round(progress * (w - 42));
        const coyX = goingRight ? rrX - 24 : rrX + 24;
        const legFlick = Math.floor(t * 16) % 2;

        // 1. ROAD RUNNER (Blue speedy bird + crest + yellow legs!)
        this.px(ctx, rrX + 2, y + 9, 8, 6, '#3b82e6'); // blue body
        this.px(ctx, rrX + (goingRight ? 8 : -2), y + 4, 5, 5, '#4c94f7'); // head
        this.px(ctx, rrX + (goingRight ? 12 : -5), y + 6, 4, 2, '#f5c742'); // beak
        this.px(ctx, rrX + 4, y + 15 + legFlick, 4, 7, '#f5c742'); // spinning fast legs!
        // Dust cloud behind Road Runner
        this.px(ctx, rrX + (goingRight ? -6 : 12), y + 17, 6, 5, '#e8f3ff');

        // 2. WILE E. COYOTE strapped to a GIANT RED SMOKING ACME ROCKET!
        const cx = Math.max(x + 2, Math.min(x + w - 20, coyX));
        // Giant red ACME rocket!
        this.px(ctx, cx, y + 12, 16, 7, '#d92b2b');
        this.px(ctx, cx + (goingRight ? 15 : -3), y + 13, 4, 5, '#f5d042'); // nose cone
        // Fiery rocket flame!
        const flame = Math.floor(t * 14) % 2 === 0 ? '#ff9924' : '#ffe45e';
        this.px(ctx, cx + (goingRight ? -6 : 16), y + 13, 6, 5, flame);
        // Brown Coyote riding on top with big ears!
        this.px(ctx, cx + 3, y + 4, 3, 5, '#a87043'); // tall coyote ears
        this.px(ctx, cx + 8, y + 4, 3, 5, '#a87043');
        this.px(ctx, cx + 3, y + 8, 9, 5, '#bf8250'); // head
        this.px(ctx, cx + 5, y + 9, 2, 2, '#ffe866'); // wide determined eyes!
        break;
      }

      case 'superman_flying': {
        // 3x2 (48x32) LARGE HOVERING SUPERMAN (2025) + KRYPTO!
        const hover = Math.round(Math.sin(t * 3.5) * 4);
        const sx = x + 12;
        const sy = y + 6 + hover;
        // Billowing red cape!
        const capeWave = Math.round(Math.sin(t * 7) * 2);
        this.px(ctx, sx - 6, sy + 6 + capeWave, 10, 10, '#d92626');
        // Blue suit + bright yellow/red S emblem!
        this.px(ctx, sx + 2, sy + 6, 12, 12, '#1f5ec9');
        this.px(ctx, sx + 5, sy + 8, 6, 5, '#f7d53b'); // yellow shield
        this.px(ctx, sx + 6, sy + 9, 4, 3, '#d92626'); // red S
        this.px(ctx, sx + 2, sy + 16, 12, 3, '#d92626'); // red trunks
        // Head + iconic curl!
        this.px(ctx, sx + 4, sy, 8, 6, '#f2c39c');
        this.px(ctx, sx + 4, sy - 1, 8, 3, '#1e1a21');
        // Krypto the white super-dog hovering beside him!
        this.px(ctx, x + 32, y + 14 - hover, 9, 6, '#ffffff');
        this.px(ctx, x + 31, y + 15 - hover, 5, 3, '#d92626'); // Krypto's red cape!
        break;
      }

      case 'garden_swing': {
        // 3x2 Cozy Winter Wooden Bench/Swing for Two!
        this.px(ctx, x + 4, y + 2, 4, h - 4, '#593725');
        this.px(ctx, x + w - 8, y + 2, 4, h - 4, '#593725');
        this.px(ctx, x + 2, y + 2, w - 4, 4, '#6e452e');
        const sway = Math.round(Math.sin(t * 1.6) * 1);
        this.px(ctx, x + 10, y + 10 + sway, w - 20, 12, '#855336');
        this.px(ctx, x + 12, y + 12 + sway, w - 24, 4, '#9e2e2e'); // cozy red cushion
        break;
      }

      case 'snowman': {
        this.px(ctx, x + 8, y + 16, 16, 12, '#eef5ff');
        this.px(ctx, x + 10, y + 7, 12, 10, '#ffffff');
        this.px(ctx, x + 10, y + 15, 12, 3, '#d93644'); // red scarf!
        this.px(ctx, x + 13, y + 10, 2, 2, '#1f232e');
        this.px(ctx, x + 18, y + 10, 2, 2, '#1f232e');
        this.px(ctx, x + 15, y + 12, 4, 2, '#f58220'); // carrot nose
        break;
      }

      // === KITCHEN, COFFEE BAR & DINING ===
      case 'coffee_bar': {
        // 3x2 Cozy Espresso & Hot Cocoa Bar for Khaled & Reem!
        this.px(ctx, x + 1, y + 6, w - 2, h - 8, '#5c3826');
        this.px(ctx, x + 2, y + 7, w - 4, 9, '#b59376');
        // Espresso machine
        this.px(ctx, x + 5, y + 2, 14, 12, '#3a3d47');
        this.px(ctx, x + 7, y + 5, 10, 5, '#d4a048');
        // Two steaming cozy mugs (navy for Khaled, pink for Reem!)
        this.px(ctx, x + 24, y + 9, 6, 6, '#264273');
        this.px(ctx, x + 34, y + 9, 6, 6, '#e888aa');
        const st = Math.floor(t * 4) % 2;
        this.px(ctx, x + 26, y + 5 - st, 2, 3, 'rgba(255,255,255,0.65)');
        this.px(ctx, x + 36, y + 4 + st, 2, 3, 'rgba(255,255,255,0.65)');
        break;
      }

      case 'extreme_job_feast': {
        // 3x2 Crispy Korean Fried Chicken Counter (Extreme Job!)
        this.px(ctx, x + 1, y + 6, w - 2, h - 8, '#6e4934');
        this.px(ctx, x + 2, y + 7, w - 4, 10, '#c7a98b');
        // Giant red/white chicken bucket!
        this.px(ctx, x + 14, y + 6, 18, 14, '#d92b3a');
        this.px(ctx, x + 14, y + 11, 18, 4, '#ffffff');
        // Crispy golden fried chicken piled on top!
        this.px(ctx, x + 15, y + 2, 16, 6, '#d98526');
        this.px(ctx, x + 18, y + 0, 10, 4, '#f2a83b');
        const steam = Math.floor(t * 5) % 2;
        this.px(ctx, x + 21, y - 3 - steam, 2, 3, 'rgba(255,245,220,0.75)');
        break;
      }

      case 'incredibles_feast': {
        // 3x2 Dining Table with Incredibles 2 Red Hero Emblem & Jack-Jack Cookie Jar!
        this.px(ctx, x + 2, y + 4, w - 4, h - 6, '#6e442c');
        this.px(ctx, x + 4, y + 6, w - 8, h - 10, '#8c5a3c');
        // Big Red Incredibles "i" emblem figure!
        this.px(ctx, x + 7, y + 8, 14, 12, '#d92323');
        this.px(ctx, x + 10, y + 10, 8, 8, '#f7cd36');
        this.px(ctx, x + 13, y + 11, 2, 6, '#1a1718');
        // Jack-Jack Cookie Jar with glowing sparkles!
        this.px(ctx, x + 26, y + 7, 13, 14, '#f2e6d5');
        this.px(ctx, x + 28, y + 5, 9, 3, '#b85332');
        this.px(ctx, x + 29, y + 12, 7, 5, '#c27e3e'); // chocolate chip cookies
        break;
      }

      case 'tmnt_diorama': {
        // 4x2 (64x32) BIG BATMAN + 4 NINJA TURTLES AROUND A STEAMING PIZZA!
        this.px(ctx, x + 2, y + 18, w - 4, 12, '#5c3a25'); // table
        // Big steaming pizza in center!
        this.px(ctx, x + 22, y + 16, 20, 12, '#ebd6b7');
        this.px(ctx, x + 25, y + 18, 14, 8, '#f2b838');
        this.px(ctx, x + 28, y + 20, 2, 2, '#d92b2b');
        this.px(ctx, x + 34, y + 22, 2, 2, '#d92b2b');
        // 4 Recognizable Ninja Turtles (Blue, Red, Purple, Orange bandanas!)
        const turtles = [
          { dx: 4, band: '#2f82eb' },
          { dx: 16, band: '#e63232' },
          { dx: 38, band: '#9b42eb' },
          { dx: 50, band: '#f58422' }
        ];
        turtles.forEach((tu, idx) => {
          const hop = Math.round(Math.sin(t * 5 + idx) * 1.2);
          const tx = x + tu.dx;
          const ty = y + 4 + hop;
          this.px(ctx, tx + 1, ty, 10, 9, '#4ea844'); // green turtle head
          this.px(ctx, tx + 1, ty + 3, 10, 3, tu.band); // iconic colorful bandana!
          this.px(ctx, tx + 3, ty + 4, 2, 1, '#ffffff'); // eyes
          this.px(ctx, tx + 7, ty + 4, 2, 1, '#ffffff');
          this.px(ctx, tx + 2, ty + 9, 8, 8, '#3b8233'); // body/shell
        });
        break;
      }

      // === LIVING ROOM ===
      case 'sofa': {
        this.px(ctx, x, y + 2, w, h - 2, '#5a565a');
        this.px(ctx, x + 2, y, w - 4, 10, '#6e6a6f');
        this.px(ctx, x + 3, y + 1, w - 6, 3, '#7e7a80');
        this.px(ctx, x, y + 6, 6, h - 6, '#4d494d');
        this.px(ctx, x + w - 6, y + 6, 6, h - 6, '#4d494d');
        this.px(ctx, x + 6, y + 10, w - 12, h - 13, '#6b666c');
        this.px(ctx, x + 8, y + 6, 10, 8, '#8a2f2f');
        this.px(ctx, x + 11, y + 6, 2, 8, '#283652');
        this.px(ctx, x + 8, y + 9, 10, 2, '#e8d7c3');
        this.px(ctx, x + 18, y + 14, 28, 12, '#8e3232');
        this.px(ctx, x + 18, y + 17, 28, 3, '#253350');
        this.px(ctx, x + 18, y + 22, 28, 2, '#ebd8c3');
        break;
      }

      case 'fireplace': {
        this.px(ctx, x, y, w, h, '#4f4643');
        this.px(ctx, x + 1, y + 1, w - 2, 4, '#6e4732');
        this.px(ctx, x + 2, y + 5, w - 4, h - 6, '#3d3634');
        this.px(ctx, x + 6, y + 9, w - 12, h - 10, '#1a110e');
        const f = Math.floor(time * 7) % 3;
        this.px(ctx, x + 9, y + 14, w - 18, 4, '#d95326');
        this.px(ctx, x + 11, y + 11 - (f === 1 ? 1 : 0), w - 22, 6, '#f59c38');
        this.px(ctx, x + 13, y + 13 - (f === 2 ? 1 : 0), w - 26, 4, '#ffe585');
        this.px(ctx, x + 8, y + 18, w - 16, 2, '#4f2c1a');
        break;
      }

      case 'lantern': {
        this.px(ctx, x + 2, y + 4, 12, 12, '#4a2c1e');
        this.px(ctx, x + 5, y + 1, 6, 8, '#36271f');
        const glow = Math.floor(time * 5) % 2 === 0 ? '#ffd875' : '#ffb84d';
        this.px(ctx, x + 6, y + 3, 4, 5, glow);
        this.px(ctx, x + 7, y + 4, 2, 3, '#fff7d1');
        break;
      }

      case 'photo_frame': {
        this.px(ctx, x + 1, y + 1, w - 2, 13, '#d4a048');
        this.px(ctx, x + 3, y + 3, w - 6, 9, '#3d2822');
        this.px(ctx, x + 5, y + 6, 4, 4, '#8f939e');
        this.px(ctx, x + 9, y + 7, 3, 3, '#e4be91');
        this.px(ctx, x + 14, y + 5, 5, 5, '#e894b2');
        this.px(ctx, x + 19, y + 6, 5, 4, '#243559');
        break;
      }

      case 'lego_batman_table': {
        // 3x2 Coffee table with BIG Lego Batman Minifigure + Colorful Lego Bricks!
        this.px(ctx, x + 2, y + 6, w - 4, h - 8, '#6e452d');
        this.px(ctx, x + 4, y + 8, w - 8, h - 12, '#855538');
        // Open Memory Scrapbook
        this.px(ctx, x + 6, y + 11, 13, 10, '#f7ebd5');
        this.px(ctx, x + 12, y + 11, 1, 10, '#c7b08e');
        // BIG Chunky Lego Batman Minifigure!
        const lx = x + 24;
        const ly = y + 4;
        this.px(ctx, lx + 2, ly + 0, 2, 3, '#171921'); // bat ears
        this.px(ctx, lx + 8, ly + 0, 2, 3, '#171921');
        this.px(ctx, lx + 2, ly + 3, 8, 5, '#171921'); // Lego head
        this.px(ctx, lx + 3, ly + 5, 2, 1, '#ffffff');
        this.px(ctx, lx + 7, ly + 5, 2, 1, '#ffffff');
        this.px(ctx, lx + 1, ly + 8, 10, 8, '#232736'); // Lego torso
        this.px(ctx, lx + 4, ly + 10, 4, 2, '#ffd54a'); // yellow bat emblem
        this.px(ctx, lx - 1, ly + 11, 2, 3, '#ffd54a'); // yellow Lego claw hands!
        this.px(ctx, lx + 11, ly + 11, 2, 3, '#ffd54a');
        // Colorful Lego bricks beside him
        this.px(ctx, x + 37, y + 12, 6, 4, '#e63939');
        this.px(ctx, x + 37, y + 17, 6, 4, '#3682e6');
        break;
      }

      case 'spirited_diorama': {
        // 3x2 BIG No-Face + 4 Bouncing Soot Sprites with Star Candies!
        this.px(ctx, x + 2, y + 14, w - 4, h - 16, '#4d3124');
        // Tall iconic No-Face!
        this.px(ctx, x + 6, y + 2, 12, 24, '#181621');
        this.px(ctx, x + 8, y + 4, 8, 9, '#f5f0e8'); // white mask
        this.px(ctx, x + 9, y + 6, 2, 2, '#282236'); // eyes
        this.px(ctx, x + 13, y + 6, 2, 2, '#282236');
        this.px(ctx, x + 10, y + 10, 4, 1, '#6b478c'); // purple mark
        // 3 Bouncing Soot Sprites carrying pink/yellow/cyan star candies!
        const candies = ['#ff80b5', '#ffe052', '#66e3ff'];
        candies.forEach((c, i) => {
          const hop = Math.round(Math.abs(Math.sin(t * 5 + i * 1.5)) * 4);
          const sx = x + 22 + i * 8;
          const sy = y + 14 - hop;
          this.px(ctx, sx, sy, 6, 6, '#121017');
          this.px(ctx, sx + 1, sy + 2, 1, 1, '#ffffff');
          this.px(ctx, sx + 4, sy + 2, 1, 1, '#ffffff');
          this.px(ctx, sx + 2, sy - 3, 3, 3, c); // star candy!
        });
        break;
      }

      case 'bat_signal': {
        this.px(ctx, x + 3, y + 10, 10, 5, '#2b2e38');
        this.px(ctx, x + 5, y + 4, 6, 7, '#3c404f');
        if (state.batSignalOn) {
          this.px(ctx, x + 4, y + 2, 8, 6, '#ffe066');
          this.px(ctx, x + 6, y + 4, 4, 2, '#1c1f29');
        } else {
          this.px(ctx, x + 5, y + 3, 6, 4, '#595f73');
        }
        break;
      }

      // === JUDY'S PLAYROOM & MATCHDAY ARENA ===
      case 'match_egypt_arg': {
        // 3x2 Big Egypt vs Argentina Matchday Display + Bouncing Football!
        this.px(ctx, x + 1, y + 2, w - 2, 20, '#2e1e18');
        this.px(ctx, x + 3, y + 4, 17, 5, '#ce1126'); // Egypt
        this.px(ctx, x + 3, y + 9, 17, 5, '#ffffff');
        this.px(ctx, x + 3, y + 14, 17, 5, '#1a1a1a');
        this.px(ctx, x + 28, y + 4, 17, 5, '#74acdf'); // Argentina
        this.px(ctx, x + 28, y + 9, 17, 5, '#ffffff');
        this.px(ctx, x + 28, y + 14, 17, 5, '#74acdf');
        const ballBounce = Math.round(Math.abs(Math.sin(t * 5)) * 4);
        this.px(ctx, x + 20, y + 23 - ballBounce, 7, 7, '#ffffff');
        this.px(ctx, x + 22, y + 25 - ballBounce, 3, 3, '#1f1f24');
        break;
      }

      case 'match_spain_arg': {
        // 3x2 Big Spain vs Argentina Scoreboard + Golden Trophy!
        this.px(ctx, x + 1, y + 2, w - 2, 20, '#1f2533');
        this.px(ctx, x + 3, y + 4, 16, 4, '#c60b1e'); // Spain
        this.px(ctx, x + 3, y + 8, 16, 7, '#ffc400');
        this.px(ctx, x + 3, y + 15, 16, 4, '#c60b1e');
        this.px(ctx, x + 29, y + 4, 16, 5, '#74acdf'); // Argentina
        this.px(ctx, x + 29, y + 9, 16, 5, '#ffffff');
        this.px(ctx, x + 29, y + 14, 16, 5, '#74acdf');
        // Gleaming Golden Trophy!
        this.px(ctx, x + 20, y + 6, 8, 8, '#f7cd36');
        this.px(ctx, x + 22, y + 14, 4, 5, '#d49c24');
        this.px(ctx, x + 19, y + 19, 10, 3, '#a67517');
        break;
      }

      case 'judy_toys': {
        this.px(ctx, x + 1, y + 4, w - 2, h - 6, '#b87f52');
        this.px(ctx, x + 4, y + 7, 14, 10, '#fffdf7');
        this.px(ctx, x + 8, y + 10, 4, 4, '#e86f8c');
        this.px(ctx, x + 22, y + 6, 8, 10, '#c2814c'); // teddy bear
        this.px(ctx, x + 34, y + 8, 6, 8, '#e85d75'); // crayon cup
        break;
      }

      case 'cat_bowls': {
        this.px(ctx, x + 2, y + 8, 5, 4, '#2f4b7c');
        this.px(ctx, x + 3, y + 9, 3, 2, '#8c5630');
        this.px(ctx, x + 9, y + 8, 5, 4, '#e07ca0');
        this.px(ctx, x + 10, y + 9, 3, 2, '#7bc4f2');
        break;
      }

      case 'cat_bed': {
        this.px(ctx, x + 1, y + 3, 14, 11, '#8c5a46');
        this.px(ctx, x + 3, y + 5, 10, 7, '#d9b59c');
        break;
      }

      case 'yarn_ball': {
        const roll = Math.round(Math.sin(t * 3) * 2);
        this.px(ctx, x + 5 + roll, y + 6, 6, 6, '#f078a0');
        this.px(ctx, x + 6 + roll, y + 7, 4, 2, '#ffadc8');
        break;
      }

      case 'plant': {
        this.px(ctx, x + 5, y + 9, 6, 6, '#9c4e32');
        this.px(ctx, x + 4, y + 8, 8, 2, '#b86142');
        this.px(ctx, x + 3, y + 3, 10, 6, '#3b7a48');
        this.px(ctx, x + 5, y + 1, 6, 4, '#4e995d');
        break;
      }

      case 'balcony_plant': {
        // Lush flowering balcony planter with warm tiny blossoms!
        this.px(ctx, x + 3, y + 9, 10, 6, '#a35134');
        this.px(ctx, x + 2, y + 8, 12, 2, '#c26544');
        this.px(ctx, x + 2, y + 2, 12, 7, '#2f6e3d');
        this.px(ctx, x + 4, y + 0, 8, 5, '#469457');
        // Cute pink & yellow blossoms
        this.px(ctx, x + 4, y + 3, 2, 2, '#f799be');
        this.px(ctx, x + 10, y + 2, 2, 2, '#ffe175');
        this.px(ctx, x + 7, y + 5, 2, 2, '#ff85b3');
        break;
      }

      case 'balcony_chairs': {
        // 4x2 (64x32) Two Cozy Balcony Chairs + Small Wooden Table with 2 Steaming Mugs of Anise Tea (يانسون)!
        // Left Cozy Wooden Armchair (for Khaled)
        this.px(ctx, x + 3, y + 6, 16, 18, '#6b4029');
        this.px(ctx, x + 5, y + 8, 12, 12, '#2d4066'); // navy cozy cushion
        this.px(ctx, x + 3, y + 10, 3, 12, '#52301e'); // armrests
        this.px(ctx, x + 16, y + 10, 3, 12, '#52301e');
        // Right Cozy Wooden Armchair (for Reem)
        this.px(ctx, x + w - 19, y + 6, 16, 18, '#6b4029');
        this.px(ctx, x + w - 17, y + 8, 12, 12, '#d97a9d'); // pink cozy cushion
        this.px(ctx, x + w - 19, y + 10, 3, 12, '#52301e');
        this.px(ctx, x + w - 6, y + 10, 3, 12, '#52301e');
        // Center Small Round Wooden Table with 2 Steaming Golden Anise Tea Mugs (يانسون)!
        this.px(ctx, x + 23, y + 11, 18, 12, '#7d4c31');
        this.px(ctx, x + 25, y + 12, 14, 9, '#945d3d');
        // Mug 1 & Mug 2 (Clear/white mugs filled with golden amber Anise Tea!)
        this.px(ctx, x + 26, y + 13, 5, 5, '#fff5e6');
        this.px(ctx, x + 27, y + 14, 3, 2, '#e8a838'); // golden anise tea!
        this.px(ctx, x + 33, y + 13, 5, 5, '#fff5e6');
        this.px(ctx, x + 34, y + 14, 3, 2, '#e8a838'); // golden anise tea!
        // Animated rising warm steam from both anise mugs!
        const st1 = Math.floor(t * 4) % 3;
        const st2 = Math.floor(t * 4 + 1.5) % 3;
        this.px(ctx, x + 28, y + 9 - st1, 1, 3, 'rgba(255, 245, 220, 0.8)');
        this.px(ctx, x + 35, y + 9 - st2, 1, 3, 'rgba(255, 245, 220, 0.8)');
        break;
      }

      case 'monopoly_table': {
        // 3x2 (48x32) Cozy Wooden Monopoly Deal Card Table with Emerald Felt & Colorful Pixel Cards!
        // Two wooden stools on left & right
        this.px(ctx, x + 0, y + 11, 6, 10, '#6e4228');
        this.px(ctx, x + w - 6, y + 11, 6, 10, '#6e4228');
        // Wooden table frame
        this.px(ctx, x + 6, y + 3, w - 12, h - 6, '#59331f');
        this.px(ctx, x + 8, y + 5, w - 16, h - 10, '#276642'); // cozy emerald felt!
        this.px(ctx, x + 9, y + 6, w - 18, h - 12, '#307a4f');
        // Center Monopoly Deal deck & discard pile!
        const shimmer = Math.floor(t * 3) % 2;
        this.px(ctx, x + 16, y + 10, 6, 8, '#d93636'); // red deck back
        this.px(ctx, x + 17, y + 11, 4, 2, '#ffe066');
        this.px(ctx, x + 25, y + 10 - shimmer, 6, 8, '#fdf3e7'); // top played card!
        this.px(ctx, x + 25, y + 10 - shimmer, 6, 2, '#22418c'); // dark blue property header
        // Tiny colorful property cards fanned on top & bottom edges
        this.px(ctx, x + 11, y + 19, 4, 5, '#e66c9e');
        this.px(ctx, x + 16, y + 19, 4, 5, '#e6c229');
        this.px(ctx, x + 21, y + 19, 4, 5, '#6ec4e8');
        this.px(ctx, x + 32, y + 17, 5, 4, '#58a852'); // tiny money stack!
        break;
      }

      case 'balcony_radio': {
        // 2x1 Vintage Wooden Balcony Radio with glowing amber dial & floating musical notes!
        this.px(ctx, x + 4, y + 5, 24, 10, '#59331f'); // vintage wooden cabinet
        this.px(ctx, x + 5, y + 6, 12, 8, '#3b2113'); // speaker grille
        this.px(ctx, x + 6, y + 7, 10, 1, '#784c30');
        this.px(ctx, x + 6, y + 9, 10, 1, '#784c30');
        this.px(ctx, x + 6, y + 11, 10, 1, '#784c30');
        // Glowing amber tuning dial!
        const dialGlow = state.radioPlaying ? '#ffe075' : '#806540';
        this.px(ctx, x + 19, y + 7, 7, 3, dialGlow);
        this.px(ctx, x + 22, y + 7, 1, 3, '#d93636'); // tuning needle
        // Knobs & antenna
        this.px(ctx, x + 19, y + 11, 2, 2, '#d4a048');
        this.px(ctx, x + 24, y + 11, 2, 2, '#d4a048');
        this.px(ctx, x + 25, y + 0, 1, 6, '#c7d4e6'); // antenna
        // Animated floating musical notes when playing!
        if (state.radioPlaying) {
          const n1 = Math.floor(t * 4) % 5;
          const n2 = Math.floor(t * 4 + 2.5) % 5;
          this.px(ctx, x + 10 + n1, y + 2 - n1, 2, 2, '#ff9ec4');
          this.px(ctx, x + 18 - n2, y + 1 - n2, 2, 2, '#ffe484');
        }
        break;
      }
    }
  }
};

window.TILE = TILE;
window.Sprites = Sprites;
