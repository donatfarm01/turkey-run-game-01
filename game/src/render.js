// Turkey Run — every pixel the player sees: the autumn farm and kitchen,
// the turkey, the farmer, the hazards, the HUD and the menu screens.
// All art is drawn with canvas shapes; the game ships no image files.

const Render = {
  // ---- scenery -------------------------------------------------------

  drawSky(ctx, stage, scroll) {
    const g = ctx.createLinearGradient(0, 0, 0, CFG.HEIGHT);
    g.addColorStop(0, stage.sky[0]);
    g.addColorStop(0.62, stage.sky[1]);
    g.addColorStop(1, '#7a4a22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);

    // Low autumn sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(820, 84, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(820, 84, 62, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds, parallax slow.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    const clouds = [120, 420, 700];
    for (let i = 0; i < clouds.length; i++) {
      const cx = (((clouds[i] - scroll * 0.12) % 1100) + 1100) % 1100 - 70;
      const cy = 56 + i * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 5, 38, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawGround(ctx, stage, scroll) {
    // Dirt with a grassy top edge.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, CFG.GROUND_Y, CFG.WIDTH, CFG.HEIGHT - CFG.GROUND_Y);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, CFG.GROUND_Y, CFG.WIDTH, 12);
    // Tufts of grass scrolling past.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let x = 40; x < CFG.WIDTH; x += 90) {
      const gx = (((x - scroll) % 1000) + 1000) % 1000 - 20;
      ctx.beginPath();
      ctx.moveTo(gx, CFG.GROUND_Y + 12);
      ctx.lineTo(gx - 5, CFG.GROUND_Y + 2);
      ctx.moveTo(gx + 8, CFG.GROUND_Y + 12);
      ctx.lineTo(gx + 12, CFG.GROUND_Y + 3);
      ctx.stroke();
    }
  },

  drawBackdrop(ctx, stage, scroll, distance) {
    // Farmhouse and barn silhouettes in the farmyard, shelves and a
    // window in the kitchen, fence posts in the barn stage.
    ctx.save();
    ctx.globalAlpha = 0.55;
    if (stage.name === 'Kitchen') {
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(0, 120, CFG.WIDTH, 10);
      ctx.fillRect(0, 220, CFG.WIDTH, 10);
      ctx.fillStyle = '#a06a38';
      for (let i = 0; i < 5; i++) {
        const px = (((i * 210 - scroll * 0.3) % 1100) + 1100) % 1100 - 40;
        ctx.fillRect(px, 128, 54, 84);
      }
      ctx.fillStyle = '#ffe9b0';
      ctx.fillRect(700, 60, 150, 110);
      ctx.strokeStyle = '#8a5a30';
      ctx.lineWidth = 6;
      ctx.strokeRect(700, 60, 150, 110);
      ctx.beginPath();
      ctx.moveTo(775, 60);
      ctx.lineTo(775, 170);
      ctx.moveTo(700, 115);
      ctx.lineTo(850, 115);
      ctx.stroke();
    } else {
      ctx.fillStyle = stage.name === 'Barn' ? '#7c4a22' : '#9a6a35';
      const bx = (((-scroll * 0.25) % 1200) + 1200) % 1200 - 200;
      ctx.fillRect(bx, 300, 220, 162);
      ctx.beginPath();
      ctx.moveTo(bx - 12, 300);
      ctx.lineTo(bx + 110, 220);
      ctx.lineTo(bx + 232, 300);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(bx + 88, 380, 44, 82);
      if (stage.name === 'Farmyard') {
        ctx.fillStyle = '#b98a4a';
        ctx.beginPath();
        ctx.arc(bx + 300, 330, 60, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8a5a2b';
        ctx.beginPath();
        ctx.arc(bx + 300, 330, 44, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Distance markers: a little signpost every 250 metres.
    const mark = Math.floor(distance / 250) * 250;
    if (mark > 0) {
      const mx = CFG.WIDTH - 90 - ((distance - mark) * 260) / 250;
      if (mx > -60 && mx < CFG.WIDTH) {
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(mx, CFG.GROUND_Y - 66, 8, 66);
        ctx.fillStyle = '#f3e2b8';
        ctx.fillRect(mx - 34, CFG.GROUND_Y - 96, 76, 32);
        ctx.fillStyle = '#6b4423';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(mark + 'm', mx + 4, CFG.GROUND_Y - 74);
      }
    }
  },

  // ---- characters ----------------------------------------------------

  drawTurkey(ctx, t, time) {
    if (t.hidden) return; // tucked inside the haybale
    const x = t.x;
    const y = t.y;
    const bob = t.onGround ? Math.sin(t.bob * 0.35) * 2 : 0;
    const blink = t.invT > 0 && Math.floor(time / 90) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    if (t.shieldT > 0) {
      ctx.strokeStyle = 'rgba(255, 215, 90, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 26, y + 30, 44, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.translate(x + 26, y + 34 + bob);
    if (t.dashT > 0) ctx.rotate(-0.18);
    // Tail feathers, fanned.
    ctx.fillStyle = '#a34d1e';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.32);
      ctx.beginPath();
      ctx.ellipse(-26, -6, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c96a2e';
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.rotate(i * 0.3);
      ctx.beginPath();
      ctx.ellipse(-20, -4, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, 6, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8f5a26';
    ctx.beginPath();
    ctx.ellipse(2, 10, 19, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(-4, 4, 13, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(14, -22, 9, 26);
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.arc(20, -26, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle and eye.
    ctx.fillStyle = '#e8a020';
    ctx.beginPath();
    ctx.moveTo(29, -28);
    ctx.lineTo(40, -24);
    ctx.lineTo(29, -21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d43d1e';
    ctx.beginPath();
    ctx.ellipse(24, -16, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(23, -28, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Legs, running.
    ctx.strokeStyle = '#e8a020';
    ctx.lineWidth = 3;
    const legSwing = t.onGround ? Math.sin(t.bob * 0.55) * 7 : 4;
    ctx.beginPath();
    ctx.moveTo(-6, 24);
    ctx.lineTo(-6 + legSwing, 34);
    ctx.moveTo(8, 24);
    ctx.lineTo(8 - legSwing, 34);
    ctx.stroke();
    ctx.restore();
  },

  drawFarmer(ctx, f, turkeyX, time) {
    const x = turkeyX - f.gap;
    const y = CFG.GROUND_Y - 92;
    const run = Math.sin(f.stride * 0.5) * 6;
    ctx.save();
    // Farmer: overalls, straw hat, red shirt, and a very determined face.
    ctx.translate(x, y);
    // Legs.
    ctx.strokeStyle = '#2e4a7a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, 52);
    ctx.lineTo(8 + run, 88);
    ctx.moveTo(24, 52);
    ctx.lineTo(24 - run, 88);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(2, 30, 30, 28);
    ctx.fillStyle = '#c94f2e';
    ctx.fillRect(2, 12, 30, 20);
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(6, 12, 5, 18);
    ctx.fillRect(23, 12, 5, 18);
    // Arms reaching forward.
    ctx.strokeStyle = '#c94f2e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(30, 20);
    ctx.lineTo(44, 30 + run * 0.5);
    ctx.moveTo(30, 26);
    ctx.lineTo(42, 40 - run * 0.5);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(17, 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(17, -6, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8b45a';
    ctx.fillRect(7, -18, 20, 12);
    // Angry eyes and moustache.
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(21, 0, 2, 0, Math.PI * 2);
    ctx.arc(27, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, 8);
    ctx.lineTo(30, 8);
    ctx.stroke();
    ctx.restore();

    // "Spotted!" shout when the farmer closes in.
    if (f.spotted && f.spottedT > 0) {
      ctx.save();
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#7a1e0e';
      ctx.lineWidth = 4;
      ctx.strokeText('SPOTTED!', x + 17, y - 34);
      ctx.fillText('SPOTTED!', x + 17, y - 34);
      ctx.restore();
    }
  },

  // ---- hazards and pickups -------------------------------------------

  drawObstacle(ctx, ob, time) {
    const x = ob.x;
    const y = ob.y;
    ctx.save();
    if (ob.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x, y + 10, 6, ob.h - 10);
      ctx.fillRect(x + 20, y + 10, 6, ob.h - 10);
      ctx.fillRect(x - 4, y + 16, ob.w + 8, 8);
      ctx.fillRect(x - 4, y + 40, ob.w + 8, 8);
    } else if (ob.kind === 'crate') {
      ctx.fillStyle = '#b98a4a';
      ctx.fillRect(x, y, ob.w, ob.h);
      ctx.strokeStyle = '#7a5a28';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, ob.w - 4, ob.h - 4);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ob.w, y + ob.h);
      ctx.moveTo(x + ob.w, y);
      ctx.lineTo(x, y + ob.h);
      ctx.stroke();
    } else if (ob.kind === 'haybale') {
      ctx.fillStyle = '#d8b45a';
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a8842e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, y + ob.h / 2, ob.w / 2 - 8, ob.h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7a5a28';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDE — press H', x + ob.w / 2, y - 8);
    } else if (ob.kind === 'pitchfork') {
      ctx.strokeStyle = '#6b6b6b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 15, y + ob.h);
      ctx.lineTo(x + 15, y + 14);
      ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 15 + i * 9, y + 16);
        ctx.lineTo(x + 15 + i * 9, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x + 10, y + ob.h - 14, 10, 14);
    } else if (ob.kind === 'barrel') {
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4a2e12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, y + ob.h / 2, ob.w / 2 - 6, ob.h / 2 - 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 12);
      ctx.lineTo(x + ob.w - 6, y + 12);
      ctx.moveTo(x + 6, y + ob.h - 12);
      ctx.lineTo(x + ob.w - 6, y + ob.h - 12);
      ctx.stroke();
    } else if (ob.kind === 'oven') {
      // A roaring oven, door open, heat shimmering.
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(x, y, ob.w, ob.h);
      ctx.fillStyle = '#c9c9c9';
      ctx.fillRect(x, y, ob.w, 10);
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(x + 10, y + 18, ob.w - 20, ob.h - 28);
      const flick = Math.sin(time / 90 + ob.phase) * 6;
      ctx.fillStyle = '#ff7a1e';
      ctx.beginPath();
      ctx.moveTo(x + 20, y + ob.h - 12);
      ctx.quadraticCurveTo(x + 30, y + 26 + flick, x + 40, y + ob.h - 12);
      ctx.quadraticCurveTo(x + 50, y + 22 - flick, x + 62, y + ob.h - 12);
      ctx.quadraticCurveTo(x + 72, y + 30 + flick, x + 82, y + ob.h - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT OVEN — JUMP!', x + ob.w / 2, y - 8);
    } else if (ob.kind === 'knife') {
      // A carving knife swinging down from above on its pivot.
      const swing = Math.sin(ob.swingT / 26);
      const angle = swing * 0.7;
      ctx.save();
      ctx.translate(x + ob.w / 2, y);
      ctx.rotate(angle);
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(-4, -26, 8, 30);
      ctx.fillStyle = '#d8d8d8';
      ctx.beginPath();
      ctx.moveTo(-7, 4);
      ctx.lineTo(7, 4);
      ctx.lineTo(2, 86);
      ctx.lineTo(0, 94);
      ctx.lineTo(-2, 86);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9a9a9a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 88);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#7a1e0e';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CARVING KNIFE', x + ob.w / 2, y - 34);
    } else if (ob.kind === 'pot') {
      ctx.fillStyle = '#4a4a55';
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, y + ob.h - 8, ob.w / 2, 12, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(x, y + 10, ob.w, ob.h - 18);
      ctx.fillStyle = '#6a6a75';
      ctx.fillRect(x - 4, y + 6, ob.w + 8, 8);
      ctx.fillStyle = '#ffcf5e';
      ctx.beginPath();
      ctx.ellipse(x + ob.w / 2, y + 10, ob.w / 2 - 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  drawPickup(ctx, p, time) {
    const bob = Math.sin(time / 240 + p.x * 0.05) * 4;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    if (p.kind === 'corn') {
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a020';
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(i * 5 - 1, -10, 2, 20);
      }
      ctx.fillStyle = '#5da24a';
      ctx.beginPath();
      ctx.moveTo(-8, 10);
      ctx.lineTo(-14, 20);
      ctx.lineTo(-4, 14);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'feather') {
      ctx.fillStyle = '#f3e2b8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 13, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 12);
      ctx.stroke();
    } else if (p.kind === 'pie') {
      ctx.fillStyle = '#c96a2e';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 14, -0.4, Math.PI - 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f3e2b8';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 10, -0.3, Math.PI - 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d43d1e';
      ctx.beginPath();
      ctx.arc(3, -3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  // ---- HUD and screens -----------------------------------------------

  drawHud(ctx, game) {
    const pad = 16;
    ctx.save();
    // Top bar.
    ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
    ctx.fillRect(0, 0, CFG.WIDTH, 52);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + game.score, pad, 33);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(Math.floor(game.world.distance) + ' m', 250, 32);
    ctx.fillText(game.stage.name.toUpperCase(), 380, 32);
    // Lives as hearts.
    for (let i = 0; i < CFG.START_LIVES; i++) {
      const hx = 560 + i * 30;
      const hy = 26;
      ctx.fillStyle = i < game.lives ? '#e83e2e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 6);
      ctx.bezierCurveTo(hx - 10, hy - 6, hx - 4, hy - 14, hx, hy - 5);
      ctx.bezierCurveTo(hx + 4, hy - 14, hx + 10, hy - 6, hx, hy + 6);
      ctx.fill();
    }
    // Dash cooldown bar.
    const dashFrac = game.turkey.dashCooldown <= 0 ? 1 : 1 - game.turkey.dashCooldown / CFG.DASH_COOLDOWN;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(660, 18, 110, 12);
    ctx.fillStyle = dashFrac >= 1 ? '#ffd23e' : '#e8a020';
    ctx.fillRect(660, 18, 110 * dashFrac, 12);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(dashFrac >= 1 ? 'DASH READY (Shift)' : 'DASH…', 660, 44);
    // Farmer gap warning.
    if (game.farmer.gap < 130) {
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('FARMER CLOSE!', CFG.WIDTH - pad, 84);
    }
    if (game.turkey.hidden) {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN IN THE HAY — wait for him to pass…', CFG.WIDTH / 2, 84);
    }
    ctx.restore();
  },

  button(ctx, x, y, w, h, label, hover) {
    ctx.save();
    ctx.fillStyle = hover ? '#ff8a3c' : '#e2703a';
    ctx.strokeStyle = '#7a3a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 8);
    ctx.restore();
    return { x, y, w, h };
  },

  drawTitle(ctx, game, time) {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 18, 8, 0.45)';
    ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('TURKEY RUN', CFG.WIDTH / 2, 130);
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Escape the Table', CFG.WIDTH / 2, 168);
    ctx.fillStyle = '#fff';
    ctx.font = '18px sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', CFG.WIDTH / 2, 210);
    ctx.fillText('Run 2400 m from the farmyard, through the barn, out of the kitchen —', CFG.WIDTH / 2, 238);
    ctx.fillText('and into the woods, before dinner is served.', CFG.WIDTH / 2, 262);
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('SPACE / W — jump (twice in the air)      S / ↓ — slide', CFG.WIDTH / 2, 306);
    ctx.fillText('SHIFT / X — gobble dash      H — hide in a haybale', CFG.WIDTH / 2, 332);
    ctx.fillText('Grab corn and feathers. Dodge the oven and the carving knife.', CFG.WIDTH / 2, 358);
    const pulse = 0.75 + Math.sin(time / 300) * 0.25;
    ctx.globalAlpha = pulse;
    const btn = this.button(ctx, CFG.WIDTH / 2 - 130, 392, 260, 56, 'START THE RUN', this._hover(game, CFG.WIDTH / 2 - 130, 392, 260, 56));
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '15px sans-serif';
    ctx.fillText('Click START or press SPACE.  M mutes the sound.  P pauses.', CFG.WIDTH / 2, 478);
    ctx.restore();
    return btn;
  },

  drawPaused(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 18, 8, 0.6)';
    ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('PAUSED', CFG.WIDTH / 2, 250);
    ctx.fillStyle = '#fff';
    ctx.font = '18px sans-serif';
    ctx.fillText('Press P or click anywhere to keep running.', CFG.WIDTH / 2, 292);
    ctx.restore();
  },

  drawEnd(ctx, game) {
    const won = game.state === 'escaped';
    ctx.save();
    ctx.fillStyle = won ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 12, 6, 0.6)';
    ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', CFG.WIDTH / 2, 140);
    ctx.fillStyle = '#fff';
    ctx.font = '22px sans-serif';
    ctx.fillText(
      won
        ? 'The turkey made the woods. Dinner is cancelled.'
        : 'The farmer got his turkey. Dinner is served…',
      CFG.WIDTH / 2,
      184
    );
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('Score: ' + game.score + '      Distance: ' + Math.floor(game.world.distance) + ' m', CFG.WIDTH / 2, 240);
    ctx.fillText('Corn: ' + game.corn + '      Feathers: ' + game.feathers + '      Best: ' + game.best, CFG.WIDTH / 2, 272);
    const btn = this.button(ctx, CFG.WIDTH / 2 - 130, 320, 260, 56, 'RUN AGAIN (R)', this._hover(game, CFG.WIDTH / 2 - 130, 320, 260, 56));
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '15px sans-serif';
    ctx.fillText('Click RUN AGAIN or press R.', CFG.WIDTH / 2, 412);
    ctx.restore();
    return btn;
  },

  _hover(game, x, y, w, h) {
    const m = Input.mouse;
    return m.x >= x && m.x <= x + w && m.y >= y && m.y <= y + h;
  },
};
