/* =========================================================================
   ORBITAL INTERCEPTOR v1.3.0 — SECRET ADMIN CONSOLE (bonao123),
   LIVE GAME EDITOR, CUSTOM PLANETS/SYSTEMS CREATOR, TIMELINE CREATOR & ADMIN SAVE
   ========================================================================= */
(function (global) {
  'use strict';

  const ADMIN_PASS = 'bonao123';
  const ADMIN_SAVE_KEY = 'orbital_interceptor_admin_save_v130';

  const DIORAMA_FX_OPTIONS = [
    { key: 'MAGMA',          label: '🔥 Magma y Grietas' },
    { key: 'IMPACTS',        label: '☄️ Lluvia de Impactos' },
    { key: 'OCEANS',         label: '🌊 Océanos y Mareas' },
    { key: 'CIVILIZATION',   label: '🏙️ Civilización Orbital' },
    { key: 'DOMINICAN_FLAG', label: '🇩🇴 Bandera Dominicana' },
    { key: 'SUPERNOVA',      label: '💥 Pulso Supernova' }
  ];

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function readAdminSave() {
    try {
      const raw = localStorage.getItem(ADMIN_SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && parsed.v === 130) ? parsed : null;
    } catch (_) { return null; }
  }

  function writeAdminSave(simObj, showOnMenu) {
    if (!simObj) return null;
    const payload = {
      v: 130,
      savedAt: Date.now(),
      showOnMenu: Boolean(showOnMenu),
      gameMode: simObj.gameMode || 'FIDELITY',
      score: Math.round(simObj.score || 0),
      cash: Math.round(simObj.cash || 0),
      fuel: clamp(Math.round(simObj.fuel || 100), 0, 100),
      hull: clamp(Math.round(simObj.hull || 100), 0, 100),
      tier: Math.max(1, Math.round(simObj.tier || 1)),
      tierProgress: simObj.tierProgress || 0,
      tierQuota: simObj.tierQuota || 3,
      scrapCargo: Math.max(0, Math.round(simObj.scrapCargo || 0)),
      trojansVaporized: simObj.trojansVaporized || 0,
      asteroidsHandled: simObj.asteroidsHandled || 0,
      autoHarvest: Boolean(simObj.autoHarvest),
      blueprintUnlocked: Boolean(simObj.blueprintUnlocked),
      trojansEradicated: Boolean(simObj.trojansEradicated),
      xenoGalaxyDestroyed: Boolean(simObj.xenoGalaxyDestroyed),
      adminInfiniteMecha: Boolean(simObj.adminInfiniteMecha),
      upgrades: simObj.upgrades || {},
      planetCatalog: simObj.planetCatalog || {},
      marsTerraform: simObj.marsTerraform ? {
        percent: clamp(Math.round(simObj.marsTerraform.percent || 0), 0, 100),
        completed: Boolean(simObj.marsTerraform.completed),
        bases: simObj.marsTerraform.bases || { domes: 0, atmo: 0, thermal: 0, hydro: 0 }
      } : { percent: 0, completed: false, bases: { domes: 0, atmo: 0, thermal: 0, hydro: 0 } }
    };
    try {
      localStorage.setItem(ADMIN_SAVE_KEY, JSON.stringify(payload));
    } catch (_) {}
    return payload;
  }

  function setAdminSaveMenuVisibility(showOnMenu) {
    const existing = readAdminSave();
    if (!existing) return null;
    existing.showOnMenu = Boolean(showOnMenu);
    try {
      localStorage.setItem(ADMIN_SAVE_KEY, JSON.stringify(existing));
    } catch (_) {}
    return existing;
  }

  function clearAdminSave() {
    try { localStorage.removeItem(ADMIN_SAVE_KEY); } catch (_) {}
  }

  function createAdminController(callbacks) {
    const authOverlay = document.getElementById('adminAuthOverlay');
    const authInput = document.getElementById('adminPwdInput');
    const authErr = document.getElementById('adminPwdError');
    const adminOverlay = document.getElementById('adminOverlay');

    const tabBtns = [
      document.getElementById('admTab1Btn'),
      document.getElementById('admTab2Btn'),
      document.getElementById('admTab3Btn')
    ];
    const tabPanes = [
      document.getElementById('admPane1'),
      document.getElementById('admPane2'),
      document.getElementById('admPane3')
    ];

    let sessionUnlocked = false;
    let activeTab = 0;
    let selectedBiome = 'CUSTOM_ROCKY';
    let editingEras = [];
    let previewAnimReq = null;
    let previewAngle = 0;

    function getSim() { return callbacks.getSim ? callbacks.getSim() : null; }
    function toast(msg, isErr = false) {
      const el = document.getElementById('admToast');
      if (el) {
        el.textContent = msg;
        el.style.color = isErr ? '#fda4af' : '#10e890';
      }
      if (callbacks.onBanner && getSim()) {
        callbacks.onBanner(msg, isErr ? 'warn' : 'normal', 3.2);
      }
    }

    function openAdminEntry() {
      if (callbacks.onPauseIfPlaying) callbacks.onPauseIfPlaying();
      if (!sessionUnlocked) {
        if (authInput) authInput.value = '';
        if (authErr) authErr.textContent = '';
        if (authOverlay) {
          authOverlay.classList.remove('hidden');
          setTimeout(() => authInput && authInput.focus(), 60);
        }
        return;
      }
      openAdminConsole();
    }

    function submitAuth() {
      const val = authInput ? String(authInput.value || '').trim() : '';
      if (val === ADMIN_PASS) {
        sessionUnlocked = true;
        authOverlay.classList.add('hidden');
        if (callbacks.playSuccess) callbacks.playSuccess();
        openAdminConsole();
      } else {
        if (authErr) authErr.textContent = '❌ Contraseña incorrecta. Acceso denegado.';
        if (callbacks.playBuzz) callbacks.playBuzz();
      }
    }

    function openAdminConsole() {
      adminOverlay.classList.remove('hidden');
      switchTab(activeTab);
      syncAllAdminViews();
      startPreviewLoop();
    }

    function closeAdminConsole() {
      adminOverlay.classList.add('hidden');
      stopPreviewLoop();
      if (callbacks.onRefreshStartMenu) callbacks.onRefreshStartMenu();
      if (callbacks.onResumeIfWasPlaying) callbacks.onResumeIfWasPlaying();
    }

    function switchTab(idx) {
      activeTab = idx;
      tabBtns.forEach((b, i) => b && b.classList.toggle('active', i === idx));
      tabPanes.forEach((p, i) => p && p.classList.toggle('hidden', i !== idx));
      if (idx === 0) syncTab1Editor();
      if (idx === 1) syncTab2Creator();
      if (idx === 2) syncTab3History();
    }

    /* =====================================================================
       TAB 1: LIVE GAME EDITOR, ADMIN ABUSE EVENTS & ADMIN SAVE SLOT
       ===================================================================== */
    function syncTab1Editor() {
      const s = getSim();
      if (!s) return;
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal('admCash', Math.round(s.cash || 0));
      setVal('admScrap', Math.round(s.scrapCargo || 0));
      setVal('admScore', Math.round(s.score || 0));
      setVal('admTier', Math.max(1, Math.round(s.tier || 1)));
      setVal('admHull', clamp(Math.round(s.hull || 100), 0, 100));
      setVal('admFuel', clamp(Math.round(s.fuel || 100), 0, 100));
      const mPct = s.marsTerraform ? clamp(Math.round(s.marsTerraform.percent || 0), 0, 100) : 0;
      setVal('admMarsPct', mPct);
      const mLbl = document.getElementById('admMarsPctLbl');
      if (mLbl) mLbl.textContent = `${mPct}%`;

      const mechaBtn = document.getElementById('btnAdmInfMecha');
      if (mechaBtn) {
        mechaBtn.textContent = s.adminInfiniteMecha
          ? '🤖 MECHA INFINITO: ON (SIN CD)'
          : '🤖 MODO MECHA INFINITO: OFF';
        mechaBtn.classList.toggle('active-on', Boolean(s.adminInfiniteMecha));
      }

      const allOwned = s.blueprintUnlocked && s.upgrades && Object.values(s.upgrades).every(Boolean);
      const upgBtn = document.getElementById('btnAdmAllUpgrades');
      if (upgBtn) {
        upgBtn.textContent = allOwned
          ? '🔒 BLOQUEAR TODAS LAS MEJORAS'
          : '🔓 DESBLOQUEAR TODAS LAS MEJORAS';
      }

      const savedAdm = readAdminSave();
      const chkMenu = document.getElementById('chkAdmShowOnMenu');
      const saveInfo = document.getElementById('admSaveStatus');
      if (chkMenu) chkMenu.checked = savedAdm ? Boolean(savedAdm.showOnMenu) : true;
      if (saveInfo) {
        saveInfo.textContent = savedAdm
          ? `Guardado Admin activo: TIER ${savedAdm.tier} • $${(savedAdm.cash || 0).toLocaleString()} • ${savedAdm.showOnMenu ? 'Visible en inicio' : 'Oculto en inicio'}`
          : 'Sin Guardado Admin todavía.';
      }
    }

    function applyLiveEdits() {
      const s = getSim();
      if (!s) return;
      const numVal = (id, fb) => {
        const el = document.getElementById(id);
        const n = el ? Number(el.value) : NaN;
        return Number.isFinite(n) ? n : fb;
      };
      s.cash = Math.max(0, Math.round(numVal('admCash', s.cash)));
      s.scrapCargo = Math.max(0, Math.round(numVal('admScrap', s.scrapCargo || 0)));
      s.score = Math.max(0, Math.round(numVal('admScore', s.score)));
      s.tier = Math.max(1, Math.round(numVal('admTier', s.tier)));
      s.tierQuota = 3 + (s.tier - 1) * 2;
      s.hull = clamp(Math.round(numVal('admHull', s.hull)), 1, 100);
      s.fuel = clamp(Math.round(numVal('admFuel', s.fuel)), 0, 100);

      const mPct = clamp(Math.round(numVal('admMarsPct', 0)), 0, 100);
      if (s.marsTerraform) {
        s.marsTerraform.percent = mPct;
        s.marsTerraform.completed = mPct >= 100;
      }
      if (s.planets) {
        for (const pl of s.planets) {
          if (pl.id === 'mars') pl.terraform01 = mPct / 100;
        }
      }
      const mLbl = document.getElementById('admMarsPctLbl');
      if (mLbl) mLbl.textContent = `${mPct}%`;

      if (callbacks.syncHud) callbacks.syncHud();
      if (callbacks.refreshHangarIfOpen) callbacks.refreshHangarIfOpen();
      if (callbacks.onAutoSave && s.gameMode === 'FIDELITY') callbacks.onAutoSave();
      toast('✔ Cambios aplicados en vivo a la partida');
    }

    /* =====================================================================
       TAB 2: CUSTOM PLANET & SOLAR SYSTEM CREATOR
       ===================================================================== */
    function renderBiomeGrid() {
      const grid = document.getElementById('admBiomeGrid');
      if (!grid || !global.ORBITAL_V12) return;
      grid.innerHTML = '';
      for (const b of global.ORBITAL_V12.BIOME_DEFS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'adm-biome-btn' + (selectedBiome === b.key ? ' active' : '');
        btn.textContent = b.label;
        btn.addEventListener('click', () => {
          selectedBiome = b.key;
          renderBiomeGrid();
        });
        grid.appendChild(btn);
      }
    }

    function syncTab2Creator() {
      if (!global.ORBITAL_V12) return;
      renderBiomeGrid();
      const sysSel = document.getElementById('admPlSystem');
      if (sysSel) {
        const cur = sysSel.value || 'SOLAR';
        const systems = global.ORBITAL_V12.getAllSystems();
        sysSel.innerHTML = '';
        for (const sys of systems) {
          const opt = document.createElement('option');
          opt.value = sys.id;
          opt.textContent = sys.isCustom ? `✨ ${sys.name} (Custom)` : sys.name;
          sysSel.appendChild(opt);
        }
        if (systems.some(x => x.id === cur)) sysSel.value = cur;
      }
      renderCustomUniverseList();
    }

    function getDraftPlanetFromForm() {
      const val = (id, fb) => { const el = document.getElementById(id); return el ? el.value : fb; };
      const chk = (id) => { const el = document.getElementById(id); return el ? Boolean(el.checked) : false; };
      return {
        system: val('admPlSystem', 'SOLAR'),
        name: val('admPlName', 'NOVA QUISQUEYA') || 'NOVA QUISQUEYA',
        orbitR: Number(val('admPlOrbit', 540)) || 540,
        r: Number(val('admPlRadius', 18)) || 18,
        speed: Number(val('admPlSpeed', 0.28)),
        gravityLabel: val('admPlGravity', '1.15 G') || '1.15 G',
        tempLabel: val('admPlTemp', '24 °C') || '24 °C',
        biomeKey: selectedBiome,
        tex: selectedBiome,
        color1: val('admPlCol1', '#38bdf8'),
        color2: val('admPlCol2', '#0f172a'),
        atmoColor: val('admPlAtmo', '#7dd3fc'),
        ring: chk('admPlRings'),
        moonCount: parseInt(val('admPlMoons', '1'), 10) || 0,
        isCustom: true
      };
    }

    function drawPreviewFrame() {
      const cvs = document.getElementById('admPreviewCanvas');
      if (!cvs || !global.ORBITAL_V12) return;
      const ctx = cvs.getContext('2d');
      const w = cvs.width, h = cvs.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.65);
      bg.addColorStop(0, '#0f1c38');
      bg.addColorStop(1, '#02040a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      previewAngle += 0.025;
      const draft = getDraftPlanetFromForm();
      const previewR = clamp(draft.r * 1.4, 18, 42);
      global.ORBITAL_V12.drawTexturedPlanet(ctx, draft, w * 0.5, h * 0.5, previewR, previewAngle, true);
    }

    function startPreviewLoop() {
      if (previewAnimReq) return;
      const tick = () => {
        if (!adminOverlay.classList.contains('hidden') && activeTab === 1) {
          drawPreviewFrame();
        }
        previewAnimReq = requestAnimationFrame(tick);
      };
      previewAnimReq = requestAnimationFrame(tick);
    }

    function stopPreviewLoop() {
      if (previewAnimReq) {
        cancelAnimationFrame(previewAnimReq);
        previewAnimReq = null;
      }
    }

    function renderCustomUniverseList() {
      const box = document.getElementById('admCustomList');
      if (!box || !global.ORBITAL_V12) return;
      const systems = global.ORBITAL_V12.getCustomSystems();
      const planets = global.ORBITAL_V12.getCustomPlanets();
      box.innerHTML = '';

      if (!systems.length && !planets.length) {
        box.innerHTML = '<div style="font-size:11px;color:#94a3b8;">Aún no hay planetas ni sistemas custom guardados.</div>';
        return;
      }

      for (const sys of systems) {
        const row = document.createElement('div');
        row.className = 'adm-list-row';
        row.innerHTML = `<div><b style="color:#fde047;">🌟 SISTEMA: ${sys.name}</b><br/><span style="font-size:10px;color:#94a3b8;">Estrella: ${sys.starName}</span></div>`;
        const btns = document.createElement('div');
        btns.style.display = 'flex'; btns.style.gap = '6px';
        const bView = document.createElement('button');
        bView.className = 'adm-mini-btn'; bView.textContent = '🗺️ Plano';
        bView.addEventListener('click', () => {
          closeAdminConsole();
          if (callbacks.jumpToChart) callbacks.jumpToChart(sys.id, 'star_' + sys.id);
        });
        const bDel = document.createElement('button');
        bDel.className = 'adm-mini-btn danger'; bDel.textContent = '🗑️';
        bDel.addEventListener('click', () => {
          global.ORBITAL_V12.deleteCustomSystem(sys.id);
          if (callbacks.onUniverseChanged) callbacks.onUniverseChanged();
          syncTab2Creator();
          syncTab3History();
          toast(`🗑️ Sistema ${sys.name} eliminado`);
        });
        btns.appendChild(bView); btns.appendChild(bDel);
        row.appendChild(btns);
        box.appendChild(row);
      }

      for (const pl of planets) {
        const row = document.createElement('div');
        row.className = 'adm-list-row';
        row.innerHTML = `<div><b style="color:#38bdf8;">🪐 ${pl.name}</b><br/><span style="font-size:10px;color:#94a3b8;">Sistema: ${pl.system} • Lunas: ${pl.moonCount || 0} ${pl.ring ? '• Anillos' : ''}</span></div>`;
        const btns = document.createElement('div');
        btns.style.display = 'flex'; btns.style.gap = '6px';
        const bView = document.createElement('button');
        bView.className = 'adm-mini-btn'; bView.textContent = '🗺️ Ver';
        bView.addEventListener('click', () => {
          closeAdminConsole();
          if (callbacks.jumpToChart) callbacks.jumpToChart(pl.system, pl.id);
        });
        const bDel = document.createElement('button');
        bDel.className = 'adm-mini-btn danger'; bDel.textContent = '🗑️';
        bDel.addEventListener('click', () => {
          global.ORBITAL_V12.deleteCustomPlanet(pl.id);
          if (callbacks.onUniverseChanged) callbacks.onUniverseChanged();
          syncTab2Creator();
          syncTab3History();
          toast(`🗑️ Planeta ${pl.name} eliminado`);
        });
        btns.appendChild(bView); btns.appendChild(bDel);
        row.appendChild(btns);
        box.appendChild(row);
      }
    }

    /* =====================================================================
       TAB 3: CUSTOM HISTORY / TIMELINE CREATOR & JSON EXPORT/IMPORT
       ===================================================================== */
    function syncTab3History() {
      if (!global.ORBITAL_V12) return;
      const sel = document.getElementById('admHistBodySelect');
      if (!sel) return;
      const prev = sel.value || 'earth';
      const all = global.ORBITAL_V12.getAllBodies();
      sel.innerHTML = '';
      for (const b of all) {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = `${b.isCustom ? '✨ ' : ''}${b.name} (${b.system})`;
        sel.appendChild(opt);
      }
      if (all.some(x => x.id === prev)) sel.value = prev;
      loadSelectedBodyHistory();
    }

    function loadSelectedBodyHistory() {
      const sel = document.getElementById('admHistBodySelect');
      if (!sel || !global.ORBITAL_V12) return;
      const body = global.ORBITAL_V12.getAllBodies().find(b => b.id === sel.value);
      if (!body) return;
      const eras = global.ORBITAL_V12.getBodyEras(body, getSim());
      editingEras = eras.map(e => ({
        label: e.label || 'Era',
        color: e.color || '#38bdf8',
        desc: e.desc || '',
        fxType: e.fxType || 'CIVILIZATION'
      }));
      renderErasEditor();
    }

    function renderErasEditor() {
      const list = document.getElementById('admErasList');
      if (!list) return;
      list.innerHTML = '';
      editingEras.forEach((era, idx) => {
        const card = document.createElement('div');
        card.className = 'adm-era-card';

        const fxOptions = DIORAMA_FX_OPTIONS.map(f =>
          `<option value="${f.key}" ${era.fxType === f.key ? 'selected' : ''}>${f.label}</option>`
        ).join('');

        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
            <b style="font-size:11px;color:#fbbf24;">ERA #${idx + 1}</b>
            <button type="button" class="adm-mini-btn danger btn-del-era">🗑️ Quitar</button>
          </div>
          <div class="adm-form-grid">
            <label>Año / Título<input type="text" class="era-lbl" value="${era.label.replace(/"/g, '&quot;')}"/></label>
            <label>Efecto Diorama<select class="era-fx">${fxOptions}</select></label>
            <label>Color<input type="color" class="era-col" value="${era.color}"/></label>
          </div>
          <label style="display:flex;flex-direction:column;gap:3px;font-size:10px;color:#94a3b8;margin-top:6px;">
            Descripción narrativa
            <textarea class="era-desc" rows="2">${era.desc}</textarea>
          </label>
        `;

        card.querySelector('.era-lbl').addEventListener('input', (ev) => { era.label = ev.target.value; });
        card.querySelector('.era-fx').addEventListener('change', (ev) => { era.fxType = ev.target.value; });
        card.querySelector('.era-col').addEventListener('input', (ev) => { era.color = ev.target.value; });
        card.querySelector('.era-desc').addEventListener('input', (ev) => { era.desc = ev.target.value; });
        card.querySelector('.btn-del-era').addEventListener('click', () => {
          editingEras.splice(idx, 1);
          renderErasEditor();
        });
        list.appendChild(card);
      });
    }

    function syncAllAdminViews() {
      syncTab1Editor();
      syncTab2Creator();
      syncTab3History();
    }

    /* =====================================================================
       EVENT LISTENERS
       ===================================================================== */
    document.getElementById('btnAdminAuthOk')?.addEventListener('click', submitAuth);
    document.getElementById('btnAdminAuthCancel')?.addEventListener('click', () => {
      authOverlay.classList.add('hidden');
      if (callbacks.onResumeIfWasPlaying) callbacks.onResumeIfWasPlaying();
    });
    authInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitAuth();
    });

    document.getElementById('btnCloseAdmin')?.addEventListener('click', closeAdminConsole);
    document.getElementById('btnAdmPlayNow')?.addEventListener('click', () => {
      applyLiveEdits();
      adminOverlay.classList.add('hidden');
      stopPreviewLoop();
      if (callbacks.onLaunchEditedPlay) callbacks.onLaunchEditedPlay();
    });

    tabBtns.forEach((b, i) => b && b.addEventListener('click', () => switchTab(i)));

    // Tab 1 live apply + Admin Abuse events + Admin Save
    document.getElementById('btnAdmApplyStats')?.addEventListener('click', applyLiveEdits);
    document.getElementById('admMarsPct')?.addEventListener('input', () => {
      const m = document.getElementById('admMarsPct')?.value || 0;
      const lbl = document.getElementById('admMarsPctLbl');
      if (lbl) lbl.textContent = `${m}%`;
    });

    document.getElementById('btnAdmScrapRain')?.addEventListener('click', () => {
      if (callbacks.spawnScrapRain) callbacks.spawnScrapRain();
      toast('🌧️ ¡Lluvia masiva de chatarra invocada!');
    });
    document.getElementById('btnAdmGiantTrojan')?.addEventListener('click', () => {
      if (callbacks.spawnGiantTrojan) callbacks.spawnGiantTrojan();
      toast('☄️ ¡Jefe Trojano gigante invocado!');
    });
    document.getElementById('btnAdmInfMecha')?.addEventListener('click', () => {
      const s = getSim();
      if (!s) return;
      s.adminInfiniteMecha = !s.adminInfiniteMecha;
      if (s.adminInfiniteMecha) {
        if (s.upgrades) s.upgrades.mecha = true;
        s.abilities.mecha.active = 99;
        s.abilities.mecha.cd = 0;
      } else {
        s.abilities.mecha.active = 0;
      }
      if (callbacks.syncHud) callbacks.syncHud();
      syncTab1Editor();
      toast(s.adminInfiniteMecha ? '🤖 Modo Mecha Infinito ACTIVADO' : '🤖 Modo Mecha Infinito DESACTIVADO');
    });
    document.getElementById('btnAdmDestroyXenoSol')?.addEventListener('click', () => {
      if (callbacks.destroyXenoSolNow) callbacks.destroyXenoSolNow();
      syncTab1Editor();
      toast('💥 ¡Estrella Xeno-Sol destruida instantáneamente!');
    });
    document.getElementById('btnAdmAllUpgrades')?.addEventListener('click', () => {
      const s = getSim();
      if (!s || !global.ORBITAL_V12_SYS) return;
      const allOwned = s.blueprintUnlocked && s.upgrades && Object.values(s.upgrades).every(Boolean);
      const target = !allOwned;
      s.blueprintUnlocked = target;
      for (const def of global.ORBITAL_V12_SYS.UPGRADE_DEFS) {
        s.upgrades[def.id] = target;
      }
      if (callbacks.syncHud) callbacks.syncHud();
      if (callbacks.refreshHangarIfOpen) callbacks.refreshHangarIfOpen();
      syncTab1Editor();
      toast(target ? '🔓 Todas las mejoras y habilidades DESBLOQUEADAS' : '🔒 Todas las mejoras BLOQUEADAS');
    });

    document.getElementById('btnAdmSaveSlot')?.addEventListener('click', () => {
      applyLiveEdits();
      const s = getSim();
      const show = Boolean(document.getElementById('chkAdmShowOnMenu')?.checked);
      writeAdminSave(s, show);
      if (callbacks.onRefreshStartMenu) callbacks.onRefreshStartMenu();
      syncTab1Editor();
      toast(show ? '💾 Guardado Admin guardado y visible en el menú inicial' : '💾 Guardado Admin guardado (oculto en inicio)');
    });
    document.getElementById('chkAdmShowOnMenu')?.addEventListener('change', (e) => {
      setAdminSaveMenuVisibility(e.target.checked);
      if (callbacks.onRefreshStartMenu) callbacks.onRefreshStartMenu();
      syncTab1Editor();
    });
    document.getElementById('btnAdmClearSlot')?.addEventListener('click', () => {
      clearAdminSave();
      if (callbacks.onRefreshStartMenu) callbacks.onRefreshStartMenu();
      syncTab1Editor();
      toast('🗑️ Guardado Admin eliminado');
    });

    // Tab 2 Custom System & Planet Creator
    document.getElementById('btnAdmCreateSystem')?.addEventListener('click', () => {
      if (!global.ORBITAL_V12) return;
      const name = (document.getElementById('admNewSysName')?.value || '').trim();
      if (!name) { toast('Escribe un nombre para el sistema solar', true); return; }
      const sys = global.ORBITAL_V12.addCustomSystem({
        name,
        starName: document.getElementById('admNewSysStar')?.value || '',
        starColor1: document.getElementById('admNewSysCol1')?.value || '#38bdf8',
        starColor2: document.getElementById('admNewSysCol2')?.value || '#7e22ce'
      });
      if (callbacks.onUniverseChanged) callbacks.onUniverseChanged();
      syncTab2Creator();
      syncTab3History();
      const sel = document.getElementById('admPlSystem');
      if (sel) sel.value = sys.id;
      toast(`🌟 Sistema "${sys.name}" creado y viajable en Plano Estelar`);
    });

    document.getElementById('btnAdmAddPlanet')?.addEventListener('click', () => {
      if (!global.ORBITAL_V12) return;
      const draft = getDraftPlanetFromForm();
      if (!draft.name.trim()) { toast('Escribe un nombre para el planeta', true); return; }
      const created = global.ORBITAL_V12.addCustomPlanet(draft);
      if (callbacks.onUniverseChanged) callbacks.onUniverseChanged();
      syncTab2Creator();
      syncTab3History();
      if (callbacks.playSuccess) callbacks.playSuccess();
      toast(`✨ "${created.name}" añadido al universo y Plano Estelar!`);
    });

    // Tab 3 History Editor & JSON Export/Import
    document.getElementById('admHistBodySelect')?.addEventListener('change', loadSelectedBodyHistory);
    document.getElementById('btnAdmAddEra')?.addEventListener('click', () => {
      editingEras.push({
        label: 'Nueva Era • Evento Cósmico',
        color: '#38bdf8',
        desc: 'Describe aquí lo ocurrido en esta época del planeta.',
        fxType: 'CIVILIZATION'
      });
      renderErasEditor();
    });
    document.getElementById('btnAdmSaveHistory')?.addEventListener('click', () => {
      const id = document.getElementById('admHistBodySelect')?.value;
      if (!id || !global.ORBITAL_V12) return;
      global.ORBITAL_V12.setCustomHistory(id, editingEras);
      toast('💾 Historia evolutiva guardada en localStorage');
    });
    document.getElementById('btnAdmResetHistory')?.addEventListener('click', () => {
      const id = document.getElementById('admHistBodySelect')?.value;
      if (!id || !global.ORBITAL_V12) return;
      global.ORBITAL_V12.setCustomHistory(id, null);
      loadSelectedBodyHistory();
      toast('↺ Historia restaurada a la original');
    });
    document.getElementById('btnAdmPreviewDiorama')?.addEventListener('click', () => {
      const id = document.getElementById('admHistBodySelect')?.value;
      if (!id || !global.ORBITAL_V12) return;
      global.ORBITAL_V12.setCustomHistory(id, editingEras);
      const body = global.ORBITAL_V12.getAllBodies().find(b => b.id === id);
      if (body && callbacks.openBodyDiorama) callbacks.openBodyDiorama(body);
    });

    document.getElementById('btnAdmExportJson')?.addEventListener('click', () => {
      const box = document.getElementById('admJsonBox');
      if (box && global.ORBITAL_V12) {
        box.value = global.ORBITAL_V12.exportUniverseJson();
        toast('📤 JSON exportado al cuadro de texto');
      }
    });
    document.getElementById('btnAdmCopyJson')?.addEventListener('click', () => {
      const box = document.getElementById('admJsonBox');
      if (!box) return;
      if (!box.value && global.ORBITAL_V12) box.value = global.ORBITAL_V12.exportUniverseJson();
      box.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(box.value).catch(() => {});
      }
      toast('📋 JSON copiado');
    });
    document.getElementById('btnAdmImportJson')?.addEventListener('click', () => {
      const box = document.getElementById('admJsonBox');
      if (!box || !global.ORBITAL_V12) return;
      try {
        global.ORBITAL_V12.importUniverseJson(box.value);
        if (callbacks.onUniverseChanged) callbacks.onUniverseChanged();
        syncTab2Creator();
        syncTab3History();
        toast('📥 Planetas e historias JSON importados correctamente');
      } catch (err) {
        toast('❌ Error en el JSON: revisa el formato', true);
      }
    });

    return {
      openAdminEntry,
      closeAdminConsole,
      isOpen: () => !adminOverlay.classList.contains('hidden') || !authOverlay.classList.contains('hidden'),
      handleBack: () => {
        if (!authOverlay.classList.contains('hidden')) {
          authOverlay.classList.add('hidden');
          if (callbacks.onResumeIfWasPlaying) callbacks.onResumeIfWasPlaying();
          return true;
        }
        if (!adminOverlay.classList.contains('hidden')) {
          closeAdminConsole();
          return true;
        }
        return false;
      }
    };
  }

  global.ORBITAL_V13_ADMIN = {
    readAdminSave,
    writeAdminSave,
    setAdminSaveMenuVisibility,
    clearAdminSave,
    createAdminController
  };
})(window);
