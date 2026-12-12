/* =========================================================================
   ORBITAL INTERCEPTOR v1.3.0 — MARS PROGRESSIVE TERRAFORMING SCENE &
   INTERSTELLAR XENO-GALAXY ULTRA BOSS FIGHT (RANDOM PLANETS & COLLIDING GALAXIES)
   ========================================================================= */
(function (global) {
  'use strict';

  const MARS_W = 3200;
  const MARS_H = 1700;
  const MARS_GROUND_Y = 1200;

  const MARS_MODULES = {
    domes:   { id: 'domes',   name: 'Cúpula Hábitat',     cost: 6,  gain: 8,  buildTime: 2.8, color: '#38bdf8' },
    atmo:    { id: 'atmo',    name: 'Torre Atmosférica',  cost: 9,  gain: 11, buildTime: 3.4, color: '#a78bfa' },
    thermal: { id: 'thermal', name: 'Reactor Térmico',    cost: 10, gain: 13, buildTime: 3.6, color: '#fb923c' },
    hydro:   { id: 'hydro',   name: 'Ríos y Bosques',     cost: 14, gain: 18, buildTime: 4.2, color: '#10e890' }
  };

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function initV13SimFields(s, mode) {
    const isSandbox = mode === 'SANDBOX';
    s.scrapCargo = isSandbox ? 999 : 0;
    s.xenoGalaxyDestroyed = false;
    s.moon = { id: 'moon', name: 'LA LUNA', angle: -1.1, speed: 0.22, x: 1750, y: 1680, r: 28, behindEarth: false };
    s.marsTerraform = {
      percent: 0,
      completed: false,
      bases: { domes: 0, atmo: 0, thermal: 0, hydro: 0 },
      structures: [],
      activeSite: null,
      sparks: [],
      rockets: [],
      pulses: [],
      trees: []
    };
    s.galaxyBoss = null;
  }

  function rebuildMarsStructuresFromBases(mt) {
    if (!mt) return;
    if (!Array.isArray(mt.structures)) mt.structures = [];
    const b = mt.bases || { domes: 0, atmo: 0, thermal: 0, hydro: 0 };
    const totalNeeded = (b.domes || 0) + (b.atmo || 0) + (b.thermal || 0) + (b.hydro || 0);
    if (mt.structures.length >= totalNeeded) return;
    mt.structures = [];
    let idx = 0;
    for (const key of ['domes', 'atmo', 'thermal', 'hydro']) {
      const count = b[key] || 0;
      const cfg = MARS_MODULES[key];
      for (let i = 0; i < count; i++) {
        const x = 320 + ((idx * 390) % (MARS_W - 640));
        mt.structures.push({
          moduleKey: key,
          x,
          y: MARS_GROUND_Y + (idx % 3) * 18,
          color: cfg ? cfg.color : '#38bdf8'
        });
        idx++;
      }
    }
  }

  /* =======================================================================
     MARS OPEN-WORLD FREE-ROAM & SHIP-BUILT TERRAFORMING (MARS_SURFACE)
     ======================================================================= */
  function enterMarsTerraforming(s, hooks) {
    s.worldPhase = 'MARS_SURFACE';
    s.player.x = MARS_W * 0.5;
    s.player.y = 820;
    s.player.vx = 0;
    s.player.vy = 0;
    s.player.angle = 0;
    s.fuel = 100;
    const mt = s.marsTerraform;
    mt.rockets = [];
    mt.pulses = [];
    mt.sparks = [];
    mt.weldTick = 0;
    rebuildMarsStructuresFromBases(mt);
    s.camera.x = s.player.x;
    s.camera.y = 860;
    s.camera.zoom = 0.84;
    if (hooks && hooks.setBanner) {
      hooks.setBanner(s, `🔴 MARTE FREE-ROAM • ELIGE UN MÓDULO Y SUÉLDALO CON TU NAVE (${mt.percent}%)`, 'normal', 5.5);
    }
    if (hooks && hooks.syncHud) hooks.syncHud();
  }

  function deliverMarsScrap(s, moduleKey, hooks) {
    const cfg = MARS_MODULES[moduleKey];
    const mt = s && s.marsTerraform;
    if (!cfg || !mt) return false;
    const isSandbox = s.gameMode === 'SANDBOX';
    if (mt.percent >= 100) {
      if (hooks && hooks.setBanner) hooks.setBanner(s, '🌿 ¡MARTE YA ESTÁ TERRAFORMADO AL 100%!', 'normal', 3);
      return false;
    }
    if (mt.activeSite) {
      if (hooks && hooks.playBuzz) hooks.playBuzz();
      if (hooks && hooks.setBanner) hooks.setBanner(s, '🔨 ¡TERMINA DE CONSTRUIR LA OBRA ACTIVA CON TU NAVE PRIMERO!', 'warn', 3);
      return false;
    }
    if (!isSandbox && s.scrapCargo < cfg.cost) {
      if (hooks && hooks.playBuzz) hooks.playBuzz();
      if (hooks && hooks.setBanner) hooks.setBanner(s, `NECESITAS ${cfg.cost} 📦 DE CHATARRA ESPACIAL`, 'warn', 3);
      return false;
    }
    if (!isSandbox) s.scrapCargo -= cfg.cost;

    // Pick a scenic terrain location 520..960px away from player across the 3200px Martian plain!
    const dir = s.player.x > MARS_W * 0.5 ? -1 : 1;
    const targetX = clamp(s.player.x + dir * (520 + Math.random() * 440), 260, MARS_W - 260);
    const targetY = MARS_GROUND_Y + ((mt.structures ? mt.structures.length : 0) % 3) * 16;

    mt.activeSite = {
      moduleKey,
      name: cfg.name,
      x: targetX,
      y: targetY,
      progress: 0,
      duration: cfg.buildTime,
      gain: cfg.gain,
      color: cfg.color,
      welding: false
    };
    mt.pulses.push({ x: targetX, y: targetY, r: 12, alpha: 1, color: cfg.color });

    if (hooks && hooks.playSuccess) hooks.playSuccess();
    if (hooks && hooks.setBanner) {
      hooks.setBanner(s, `📍 BALIZA DESPLEGADA: VUELA AL PLANO DE ${cfg.name.toUpperCase()} Y CONSTRÚYELO CON TU NAVE`, 'warn', 5.5);
    }
    if (hooks && hooks.syncHud) hooks.syncHud();
    return true;
  }

  function updateMarsTerraforming(s, dt, stick, hooks) {
    const mt = s.marsTerraform;
    if (!mt) return;
    if (!Array.isArray(mt.sparks)) mt.sparks = [];
    if (!Array.isArray(mt.structures)) mt.structures = [];

    // Free-roam Tug propulsion across the open Martian landscape
    const accel = (s.upgrades && s.upgrades.thrusters) ? 780 : 580;
    s.player.vx += stick.ix * accel * dt;
    s.player.vy += stick.iy * accel * dt;
    if (stick.iMag > 0.1) s.player.angle = Math.atan2(stick.iy, stick.ix);
    s.player.vx *= Math.pow(0.84, dt);
    s.player.vy *= Math.pow(0.84, dt);
    s.player.x = clamp(s.player.x + s.player.vx * dt, 90, MARS_W - 90);
    s.player.y = clamp(s.player.y + s.player.vy * dt, 130, MARS_GROUND_Y + 230);

    // Thruster exhaust puffs
    if (stick.iMag > 0.15 && Math.random() < 0.75) {
      mt.sparks.push({
        x: s.player.x - Math.cos(s.player.angle) * 20,
        y: s.player.y - Math.sin(s.player.angle) * 20,
        vx: -Math.cos(s.player.angle) * 140 + (Math.random() - 0.5) * 40,
        vy: -Math.sin(s.player.angle) * 140 + (Math.random() - 0.5) * 40,
        size: 3.2,
        color: '#38bdf8',
        life: 0.25,
        maxLife: 0.25
      });
    }

    // Active Ship-Built Holographic Construction Site!
    const site = mt.activeSite;
    if (site) {
      const dist = Math.hypot(s.player.x - site.x, s.player.y - (site.y - 38));
      site.welding = dist < 145;
      if (site.welding) {
        site.progress = Math.min(1, site.progress + dt / Math.max(1.2, site.duration));
        mt.weldTick = (mt.weldTick || 0) + dt;
        if (mt.weldTick >= 0.26) {
          mt.weldTick = 0;
          if (hooks && hooks.playHarvestBlip) hooks.playHarvestBlip();
        }
        // Welding laser sparks
        for (let k = 0; k < 2; k++) {
          mt.sparks.push({
            x: site.x + (Math.random() - 0.5) * 26,
            y: site.y - 12 + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 180,
            vy: -40 - Math.random() * 140,
            size: 2.5 + Math.random() * 2.5,
            color: k === 0 ? '#fde047' : site.color,
            life: 0.42,
            maxLife: 0.42
          });
        }
        if (site.progress >= 1) {
          mt.bases[site.moduleKey] = (mt.bases[site.moduleKey] || 0) + 1;
          mt.structures.push({
            moduleKey: site.moduleKey,
            x: site.x,
            y: site.y,
            color: site.color
          });
          const prevPct = mt.percent;
          mt.percent = Math.min(100, mt.percent + site.gain);
          s.score += site.gain * 55;
          s.cash += site.gain * 20;
          mt.pulses.push({ x: site.x, y: site.y, r: 14, alpha: 1, color: site.color });
          for (let k = 0; k < 24; k++) {
            const a = (k / 24) * Math.PI * 2;
            mt.sparks.push({
              x: site.x, y: site.y - 20,
              vx: Math.cos(a) * (120 + Math.random() * 140),
              vy: Math.sin(a) * (120 + Math.random() * 140),
              size: 4, color: site.color, life: 0.7, maxLife: 0.7
            });
          }
          const builtName = site.name.toUpperCase();
          mt.activeSite = null;

          if (mt.percent >= 100 && prevPct < 100) {
            mt.completed = true;
            s.score += 6500;
            s.cash += 3000;
            s.flashColor = '#10e890';
            s.flashAlpha = 0.6;
            if (hooks && hooks.playVictory) hooks.playVictory();
            if (hooks && hooks.setBanner) {
              hooks.setBanner(s, '🌿 ¡MARTE TERRAFORMADO 100%! NUEVA ERA DESBLOQUEADA EN SU HISTORIA', 'normal', 7.5);
            }
          } else {
            if (hooks && hooks.playSuccess) hooks.playSuccess();
            if (hooks && hooks.setBanner) {
              hooks.setBanner(s, `✔ ¡${builtName} CONSTRUIDA POR TU NAVE! (${mt.percent}%)`, 'normal', 4.0);
            }
          }
          if (hooks && hooks.syncHud) hooks.syncHud();
          if (hooks && hooks.onAutoSave) hooks.onAutoSave();
        }
      }
    }

    for (let i = mt.sparks.length - 1; i >= 0; i--) {
      const sp = mt.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) mt.sparks.splice(i, 1);
    }
    for (let i = mt.pulses.length - 1; i >= 0; i--) {
      const pl = mt.pulses[i];
      pl.r += 170 * dt;
      pl.alpha -= dt * 1.05;
      if (pl.alpha <= 0) mt.pulses.splice(i, 1);
    }

    // Smooth free-roam camera tracking across the 3200x1700 Mars world!
    const targetCamX = clamp(s.player.x + s.player.vx * 0.22, 420, MARS_W - 420);
    const targetCamY = clamp(s.player.y + s.player.vy * 0.14 + 40, 320, MARS_H - 320);
    s.camera.x += (targetCamX - s.camera.x) * Math.min(1, dt * 4.2);
    s.camera.y += (targetCamY - s.camera.y) * Math.min(1, dt * 4.2);
    s.camera.zoom += (0.82 - s.camera.zoom) * Math.min(1, dt * 3.0);
  }

  function drawMarsTerraforming(ctx, w, h, s) {
    const mt = s.marsTerraform;
    const tf = clamp((mt ? mt.percent : 0) / 100, 0, 1);
    rebuildMarsStructuresFromBases(mt);

    // Sky gradient behind camera
    const skyBg = ctx.createLinearGradient(0, 0, 0, h);
    skyBg.addColorStop(0, tf > 0.5 ? '#041b3a' : '#160706');
    skyBg.addColorStop(0.55, tf > 0.4 ? '#0369a1' : '#6c240f');
    skyBg.addColorStop(1, tf > 0.65 ? '#7dd3fc' : '#c2410c');
    ctx.fillStyle = skyBg;
    ctx.fillRect(0, 0, w, h);

    // World camera transform
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(s.camera.zoom, s.camera.zoom);
    ctx.translate(-s.camera.x, -s.camera.y);

    // Distant Martian Sun + Phobos & Deimos moons!
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(2480, 360, 48 + tf * 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(720 + Math.sin(s.time * 0.12) * 140, 290, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(1780 + Math.cos(s.time * 0.08) * 180, 240, 11, 0, Math.PI * 2); ctx.fill();

    // Drifting clouds as atmosphere thickens
    if (tf > 0.25) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.45, (tf - 0.22) * 0.55)})`;
      for (let c = 0; c < 12; c++) {
        const cx = ((s.time * (20 + c * 3) + c * 310) % (MARS_W + 300)) - 150;
        const cy = 420 + (c % 4) * 95;
        ctx.beginPath(); ctx.ellipse(cx, cy, 120, 24, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Parallax Mountain Range & Giant Olympus Mons Volcano!
    ctx.fillStyle = tf > 0.6 ? '#14532d' : '#5b1e0c';
    ctx.beginPath();
    ctx.moveTo(0, MARS_GROUND_Y);
    ctx.lineTo(360, MARS_GROUND_Y - 190);
    ctx.lineTo(740, MARS_GROUND_Y - 70);
    ctx.lineTo(1260, MARS_GROUND_Y - 340); // Olympus Mons peak!
    ctx.lineTo(1480, MARS_GROUND_Y - 340); // Caldera flat top
    ctx.lineTo(1920, MARS_GROUND_Y - 110);
    ctx.lineTo(2460, MARS_GROUND_Y - 230);
    ctx.lineTo(2920, MARS_GROUND_Y - 120);
    ctx.lineTo(MARS_W, MARS_GROUND_Y - 170);
    ctx.lineTo(MARS_W, MARS_GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Martian Plain & Expanding Emerald Biome + Polar Snow/Rivers
    const gnd = ctx.createLinearGradient(0, MARS_GROUND_Y, 0, MARS_H);
    gnd.addColorStop(0, tf > 0.55 ? '#15803d' : (tf > 0.28 ? '#9a5b25' : '#9a3412'));
    gnd.addColorStop(1, tf > 0.6 ? '#064e3b' : '#431407');
    ctx.fillStyle = gnd;
    ctx.fillRect(0, MARS_GROUND_Y, MARS_W, MARS_H - MARS_GROUND_Y);

    // Canyon & Craters landmarks across Mars
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (const crX of [480, 980, 2120, 2740]) {
      ctx.beginPath(); ctx.ellipse(crX, MARS_GROUND_Y + 95, 95, 22, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Growing Martian Lakes & Ocean!
    if (tf > 0.12) {
      ctx.fillStyle = `rgba(14, 165, 233, ${Math.min(0.92, tf * 1.1)})`;
      ctx.beginPath();
      ctx.ellipse(1580, MARS_GROUND_Y + 115, 220 + tf * 480, 42 + tf * 48, 0, 0, Math.PI * 2);
      ctx.fill();
      if (tf > 0.45) {
        ctx.beginPath();
        ctx.ellipse(620, MARS_GROUND_Y + 135, 160 + tf * 210, 32 + tf * 26, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Placed Structures at World Coordinates!
    for (const st of mt.structures) {
      if (st.moduleKey === 'atmo') {
        ctx.fillStyle = '#334155'; ctx.fillRect(st.x - 9, st.y - 86, 18, 86);
        ctx.fillStyle = '#a78bfa'; ctx.beginPath(); ctx.arc(st.x, st.y - 92, 12, 0, Math.PI * 2); ctx.fill();
      } else if (st.moduleKey === 'thermal') {
        ctx.fillStyle = '#7c2d12'; ctx.fillRect(st.x - 14, st.y - 54, 28, 54);
        ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(st.x, st.y - 60, 11 + Math.sin(s.time * 5) * 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (st.moduleKey === 'domes') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.56)';
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(st.x, st.y + 4, 34, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (st.moduleKey === 'hydro') {
        for (let t = -2; t <= 2; t++) {
          const tx = st.x + t * 24;
          const ty = st.y + 6 + Math.abs(t) * 6;
          ctx.fillStyle = '#16a34a';
          ctx.beginPath(); ctx.moveTo(tx, ty - 34); ctx.lineTo(tx - 13, ty); ctx.lineTo(tx + 13, ty); ctx.closePath(); ctx.fill();
        }
      }
    }
    const extraTrees = Math.floor(tf * 26);
    for (let i = 0; i < extraTrees; i++) {
      const tx = 180 + ((i * 257) % (MARS_W - 360));
      const ty = MARS_GROUND_Y + 34 + (i % 4) * 28;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.moveTo(tx, ty - 26); ctx.lineTo(tx - 10, ty); ctx.lineTo(tx + 10, ty); ctx.closePath(); ctx.fill();
    }

    // Active Holographic Construction Site (Ship must fly over and weld!)
    const site = mt.activeSite;
    if (site) {
      // Vertical Holographic Beacon Pillar
      const beamG = ctx.createLinearGradient(site.x, site.y - 460, site.x, site.y);
      beamG.addColorStop(0, 'rgba(0,0,0,0)');
      beamG.addColorStop(1, site.welding ? 'rgba(253, 224, 71, 0.35)' : 'rgba(56, 189, 248, 0.25)');
      ctx.fillStyle = beamG;
      ctx.fillRect(site.x - 24, site.y - 460, 48, 460);

      // Landing / Welding Perimeter Zone
      ctx.strokeStyle = site.welding ? '#fde047' : site.color;
      ctx.lineWidth = site.welding ? 3.5 : 2.2;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -s.time * 40;
      ctx.beginPath(); ctx.arc(site.x, site.y - 36, 130, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // Hologram Wireframe
      ctx.strokeStyle = site.color;
      ctx.globalAlpha = 0.65 + Math.sin(s.time * 6) * 0.2;
      ctx.strokeRect(site.x - 22, site.y - 60, 44, 60);
      ctx.globalAlpha = 1;

      // Progress Bar
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(site.x - 52, site.y - 98, 104, 12);
      ctx.fillStyle = site.welding ? '#fde047' : site.color;
      ctx.fillRect(site.x - 50, site.y - 96, 100 * clamp(site.progress, 0, 1), 8);
      ctx.font = '900 12px ui-monospace, monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(site.welding ? `🔨 SOLDANDO ${Math.round(site.progress * 100)}%` : `📍 CONSTRUIR: ${site.name.toUpperCase()}`, site.x, site.y - 108);

      // Ship Welding Laser Beam when inside zone!
      if (site.welding) {
        ctx.strokeStyle = '#fde047';
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4 + Math.sin(s.time * 32) * 1.5;
        ctx.beginPath(); ctx.moveTo(s.player.x, s.player.y); ctx.lineTo(site.x, site.y - 24); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    // Pulses & Sparks
    for (const pl of mt.pulses) {
      ctx.strokeStyle = pl.color; ctx.globalAlpha = pl.alpha; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const sp of mt.sparks) {
      ctx.globalAlpha = clamp(sp.life / sp.maxLife, 0, 1);
      ctx.fillStyle = sp.color;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Player NASA Tug-Robot hovering in free-roam Mars sky
    ctx.save();
    ctx.translate(s.player.x, s.player.y);
    ctx.rotate(s.player.angle);
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-15, -14); ctx.lineTo(-8, 0); ctx.lineTo(-15, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Directional HUD Guide Arrow toward active construction site when off-screen or distant
    if (site) {
      const sx = (site.x - s.camera.x) * s.camera.zoom + w * 0.5;
      const sy = (site.y - 36 - s.camera.y) * s.camera.zoom + h * 0.5;
      if (sx < 40 || sx > w - 40 || sy < 70 || sy > h - 110) {
        const ang = Math.atan2(site.y - 36 - s.player.y, site.x - s.player.x);
        const distM = Math.round(Math.hypot(site.x - s.player.x, site.y - 36 - s.player.y));
        const gx = w * 0.5 + Math.cos(ang) * Math.min(w * 0.34, 210);
        const gy = h * 0.45 + Math.sin(ang) * Math.min(h * 0.25, 120);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(ang);
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -10); ctx.lineTo(-6, 0); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.font = '900 11px ui-monospace, monospace';
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.fillText(`🔨 OBRA A ${distM}m`, gx, gy + 24);
      }
    }
  }

  /* =======================================================================
     INTERSTELLAR XENO-GALAXY ULTRA BOSS FIGHT (GALAXY_BOSS)
     ======================================================================= */
  const GB_W = 2400;
  const GB_H = 1500;
  const RANDOM_PALETTES = [
    ['#38bdf8', '#0284c7', '#082f49', '#a5f3fc'],
    ['#f43f5e', '#9f1239', '#450a0a', '#fda4af'],
    ['#c084fc', '#7e22ce', '#2e1065', '#f5d0fe'],
    ['#34d399', '#047857', '#022c22', '#a7f3d0'],
    ['#fbbf24', '#d97706', '#451a03', '#fef08a'],
    ['#fb923c', '#c2410c', '#1c1917', '#ffedd5']
  ];

  function createRandomProceduralPlanet(x, y, vx, vy) {
    const pal = RANDOM_PALETTES[Math.floor(Math.random() * RANDOM_PALETTES.length)];
    const r = 24 + Math.random() * 34;
    const styles = ['BANDS', 'CRATERS', 'MAGMA', 'CRYSTAL'];
    return {
      id: 'rp_' + Math.random().toString(36).slice(2, 8),
      x, y, vx, vy, r,
      hp: Math.round(r * 2.2),
      maxHp: Math.round(r * 2.2),
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 3.8,
      palette: pal,
      style: styles[Math.floor(Math.random() * styles.length)],
      hasRing: Math.random() < 0.42,
      hasMoonlet: Math.random() < 0.45,
      deflected: false,
      seed: Math.random() * 100
    };
  }

  function enterGalaxyBoss(s, hooks) {
    s.worldPhase = 'GALAXY_BOSS';
    s.player.x = 380;
    s.player.y = GB_H * 0.5;
    s.player.vx = 0;
    s.player.vy = 0;
    s.player.angle = 0;
    s.player.invuln = 1.6;
    s.fuel = 100;
    s.hull = 100;
    s.particles = [];
    s.popups = [];

    const xenoStars = [];
    for (let i = 0; i < 210; i++) {
      const arm = i % 3;
      const dist = 40 + (i / 210) * 520;
      const ang = arm * (Math.PI * 2 / 3) + dist * 0.011 + (Math.random() - 0.5) * 0.45;
      xenoStars.push({
        dist, ang, size: 1.5 + Math.random() * 3.4,
        color: i % 4 === 0 ? '#f43f5e' : (i % 3 === 0 ? '#c084fc' : '#38bdf8'),
        flySpeed: 0
      });
    }

    const bgGalaxies = [
      { x: 340, y: 260, r: 95, rot: 0.4, c1: '#38bdf8', c2: '#6366f1', colliding: false },
      { x: 760, y: 210, r: 78, rot: -0.6, c1: '#f472b6', c2: '#9333ea', colliding: false },
      { x: 460, y: 1220, r: 110, rot: 0.9, c1: '#fbbf24', c2: '#ea580c', colliding: false },
      { x: 1180, y: 1280, r: 85, rot: -0.3, c1: '#34d399', c2: '#0284c7', colliding: false },
      { x: 1420, y: 220, r: 88, rot: 0.2, c1: '#e879f9', c2: '#f43f5e', colliding: false }
    ];

    s.galaxyBoss = {
      boss: {
        name: 'EMPERADOR DEL NEXO XENO',
        x: 1820, y: GB_H * 0.5, vx: 0, vy: 0, r: 88,
        hp: 1550, maxHp: 1550, phase: 1,
        throwCd: 1.8, boltCd: 1.2, dashCd: 5.5, pulse: 0
      },
      xenoCenter: { x: 1840, y: GB_H * 0.5 },
      xenoStars,
      bgGalaxies,
      collisionEvent: { active: false, timer: 6.5, t: 0, x: 960, y: 260, flash: 0 },
      thrownPlanets: [],
      playerShots: [],
      enemyBolts: [],
      shockwaves: [],
      fireCd: 0,
      defeatSeq: { active: false, t: 0, duration: 7.6, exploded: false }
    };

    s.camera.x = s.player.x + 250;
    s.camera.y = s.player.y;
    s.camera.zoom = 0.72;
    if (hooks && hooks.setBanner) {
      hooks.setBanner(s, '🌌 ¡BATALLA INTERESTELAR! DESTRUYE AL EMPERADOR DEL NEXO XENO', 'red', 6);
    }
    if (hooks && hooks.syncHud) hooks.syncHud();
  }

  function fireGalaxyBossShot(s, audio) {
    const gb = s.galaxyBoss;
    if (!gb || gb.defeatSeq.active || gb.fireCd > 0) return;
    gb.fireCd = 0.14;
    const p = s.player;
    const dx = gb.boss.x - p.x;
    const dy = gb.boss.y - p.y;
    let ang = p.angle;
    let diff = Math.atan2(dy, dx) - ang;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) < 0.45) ang = Math.atan2(dy, dx);

    for (const off of [-0.08, 0, 0.08]) {
      const a = ang + off;
      gb.playerShots.push({
        x: p.x + Math.cos(a) * 26, y: p.y + Math.sin(a) * 26,
        vx: Math.cos(a) * 1020, vy: Math.sin(a) * 1020,
        r: 6, dmg: 14, life: 1.5
      });
    }
    if (audio) audio.playPlasmaShot(true);
  }

  function updateGalaxyBoss(s, dt, stick, input, hooks) {
    const gb = s.galaxyBoss;
    if (!gb) return;
    const { audio, spawnParticles, addPopup, setBanner, triggerGameOver, onGalaxyVictory } = hooks;
    const boss = gb.boss;
    const p = s.player;

    if (global.ORBITAL_V12_SYS) {
      // Reuse cooldowns & portable black holes / mecha / drone!
      const abs = s.abilities;
      if (abs) {
        if (abs.mecha.cd > 0) abs.mecha.cd = Math.max(0, abs.mecha.cd - dt);
        if (abs.mecha.active > 0) {
          abs.mecha.active = Math.max(0, abs.mecha.active - dt);
          abs.mecha.swingTimer -= dt;
          if (abs.mecha.swingTimer <= 0 && !gb.defeatSeq.active) {
            abs.mecha.swingTimer = 0.52;
            if (Math.hypot(boss.x - p.x, boss.y - p.y) < 195 + boss.r) {
              boss.hp -= 85;
              spawnParticles(s, boss.x, boss.y, 0, 0, '#00f0ff', 18, 4, 0.5);
              addPopup(s, boss.x, boss.y - boss.r - 20, '⚔️ CORTE MECHA -85!', '#00f0ff');
            }
            for (let i = gb.thrownPlanets.length - 1; i >= 0; i--) {
              const rp = gb.thrownPlanets[i];
              if (Math.hypot(rp.x - p.x, rp.y - p.y) < 170 + rp.r) {
                rp.vx = 780; rp.vy = (boss.y - rp.y) * 1.1; rp.deflected = true;
                addPopup(s, rp.x, rp.y - 25, '⚔️ ¡PLANETA DEVUELTO!', '#00f0ff');
              }
            }
          }
        }
        if (abs.drone.cd > 0) abs.drone.cd = Math.max(0, abs.drone.cd - dt);
        if (abs.drone.active > 0) {
          abs.drone.active = Math.max(0, abs.drone.active - dt);
          abs.drone.x += ((p.x + Math.cos(s.time * 2.5) * 68) - abs.drone.x) * Math.min(1, dt * 6);
          abs.drone.y += ((p.y + Math.sin(s.time * 2.5) * 68) - abs.drone.y) * Math.min(1, dt * 6);
          abs.drone.fireCd -= dt;
          if (abs.drone.fireCd <= 0 && !gb.defeatSeq.active) {
            abs.drone.fireCd = 0.35;
            const a = Math.atan2(boss.y - abs.drone.y, boss.x - abs.drone.x);
            gb.playerShots.push({ x: abs.drone.x, y: abs.drone.y, vx: Math.cos(a) * 950, vy: Math.sin(a) * 950, r: 5, dmg: 16, life: 1.5 });
          }
        }
        if (abs.miniHole.cd > 0) abs.miniHole.cd = Math.max(0, abs.miniHole.cd - dt);
        if (abs.supernova.cd > 0) abs.supernova.cd = Math.max(0, abs.supernova.cd - dt);
      }
      for (let hi = s.portableHoles.length - 1; hi >= 0; hi--) {
        const h = s.portableHoles[hi];
        h.life -= dt; h.spin += dt * 7; h.x += h.vx * dt; h.y += h.vy * dt;
        if (!gb.defeatSeq.active && Math.hypot(h.x - boss.x, h.y - boss.y) < h.pullR) {
          boss.hp -= 120 * dt;
        }
        for (let pi = gb.thrownPlanets.length - 1; pi >= 0; pi--) {
          const rp = gb.thrownPlanets[pi];
          if (Math.hypot(rp.x - h.x, rp.y - h.y) < h.r + rp.r + 32) {
            spawnParticles(s, rp.x, rp.y, 0, 0, '#c084fc', 22, 4, 0.5);
            gb.thrownPlanets.splice(pi, 1);
          }
        }
        if (h.life <= 0) s.portableHoles.splice(hi, 1);
      }
    }

    // Handle Defeat Cutscene (Giant Xeno Galaxy Explosion -> Black Hole pulls player home!)
    if (gb.defeatSeq.active) {
      const seq = gb.defeatSeq;
      seq.t += dt;
      const u = clamp(seq.t / seq.duration, 0, 1);
      if (u > 0.12 && !seq.exploded) {
        seq.exploded = true;
        s.xenoGalaxyDestroyed = true;
        s.trojansEradicated = true;
        s.shake = 34;
        s.flashColor = '#ffffff';
        s.flashAlpha = 0.95;
        audio.playMassDriverBoom();
        audio.playDominicanVictoryFanfare();
        for (const st of gb.xenoStars) st.flySpeed = 160 + Math.random() * 520;
      }
      for (const st of gb.xenoStars) {
        st.dist += st.flySpeed * dt;
        st.ang += dt * 0.4;
      }
      if (u > 0.42) {
        // Return Black Hole opens and pulls ship into hyperspace home!
        const bhX = GB_W * 0.55;
        const bhY = GB_H * 0.5;
        p.x += (bhX - p.x) * Math.min(1, dt * 2.4);
        p.y += (bhY - p.y) * Math.min(1, dt * 2.4);
        p.angle += dt * 6;
      }
      s.camera.x += (GB_W * 0.55 - s.camera.x) * Math.min(1, dt * 3);
      s.camera.y += (GB_H * 0.5 - s.camera.y) * Math.min(1, dt * 3);
      s.camera.zoom += (0.58 - s.camera.zoom) * Math.min(1, dt * 2.5);
      if (u >= 1) {
        gb.defeatSeq.active = false;
        s.galaxyBoss = null;
        s.score += 25000;
        s.cash += 10000;
        if (onGalaxyVictory) onGalaxyVictory();
      }
      return;
    }

    // Spin giant Xeno Galaxy & background galaxies
    for (const st of gb.xenoStars) st.ang += dt * (0.28 + 26 / Math.max(40, st.dist));
    for (const bg of gb.bgGalaxies) bg.rot += dt * 0.35;

    // Background Galaxy Collision Event!
    const col = gb.collisionEvent;
    col.timer -= dt;
    if (col.timer <= 0 && !col.active) {
      col.active = true;
      col.t = 0;
      col.x = 640 + Math.random() * 760;
      col.y = 260 + Math.random() * 880;
      setBanner(s, '🌌 ¡COLISIÓN DE GALAXIAS EN EL FONDO! ¡ONDA CÓSMICA INMINENTE!', 'warn', 4);
      audio.playRadarPing(true);
    }
    if (col.active) {
      col.t += dt;
      if (col.t >= 2.2 && col.flash === 0) {
        col.flash = 1;
        s.shake = 18;
        audio.playMassDriverBoom();
        gb.shockwaves.push({ x: col.x, y: col.y, r: 20, maxR: 1700, color: '#e879f9', alpha: 1 });
        // Scatter a few random mini planetoids from the cosmic collision!
        for (let k = 0; k < 2; k++) {
          const a = Math.atan2(p.y - col.y, p.x - col.x) + (k - 0.5) * 0.35;
          gb.thrownPlanets.push(createRandomProceduralPlanet(col.x, col.y, Math.cos(a) * 340, Math.sin(a) * 340));
        }
      }
      if (col.t >= 3.8) {
        col.active = false;
        col.flash = 0;
        col.timer = 9.5;
      }
    }

    for (let i = gb.shockwaves.length - 1; i >= 0; i--) {
      const sw = gb.shockwaves[i];
      sw.r += 780 * dt;
      sw.alpha = clamp(1 - sw.r / sw.maxR, 0, 1);
      if (sw.alpha <= 0) gb.shockwaves.splice(i, 1);
    }

    // Player controls
    const accel = (s.upgrades && s.upgrades.thrusters) ? 980 : 720;
    p.vx += stick.ix * accel * dt;
    p.vy += stick.iy * accel * dt;
    if (stick.iMag > 0.1) p.angle = Math.atan2(stick.iy, stick.ix);
    if (input.brake) { p.vx *= Math.pow(0.06, dt); p.vy *= Math.pow(0.06, dt); }
    p.vx *= Math.pow(0.84, dt); p.vy *= Math.pow(0.84, dt);
    p.x = clamp(p.x + p.vx * dt, 60, GB_W - 60);
    p.y = clamp(p.y + p.vy * dt, 70, GB_H - 70);
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (gb.fireCd > 0) gb.fireCd = Math.max(0, gb.fireCd - dt);
    if (input.fireHold) fireGalaxyBossShot(s, audio);

    // Boss Phases & Attacks (Random Procedural Planet Throws!)
    const hpRatio = boss.hp / boss.maxHp;
    boss.phase = hpRatio < 0.35 ? 3 : (hpRatio < 0.7 ? 2 : 1);
    boss.pulse += dt * 3;
    boss.y = GB_H * 0.5 + Math.sin(s.time * (0.9 + boss.phase * 0.35)) * 380;
    boss.x = 1820 + Math.cos(s.time * 0.65) * 140;

    boss.throwCd -= dt;
    if (boss.throwCd <= 0) {
      boss.throwCd = boss.phase === 3 ? 1.45 : (boss.phase === 2 ? 1.95 : 2.5);
      const count = boss.phase >= 2 ? 2 : 1;
      for (let k = 0; k < count; k++) {
        const a = Math.atan2(p.y - boss.y, p.x - boss.x) + (k - (count - 1) * 0.5) * 0.32;
        const spd = 330 + boss.phase * 65 + Math.random() * 90;
        gb.thrownPlanets.push(createRandomProceduralPlanet(
          boss.x - 50, boss.y + (k - 0.5) * 50, Math.cos(a) * spd, Math.sin(a) * spd
        ));
      }
      addPopup(s, boss.x, boss.y - boss.r - 20, '🪐 ¡PLANETA ALEATORIO LANZADO!', '#fb923c');
    }

    boss.boltCd -= dt;
    if (boss.boltCd <= 0) {
      boss.boltCd = boss.phase === 3 ? 1.0 : 1.55;
      const baseA = Math.atan2(p.y - boss.y, p.x - boss.x);
      for (let k = -1; k <= 1; k++) {
        const a = baseA + k * 0.22;
        gb.enemyBolts.push({ x: boss.x - 40, y: boss.y, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, r: 9, life: 4 });
      }
    }

    // Update Thrown Random Procedural Planets
    for (let i = gb.thrownPlanets.length - 1; i >= 0; i--) {
      const rp = gb.thrownPlanets[i];
      rp.x += rp.vx * dt; rp.y += rp.vy * dt; rp.rot += rp.vRot * dt;

      // Harvest beam / Deflect pushes smaller thrown planets back into Boss!
      if (input.harvest && !rp.deflected && Math.hypot(rp.x - p.x, rp.y - p.y) < 260) {
        const aBoss = Math.atan2(boss.y - rp.y, boss.x - rp.x);
        rp.vx = Math.cos(aBoss) * 760;
        rp.vy = Math.sin(aBoss) * 760;
        rp.deflected = true;
        addPopup(s, rp.x, rp.y - rp.r - 12, '🧲 ¡PLANETA DEVUELTO AL JEFE!', '#10e890');
      }

      if (rp.deflected && Math.hypot(rp.x - boss.x, rp.y - boss.y) < rp.r + boss.r) {
        boss.hp -= 140;
        s.shake = 16;
        audio.playMassDriverBoom();
        spawnParticles(s, rp.x, rp.y, 0, 0, rp.palette[0], 26, 4.5, 0.7);
        addPopup(s, boss.x, boss.y - boss.r - 28, '💥 ¡IMPACTO PLANETARIO -140!', '#fde047');
        gb.thrownPlanets.splice(i, 1);
        continue;
      }

      if (!rp.deflected && p.invuln <= 0 && Math.hypot(rp.x - p.x, rp.y - p.y) < rp.r + p.radius) {
        const dmg = (s.upgrades && s.upgrades.heatShield) ? 10 : 18;
        s.hull = Math.max(0, s.hull - dmg);
        p.invuln = 0.7;
        s.shake = 14;
        audio.playPenaltyBuzz();
        spawnParticles(s, rp.x, rp.y, 0, 0, rp.palette[0], 22, 4, 0.5);
        gb.thrownPlanets.splice(i, 1);
        if (s.hull <= 0) {
          triggerGameOver('Destruido por planetas errantes en la batalla final contra el Emperador Xeno.');
          return;
        }
        continue;
      }

      if (rp.x < -160 || rp.x > GB_W + 160 || rp.y < -160 || rp.y > GB_H + 160) {
        gb.thrownPlanets.splice(i, 1);
      }
    }

    // Update Player Shots hitting Boss or Thrown Planets
    for (let i = gb.playerShots.length - 1; i >= 0; i--) {
      const sh = gb.playerShots[i];
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt;
      let hit = false;
      if (Math.hypot(sh.x - boss.x, sh.y - boss.y) < boss.r + sh.r) {
        boss.hp -= sh.dmg;
        spawnParticles(s, sh.x, sh.y, 0, 0, '#00f0ff', 4, 2.5, 0.25);
        hit = true;
      } else {
        for (let pi = gb.thrownPlanets.length - 1; pi >= 0; pi--) {
          const rp = gb.thrownPlanets[pi];
          if (Math.hypot(sh.x - rp.x, sh.y - rp.y) < rp.r + sh.r) {
            rp.hp -= sh.dmg;
            hit = true;
            if (rp.hp <= 0) {
              s.score += 220; s.cash += 90;
              spawnParticles(s, rp.x, rp.y, 0, 0, rp.palette[0], 18, 3.8, 0.5);
              gb.thrownPlanets.splice(pi, 1);
            }
            break;
          }
        }
      }
      if (hit || sh.life <= 0) gb.playerShots.splice(i, 1);
    }

    // Enemy bolts
    for (let i = gb.enemyBolts.length - 1; i >= 0; i--) {
      const eb = gb.enemyBolts[i];
      eb.x += eb.vx * dt; eb.y += eb.vy * dt; eb.life -= dt;
      if (p.invuln <= 0 && Math.hypot(eb.x - p.x, eb.y - p.y) < eb.r + p.radius) {
        const dmg = (s.upgrades && s.upgrades.heatShield) ? 6 : 11;
        s.hull = Math.max(0, s.hull - dmg);
        p.invuln = 0.45;
        audio.playPenaltyBuzz();
        gb.enemyBolts.splice(i, 1);
        if (s.hull <= 0) {
          triggerGameOver('Tu nave cayó bajo el fuego cósmico del Emperador Xeno.');
          return;
        }
        continue;
      }
      if (eb.life <= 0) gb.enemyBolts.splice(i, 1);
    }

    // Check Ultra Boss Defeat -> Start Galaxy Explosion & Black Hole Suction Cutscene!
    if (boss.hp <= 0 && !gb.defeatSeq.active) {
      boss.hp = 0;
      gb.defeatSeq.active = true;
      gb.defeatSeq.t = 0;
      gb.thrownPlanets = [];
      gb.enemyBolts = [];
      setBanner(s, '💥 ¡EMPERADOR DERROTADO! ¡LA GALAXIA XENO ESTÁ EXPLOTANDO!', 'red', 8);
    }

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) s.particles.splice(i, 1);
    }
    for (let i = s.popups.length - 1; i >= 0; i--) {
      const pp = s.popups[i];
      pp.y -= 28 * dt; pp.life -= dt;
      if (pp.life <= 0) s.popups.splice(i, 1);
    }

    // Camera frames both player & Xeno Galaxy + Boss
    const tx = clamp(p.x * 0.55 + boss.x * 0.45, 580, GB_W - 580);
    const ty = clamp(p.y * 0.5 + GB_H * 0.25, 420, GB_H - 420);
    s.camera.x += (tx - s.camera.x) * Math.min(1, dt * 3.5);
    s.camera.y += (ty - s.camera.y) * Math.min(1, dt * 3.5);
    s.camera.zoom += (0.64 - s.camera.zoom) * Math.min(1, dt * 2.5);
  }

  function drawMiniGalaxy(ctx, x, y, r, rot, c1, c2) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, c1); g.addColorStop(0.7, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawRandomPlanet(ctx, rp) {
    ctx.save(); ctx.translate(rp.x, rp.y);
    if (rp.hasRing) {
      ctx.strokeStyle = rp.palette[3]; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, rp.r * 1.55, rp.r * 0.42, -0.3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rp.r, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createRadialGradient(-rp.r * 0.3, -rp.r * 0.3, 2, 0, 0, rp.r);
    g.addColorStop(0, rp.palette[0]); g.addColorStop(0.55, rp.palette[1]); g.addColorStop(1, rp.palette[2]);
    ctx.fillStyle = g; ctx.fillRect(-rp.r, -rp.r, rp.r * 2, rp.r * 2);

    ctx.rotate(rp.rot);
    if (rp.style === 'BANDS') {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(-rp.r, -rp.r * 0.45, rp.r * 2, rp.r * 0.22);
      ctx.fillRect(-rp.r, rp.r * 0.12, rp.r * 2, rp.r * 0.2);
    } else if (rp.style === 'MAGMA') {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-rp.r * 0.7, -rp.r * 0.2); ctx.lineTo(0, rp.r * 0.1); ctx.lineTo(rp.r * 0.6, -rp.r * 0.35); ctx.stroke();
    } else if (rp.style === 'CRYSTAL') {
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.beginPath(); ctx.moveTo(-rp.r * 0.4, 0); ctx.lineTo(0, -rp.r * 0.7); ctx.lineTo(rp.r * 0.35, 0); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath(); ctx.arc(-rp.r * 0.3, -rp.r * 0.2, rp.r * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(rp.r * 0.25, rp.r * 0.25, rp.r * 0.16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = rp.deflected ? '#10e890' : rp.palette[3];
    ctx.lineWidth = rp.deflected ? 3 : 1.6;
    ctx.beginPath(); ctx.arc(0, 0, rp.r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawGalaxyBoss(ctx, viewW, viewH, s) {
    const gb = s.galaxyBoss;
    if (!gb) return;
    ctx.fillStyle = '#02020a';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(viewW / 2 + (Math.random() - 0.5) * s.shake, viewH / 2 + (Math.random() - 0.5) * s.shake);
    ctx.scale(s.camera.zoom, s.camera.zoom);
    ctx.translate(-s.camera.x, -s.camera.y);

    // Background distant galaxies + Collision Pair!
    for (const bg of gb.bgGalaxies) drawMiniGalaxy(ctx, bg.x, bg.y, bg.r, bg.rot, bg.c1, bg.c2);

    const col = gb.collisionEvent;
    if (col.active) {
      const k = clamp(col.t / 2.2, 0, 1);
      const sep = (1 - k) * 210;
      drawMiniGalaxy(ctx, col.x - sep, col.y - sep * 0.25, 110, col.t * 1.4, '#38bdf8', '#7e22ce');
      drawMiniGalaxy(ctx, col.x + sep, col.y + sep * 0.25, 110, -col.t * 1.4, '#fb923c', '#f43f5e');
      if (col.t >= 2.2) {
        const boomA = clamp(1 - (col.t - 2.2) / 1.6, 0, 1);
        const cg = ctx.createRadialGradient(col.x, col.y, 10, col.x, col.y, 260);
        cg.addColorStop(0, `rgba(255,255,255,${boomA})`);
        cg.addColorStop(0.5, `rgba(232,121,249,${boomA * 0.7})`);
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(col.x, col.y, 260, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Giant Swirling Xeno Galaxy Backdrop!
    const gx = gb.xenoCenter.x, gy = gb.xenoCenter.y;
    if (!gb.defeatSeq.exploded) {
      const coreG = ctx.createRadialGradient(gx, gy, 18, gx, gy, 480);
      coreG.addColorStop(0, '#fff1f2'); coreG.addColorStop(0.25, 'rgba(244,63,94,0.65)');
      coreG.addColorStop(0.6, 'rgba(126,34,206,0.28)'); coreG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coreG; ctx.beginPath(); ctx.arc(gx, gy, 480, 0, Math.PI * 2); ctx.fill();
    }
    for (const st of gb.xenoStars) {
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(gx + Math.cos(st.ang) * st.dist, gy + Math.sin(st.ang) * st.dist * 0.62, st.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const sw of gb.shockwaves) {
      ctx.strokeStyle = sw.color; ctx.globalAlpha = sw.alpha; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Thrown Random Procedural Planets
    for (const rp of gb.thrownPlanets) drawRandomPlanet(ctx, rp);

    // Ultra Boss Emperor
    const boss = gb.boss;
    if (!gb.defeatSeq.exploded) {
      ctx.save(); ctx.translate(boss.x, boss.y);
      ctx.rotate(s.time * 0.7);
      ctx.strokeStyle = boss.phase === 3 ? '#fde047' : '#f43f5e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * boss.r, py = Math.sin(a) * boss.r;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fillStyle = '#2e062c'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(0, 0, 28 + Math.sin(s.time * 8) * 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Defeat Return Black Hole pulling the player home!
    if (gb.defeatSeq.active && gb.defeatSeq.t / gb.defeatSeq.duration > 0.36) {
      const bhX = GB_W * 0.55, bhY = GB_H * 0.5;
      const pulse = 1 + Math.sin(s.time * 8) * 0.1;
      const hg = ctx.createRadialGradient(bhX, bhY, 12, bhX, bhY, 170 * pulse);
      hg.addColorStop(0, '#000000'); hg.addColorStop(0.5, '#f97316'); hg.addColorStop(1, 'rgba(168,85,247,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(bhX, bhY, 170 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(bhX, bhY, 58, 0, Math.PI * 2); ctx.fill();
    }

    // Projectiles & Player Ship
    ctx.fillStyle = '#00f0ff';
    for (const sh of gb.playerShots) {
      ctx.beginPath(); ctx.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fb7185';
    for (const eb of gb.enemyBolts) {
      ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save(); ctx.translate(s.player.x, s.player.y); ctx.rotate(s.player.angle);
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-14, -14); ctx.lineTo(-8, 0); ctx.lineTo(-14, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    if (global.ORBITAL_V12_SYS) global.ORBITAL_V12_SYS.drawV12InvasionExtras(ctx, s);

    for (const pt of s.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = '800 13px ui-monospace, monospace';
    ctx.textAlign = 'center';
    for (const pp of s.popups) {
      ctx.globalAlpha = Math.min(1, pp.life / (pp.maxLife * 0.4));
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Boss HP Bar at top center
    if (!gb.defeatSeq.active) {
      const bw = Math.min(460, viewW * 0.62);
      const bx = (viewW - bw) * 0.5;
      const by = 68;
      ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(bx, by, bw, 12);
      ctx.fillStyle = boss.phase === 3 ? '#fde047' : '#f43f5e';
      ctx.fillRect(bx, by, bw * clamp(boss.hp / boss.maxHp, 0, 1), 12);
      ctx.strokeStyle = '#fda4af'; ctx.strokeRect(bx, by, bw, 12);
      ctx.font = '900 10px ui-monospace, monospace'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
      ctx.fillText(`EMPERADOR DEL NEXO XENO (FASE ${boss.phase}) • ${Math.max(0, Math.round(boss.hp))} HP`, viewW * 0.5, by - 4);
    }
  }

  global.ORBITAL_V13 = {
    MARS_MODULES,
    initV13SimFields,
    enterMarsTerraforming,
    deliverMarsScrap,
    updateMarsTerraforming,
    drawMarsTerraforming,
    enterGalaxyBoss,
    fireGalaxyBossShot,
    updateGalaxyBoss,
    drawGalaxyBoss
  };
})(window);
