/* =========================================================================
   ORBITAL INTERCEPTOR v1.2.0 — HANGAR, STAR CHART BLUEPRINT, ACTIVE SKILLS,
   TIME DILATION, SOLAR INVASION & CHAIN-REACTION STAR DESTRUCTION
   ========================================================================= */
(function (global) {
  'use strict';

  const UPGRADE_DEFS = [
    {
      id: 'blueprint',
      title: '🗺️ Plano Estelar (Sistema Solar)',
      cost: 600,
      desc: 'Desbloquea el mapa cenital interactivo del Sistema Solar, investigación planetaria, visita a la Tierra y salto años-luz hacia Xeno-Prime.'
    },
    {
      id: 'thrusters',
      title: '🚀 Propulsores Hiper-Lumínicos',
      cost: 450,
      desc: 'Aumenta +42% la velocidad de empuje, agilidad orbital y respuesta del freno magnético.'
    },
    {
      id: 'dualClaw',
      title: '🦾 Garra Dyson Doble',
      cost: 550,
      desc: 'Mayor alcance magnético para asteroides y permite lanzar triple lluvia de meteoritos en invasiones.'
    },
    {
      id: 'heatShield',
      title: '🛡️ Escudo Térmico Quántico',
      cost: 500,
      desc: 'Reduce el daño por colisión y fuego enemigo en 45% y protege durante la reentrada planetaria.'
    },
    {
      id: 'autoDefense',
      title: '🗼 Autodefensa Orbital (Estación)',
      cost: 750,
      desc: 'Equipa torretas láser autónomas en la Estación Espacial que apuntan y destruyen asteroides entrantes y troyanos.'
    },
    {
      id: 'mecha',
      title: '🤖 Modo Mecha-Coloso (HUD)',
      cost: 850,
      desc: 'Habilidad activable: transforma tu nave en un Mecha gigante con espada de plasma y barrido solar.'
    },
    {
      id: 'drone',
      title: '🛸 Dron Aliado Autónomo (HUD)',
      cost: 700,
      desc: 'Habilidad activable: despliega un dron compañero que recolecta chatarra, da combustible y dispara a enemigos.'
    },
    {
      id: 'miniHole',
      title: '🕳️ Agujero Negro Portátil (HUD)',
      cost: 950,
      desc: 'Habilidad activable: dispara una singularidad en miniatura que succiona y tritura invasores y proyectiles.'
    },
    {
      id: 'supernova',
      title: '💥 Sobrecarga Supernova (HUD)',
      cost: 1100,
      desc: 'Habilidad activable: libera una onda expansiva dorada de 700px que limpia amenazas y recarga +30% combustible.'
    }
  ];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function initV12SimFields(s, mode) {
    const isSandbox = mode === 'SANDBOX';
    s.gameMode = isSandbox ? 'SANDBOX' : 'FIDELITY';
    s.blueprintUnlocked = isSandbox;
    s.trojansEradicated = false;
    s.timeDilation = 1.0;
    s.bhFedCount = 0;

    s.upgrades = {
      blueprint: isSandbox,
      thrusters: isSandbox,
      dualClaw: isSandbox,
      heatShield: isSandbox,
      autoDefense: isSandbox,
      mecha: isSandbox,
      drone: isSandbox,
      miniHole: isSandbox,
      supernova: isSandbox
    };

    s.planetCatalog = global.ORBITAL_V12
      ? global.ORBITAL_V12.createPlanetCatalogState(isSandbox)
      : {};

    s.abilities = {
      mecha: { active: 0, maxActive: 10, cd: 0, maxCd: 16, swingTimer: 0, slashAngle: 0 },
      drone: { active: 0, maxActive: 22, cd: 0, maxCd: 24, x: s.player.x + 60, y: s.player.y - 40, fireCd: 0 },
      miniHole: { cd: 0, maxCd: 12 },
      supernova: { cd: 0, maxCd: 18 }
    };

    s.portableHoles = [];
    s.solarRaiders = [];
    s.solarInvasionTimer = 16;
    s.solarWaveCount = 0;
    s.stationDefense = { cd: 0.35, aimAngle: -0.5, shots: [], lockPos: null };
    s.starDestroySeq = { active: false, t: 0, duration: 7.5, boomed: false };
    if (global.ORBITAL_V13) {
      global.ORBITAL_V13.initV13SimFields(s, mode);
    }
  }

  function activateMecha(s, audio, spawnParticles, addPopup) {
    if (!s || !s.upgrades.mecha) return false;
    const ab = s.abilities.mecha;
    if (ab.active > 0 || ab.cd > 0) return false;
    ab.active = ab.maxActive;
    ab.cd = ab.maxCd;
    ab.swingTimer = 0.55;
    ab.slashAngle = s.player.angle;
    s.shake = 12;
    s.flashColor = '#00f0ff';
    s.flashAlpha = 0.28;
    audio.playWhiteHoleBurst();
    spawnParticles(s, s.player.x, s.player.y, 0, 0, '#00f0ff', 28, 4.2, 0.55);
    addPopup(s, s.player.x, s.player.y - 52, '🤖 ¡MODO MECHA-COLOSO ACTIVADO!', '#00f0ff');
    return true;
  }

  function activateAllyDrone(s, audio, spawnParticles, addPopup) {
    if (!s || !s.upgrades.drone) return false;
    const ab = s.abilities.drone;
    if (ab.active > 0 || ab.cd > 0) return false;
    ab.active = ab.maxActive;
    ab.cd = ab.maxCd;
    ab.x = s.player.x + Math.cos(s.player.angle + 1.4) * 58;
    ab.y = s.player.y + Math.sin(s.player.angle + 1.4) * 58;
    ab.fireCd = 0.2;
    audio.playEarthChime();
    spawnParticles(s, ab.x, ab.y, 0, 0, '#10e890', 18, 3.4, 0.45);
    addPopup(s, s.player.x, s.player.y - 46, '🛸 ¡DRON ALIADO DESPLEGADO!', '#10e890');
    return true;
  }

  function firePortableHole(s, audio, spawnParticles, addPopup) {
    if (!s || !s.upgrades.miniHole) return false;
    const ab = s.abilities.miniHole;
    if (ab.cd > 0) return false;
    ab.cd = ab.maxCd;
    const ang = s.player.angle;
    s.portableHoles.push({
      x: s.player.x + Math.cos(ang) * 44,
      y: s.player.y + Math.sin(ang) * 44,
      vx: Math.cos(ang) * 240,
      vy: Math.sin(ang) * 240,
      r: 22,
      pullR: 320,
      life: 4.8,
      maxLife: 4.8,
      spin: 0
    });
    audio.playBlackHoleWarp();
    spawnParticles(s, s.player.x + Math.cos(ang) * 32, s.player.y + Math.sin(ang) * 32, 0, 0, '#c084fc', 16, 3.2, 0.45);
    addPopup(s, s.player.x, s.player.y - 44, '🕳️ ¡AGUJERO NEGRO PORTÁTIL!', '#e879f9');
    return true;
  }

  function triggerSupernovaSurge(s, audio, spawnParticles, addPopup, setBanner, freeTrigger = false) {
    if (!s) return false;
    const ab = s.abilities.supernova;
    if (!freeTrigger && (!s.upgrades.supernova || ab.cd > 0)) return false;
    if (!freeTrigger) ab.cd = ab.maxCd;

    s.fuel = Math.min(100, s.fuel + 30);
    s.hull = Math.min(100, s.hull + 10);
    s.shake = 22;
    s.flashColor = '#fde047';
    s.flashAlpha = 0.52;
    audio.playMassDriverBoom();
    spawnParticles(s, s.player.x, s.player.y, 0, 0, '#fde047', 44, 5.2, 0.85);
    addPopup(s, s.player.x, s.player.y - 56, '💥 ¡SOBRECARGA SUPERNOVA!', '#fde047');

    // Damage / vaporize orbital raiders & asteroids in blast radius
    if (s.worldPhase === 'ORBITAL') {
      for (let i = s.solarRaiders.length - 1; i >= 0; i--) {
        const rd = s.solarRaiders[i];
        if (Math.hypot(rd.x - s.player.x, rd.y - s.player.y) < 760) {
          rd.hp -= rd.isTitan ? 130 : 200;
          spawnParticles(s, rd.x, rd.y, 0, 0, '#fb7185', 22, 4, 0.6);
          if (rd.hp <= 0) {
            const pts = rd.isTitan ? 1500 : 350;
            s.score += pts;
            s.cash += rd.isTitan ? 800 : 180;
            addPopup(s, rd.x, rd.y - 24, `${rd.isTitan ? 'TITÁN' : 'INVASOR'} VAPORIZADO +$${rd.isTitan ? 800 : 180}`, '#10e890');
            s.solarRaiders.splice(i, 1);
          }
        }
      }
      for (let i = s.asteroids.length - 1; i >= 0; i--) {
        const a = s.asteroids[i];
        if (!a.docked && a.isTrojan && Math.hypot(a.x - s.player.x, a.y - s.player.y) < 620) {
          s.score += 500;
          s.cash += 300;
          s.trojansVaporized++;
          spawnParticles(s, a.x, a.y, 0, 0, '#fde047', 26, 4.2, 0.65);
          addPopup(s, a.x, a.y - 24, 'TROYANO DESINTEGRADO +$300', '#fde047');
          s.asteroids.splice(i, 1);
        }
      }
    } else if (s.worldPhase === 'PLANET_INVASION' && s.invasion) {
      const inv = s.invasion;
      inv.enemyShots = [];
      for (let i = inv.enemies.length - 1; i >= 0; i--) {
        const en = inv.enemies[i];
        if (Math.hypot(en.x - s.player.x, en.y - s.player.y) < 780) {
          if (en.shield > 0) {
            en.shield = Math.max(0, en.shield - 1);
            en.shieldFlash = 1.0;
            addPopup(s, en.x, en.y - en.r - 24, '🛡️ ESCUDO DAÑADO POR SUPERNOVA!', '#fde047');
          } else {
            en.hp -= 115;
            spawnParticles(s, en.x, en.y, 0, 0, '#fde047', 24, 4, 0.6);
            if (en.hp <= 0) {
              inv.enemiesDefeated++;
              s.score += en.kind === 'DREADNOUGHT' ? 2200 : 320;
              s.cash += en.kind === 'DREADNOUGHT' ? 1200 : 180;
              inv.enemies.splice(i, 1);
            }
          }
        }
      }
    } else if (s.worldPhase === 'GALAXY_BOSS' && s.galaxyBoss) {
      const gb = s.galaxyBoss;
      gb.enemyBolts = [];
      for (let i = gb.thrownPlanets.length - 1; i >= 0; i--) {
        const rp = gb.thrownPlanets[i];
        if (Math.hypot(rp.x - s.player.x, rp.y - s.player.y) < 820) {
          spawnParticles(s, rp.x, rp.y, 0, 0, '#fde047', 22, 4, 0.5);
          gb.thrownPlanets.splice(i, 1);
        }
      }
      if (!gb.defeatSeq.active && Math.hypot(gb.boss.x - s.player.x, gb.boss.y - s.player.y) < 920) {
        gb.boss.hp -= 260;
        addPopup(s, gb.boss.x, gb.boss.y - gb.boss.r - 20, '💥 SUPERNOVA -260!', '#fde047');
      }
    }
    if (setBanner) setBanner(s, '💥 ONDA SUPERNOVA LIBERADA (+30% FUEL)', 'warn', 2.4);
    return true;
  }

  function spawnSolarRaiderWave(s, isTitanWave, addPopup, setBanner, audio) {
    if (s.trojansEradicated) return;
    const portalX = clamp(s.blackHole.x - 420 + (Math.random() - 0.5) * 420, 1750, 3550);
    const portalY = clamp(240 + Math.random() * 520, 160, 880);
    const count = isTitanWave ? 2 : (2 + Math.min(3, Math.floor(s.tier / 2)));

    for (let i = 0; i < count; i++) {
      s.solarRaiders.push({
        id: 'sr_' + Math.random().toString(36).slice(2, 7),
        isTitan: false,
        x: portalX + (Math.random() - 0.5) * 140,
        y: portalY + (Math.random() - 0.5) * 110,
        vx: -80,
        vy: 60,
        r: 20,
        hp: 55,
        maxHp: 55,
        shootCd: 1.5 + i * 0.4,
        pulse: Math.random() * 6
      });
    }

    if (isTitanWave) {
      s.solarRaiders.push({
        id: 'titan_' + Date.now(),
        isTitan: true,
        x: portalX,
        y: portalY,
        vx: -45,
        vy: 45,
        r: 44,
        hp: 260,
        maxHp: 260,
        shootCd: 1.8,
        pulse: 0
      });
      setBanner(s, '👾 ¡ALERTA: TITÁN DIMENSIONAL DE XENO-PRIME INVADE EL SISTEMA SOLAR!', 'red', 4.5);
      addPopup(s, portalX, portalY - 50, '🌀 ¡GRIETAS XENO-PRIME ABIERTAS!', '#f43f5e');
    } else {
      setBanner(s, '👾 ¡INVASORES XENO-PRIME DETECTADOS CERCA DEL SOL!', 'warn', 3.4);
      addPopup(s, portalX, portalY - 38, '👾 ¡RAIDER XENO-PRIME!', '#e879f9');
    }
    audio.playRadarPing(true);
  }

  function updateCooldowns(s, dt) {
    const abs = s.abilities;
    if (s.adminInfiniteMecha) {
      if (s.upgrades) s.upgrades.mecha = true;
      abs.mecha.cd = 0;
      abs.mecha.active = 99;
      abs.mecha.swingTimer -= dt;
      abs.mecha.slashAngle = s.player.angle;
    } else {
      if (abs.mecha.cd > 0) abs.mecha.cd = Math.max(0, abs.mecha.cd - dt);
      if (abs.mecha.active > 0) {
        abs.mecha.active = Math.max(0, abs.mecha.active - dt);
        abs.mecha.swingTimer -= dt;
        abs.mecha.slashAngle = s.player.angle;
      }
    }
    if (abs.drone.cd > 0) abs.drone.cd = Math.max(0, abs.drone.cd - dt);
    if (abs.drone.active > 0) abs.drone.active = Math.max(0, abs.drone.active - dt);
    if (abs.miniHole.cd > 0) abs.miniHole.cd = Math.max(0, abs.miniHole.cd - dt);
    if (abs.supernova.cd > 0) abs.supernova.cd = Math.max(0, abs.supernova.cd - dt);
  }

  function updatePortableHoles(s, dt, audio, spawnParticles, addPopup) {
    for (let i = s.portableHoles.length - 1; i >= 0; i--) {
      const h = s.portableHoles[i];
      h.life -= dt;
      h.spin += dt * 7;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vx *= Math.pow(0.45, dt);
      h.vy *= Math.pow(0.45, dt);

      if (s.worldPhase === 'ORBITAL') {
        for (let ri = s.solarRaiders.length - 1; ri >= 0; ri--) {
          const rd = s.solarRaiders[ri];
          const dx = h.x - rd.x;
          const dy = h.y - rd.y;
          const d = Math.hypot(dx, dy);
          if (d < h.pullR && d > 1) {
            rd.vx += (dx / d) * 620 * dt;
            rd.vy += (dy / d) * 620 * dt;
          }
          if (d < h.r + rd.r) {
            rd.hp -= 120 * dt;
            if (rd.hp <= 0) {
              const pts = rd.isTitan ? 1600 : 350;
              s.score += pts;
              s.cash += rd.isTitan ? 850 : 200;
              audio.playMassDriverBoom();
              spawnParticles(s, rd.x, rd.y, 0, 0, '#c084fc', 24, 4, 0.6);
              addPopup(s, rd.x, rd.y - 20, `TRITURADO POR SINGULARIDAD +$${rd.isTitan ? 850 : 200}`, '#e879f9');
              s.solarRaiders.splice(ri, 1);
            }
          }
        }
        for (let ai = s.asteroids.length - 1; ai >= 0; ai--) {
          const a = s.asteroids[ai];
          if (a.docked || a.captured) continue;
          const dx = h.x - a.x;
          const dy = h.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d < h.pullR && d > 1) {
            a.vx += (dx / d) * (420 / a.mass) * dt;
            a.vy += (dy / d) * (420 / a.mass) * dt;
          }
          if (d < h.r + a.radius * 0.6 && a.isTrojan && !a.isBoss) {
            s.score += 550;
            s.cash += 320;
            s.trojansVaporized++;
            spawnParticles(s, a.x, a.y, 0, 0, '#e879f9', 24, 4, 0.55);
            addPopup(s, a.x, a.y - 20, 'TROYANO ABSORBIDO +$320', '#e879f9');
            s.asteroids.splice(ai, 1);
          }
        }
      } else if (s.worldPhase === 'PLANET_INVASION' && s.invasion) {
        const inv = s.invasion;
        for (let si = inv.enemyShots.length - 1; si >= 0; si--) {
          if (Math.hypot(inv.enemyShots[si].x - h.x, inv.enemyShots[si].y - h.y) < h.pullR * 0.7) {
            inv.enemyShots.splice(si, 1);
          }
        }
        for (let ei = inv.enemies.length - 1; ei >= 0; ei--) {
          const en = inv.enemies[ei];
          const dx = h.x - en.x;
          const dy = h.y - en.y;
          const d = Math.hypot(dx, dy);
          if (d < h.pullR) {
            if (en.kind === 'DRONE' && d > 1) {
              en.x += (dx / d) * 190 * dt;
              en.y += (dy / d) * 190 * dt;
            }
            if (d < h.r + en.r + 18) {
              if (en.shield > 0) {
                en.shield = Math.max(0, en.shield - 1);
                en.shieldFlash = 1.0;
                h.life = 0;
                addPopup(s, en.x, en.y - en.r - 22, '🛡️ ESCUDO ROTO POR AGUJERO PORTÁTIL!', '#e879f9');
              } else {
                en.hp -= 95 * dt;
                if (en.hp <= 0) {
                  inv.enemiesDefeated++;
                  s.score += en.kind === 'DREADNOUGHT' ? 2200 : 300;
                  s.cash += en.kind === 'DREADNOUGHT' ? 1200 : 180;
                  spawnParticles(s, en.x, en.y, 0, 0, '#e879f9', 26, 4, 0.65);
                  inv.enemies.splice(ei, 1);
                }
              }
            }
          }
        }
      }

      if (h.life <= 0) {
        spawnParticles(s, h.x, h.y, 0, 0, '#c084fc', 14, 3, 0.4);
        s.portableHoles.splice(i, 1);
      }
    }
  }

  function updateTimeDilationAndExtras(s, dt, hooks) {
    const { audio, spawnParticles, addPopup, setBanner, computeTidalState, STATION_POS, EARTH_POS, triggerGameOver, advanceTierProgress } = hooks;
    updateCooldowns(s, dt);

    // 1. Gravitational Time Dilation near Giant Black Hole!
    const distBH = Math.hypot(s.player.x - s.blackHole.x, s.player.y - s.blackHole.y);
    if (distBH < s.blackHole.pullR) {
      const ratio = clamp((s.blackHole.pullR - distBH) / (s.blackHole.pullR - s.blackHole.horizonR), 0, 1);
      s.timeDilation = 1.0 + Math.pow(ratio, 1.55) * 7.5; // up to 8.5x cosmic acceleration!
    } else {
      s.timeDilation = 1.0;
    }

    // Smooth external time multiplier (planets, asteroids & outer clock speed up dramatically!)
    const extDt = Math.min(0.085, dt * s.timeDilation);

    // 2. Mecha-Coloso Sweeping Plasma Sword!
    const mecha = s.abilities.mecha;
    if (mecha.active > 0) {
      if (mecha.swingTimer <= 0) {
        mecha.swingTimer = 0.62;
        audio.playPlasmaShot(true);
        spawnParticles(s, s.player.x + Math.cos(s.player.angle) * 58, s.player.y + Math.sin(s.player.angle) * 58, 0, 0, '#38bdf8', 10, 3.4, 0.3);

        // Hit raiders in 155px cleave arc
        for (let i = s.solarRaiders.length - 1; i >= 0; i--) {
          const rd = s.solarRaiders[i];
          if (Math.hypot(rd.x - s.player.x, rd.y - s.player.y) < 155 + rd.r) {
            rd.hp -= 75;
            spawnParticles(s, rd.x, rd.y, 0, 0, '#00f0ff', 16, 3.6, 0.45);
            if (rd.hp <= 0) {
              s.score += rd.isTitan ? 1500 : 320;
              s.cash += rd.isTitan ? 800 : 190;
              addPopup(s, rd.x, rd.y - 24, `⚔️ MECHA CORTE +$${rd.isTitan ? 800 : 190}`, '#00f0ff');
              s.solarRaiders.splice(i, 1);
            }
          }
        }
        // Vaporize Trojan asteroids on blade sweep!
        for (let i = s.asteroids.length - 1; i >= 0; i--) {
          const a = s.asteroids[i];
          if (!a.docked && a.isTrojan && Math.hypot(a.x - s.player.x, a.y - s.player.y) < 145 + a.radius) {
            s.score += 450;
            s.cash += 260;
            s.trojansVaporized++;
            spawnParticles(s, a.x, a.y, 0, 0, '#00f0ff', 22, 4, 0.55);
            addPopup(s, a.x, a.y - 20, '⚔️ ESPADA MECHA! +$260', '#00f0ff');
            s.asteroids.splice(i, 1);
          }
        }
      }
    }

    // 3. Autonomous Ally Drone in Orbital Mode!
    const dr = s.abilities.drone;
    if (dr.active > 0) {
      const targetX = s.player.x + Math.cos(s.time * 2.3) * 74;
      const targetY = s.player.y + Math.sin(s.time * 2.3) * 74;
      dr.x += (targetX - dr.x) * Math.min(1, dt * 5.2);
      dr.y += (targetY - dr.y) * Math.min(1, dt * 5.2);
      dr.fireCd -= dt;

      // Auto collect nearby scrap debris
      for (let i = s.debris.length - 1; i >= 0; i--) {
        const deb = s.debris[i];
        const d = Math.hypot(deb.x - dr.x, deb.y - dr.y);
        if (d < 190) {
          deb.x += ((dr.x - deb.x) / (d || 1)) * 340 * dt;
          deb.y += ((dr.y - deb.y) / (d || 1)) * 340 * dt;
          if (d < 26) {
            s.fuel = Math.min(100, s.fuel + deb.fuelValue);
            s.cash += 30;
            s.score += 45;
            s.scrapCargo = (s.scrapCargo || 0) + 1;
            audio.playHarvestBlip();
            s.debris.splice(i, 1);
          }
        }
      }

      // Shoot nearest Solar Raider
      if (dr.fireCd <= 0 && s.solarRaiders.length > 0) {
        let best = null, bestD = 520;
        for (const rd of s.solarRaiders) {
          const d = Math.hypot(rd.x - dr.x, rd.y - dr.y);
          if (d < bestD) { bestD = d; best = rd; }
        }
        if (best) {
          dr.fireCd = 0.42;
          best.hp -= 24;
          audio.playPlasmaShot(false);
          s.beams.push({ x1: dr.x, y1: dr.y, x2: best.x, y2: best.y, life: 0.14, maxLife: 0.14, hitsSun: false });
          spawnParticles(s, best.x, best.y, 0, 0, '#10e890', 8, 2.8, 0.3);
          if (best.hp <= 0) {
            s.score += best.isTitan ? 1500 : 300;
            s.cash += best.isTitan ? 800 : 170;
            addPopup(s, best.x, best.y - 22, `🛸 DRON ELIMINÓ INVASOR +$${best.isTitan ? 800 : 170}`, '#10e890');
            s.solarRaiders = s.solarRaiders.filter(x => x.id !== best.id);
          }
        }
      }
    }

    // 4. Portable Black Holes
    updatePortableHoles(s, dt, audio, spawnParticles, addPopup);

    // 5. Xeno-Prime Solar System Invasion Waves!
    if (!s.trojansEradicated) {
      s.solarInvasionTimer -= dt;
      if (s.solarInvasionTimer <= 0 && s.station.mode !== 'MASS_DRIVER_AIM') {
        s.solarWaveCount++;
        const isTitanWave = s.solarWaveCount % 2 === 0;
        spawnSolarRaiderWave(s, isTitanWave, addPopup, setBanner, audio);
        s.solarInvasionTimer = Math.max(19, 30 - s.tier * 1.4);
      }
    }

    for (let i = s.solarRaiders.length - 1; i >= 0; i--) {
      const rd = s.solarRaiders[i];
      rd.pulse += dt * 4;
      const target = rd.isTitan ? { x: STATION_POS.x, y: STATION_POS.y } : s.player;
      const dx = target.x - rd.x;
      const dy = target.y - rd.y;
      const d = Math.hypot(dx, dy) || 1;
      const maxSpd = rd.isTitan ? 95 : 175;
      rd.vx += ((dx / d) * maxSpd - rd.vx) * Math.min(1, extDt * 1.6);
      rd.vy += ((dy / d) * maxSpd - rd.vy) * Math.min(1, extDt * 1.6);

      // Black Hole swallows raiders!
      const bhTidal = computeTidalState(rd.x, rd.y, s.blackHole);
      if (bhTidal.active) {
        rd.vx += bhTidal.ax * 0.75 * extDt;
        rd.vy += bhTidal.ay * 0.75 * extDt;
        if (bhTidal.dist < s.blackHole.horizonR + rd.r * 0.5) {
          s.bhFedCount++;
          s.score += rd.isTitan ? 1800 : 420;
          s.cash += rd.isTitan ? 900 : 250;
          spawnParticles(s, rd.x, rd.y, 0, 0, '#fb923c', 28, 4.5, 0.7);
          addPopup(s, s.blackHole.x - 40, s.blackHole.y + 70, `🕳️ ¡INVASOR TRAGADO! +$${rd.isTitan ? 900 : 250}`, '#fb923c');
          if (s.bhFedCount >= 3) {
            s.bhFedCount = 0;
            triggerSupernovaSurge(s, audio, spawnParticles, addPopup, setBanner, true);
          }
          s.solarRaiders.splice(i, 1);
          continue;
        }
      }

      rd.x += rd.vx * extDt;
      rd.y += rd.vy * extDt;

      // Player ramming / Asteroid impact destroys raiders
      const dP = Math.hypot(rd.x - s.player.x, rd.y - s.player.y);
      const speedP = Math.hypot(s.player.vx, s.player.vy);
      if (dP < rd.r + s.player.radius + 4 && (speedP > 210 || s.abilities.mecha.active > 0)) {
        rd.hp -= s.abilities.mecha.active > 0 ? 110 : 48;
        audio.playMassDriverBoom();
        spawnParticles(s, rd.x, rd.y, 0, 0, '#38bdf8', 18, 3.6, 0.45);
        if (rd.hp <= 0) {
          s.score += rd.isTitan ? 1500 : 320;
          s.cash += rd.isTitan ? 800 : 190;
          addPopup(s, rd.x, rd.y - 24, `💥 EMBESTIDA! +$${rd.isTitan ? 800 : 190}`, '#38bdf8');
          s.solarRaiders.splice(i, 1);
          continue;
        }
      }

      // Station hull attack if raider hits Station
      const dSt = Math.hypot(rd.x - STATION_POS.x, rd.y - STATION_POS.y);
      if (dSt < 74 + rd.r) {
        const rawDmg = rd.isTitan ? 24 : 12;
        const dmg = s.upgrades.heatShield ? Math.round(rawDmg * 0.55) : rawDmg;
        s.hull = Math.max(0, s.hull - dmg);
        s.shake = 14;
        audio.playPenaltyBuzz();
        spawnParticles(s, rd.x, rd.y, 0, 0, '#ff2a4b', 22, 4, 0.55);
        addPopup(s, STATION_POS.x, STATION_POS.y - 84, `¡IMPACTO INVASOR! -${dmg}% HULL`, '#ff2a4b');
        s.solarRaiders.splice(i, 1);
        if (s.hull <= 0) {
          triggerGameOver('La Estación Espacial fue destruida por la flota invasora de Xeno-Prime.');
          return extDt;
        }
        continue;
      }

      // Hit by Mass Driver projectiles or thrown asteroids
      let killed = false;
      for (const a of s.asteroids) {
        if (!a.docked && Math.hypot(a.vx, a.vy) > 170 && Math.hypot(a.x - rd.x, a.y - rd.y) < a.radius + rd.r) {
          rd.hp -= 140;
          killed = true;
          break;
        }
      }
      if (killed || rd.hp <= 0) {
        s.score += rd.isTitan ? 1500 : 340;
        s.cash += rd.isTitan ? 800 : 200;
        spawnParticles(s, rd.x, rd.y, 0, 0, '#fb7185', 22, 4, 0.55);
        addPopup(s, rd.x, rd.y - 20, `¡ASTEROIDE APLASTÓ INVASOR! +$${rd.isTitan ? 800 : 200}`, '#fde047');
        s.solarRaiders.splice(i, 1);
      }
    }

    // 6. Station Auto-Defense Laser Turrets against incoming Asteroids!
    if (s.upgrades && s.upgrades.autoDefense) {
      if (!s.stationDefense) s.stationDefense = { cd: 0.35, aimAngle: -0.5, shots: [], lockPos: null };
      const sd = s.stationDefense;
      sd.cd = Math.max(0, sd.cd - dt);

      let bestAst = null;
      let bestScore = Infinity;
      for (const a of s.asteroids) {
        if (a.docked || a.captured) continue;
        const dSt = Math.hypot(a.x - STATION_POS.x, a.y - STATION_POS.y);
        if (dSt > 880) continue;
        const threatWeight = a.isTrojan ? 0.68 : (a.isBoss ? 0.55 : 1.0);
        const sc = dSt * threatWeight;
        if (sc < bestScore) { bestScore = sc; bestAst = a; }
      }

      if (bestAst) {
        const targetAng = Math.atan2(bestAst.y - STATION_POS.y, bestAst.x - STATION_POS.x);
        let diff = targetAng - sd.aimAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        sd.aimAngle += diff * Math.min(1, dt * 8.5);
        sd.lockPos = { x: bestAst.x, y: bestAst.y };

        if (sd.cd <= 0 && s.station && s.station.mode !== 'MASS_DRIVER_AIM') {
          sd.cd = 0.56;
          const bayR = (s.station.bayRadius || 68) + 18;
          const perp = targetAng + Math.PI * 0.5;
          for (const side of [-1, 1]) {
            const mx = STATION_POS.x + Math.cos(perp) * 38 * side + Math.cos(targetAng) * bayR;
            const my = STATION_POS.y + Math.sin(perp) * 38 * side + Math.sin(targetAng) * bayR;
            const leadX = bestAst.x + bestAst.vx * 0.14;
            const leadY = bestAst.y + bestAst.vy * 0.14;
            const sAng = Math.atan2(leadY - my, leadX - mx);
            sd.shots.push({
              x: mx, y: my,
              vx: Math.cos(sAng) * 1120,
              vy: Math.sin(sAng) * 1120,
              dmg: 22,
              life: 0.95
            });
          }
          audio.playPlasmaShot(false);
        }
      } else {
        sd.lockPos = null;
      }

      for (let i = sd.shots.length - 1; i >= 0; i--) {
        const sh = sd.shots[i];
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.life -= dt;
        let hit = false;
        for (let ai = s.asteroids.length - 1; ai >= 0; ai--) {
          const a = s.asteroids[ai];
          if (a.docked) continue;
          if (Math.hypot(sh.x - a.x, sh.y - a.y) < a.radius + 8) {
            hit = true;
            if (a.defenseHp === undefined) a.defenseHp = a.isBoss ? 120 : (a.isTrojan ? 58 : 42);
            a.defenseHp -= sh.dmg;
            spawnParticles(s, sh.x, sh.y, 0, 0, '#22d3ee', 6, 2.8, 0.28);
            if (a.defenseHp <= 0) {
              if (s.player.grabbedId === a.id) s.player.grabbedId = null;
              const pts = a.isBoss ? 800 : (a.isTrojan ? 380 : 180);
              const money = a.isBoss ? 400 : (a.isTrojan ? 180 : 75);
              s.score += pts;
              s.cash += money;
              s.scrapCargo = (s.scrapCargo || 0) + 1;
              s.asteroidsHandled = (s.asteroidsHandled || 0) + 1;
              if (a.isTrojan) s.trojansVaporized = (s.trojansVaporized || 0) + 1;
              if (advanceTierProgress) advanceTierProgress();
              audio.playMassDriverBoom();
              spawnParticles(s, a.x, a.y, 0, 0, a.isTrojan ? '#ff2a4b' : '#22d3ee', 24, 4.2, 0.6);
              addPopup(s, a.x, a.y - a.radius - 14, `🗼 AUTODEFENSA! +$${money} • +1 📦`, '#22d3ee');
              s.asteroids.splice(ai, 1);
            }
            break;
          }
        }
        if (hit || sh.life <= 0) sd.shots.splice(i, 1);
      }
    }

    return extDt;
  }

  function updateV12InvasionExtras(s, dt, audio, spawnParticles, addPopup) {
    updateCooldowns(s, dt);
    updatePortableHoles(s, dt, audio, spawnParticles, addPopup);

    const inv = s.invasion;
    if (!inv) return;

    // Mecha Sword Slash in Invasion
    const mecha = s.abilities.mecha;
    if (mecha.active > 0 && mecha.swingTimer <= 0) {
      mecha.swingTimer = 0.52;
      audio.playPlasmaShot(true);
      for (let i = inv.enemies.length - 1; i >= 0; i--) {
        const en = inv.enemies[i];
        if (Math.hypot(en.x - s.player.x, en.y - s.player.y) < 175 + en.r) {
          if (en.shield > 0) {
            en.shield--;
            en.shieldFlash = 1.0;
            addPopup(s, en.x, en.y - en.r - 22, '⚔️ ¡ESPADA MECHA ROMPIÓ ESCUDO!', '#00f0ff');
          } else {
            en.hp -= 68;
            spawnParticles(s, en.x, en.y, 0, 0, '#00f0ff', 14, 3.5, 0.4);
            if (en.hp <= 0) {
              inv.enemiesDefeated++;
              s.score += en.kind === 'DREADNOUGHT' ? 2200 : 320;
              s.cash += en.kind === 'DREADNOUGHT' ? 1200 : 180;
              inv.enemies.splice(i, 1);
            }
          }
        }
      }
    }

    // Autonomous Ally Drone in Invasion
    const dr = s.abilities.drone;
    if (dr.active > 0) {
      const tx = s.player.x + Math.cos(s.time * 2.5) * 68;
      const ty = s.player.y + Math.sin(s.time * 2.5) * 68;
      dr.x += (tx - dr.x) * Math.min(1, dt * 6);
      dr.y += (ty - dr.y) * Math.min(1, dt * 6);
      dr.fireCd -= dt;
      if (dr.fireCd <= 0 && inv.enemies.length > 0 && inv.subPhase === 'COMBAT') {
        let best = null, bestD = 620;
        for (const en of inv.enemies) {
          const d = Math.hypot(en.x - dr.x, en.y - dr.y);
          if (d < bestD) { bestD = d; best = en; }
        }
        if (best) {
          dr.fireCd = 0.38;
          const a = Math.atan2(best.y - dr.y, best.x - dr.x);
          inv.playerShots.push({
            x: dr.x, y: dr.y,
            vx: Math.cos(a) * 840, vy: Math.sin(a) * 840,
            r: 5, dmg: 14, color: '#10e890', life: 1.2
          });
          audio.playPlasmaShot(false);
        }
      }
    }
  }

  function drawV12ExtrasShared(ctx, s) {
    // 1. Time Dilation Relativistic Ring around Player
    if (s.worldPhase === 'ORBITAL' && s.timeDilation > 1.18) {
      ctx.save();
      ctx.translate(s.player.x, s.player.y);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -s.time * 65 * s.timeDilation;
      ctx.beginPath();
      ctx.arc(0, 0, 44 + Math.sin(s.time * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 2. Portable Black Holes
    for (const h of s.portableHoles) {
      ctx.save();
      ctx.translate(h.x, h.y);
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, h.r * 2.8);
      glow.addColorStop(0, '#000000');
      glow.addColorStop(0.45, 'rgba(168, 85, 247, 0.72)');
      glow.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, h.r * 2.8, 0, Math.PI * 2); ctx.fill();

      ctx.rotate(h.spin);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 3;
      ctx.setLineDash([18, 10]);
      ctx.beginPath(); ctx.arc(0, 0, h.r * 1.45, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(0, 0, h.r * 0.88, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 3. Autonomous Ally Drone
    const dr = s.abilities.drone;
    if (dr.active > 0) {
      ctx.save();
      ctx.translate(dr.x, dr.y);
      ctx.fillStyle = '#064e3b';
      ctx.strokeStyle = '#10e890';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4. Mecha-Coloso Armored Aura + Plasma Blade Sweep!
    const mecha = s.abilities.mecha;
    if (mecha.active > 0) {
      ctx.save();
      ctx.translate(s.player.x, s.player.y);
      ctx.rotate(s.player.angle);
      // Giant armored shoulders
      ctx.fillStyle = 'rgba(0, 240, 255, 0.16)';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(42, 0); ctx.lineTo(14, -34); ctx.lineTo(-28, -28); ctx.lineTo(-28, 28); ctx.lineTo(14, 34);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Sweeping Cyan Plasma Sword!
      const swing = Math.sin(s.time * 12) * 0.85;
      ctx.rotate(swing);
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(138, 0); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  }

  function drawV12OrbitalExtras(ctx, s) {
    // Solar Raiders & Dimensional Titan
    for (const rd of s.solarRaiders) {
      ctx.save();
      ctx.translate(rd.x, rd.y);
      const ang = Math.atan2(rd.vy, rd.vx);
      ctx.rotate(ang);
      ctx.fillStyle = rd.isTitan ? '#4c0519' : '#3b0764';
      ctx.strokeStyle = rd.isTitan ? '#fb7185' : '#e879f9';
      ctx.lineWidth = rd.isTitan ? 3.2 : 2;
      ctx.beginPath();
      ctx.moveTo(rd.r, 0);
      ctx.lineTo(-rd.r * 0.7, -rd.r * 0.78);
      ctx.lineTo(-rd.r * 0.35, 0);
      ctx.lineTo(-rd.r * 0.7, rd.r * 0.78);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // HP Bar
      const bw = rd.isTitan ? 64 : 30;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(rd.x - bw / 2, rd.y - rd.r - 12, bw, 4);
      ctx.fillStyle = rd.isTitan ? '#f43f5e' : '#e879f9';
      ctx.fillRect(rd.x - bw / 2, rd.y - rd.r - 12, bw * clamp(rd.hp / rd.maxHp, 0, 1), 4);
    }

    // Station Auto-Defense Turrets & Laser Bolts
    if (s.upgrades && s.upgrades.autoDefense && s.station) {
      const sd = s.stationDefense || { aimAngle: -0.5, shots: [], lockPos: null };
      const st = s.station;
      const bayR = (st.bayRadius || 68) + 18;
      const perp = sd.aimAngle + Math.PI * 0.5;

      // Subtle defensive radar ring
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.setLineDash([8, 14]);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(st.x, st.y, 880, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // Draw twin turrets mounted on station perimeter
      for (const side of [-1, 1]) {
        const tx = st.x + Math.cos(perp) * 38 * side + Math.cos(sd.aimAngle) * (bayR - 12);
        const ty = st.y + Math.sin(perp) * 38 * side + Math.sin(sd.aimAngle) * (bayR - 12);
        if (sd.lockPos) {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(sd.lockPos.x, sd.lockPos.y); ctx.stroke();
        }
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(sd.aimAngle);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(4, -4, 14, 3);
        ctx.fillRect(4, 1, 14, 3);
        ctx.restore();
      }

      // Draw Auto-Defense Bolts
      if (sd.shots) {
        for (const sh of sd.shots) {
          const ang = Math.atan2(sh.vy, sh.vx);
          ctx.save();
          ctx.translate(sh.x, sh.y);
          ctx.rotate(ang);
          ctx.fillStyle = '#e0f2fe';
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 10;
          ctx.fillRect(-10, -2.5, 20, 5);
          ctx.shadowBlur = 0;
          ctx.restore();
        }
      }
      ctx.restore();
    }

    drawV12ExtrasShared(ctx, s);
  }

  function drawV12InvasionExtras(ctx, s) {
    drawV12ExtrasShared(ctx, s);
  }

  // Chain-Reaction Mass Driver Star Destruction Cutscene (Xeno-Sol)
  function updateStarDestroy(s, dt, audio, spawnParticles, addPopup, setBanner, onComplete) {
    const seq = s.starDestroySeq;
    seq.t += dt;
    const u = clamp(seq.t / seq.duration, 0, 1);

    if (u > 0.68 && !seq.boomed) {
      seq.boomed = true;
      s.trojansEradicated = true;
      s.shake = 28;
      s.flashColor = '#ffffff';
      s.flashAlpha = 0.92;
      s.score += 10000;
      s.cash += 5000;
      audio.playMassDriverBoom();
      audio.playDominicanVictoryFanfare();
    }

    if (u >= 1) {
      seq.active = false;
      s.worldPhase = 'ORBITAL';
      s.asteroids = s.asteroids.filter(a => !a.isTrojan);
      s.solarRaiders = [];
      setBanner(s, '☀️ ¡XENO-SOL DESTRUIDA! ¡CERO TROYANOS PARA SIEMPRE EN EL SISTEMA SOLAR!', 'normal', 8.0);
      addPopup(s, s.player.x, s.player.y - 60, '☀️ ¡ESTRELLA XENO-SOL ANIQULADA! +10,000 PTS', '#fde047');
      if (onComplete) onComplete();
    }
  }

  function drawStarDestroy(ctx, viewW, viewH, s) {
    const seq = s.starDestroySeq;
    const u = clamp(seq.t / seq.duration, 0, 1);
    const cx = viewW * 0.5;
    const cy = viewH * 0.5;

    ctx.fillStyle = '#030510';
    ctx.fillRect(0, 0, viewW, viewH);

    // Starfield
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 95; i++) {
      ctx.globalAlpha = 0.25 + (i % 5) * 0.14;
      ctx.fillRect((i * 197) % viewW, (i * 293) % viewH, 1.8, 1.8);
    }
    ctx.globalAlpha = 1;

    const scale = Math.min(viewW, viewH) / 620;
    const planets = global.ORBITAL_V12 ? global.ORBITAL_V12.ALIEN_BODIES.filter(b => !b.isStar) : [];
    const starBody = global.ORBITAL_V12 ? global.ORBITAL_V12.ALIEN_BODIES[0] : { tex: 'XENO_SUN', color1: '#f43f5e' };

    // Draw orbiting planets converging inward sequentially after Mass Driver beam strike!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Massive Cyan Mass Driver Beam coming from off-screen left at u = 0..0.35
    if (u < 0.36) {
      const beamProg = clamp(u / 0.20, 0, 1);
      const bx = -460 + beamProg * 720;
      const grad = ctx.createLinearGradient(-460, 0, bx, 0);
      grad.addColorStop(0, 'rgba(0, 240, 255, 0)');
      grad.addColorStop(0.7, '#00f0ff');
      grad.addColorStop(1, '#ffffff');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 14 * (1 - clamp((u - 0.22) / 0.14, 0, 1));
      ctx.beginPath();
      ctx.moveTo(-460, -30);
      ctx.lineTo(bx, 0);
      ctx.stroke();
    }

    // Center Xeno-Sol before detonation (u < 0.70)
    if (u < 0.70) {
      const starPulse = u > 0.56 ? (1 + (u - 0.56) * 2.5) : 1;
      if (global.ORBITAL_V12) {
        global.ORBITAL_V12.drawTexturedPlanet(ctx, starBody, 0, 0, 44 * starPulse, s.time, false);
      }
    } else {
      // Supernova shockwave & remnant nebula!
      const expT = clamp((u - 0.70) / 0.30, 0, 1);
      const rad = expT * 420;
      const ring = ctx.createRadialGradient(0, 0, rad * 0.2, 0, 0, Math.max(10, rad));
      ring.addColorStop(0, `rgba(255, 255, 255, ${1 - expT})`);
      ring.addColorStop(0.45, `rgba(244, 63, 94, ${(1 - expT) * 0.85})`);
      ring.addColorStop(0.8, `rgba(56, 189, 248, ${(1 - expT) * 0.55})`);
      ring.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ring;
      ctx.beginPath(); ctx.arc(0, 0, Math.max(10, rad), 0, Math.PI * 2); ctx.fill();
    }

    // Chain-reaction colliding alien planets!
    if (u < 0.72) {
      for (let idx = 0; idx < planets.length; idx++) {
        const pl = planets[idx];
        const triggerT = 0.14 + (planets.length - 1 - idx) * 0.085;
        const hitProg = clamp((u - triggerT) / 0.28, 0, 1);
        const startR = pl.mapOrbit * 1.1;
        const curR = startR * (1 - hitProg * hitProg);
        const ang = pl.angle + s.time * 0.7 + hitProg * 2.2;
        const px = Math.cos(ang) * curR;
        const py = Math.sin(ang) * curR * 0.62;
        if (global.ORBITAL_V12) {
          global.ORBITAL_V12.drawTexturedPlanet(ctx, pl, px, py, pl.r * 0.92, s.time, true);
        }
        if (hitProg > 0.05 && hitProg < 0.95) {
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.8)';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px * 1.25, py * 1.25); ctx.stroke();
        }
      }
    }

    ctx.restore();

    // Cinematic caption at bottom
    ctx.font = '900 14px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = u < 0.35 ? '#00f0ff' : (u < 0.68 ? '#fb923c' : '#fde047');
    const caption = u < 0.32
      ? '⚡ DISPARANDO CAÑÓN DE MASA RELATIVISTA A XENO-SOL...'
      : (u < 0.68
        ? '🪐 ¡IMPACTO EN CADENA! LOS 5 PLANETAS CHOCAN HACIA LA ESTRELLA...'
        : '☀️ ¡SUPERNOVA XENO-SOL! TROYANOS ERRADICADOS DEL SISTEMA SOLAR');
    ctx.fillText(caption, cx, viewH - 36);
  }

  // Hangar, Top-Down Star Chart Blueprint & Interactive Timeline Diorama UI Controller
  function createUiController(callbacks) {
    const hangarOverlay = document.getElementById('hangarOverlay');
    const dioramaOverlay = document.getElementById('dioramaOverlay');
    const tabHangar = document.getElementById('tabHangarBtn');
    const tabChart = document.getElementById('tabChartBtn');
    const paneHangar = document.getElementById('paneHangar');
    const paneChart = document.getElementById('paneChart');
    const upgradesGrid = document.getElementById('upgradesGrid');
    const hangarCashEl = document.getElementById('hangarCashVal');
    const hangarModeBadge = document.getElementById('hangarModeBadge');

    const chartLockedBox = document.getElementById('chartLockedBox');
    const chartActiveBox = document.getElementById('chartActiveBox');
    const btnBuyChartQuick = document.getElementById('btnBuyChartQuick');
    const btnTravelSystem = document.getElementById('btnTravelSystem');
    const btnDestroyAlienStar = document.getElementById('btnDestroyAlienStar');
    const btnGalaxyBoss = document.getElementById('btnGalaxyBoss');
    const starChartCanvas = document.getElementById('starChartCanvas');
    const inspectorPanel = document.getElementById('inspectorPanel');

    const dioramaCanvas = document.getElementById('dioramaCanvas');
    const dioramaTitle = document.getElementById('dioramaTitle');
    const dioramaEraLabel = document.getElementById('dioramaEraLabel');
    const dioramaEraDesc = document.getElementById('dioramaEraDesc');
    const dioramaSlider = document.getElementById('dioramaSlider');
    const btnDioramaPlay = document.getElementById('btnDioramaPlay');
    const dioramaPills = document.getElementById('dioramaPills');

    let activeTab = 'HANGAR';
    let mapSystem = 'SOLAR'; // 'SOLAR' | 'ALIEN'
    let selectedBodyId = 'earth';
    let warpTimer = 0;
    let warpTargetSystem = 'ALIEN';
    let chartBodiesPositions = [];

    let dioramaState = {
      open: false,
      mode: 'HISTORY', // 'HISTORY' | 'EARTH_VISIT'
      body: null,
      playing: true,
      progress: 0.02
    };

    function getSim() {
      return callbacks.getSim();
    }

    function openHangar(defaultTab = 'HANGAR') {
      const s = getSim();
      if (!s) return;
      callbacks.onPause();
      activeTab = defaultTab;
      hangarOverlay.classList.remove('hidden');
      renderHangarState();
    }

    function closeHangar() {
      hangarOverlay.classList.add('hidden');
      callbacks.onResume();
    }

    function renderHangarState() {
      const s = getSim();
      if (!s) return;
      const isSandbox = s.gameMode === 'SANDBOX';
      if (isSandbox) {
        s.blueprintUnlocked = true;
        if (s.upgrades) {
          for (const def of UPGRADE_DEFS) s.upgrades[def.id] = true;
        }
      }
      hangarCashEl.textContent = isSandbox ? '∞ SANDBOX' : ('$' + s.cash.toLocaleString());
      hangarModeBadge.textContent = isSandbox ? 'MODO SANDBOX (TODO GRATIS)' : 'MODO FIDELIDAD';

      tabHangar.classList.toggle('active', activeTab === 'HANGAR');
      tabChart.classList.toggle('active', activeTab === 'CHART');
      paneHangar.classList.toggle('hidden', activeTab !== 'HANGAR');
      paneChart.classList.toggle('hidden', activeTab !== 'CHART');

      // Render Upgrade Cards
      upgradesGrid.innerHTML = '';
      for (const def of UPGRADE_DEFS) {
        const owned = def.id === 'blueprint' ? s.blueprintUnlocked : Boolean(s.upgrades[def.id]);
        const card = document.createElement('div');
        card.className = 'upg-card' + (owned ? ' owned' : '');

        const costText = isSandbox ? '$0 (SANDBOX)' : ('$' + def.cost);
        const canAfford = isSandbox || s.cash >= def.cost;
        const isOwnedBlueprint = owned && def.id === 'blueprint';
        const btnText = isOwnedBlueprint
          ? '🗺️ ABRIR PLANO ESTELAR →'
          : (owned ? '✔ ADQUIRIDO' : `COMPRAR ${costText}`);

        card.innerHTML = `
          <div class="upg-title">${def.title}</div>
          <div class="upg-desc">${def.desc}</div>
          <button class="upg-btn ${owned ? 'owned' : (canAfford ? '' : 'cant')}" ${(owned && !isOwnedBlueprint) || (!owned && !canAfford) ? 'disabled' : ''}>
            ${btnText}
          </button>
        `;
        const btn = card.querySelector('button');
        btn.addEventListener('click', () => {
          if (isOwnedBlueprint) {
            activeTab = 'CHART';
            callbacks.playSelect();
            renderHangarState();
          } else {
            buyUpgrade(def);
          }
        });
        upgradesGrid.appendChild(card);
      }

      // Render Star Chart lock/unlock view
      chartLockedBox.classList.toggle('hidden', s.blueprintUnlocked);
      chartActiveBox.classList.toggle('hidden', !s.blueprintUnlocked);
      if (!s.blueprintUnlocked) {
        const canBuy = isSandbox || s.cash >= 600;
        btnBuyChartQuick.disabled = !canBuy;
        btnBuyChartQuick.textContent = canBuy
          ? (isSandbox ? 'DESBLOQUEAR PLANO ESTELAR ($0 SANDBOX)' : 'COMPRAR PLANO ESTELAR ($600)')
          : 'NECESITAS $600 CRÉDITOS';
      } else {
        updateChartTopControls();
        renderInspector();
      }
    }

    function buyUpgrade(def) {
      const s = getSim();
      if (!s) return;
      const isSandbox = s.gameMode === 'SANDBOX';
      const cost = isSandbox ? 0 : def.cost;
      if (!isSandbox && s.cash < cost) return;
      if (def.id === 'blueprint') {
        if (!s.blueprintUnlocked) {
          s.cash = Math.max(0, s.cash - cost);
          s.blueprintUnlocked = true;
          s.upgrades.blueprint = true;
        }
      } else {
        if (s.upgrades[def.id]) return;
        s.cash = Math.max(0, s.cash - cost);
        s.upgrades[def.id] = true;
      }
      callbacks.playBuy();
      callbacks.syncHud();
      if (callbacks.onAutoSave) callbacks.onAutoSave();
      renderHangarState();
    }

    function getNextTravelSystem() {
      const systems = global.ORBITAL_V12 && global.ORBITAL_V12.getAllSystems
        ? global.ORBITAL_V12.getAllSystems()
        : [{ id: 'SOLAR', name: 'SISTEMA SOLAR' }, { id: 'ALIEN', name: 'SISTEMA XENO-PRIME' }];
      const idx = systems.findIndex(sys => sys.id === mapSystem);
      return systems[(idx + 1) % systems.length] || systems[0];
    }

    function updateChartTopControls() {
      const s = getSim();
      if (!s || !global.ORBITAL_V12) return;
      const systems = global.ORBITAL_V12.getAllSystems ? global.ORBITAL_V12.getAllSystems() : [];
      if (!systems.some(sys => sys.id === mapSystem)) mapSystem = 'SOLAR';
      const nextSys = getNextTravelSystem();
      btnTravelSystem.textContent = `⬆ VIAJAR AÑOS LUZ → ${nextSys.name}`;

      const alienPlanets = global.ORBITAL_V12.ALIEN_BODIES.filter(b => !b.isStar);
      const conqueredCount = alienPlanets.filter(b => s.planetCatalog[b.id] && s.planetCatalog[b.id].conquered).length;
      const readyStarDestroy = mapSystem === 'ALIEN' && conqueredCount >= alienPlanets.length && !s.trojansEradicated;
      btnDestroyAlienStar.classList.toggle('hidden', !readyStarDestroy);

      if (btnGalaxyBoss) {
        const isSandbox = s.gameMode === 'SANDBOX';
        const unlockedBoss = isSandbox || s.trojansEradicated;
        btnGalaxyBoss.classList.toggle('hidden', !unlockedBoss);
        btnGalaxyBoss.textContent = (s.xenoGalaxyDestroyed && !isSandbox)
          ? '🌌 GALAXIA XENO DESTRUIDA (REJUGAR)'
          : '🌌 ASALTO FINAL: GALAXIA XENO';
      }
    }

    function getBodiesForMap() {
      if (!global.ORBITAL_V12) return [];
      if (global.ORBITAL_V12.getBodiesForSystem) {
        return global.ORBITAL_V12.getBodiesForSystem(mapSystem);
      }
      return mapSystem === 'SOLAR' ? global.ORBITAL_V12.SOLAR_BODIES : global.ORBITAL_V12.ALIEN_BODIES;
    }

    function renderInspector() {
      const s = getSim();
      const bodies = getBodiesForMap();
      let body = bodies.find(b => b.id === selectedBodyId);
      if (!body && bodies.length) {
        body = bodies[0];
        selectedBodyId = body.id;
      }
      if (!body || !s) return;

      const cat = s.planetCatalog[body.id] || { researched: false, conquered: false };
      const isSandbox = s.gameMode === 'SANDBOX';
      const researched = isSandbox || body.isCustom || cat.researched;
      const cost = isSandbox ? 0 : (body.researchCost || 0);

      const statusBadge = body.isCustom
        ? '<span class="insp-badge cyan">✨ PLANETA CUSTOM</span>'
        : (body.system === 'ALIEN' && !body.isStar
          ? (cat.conquered
            ? '<span class="insp-badge green">🇩🇴 CONQUISTADO</span>'
            : '<span class="insp-badge red">⚔️ HOSTIL XENO-PRIME</span>')
          : (researched
            ? '<span class="insp-badge cyan">🔬 INVESTIGADO</span>'
            : '<span class="insp-badge amber">🔒 SIN INVESTIGAR</span>'));

      const actionButtons = [];
      if (!researched) {
        const canAfford = s.cash >= cost;
        actionButtons.push(`<button class="insp-btn primary" id="btnInspResearch" ${canAfford ? '' : 'disabled'}>🔬 INVESTIGAR ($${cost})</button>`);
      } else {
        actionButtons.push(`<button class="insp-btn primary" id="btnInspHistory">🎞️ VER HISTORIA EVOLUTIVA</button>`);
        if (body.isEarth) {
          actionButtons.push(`<button class="insp-btn green" id="btnInspEarthVisit">🎉 VISITAR TIERRA (MULTITUD)</button>`);
        }
        if (body.id === 'mars') {
          const tfPct = s.marsTerraform ? s.marsTerraform.percent : 0;
          const cargoLbl = isSandbox ? '∞' : (s.scrapCargo || 0);
          actionButtons.push(`<button class="insp-btn green" id="btnInspMarsTerraform">🚀 VIAJAR A MARTE (${tfPct}% • 📦 ${cargoLbl})</button>`);
        }
        if (body.system === 'ALIEN' && !body.isStar) {
          actionButtons.push(`<button class="insp-btn red" id="btnInspInvade">⚔️ INVADIR PLANETA (${cat.conquered ? 'REJUGAR' : 'BATALLA'})</button>`);
        }
      }

      const marsExtraBadge = body.id === 'mars' && s.marsTerraform && s.marsTerraform.percent > 0
        ? ` <span class="insp-badge green">🌿 ${s.marsTerraform.percent}%</span>` : '';

      inspectorPanel.innerHTML = `
        <div class="insp-head">
          <div>
            <div class="insp-kicker">${body.type}</div>
            <div class="insp-name">${body.name}</div>
          </div>
          <div>${statusBadge}${marsExtraBadge}</div>
        </div>
        <div class="insp-metrics">
          <div><span>GRAVEDAD</span><b>${researched ? body.gravityLabel : '???'}</b></div>
          <div><span>TEMP</span><b>${researched ? body.tempLabel : '???'}</b></div>
        </div>
        <div class="insp-lore">${researched ? body.lore : 'Investiga este astro para desbloquear telemetría completa, línea de tiempo interactiva e historial de formación.'}</div>
        <div class="insp-actions">${actionButtons.join('')}</div>
      `;

      const bRes = document.getElementById('btnInspResearch');
      if (bRes) {
        bRes.addEventListener('click', () => {
          if (s.cash >= cost) {
            s.cash -= cost;
            if (!s.planetCatalog[body.id]) s.planetCatalog[body.id] = { researched: true, conquered: false };
            s.planetCatalog[body.id].researched = true;
            callbacks.playBuy();
            callbacks.syncHud();
            if (callbacks.onAutoSave) callbacks.onAutoSave();
            renderHangarState();
          }
        });
      }
      const bHist = document.getElementById('btnInspHistory');
      if (bHist) bHist.addEventListener('click', () => openDiorama('HISTORY', body));
      const bEarth = document.getElementById('btnInspEarthVisit');
      if (bEarth) bEarth.addEventListener('click', () => openDiorama('EARTH_VISIT', body));
      const bMars = document.getElementById('btnInspMarsTerraform');
      if (bMars) {
        bMars.addEventListener('click', () => {
          hangarOverlay.classList.add('hidden');
          if (callbacks.launchMarsTerraform) callbacks.launchMarsTerraform();
        });
      }
      const bInv = document.getElementById('btnInspInvade');
      if (bInv) {
        bInv.addEventListener('click', () => {
          hangarOverlay.classList.add('hidden');
          callbacks.launchPlanetBattle(body.id);
        });
      }
    }

    function openDiorama(mode, body) {
      dioramaState.open = true;
      dioramaState.mode = mode;
      dioramaState.body = body;
      dioramaState.playing = true;
      dioramaState.progress = 0.02;
      dioramaSlider.value = '20';
      btnDioramaPlay.textContent = '❚❚ PAUSA';
      dioramaTitle.textContent = mode === 'EARTH_VISIT'
        ? '🌍 VISITA A LA TIERRA — CELEBRACIÓN GLOBAL'
        : `🎞️ HISTORIA EVOLUTIVA: ${body.name}`;

      // Build clickable Era/Stage quick jump pills (supports 5th Mars Terraforming Era!)
      const bodyEras = global.ORBITAL_V12 && global.ORBITAL_V12.getBodyEras
        ? global.ORBITAL_V12.getBodyEras(body, getSim())
        : (body.eras || []);
      const labels = mode === 'EARTH_VISIT'
        ? ['1. Llegada', '2. Multitud', '3. Flashes', '4. Fiesta']
        : bodyEras.map((e, i) => `${i + 1}. ${e.label.split('•').pop().trim()}`);
      dioramaPills.innerHTML = '';
      labels.forEach((lbl, idx) => {
        const pill = document.createElement('button');
        pill.className = 'era-pill';
        pill.textContent = lbl;
        pill.addEventListener('click', () => {
          dioramaState.progress = clamp(idx / Math.max(1, labels.length) + 0.03, 0, 0.99);
          dioramaSlider.value = String(Math.round(dioramaState.progress * 1000));
        });
        dioramaPills.appendChild(pill);
      });

      dioramaOverlay.classList.remove('hidden');
    }

    function tickOverlays(dt) {
      // Star Chart Canvas Top-Down Render
      if (!hangarOverlay.classList.contains('hidden') && activeTab === 'CHART' && getSim()?.blueprintUnlocked) {
        drawStarChart(dt);
      }

      // Diorama Timeline Render
      if (dioramaState.open && !dioramaOverlay.classList.contains('hidden')) {
        if (dioramaState.playing) {
          dioramaState.progress += dt * (dioramaState.mode === 'EARTH_VISIT' ? 0.14 : 0.085);
          if (dioramaState.progress >= 1) dioramaState.progress = 0.0;
          dioramaSlider.value = String(Math.round(dioramaState.progress * 1000));
        }
        drawDioramaFrame();
      }
    }

    function drawStarChart(dt) {
      const s = getSim();
      if (!s || !global.ORBITAL_V12) return;
      const rect = starChartCanvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (starChartCanvas.width !== Math.floor(rect.width * dpr) || starChartCanvas.height !== Math.floor(rect.height * dpr)) {
        starChartCanvas.width = Math.floor(rect.width * dpr);
        starChartCanvas.height = Math.floor(rect.height * dpr);
      }
      const c = starChartCanvas.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);

      const w = rect.width;
      const h = rect.height;
      const cx = mapSystem === 'SOLAR' ? w * 0.45 : w * 0.5;
      const cy = h * 0.52;
      const maxR = Math.min(w * 0.43, h * 0.58);
      const bodies = getBodiesForMap();

      // Cosmic radial backdrop matching the Black Hole Transition style!
      const bg = c.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.85);
      if (mapSystem === 'SOLAR') {
        bg.addColorStop(0, '#0b1026');
        bg.addColorStop(0.6, '#030614');
        bg.addColorStop(1, '#010208');
      } else if (mapSystem === 'ALIEN') {
        bg.addColorStop(0, '#1e092e');
        bg.addColorStop(0.58, '#09071a');
        bg.addColorStop(1, '#020208');
      } else {
        bg.addColorStop(0, '#092234');
        bg.addColorStop(0.58, '#050b1f');
        bg.addColorStop(1, '#020208');
      }
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);

      // Subtle starfield
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 85; i++) {
        c.globalAlpha = 0.22 + (i % 5) * 0.14;
        c.fillRect((i * 113) % w, (i * 179) % h, 1.5, 1.5);
      }
      c.globalAlpha = 1;

      // Light-Year Warp Tunnel Animation when switching Solar <-> Xeno-Prime <-> Custom Systems!
      if (warpTimer > 0) {
        warpTimer -= dt;
        const u = 1 - clamp(warpTimer / 1.05, 0, 1);
        if (u > 0.5 && mapSystem !== warpTargetSystem) {
          mapSystem = warpTargetSystem;
          const nextBodies = getBodiesForMap();
          selectedBodyId = nextBodies[Math.min(3, nextBodies.length - 1)]?.id || nextBodies[0]?.id;
          updateChartTopControls();
          renderInspector();
        }
        c.save();
        c.translate(w * 0.5, h * 0.5);
        for (let i = 0; i < 36; i++) {
          const ang = (i / 36) * Math.PI * 2;
          const r1 = 20 + ((u * 260 + i * 25) % 240);
          const r2 = r1 + 65;
          c.strokeStyle = i % 2 === 0 ? '#00f0ff' : '#e879f9';
          c.lineWidth = 2.2;
          c.beginPath();
          c.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          c.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          c.stroke();
        }
        c.font = '900 13px ui-monospace, monospace';
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.fillText('⚡ SALTO HIPER-LUMÍNICO AÑOS LUZ...', 0, 6);
        c.restore();
        return;
      }

      // Warm central star corona glow (just like Layer 0 in Black Hole Transition)
      const corona = c.createRadialGradient(cx, cy, 4, cx, cy, maxR * 0.42);
      const starObj = bodies.find(b => b.isStar);
      if (mapSystem === 'SOLAR') {
        corona.addColorStop(0, 'rgba(255, 228, 122, 0.55)');
        corona.addColorStop(0.45, 'rgba(255, 140, 20, 0.16)');
        corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (mapSystem === 'ALIEN') {
        corona.addColorStop(0, 'rgba(244, 63, 94, 0.55)');
        corona.addColorStop(0.45, 'rgba(168, 85, 247, 0.18)');
        corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        corona.addColorStop(0, (starObj && starObj.color1) ? starObj.color1 : 'rgba(56, 189, 248, 0.55)');
        corona.addColorStop(0.45, 'rgba(168, 85, 247, 0.18)');
        corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      c.fillStyle = corona;
      c.beginPath(); c.arc(cx, cy, maxR * 0.42, 0, Math.PI * 2); c.fill();

      chartBodiesPositions = [];
      const scaleFactor = maxR / 285;
      const tiltY = 0.72; // 2.5D Black-Hole-transition perspective tilt

      // Draw 2.5D elliptical orbits & bodies (with Moon orbiting Earth!)
      let earthChartPos = { x: cx, y: cy, r: 16 };
      for (const b of bodies) {
        if (b.isMoon) {
          const mOrbit = Math.max(20, b.mapOrbit * scaleFactor);
          c.strokeStyle = 'rgba(226, 232, 240, 0.35)';
          c.lineWidth = 1;
          c.setLineDash([3, 4]);
          c.beginPath();
          c.ellipse(earthChartPos.x, earthChartPos.y, mOrbit, mOrbit * 0.72, 0, 0, Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
          const ma = b.angle + s.time * b.speed * 0.6;
          const mx = earthChartPos.x + Math.cos(ma) * mOrbit;
          const my = earthChartPos.y + Math.sin(ma) * mOrbit * 0.72;
          const mRad = Math.max(4.5, b.r * scaleFactor * 0.9);
          chartBodiesPositions.push({ id: b.id, x: mx, y: my, r: mRad + 12 });
          global.ORBITAL_V12.drawTexturedPlanet(c, b, mx, my, mRad, s.time, true);
          if (b.id === selectedBodyId) {
            c.strokeStyle = '#00f0ff'; c.lineWidth = 2.2;
            c.beginPath(); c.arc(mx, my, mRad + 5, 0, Math.PI * 2); c.stroke();
          }
          c.font = '800 8px ui-monospace, monospace';
          c.textAlign = 'center';
          c.fillStyle = b.id === selectedBodyId ? '#00f0ff' : '#e2e8f0';
          c.fillText('LUNA', mx, my + mRad + 9);
          continue;
        }

        const orbitPx = b.mapOrbit * scaleFactor;
        if (!b.isStar) {
          c.strokeStyle = b.isEarth
            ? 'rgba(56, 189, 248, 0.48)'
            : (mapSystem === 'SOLAR' ? 'rgba(251, 146, 60, 0.30)' : 'rgba(244, 63, 94, 0.32)');
          c.lineWidth = b.isEarth ? 1.8 : 1.3;
          c.setLineDash(b.isEarth ? [] : [5, 6]);
          c.beginPath();
          c.ellipse(cx, cy, orbitPx, orbitPx * tiltY, 0, 0, Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
        }

        const ang = b.isStar ? 0 : (b.angle + s.time * b.speed * 0.55);
        const bx = b.isStar ? cx : cx + Math.cos(ang) * orbitPx;
        const by = b.isStar ? cy : cy + Math.sin(ang) * orbitPx * tiltY;
        const rad = Math.max(6.5, b.r * scaleFactor * 0.86);
        if (b.isEarth) earthChartPos = { x: bx, y: by, r: rad };

        chartBodiesPositions.push({ id: b.id, x: bx, y: by, r: rad + 11 });

        // Draw authentic procedural planet texture (with live Mars terraforming!)
        const tfVal = b.id === 'mars' && s.marsTerraform ? (s.marsTerraform.percent / 100) : 0;
        global.ORBITAL_V12.drawTexturedPlanet(c, b, bx, by, rad, s.time, true, { terraform01: tfVal });

        // Orbiting Dyson Station indicator around Earth!
        if (b.isEarth) {
          const stA = s.time * 2.4;
          const sx = bx + Math.cos(stA) * (rad + 7);
          const sy = by + Math.sin(stA) * (rad + 7) * 0.72;
          c.strokeStyle = 'rgba(0, 240, 255, 0.5)';
          c.lineWidth = 1;
          c.beginPath(); c.ellipse(bx, by, rad + 7, (rad + 7) * 0.72, 0, 0, Math.PI * 2); c.stroke();
          c.fillStyle = '#00f0ff';
          c.beginPath(); c.arc(sx, sy, 2.5, 0, Math.PI * 2); c.fill();
        }

        const cat = s.planetCatalog[b.id] || {};
        if (b.id === selectedBodyId) {
          c.strokeStyle = '#00f0ff';
          c.lineWidth = 2.4;
          c.beginPath();
          c.arc(bx, by, rad + 6 + Math.sin(s.time * 6) * 2, 0, Math.PI * 2);
          c.stroke();
        }
        if (cat.conquered) {
          c.font = '700 12px sans-serif';
          c.textAlign = 'center';
          c.fillText('🇩🇴', bx, by - rad - 5);
        }

        c.font = '800 9px ui-monospace, monospace';
        c.textAlign = 'center';
        c.fillStyle = b.id === selectedBodyId ? '#00f0ff' : (b.isEarth ? '#7dd3fc' : '#cbd5e1');
        c.fillText(b.name, bx, by + rad + 11);
      }

      // Giant Black Hole on outer rim (matching Black Hole Transition!)
      if (mapSystem === 'SOLAR') {
        const bhX = Math.min(w - 38, cx + maxR * 1.14);
        const bhY = cy - maxR * 0.34;
        c.save();
        c.translate(bhX, bhY);
        const rim = c.createRadialGradient(0, 0, 6, 0, 0, 34);
        rim.addColorStop(0, 'rgba(249, 115, 22, 0.7)');
        rim.addColorStop(0.5, 'rgba(168, 85, 247, 0.25)');
        rim.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = rim;
        c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill();

        c.save();
        c.rotate(-0.32);
        c.strokeStyle = '#fb923c';
        c.lineWidth = 2.6;
        c.setLineDash([12, 6]);
        c.lineDashOffset = -s.time * 28;
        c.beginPath(); c.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2); c.stroke();
        c.restore();

        c.fillStyle = '#000000';
        c.strokeStyle = '#f97316';
        c.lineWidth = 2.2;
        c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill(); c.stroke();

        c.font = '800 8px ui-monospace, monospace';
        c.fillStyle = '#fb923c';
        c.textAlign = 'center';
        c.fillText('AGUJERO NEGRO', 0, 22);
        c.restore();
      }

      c.font = '900 10px ui-monospace, monospace';
      c.fillStyle = mapSystem === 'SOLAR' ? '#38bdf8' : (mapSystem === 'ALIEN' ? '#fb7185' : '#fde047');
      c.textAlign = 'left';
      const curSysObj = (global.ORBITAL_V12.getAllSystems ? global.ORBITAL_V12.getAllSystems() : []).find(x => x.id === mapSystem);
      const sysHeader = mapSystem === 'SOLAR'
        ? 'SISTEMA SOLAR • ENLACE SINGULARIDAD'
        : (mapSystem === 'ALIEN' ? 'SISTEMA RIVAL XENO-PRIME' : `SISTEMA CUSTOM • ${curSysObj ? curSysObj.name : mapSystem}`);
      c.fillText(sysHeader, 12, 18);
    }

    function drawDioramaFrame() {
      const rect = dioramaCanvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10 || !global.ORBITAL_V12) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (dioramaCanvas.width !== Math.floor(rect.width * dpr) || dioramaCanvas.height !== Math.floor(rect.height * dpr)) {
        dioramaCanvas.width = Math.floor(rect.width * dpr);
        dioramaCanvas.height = Math.floor(rect.height * dpr);
      }
      const c = dioramaCanvas.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = performance.now() * 0.001;
      const info = dioramaState.mode === 'EARTH_VISIT'
        ? global.ORBITAL_V12.renderEarthCrowdScene(c, rect.width, rect.height, dioramaState.progress, t)
        : global.ORBITAL_V12.renderHistoryDiorama(c, rect.width, rect.height, dioramaState.body, dioramaState.progress, t, getSim());

      if (info) {
        dioramaEraLabel.textContent = info.label;
        dioramaEraDesc.textContent = info.desc;
      }
    }

    // Event Bindings
    document.getElementById('btnCloseHangar').addEventListener('click', closeHangar);
    tabHangar.addEventListener('click', () => { activeTab = 'HANGAR'; renderHangarState(); });
    tabChart.addEventListener('click', () => { activeTab = 'CHART'; renderHangarState(); });
    btnBuyChartQuick.addEventListener('click', () => {
      buyUpgrade(UPGRADE_DEFS[0]);
    });
    btnTravelSystem.addEventListener('click', () => {
      const nextSys = getNextTravelSystem();
      warpTargetSystem = nextSys ? nextSys.id : (mapSystem === 'SOLAR' ? 'ALIEN' : 'SOLAR');
      warpTimer = 1.05;
      callbacks.playWarp();
    });
    btnDestroyAlienStar.addEventListener('click', () => {
      hangarOverlay.classList.add('hidden');
      callbacks.launchStarDestroy();
    });
    if (btnGalaxyBoss) {
      btnGalaxyBoss.addEventListener('click', () => {
        hangarOverlay.classList.add('hidden');
        if (callbacks.launchGalaxyBoss) callbacks.launchGalaxyBoss();
      });
    }

    starChartCanvas.addEventListener('pointerdown', (e) => {
      const rect = starChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      let hit = null, bestD = Infinity;
      for (const item of chartBodiesPositions) {
        const d = Math.hypot(x - item.x, y - item.y);
        if (d <= item.r + 12 && d < bestD) {
          bestD = d;
          hit = item;
        }
      }
      if (hit) {
        selectedBodyId = hit.id;
        callbacks.playSelect();
        renderInspector();
      }
    });

    btnDioramaPlay.addEventListener('click', () => {
      dioramaState.playing = !dioramaState.playing;
      btnDioramaPlay.textContent = dioramaState.playing ? '❚❚ PAUSA' : '▶ REPRODUCIR';
    });
    dioramaSlider.addEventListener('input', () => {
      dioramaState.playing = false;
      btnDioramaPlay.textContent = '▶ REPRODUCIR';
      dioramaState.progress = clamp(parseInt(dioramaSlider.value, 10) / 1000, 0, 1);
    });
    document.getElementById('btnCloseDiorama').addEventListener('click', () => {
      dioramaState.open = false;
      dioramaOverlay.classList.add('hidden');
    });

    return {
      openHangar,
      closeHangar,
      tickOverlays,
      jumpToChart: (systemId, bodyId) => {
        mapSystem = systemId || 'SOLAR';
        if (bodyId) selectedBodyId = bodyId;
        openHangar('CHART');
      },
      openBodyDiorama: (body) => {
        if (body) openDiorama('HISTORY', body);
      },
      refreshIfOpen: () => {
        if (!hangarOverlay.classList.contains('hidden')) renderHangarState();
      },
      handleBack: () => {
        if (!dioramaOverlay.classList.contains('hidden')) {
          dioramaState.open = false;
          dioramaOverlay.classList.add('hidden');
          return true;
        }
        if (!hangarOverlay.classList.contains('hidden')) {
          closeHangar();
          return true;
        }
        return false;
      }
    };
  }

  global.ORBITAL_V12_SYS = {
    UPGRADE_DEFS,
    initV12SimFields,
    activateMecha,
    activateAllyDrone,
    firePortableHole,
    triggerSupernovaSurge,
    updateTimeDilationAndExtras,
    drawV12OrbitalExtras,
    updateV12InvasionExtras,
    drawV12InvasionExtras,
    updateStarDestroy,
    drawStarDestroy,
    createUiController
  };
})(window);
