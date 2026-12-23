/* ==========================================================================
   RMB FX RADAR — Calm, Human-First iPhone PWA Controller
   Engineered around 8 core UX principles:
   1. System judges first   2. Hide irrelevant noise   3. Automate silently
   4. Consistent everywhere 5. Tap responds & reverses 6. Never interrupt
   7. Easy common / safe destructive   8. Self-explanatory UI
   ========================================================================== */

(function () {
  'use strict';

  const STATE = {
    dashboard: null,
    news: null,
    activeTab: 'overview',
    tabScroll: { overview: 0, canal: 0, rrr: 0, news: 0, strategy: 0 },
    activeCanal: 'lake',
    activeChainDir: 'hike',
    activeChainStep: 0,
    activeNewsFilter: 'all',
    newsExpanded: false,
    activeRole: 'personal',
    activeTrendWindow: '14d',
    showAllAlerts: false,
    guideDetailOpen: false,
    inspectedZone: null,
    openSections: {
      factors: false,
      sandbox: false,
      backtest: false,
      audit: false,
      'rrr-history': false,
      provenance: false,
    },
    simMode: false,
    simThermo: null,
    activePreset: null,
    lastSimSnapshot: null, // For 1-tap Undo after resetting simulation
    lastLiveFetchMs: 0,
    patClearArmed: false,
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, opts = {}) {
    const el = $('#toast');
    const msgEl = $('#toast-msg');
    const actEl = $('#toast-action');
    if (!el || !msgEl) return;

    msgEl.textContent = msg;
    if (actEl) {
      if (opts.actionLabel && typeof opts.onAction === 'function') {
        actEl.textContent = opts.actionLabel;
        actEl.hidden = false;
        actEl.onclick = () => {
          el.classList.remove('show');
          opts.onAction();
        };
      } else {
        actEl.hidden = true;
        actEl.onclick = null;
      }
    }

    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), opts.ms || 2800);
  }

  // Returns active thermometer consistently everywhere (simulated when simulating, live otherwise)
  function getActiveThermo() {
    if (STATE.simMode && STATE.simThermo) return STATE.simThermo;
    return STATE.dashboard?.thermometer;
  }

  // =========================================================================
  // 1. INITIALIZATION & AUTO-FRESHNESS (Never interrupts user)
  // =========================================================================

  async function init() {
    initTheme();
    bindStaticControls();
    registerServiceWorker();
    syncSettingsUI();

    // Instant 0ms hydration from bundled snapshot.js
    if (window.__INITIAL_DASHBOARD__ && window.__INITIAL_NEWS__) {
      STATE.dashboard = JSON.parse(JSON.stringify(window.__INITIAL_DASHBOARD__));
      STATE.news = JSON.parse(JSON.stringify(window.__INITIAL_NEWS__));
      syncCalcSpotFromData();
      syncWhatIfSlidersFromLive();
      renderAll();
      updateSyncLabel(`已同步 · ${STATE.dashboard.meta.generated_cst}`, false);
    }

    // Silent background check for newer JSON snapshot + live CORS FX
    try {
      const bust = `?v=${Date.now()}`;
      const [dashRes, newsRes] = await Promise.all([
        fetch(`./data/dashboard.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`./data/news.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      if (dashRes && newsRes) {
        STATE.dashboard = dashRes;
        STATE.news = newsRes;
        if (!STATE.simMode) syncWhatIfSlidersFromLive();
        syncCalcSpotFromData();
        renderAllSafe();
        updateSyncLabel(`云端快照 · ${STATE.dashboard.meta.generated_cst}`, false);
      } else if (!STATE.dashboard) {
        throw new Error('Snapshot unavailable');
      }
      refreshLiveQuotesSilent();
    } catch (err) {
      if (!STATE.dashboard) {
        updateSyncLabel('暂未获取到数据，请点刷新', false);
      }
    }

    // Auto-refresh quietly when user returns to the app after > 5 minutes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - STATE.lastLiveFetchMs > 5 * 60 * 1000) {
        refreshLiveQuotesSilent();
      }
    });
  }

  function updateSyncLabel(text, isLoading) {
    const lbl = $('#sync-time-label');
    const dot = $('#sync-dot');
    if (lbl) lbl.textContent = text;
    if (dot) dot.classList.toggle('loading', Boolean(isLoading));
  }

  // =========================================================================
  // 2. DUAL-TRACK LIVE REFRESH (Browser CORS + Optional Cloud Actions)
  // =========================================================================

  async function fetchBrowserLiveFX() {
    const endpoints = [
      {
        name: 'Open-ER',
        url: 'https://open.er-api.com/v6/latest/USD',
        parse: (j) => ({
          usd_cny: j?.rates?.CNY,
          usd_jpy: j?.rates?.JPY,
          eur_usd: j?.rates?.EUR ? 1 / j.rates.EUR : null,
        }),
      },
      {
        name: 'ECB',
        url: 'https://api.frankfurter.app/latest?from=USD&to=CNY,JPY,EUR,HKD',
        parse: (j) => ({
          usd_cny: j?.rates?.CNY,
          usd_jpy: j?.rates?.JPY,
          eur_usd: j?.rates?.EUR ? 1 / j.rates.EUR : null,
        }),
      },
    ];

    for (const ep of endpoints) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(ep.url, { signal: ctrl.signal });
        clearTimeout(tid);
        if (!res.ok) continue;
        const parsed = ep.parse(await res.json());
        if (parsed.usd_cny && parsed.usd_jpy) {
          return { ok: true, source: ep.name, ...parsed };
        }
      } catch (_) {
        // Fallback to next public endpoint
      }
    }
    return { ok: false };
  }

  async function refreshLiveQuotesSilent() {
    if (!STATE.dashboard) return;
    const live = await fetchBrowserLiveFX();
    STATE.lastLiveFetchMs = Date.now();
    if (live.ok) applyLiveFXToState(live);
  }

  async function handleOneTapRefresh() {
    const btn = $('#btn-live-refresh');
    if (btn) btn.classList.add('spinning');
    updateSyncLabel('正在更新实时行情…', true);

    try {
      const bust = `?v=${Date.now()}`;
      const [dashRes, newsRes, live] = await Promise.all([
        fetch(`./data/dashboard.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`./data/news.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetchBrowserLiveFX(),
      ]);

      STATE.lastLiveFetchMs = Date.now();
      if (dashRes) STATE.dashboard = dashRes;
      if (newsRes) STATE.news = newsRes;

      if (live.ok && STATE.dashboard) {
        applyLiveFXToState(live);
        showToast(`已更新至最新公开行情 (${live.source})`);
      } else if (STATE.dashboard) {
        renderAllSafe();
        updateSyncLabel(`已同步 · ${STATE.dashboard.meta.generated_cst}`, false);
        showToast('已同步最新云端公开快照');
      } else {
        updateSyncLabel('当前网络受限', false);
        showToast('网络暂不可达，请稍后再试');
      }
    } catch (_) {
      updateSyncLabel(STATE.dashboard ? `已同步 · ${STATE.dashboard.meta.generated_cst}` : '网络波动', false);
      showToast('遇到网络波动，已保留当前数据');
    } finally {
      if (btn) btn.classList.remove('spinning');
    }
  }

  function applyLiveFXToState(live) {
    const d = STATE.dashboard;
    if (!d) return;

    d.quotes.usd_cny_spot = Number(live.usd_cny.toFixed(4));
    d.quotes.usdjpy = Number(live.usd_jpy.toFixed(2));
    if (live.eur_usd) d.quotes.eurusd = Number(live.eur_usd.toFixed(4));

    d.quotes.cnh_cny_bp = Number(((d.quotes.usd_cnh_spot - d.quotes.usd_cny_spot) * 10000).toFixed(1));
    d.model_inputs.usdjpy = d.quotes.usdjpy;
    d.model_inputs.cnh_cny_bp = d.quotes.cnh_cny_bp;
    d.thermometer = window.FXEngine.computeThermometer(d.model_inputs);

    // Keep 1W/2W/MoM/YoY deltas synced with live reading
    if (d.thermometer_trends?.daily_14d?.length) {
      const tr = d.thermometer_trends;
      const lastPt = tr.daily_14d[tr.daily_14d.length - 1];
      lastPt.rert = d.thermometer.rert;
      lastPt.pit = d.thermometer.pit;
      lastPt.usdcny = d.quotes.usd_cny_spot;
      ['w1', 'w2', 'mom', 'yoy'].forEach((k) => {
        if (!tr[k]) return;
        tr[k].delta_rert = Number((d.thermometer.rert - tr[k].base_rert).toFixed(1));
        tr[k].delta_pit = Number((d.thermometer.pit - tr[k].base_pit).toFixed(1));
        tr[k].delta_usdcny_pips = Math.round((d.quotes.usd_cny_spot - tr[k].base_usdcny) * 10000);
        tr[k].rmb_chg_pct = tr[k].base_usdcny > 0
          ? Number((((tr[k].base_usdcny - d.quotes.usd_cny_spot) / tr[k].base_usdcny) * 100).toFixed(2))
          : 0;
      });
    }

    if (d.provenance.usd_cny_spot) {
      d.provenance.usd_cny_spot.value = d.quotes.usd_cny_spot.toFixed(4);
      d.provenance.usd_cny_spot.cutoff = `实时直连 (${live.source})`;
    }
    if (d.provenance.usdjpy) {
      d.provenance.usdjpy.value = d.quotes.usdjpy.toFixed(2);
      d.provenance.usdjpy.cutoff = `实时直连 (${live.source})`;
    }

    const nowStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    updateSyncLabel(`实时 ${nowStr} · ${live.source}`, false);

    // Never interrupt active What-If simulation sliders or active calculator input!
    if (!STATE.simMode) syncWhatIfSlidersFromLive();
    syncCalcSpotFromData();
    renderAllSafe();
  }

  // Safe re-render that NEVER interrupts focused form inputs or scrolls the user
  function renderAllSafe() {
    if (!STATE.dashboard) return;
    const activeEl = document.activeElement;
    const isTypingInCalc = activeEl && activeEl.closest && activeEl.closest('#calc-section');
    renderTicker();
    renderOverviewTab();
    renderCanalTab();
    renderRrrTab();
    renderNewsTab();
    renderStrategyTab(!isTypingInCalc);
  }

  function renderAll() {
    renderAllSafe();
  }

  async function triggerGitHubActions() {
    const pat = (localStorage.getItem('rmb_fx_gh_pat') || '').trim();
    const statusEl = $('#actions-dispatch-status');
    if (!pat) return;
    if (statusEl) statusEl.textContent = '正在唤醒云端抓取全网官方数据…';
    try {
      const resp = await fetch(
        'https://api.github.com/repos/ppqaf/rmb-fx-radar/actions/workflows/update-data.yml/dispatches',
        {
          method: 'POST',
          headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${pat}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ref: 'main' }),
        }
      );
      if (resp.status === 204) {
        if (statusEl) statusEl.textContent = '已触发云端全量更新，约 40 秒后自动完成，届时点顶部「刷新」即可查看。';
        showToast('已触发云端全量抓取');
      } else {
        if (statusEl) statusEl.textContent = `触发失败 (HTTP ${resp.status})，请确认 Token 拥有 Actions: Write 权限。`;
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = `网络请求异常：${e.message}`;
    }
  }

  // =========================================================================
  // 3. TOP TICKER STRIP (Unified color semantics: green = RMB strong, red = weak)
  // =========================================================================

  function renderTicker() {
    const q = STATE.dashboard.quotes;
    const a = STATE.dashboard.official_anchors;
    const items = [
      { id: 'usd_cny_parity', name: '中间价', val: q.usd_cny_parity.toFixed(4), chg: `${q.usd_cny_parity_bp <= 0 ? '强' : '弱'}${Math.abs(q.usd_cny_parity_bp)}bp`, cls: q.usd_cny_parity_bp <= 0 ? 'text-jade' : 'text-crimson' },
      { id: 'usd_cny_spot', name: '在岸CNY', val: q.usd_cny_spot.toFixed(4), chg: `${q.usd_cny_chg_pct <= 0 ? '升' : '贬'}${Math.abs(q.usd_cny_chg_pct).toFixed(2)}%`, cls: q.usd_cny_chg_pct <= 0 ? 'text-jade' : 'text-crimson' },
      { id: 'usd_cnh_spot', name: '离岸CNH', val: q.usd_cnh_spot.toFixed(4), chg: `差${q.cnh_cny_bp >= 0 ? '+' : ''}${q.cnh_cny_bp}bp`, cls: Math.abs(q.cnh_cny_bp) > 250 ? 'text-amber' : 'text-ice' },
      { id: 'fx_deposit_rrr', name: '外汇存准率', val: `${a.fx_deposit_rrr_pct.toFixed(1)}%`, chg: '11月上调', cls: 'text-gold' },
      { id: 'dxy', name: '美元DXY', val: q.dxy.toFixed(2), chg: `${q.dxy_chg_pct >= 0 ? '+' : ''}${q.dxy_chg_pct.toFixed(2)}%`, cls: q.dxy_chg_pct >= 0 ? 'text-crimson' : 'text-jade' },
      { id: 'spread10y', name: '中美10Y差', val: `${q.spread10y.toFixed(2)}%`, chg: `美${q.us10y.toFixed(2)}%`, cls: 'text-crimson' },
      { id: 'cfets_index', name: 'CFETS', val: q.cfets.toFixed(2), chg: `${q.cfets_chg >= 0 ? '+' : ''}${q.cfets_chg}`, cls: 'text-gold' },
      { id: 'usdjpy', name: '美日JPY', val: q.usdjpy.toFixed(2), chg: 'BOJ 1.5%', cls: 'text-amber' },
    ];

    $('#ticker-track').innerHTML = items
      .map(
        (it) => `
      <button class="ticker-chip" data-provenance="${it.id}" type="button">
        <span class="tk-name">${it.name}</span>
        <span class="tk-val">${it.val}</span>
        <span class="tk-chg ${it.cls}">${it.chg}</span>
      </button>`
      )
      .join('');
  }

  // =========================================================================
  // 4. TAB 1: OVERVIEW (Calm, Glanceable, Self-Explanatory)
  // =========================================================================

  function renderOverviewTab() {
    const d = STATE.dashboard;
    const t = getActiveThermo();
    if (!t) return;

    // Simulation mode banner visibility (Only appears when simulating!)
    const simBanner = $('#sim-mode-banner');
    if (simBanner) simBanner.hidden = !STATE.simMode;
    const resetBtn = $('#btn-reset-whatif');
    if (resetBtn) resetBtn.hidden = !STATE.simMode;

    // Regime badge
    const rb = $('#regime-badge');
    rb.textContent = t.regime_name;
    rb.className = `regime-badge ${t.regime_code === 'internal_flow' ? 'internal' : 'external'}`;

    // System Daily Verdict (System judges first!)
    const v = window.FXEngine.getDailyVerdict(t, d.quotes);
    const vEl = $('#daily-verdict-banner');
    if (vEl) {
      vEl.className = `verdict-banner ${v.tone}`;
      vEl.innerHTML = `
        <div class="vb-top">
          <span class="vb-tag">${STATE.simMode ? '🧪 模拟结论 · ' : '今日结论 · '}${v.tag}</span>
          <button class="vb-jump" id="btn-jump-calc" type="button">算算换汇划算吗 →</button>
        </div>
        <p class="vb-title">${v.title}</p>
        <p class="vb-action">${v.action}</p>`;
    }

    // Dual-layer Gauges
    window.FXCharts.drawRertGauge($('#canvas-rert-gauge'), t.rert, t.zone.color);
    window.FXCharts.drawPitBar($('#canvas-pit-bar'), t.pit);

    const zPill = $('#rert-zone-pill');
    zPill.textContent = t.zone.label;
    zPill.style.color = t.zone.color;
    zPill.style.background = `${t.zone.color}22`;
    $('#rert-static-compare').textContent = `静态等权参考 ${t.rert_static.toFixed(1)}℃`;

    // Self-explanatory PIT & Scissor statuses
    const pitDesc = window.FXEngine.describePit(t.pit);
    $('#pit-readout').textContent = `${t.pit >= 0 ? '+' : ''}${t.pit.toFixed(1)}`;
    $('#pit-readout').className = `mono ${pitDesc.cls}`;
    $('#pit-status-text').textContent = pitDesc.text;
    $('#pit-status-text').className = `mini-status ${pitDesc.cls}`;

    const scDesc = window.FXEngine.describeScissor(t.scissor);
    $('#scissor-readout').textContent = `${t.scissor >= 0 ? '+' : ''}${t.scissor.toFixed(1)}℃`;
    $('#scissor-status-text').textContent = scDesc.text;
    $('#scissor-status-text').className = `mini-status ${scDesc.cls}`;
    $('#scissor-explain').textContent = `内部结汇 ${t.dimensions.T2.toFixed(1)}℃ vs 外部利差 ${t.dimensions.T1.toFixed(1)}℃`;

    // Plain-Chinese Readout Guide & Interactive 5-Zone Ruler
    renderThermometerGuide(t);

    // Recent 1W / 2W / MoM / YoY Trends
    renderRecentTrends(d.thermometer_trends, d.thermometer);

    // Smart Alerts (Show only triggered by default; tap to show all 5, tap again to collapse)
    renderSmartAlerts(d.alerts);

    // Disclosure A preview pills + 12 factors
    renderFactorsSection(d, t);

    // Disclosure B What-If output
    renderWhatIfOutput();

    // Disclosure C Historical Backtest (only draw canvas if visible to avoid blank/wasted work)
    renderBacktestSection(d, t);
  }

  function renderThermometerGuide(thermo) {
    const box = $('#thermo-guide-box');
    if (!box) return;
    const g = window.FXEngine.explainThermometer(thermo);
    const inspectedObj = STATE.inspectedZone
      ? g.zones.find((z) => z.code === STATE.inspectedZone)
      : null;

    box.innerHTML = `
      <div class="guide-head" style="justify-content:space-between;">
        <span>💡 怎么看当前 ${thermo.rert.toFixed(1)}℃？</span>
        <button class="text-btn" id="btn-toggle-guide-detail" type="button" style="padding:0;font-size:11.5px;">
          ${STATE.guideDetailOpen ? '收起详解 ▴' : '展开详解 ▾'}
        </button>
      </div>
      <p class="guide-text" style="margin-bottom:${STATE.guideDetailOpen ? '8px' : '10px'}">
        <strong>${g.headline}</strong>
      </p>
      ${
        STATE.guideDetailOpen
          ? `<p class="guide-text">${g.meaning}</p><p class="guide-rule">${g.slideRule}</p>`
          : ''
      }
      <div class="zone-ruler">
        ${g.zones
          .map(
            (z) => `
          <button class="zone-cell ${thermo.zone.code === z.code ? 'active' : ''} ${STATE.inspectedZone === z.code ? 'inspected' : ''}" data-zone-inspect="${z.code}" type="button">
            <div class="zc-bar" style="background:${z.color}"></div>
            <span class="zc-deg">${z.range}</span>
            <strong style="color:${z.color}">${z.name}</strong>
          </button>`
          )
          .join('')}
      </div>
      ${
        inspectedObj
          ? `<div class="zone-inspect-note">
               <span><strong style="color:${inspectedObj.color}">${inspectedObj.range} ${inspectedObj.name}：</strong>${inspectedObj.desc}</span>
               <button class="text-btn" data-zone-inspect="${inspectedObj.code}" type="button" style="padding:0 4px;">收起</button>
             </div>`
          : ''
      }`;
  }

  function renderRecentTrends(trends, thermo) {
    const grid = $('#trend-kpi-grid');
    if (!grid || !trends) return;

    const cards = [
      { key: 'w1',  title: '近1周变化',       subPrefix: `较 ${trends.w1?.base_date?.slice(5) || '--'}` },
      { key: 'w2',  title: '近2周变化',       subPrefix: `较 ${trends.w2?.base_date?.slice(5) || '--'}` },
      { key: 'mom', title: '环比 (较上月)',    subPrefix: `较 ${trends.mom?.base_date || '2026-11'}` },
      { key: 'yoy', title: '同比 (较去年同期)', subPrefix: `较 ${trends.yoy?.base_date || '2025-12'}` },
    ];

    grid.innerHTML = cards
      .map((c) => {
        const it = trends[c.key];
        if (!it) return '';
        const d = it.delta_rert;
        const badgeCls = d > 0.3 ? 'up' : d < -0.3 ? 'down' : 'flat';
        const badgeTxt = d > 0.3 ? '升温偏强' : d < -0.3 ? '降温承压' : '高位持平';
        const deltaCol = d > 0.3 ? 'text-jade' : d < -0.3 ? 'text-crimson' : 'text-ice';
        const fxTxt =
          it.rmb_chg_pct >= 0
            ? `人民币升 +${it.rmb_chg_pct.toFixed(2)}%`
            : `人民币调 ${it.rmb_chg_pct.toFixed(2)}%`;
        return `
        <div class="trend-kpi-card">
          <div class="tk-top">
            <span class="tk-title">${c.title}</span>
            <span class="tk-badge ${badgeCls}">${badgeTxt}</span>
          </div>
          <div class="tk-delta ${deltaCol}">${d >= 0 ? '+' : ''}${d.toFixed(1)}℃</div>
          <div class="tk-meta">
            ${c.subPrefix} (${it.base_rert.toFixed(1)}℃→${thermo.rert.toFixed(1)}℃)<br/>
            汇价 ${it.base_usdcny.toFixed(3)} · ${fxTxt}
          </div>
        </div>`;
      })
      .join('');

    const chip = $('#trend-direction-chip');
    if (chip && trends.w2) {
      const d2 = trends.w2.delta_rert;
      chip.textContent = d2 <= -1.5 ? '近2周持续降温' : d2 >= 1.5 ? '近2周回暖升温' : '近2周高位横盘';
    }

    $$('#trend-window-switch .seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.window === STATE.activeTrendWindow)
    );
    const full = trends.daily_14d || [];
    const slice = STATE.activeTrendWindow === '7d' ? full.slice(-6) : full;
    window.FXCharts.drawRecentThermoChart($('#canvas-thermo-recent'), slice);

    const vbox = $('#trend-verdict-box');
    if (vbox) {
      vbox.innerHTML = `<strong>近期趋势结论：</strong>${window.FXEngine.diagnoseTrends(trends, thermo)}`;
    }
  }

  function renderSmartAlerts(alerts) {
    const triggered = alerts.filter((a) => a.triggered);
    const toggleBtn = $('#btn-toggle-all-alerts');
    if (toggleBtn) {
      toggleBtn.textContent = STATE.showAllAlerts ? '只看告警项 ▴' : `展开全部${alerts.length}条 ▾`;
      toggleBtn.setAttribute('aria-expanded', String(STATE.showAllAlerts));
    }

    const listToShow = STATE.showAllAlerts ? alerts : triggered;
    if (!STATE.showAllAlerts && triggered.length === 0) {
      $('#alert-list').innerHTML = `
        <div class="alert-row ok">
          <div class="alert-left">
            <span class="alert-dot"></span>
            <div class="alert-text">
              <strong>全部 5 项拐点指标均在安全区</strong>
              <small>未触发中间价异常、离岸抽水或政策极值警报</small>
            </div>
          </div>
          <span class="alert-val text-jade">安全</span>
        </div>`;
      return;
    }

    $('#alert-list').innerHTML = listToShow
      .map(
        (a) => `
      <div class="alert-row ${a.severity}">
        <div class="alert-left">
          <span class="alert-dot"></span>
          <div class="alert-text">
            <strong>${esc(a.title)}</strong>
            <small>${esc(a.rule)}</small>
          </div>
        </div>
        <span class="alert-val">${esc(a.current)}</span>
      </div>`
      )
      .join('');
  }

  function renderFactorsSection(d, t) {
    // Compact preview pills always visible even when drawer is collapsed!
    const preview = $('#factors-preview-pills');
    if (preview) {
      preview.innerHTML = `
        <span class="dt-pill" style="color:var(--ice)">外部 ${t.dimensions.T1.toFixed(0)}°</span>
        <span class="dt-pill" style="color:var(--jade)">结汇 ${t.dimensions.T2.toFixed(0)}°</span>
        <span class="dt-pill" style="color:var(--gold)">政策 ${t.dimensions.T3.toFixed(0)}°</span>
        <span class="dt-pill" style="color:var(--amber)">情绪 ${t.dimensions.T4.toFixed(0)}°</span>`;
    }

    const dimMeta = [
      { k: 'T1', name: 'T1 外部宏观与利差', col: 'var(--ice)' },
      { k: 'T2', name: 'T2 跨境资金与收支', col: 'var(--jade)' },
      { k: 'T3', name: 'T3 离岸与政策防线', col: 'var(--gold)' },
      { k: 'T4', name: 'T4 估值与新闻情绪', col: 'var(--amber)' },
    ];
    $('#dim-bars').innerHTML = dimMeta
      .map((m) => {
        const score = t.dimensions[m.k];
        const wPct = Math.round(t.weights[m.k] * 100);
        const contrib = t.contributions[m.k];
        return `
        <div class="dim-card">
          <div class="dim-top">
            <div>
              <span class="dim-name">${m.name}</span>
              <span class="dim-meta"> · 权重 ${wPct}% · 贡献 ${contrib >= 0 ? '+' : ''}${contrib}</span>
            </div>
            <span class="dim-score" style="color:${m.col}">${score.toFixed(1)}℃</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${score}%;background:${m.col}"></div>
          </div>
        </div>`;
      })
      .join('');

    const q = d.quotes;
    const a = d.official_anchors;
    const factors = [
      { prov: 'dxy', name: '美元指数 DXY', val: q.dxy.toFixed(2), sub: 'T1 · 外部强美元' },
      { prov: 'spread10y', name: '中美10Y利差', val: `${q.spread10y.toFixed(2)}%`, sub: `中${q.cn10y.toFixed(2)}% / 美${q.us10y.toFixed(2)}%` },
      { prov: 'usdjpy', name: '美元/日元', val: q.usdjpy.toFixed(2), sub: `BOJ ${a.boj_rate} · 亚洲比价` },
      { prov: 'fx_settlement', name: '银行月度结售汇', val: `+${a.fx_settlement_monthly_usd_bn}亿`, sub: '1–11月累计 +5,023亿' },
      { prov: 'fx_settlement', name: '结汇率−售汇率', val: `+${a.settle_minus_sales_pct.toFixed(1)}pct`, sub: '结汇63.1% vs 售汇61.1%' },
      { prov: 'usd_cny_parity', name: '中间价官方定盘', val: q.usd_cny_parity.toFixed(4), sub: `影子偏离 ${d.model_inputs.fixing_dev >= 0 ? '+' : ''}${d.model_inputs.fixing_dev}bp` },
      { prov: 'usd_cnh_spot', name: '离在岸基差', val: `${q.cnh_cny_bp >= 0 ? '+' : ''}${q.cnh_cny_bp}bp`, sub: `CNH ${q.usd_cnh_spot.toFixed(4)}` },
      { prov: 'cnh_hibor', name: 'CNH HIBOR', val: `${q.hibor_on.toFixed(2)}% / ${q.hibor_3m.toFixed(2)}%`, sub: '隔夜 / 3M (TMA定盘)' },
      { prov: 'hk_cny_deposits', name: '香港人民币存款', val: `${q.hk_cny_dep_yi.toLocaleString()}亿`, sub: `同比 ${q.hk_cny_dep_yoy >= 0 ? '+' : ''}${q.hk_cny_dep_yoy}% (HKMA)` },
      { prov: 'cfets_index', name: 'CFETS 篮子指数', val: q.cfets.toFixed(2), sub: `BIS ${q.bis_index} · SDR ${q.sdr_index}` },
      { prov: 'fx_deposit_rrr', name: '外汇存款准备金率', val: `${a.fx_deposit_rrr_pct.toFixed(1)}%`, sub: `1Y掉期 ${a.swap_1y_pips}pips` },
      { prov: 'northbound_proxy', name: '境外情绪代理 FXI', val: q.fxi ? `$${q.fxi.toFixed(2)}` : '--', sub: `恒指 ${q.hsi ? Math.round(q.hsi) : '--'} · 金 $${Math.round(q.gold_usd)}` },
    ];

    $('#factor-grid').innerHTML = factors
      .map(
        (f) => `
      <button class="factor-btn" data-provenance="${f.prov}" type="button">
        <span class="factor-label"><span>${f.name}</span><span>ⓘ</span></span>
        <span class="factor-val">${f.val}</span>
        <span class="factor-sub">${f.sub}</span>
      </button>`
      )
      .join('');
  }

  function renderBacktestSection(d, t) {
    if (STATE.openSections.backtest) {
      window.FXCharts.drawBacktestChart($('#canvas-backtest'), d.backtest_14);
    }
    const keyMarks = d.backtest_14.filter((r) => r.event.includes('★') || r.date === '2026-12');
    $('#milestone-list').innerHTML = keyMarks
      .map(
        (m) => `
      <div class="milestone-item">
        <div><strong class="mono text-gold">${m.date}</strong> · ${esc(m.event)}</div>
        <span class="mono" style="white-space:nowrap">RERT ${m.rert}℃ / PIT ${m.pit >= 0 ? '+' : ''}${m.pit}</span>
      </div>`
      )
      .join('');
    const regEx = $('#regime-explain');
    if (regEx) {
      regEx.textContent = `${t.regime_desc}（当前180日滚动Beta = ${d.quotes.beta_180d.toFixed(3)}，外部T1权重 ${(t.weights.T1 * 100).toFixed(0)}% / 内部T2权重 ${(t.weights.T2 * 100).toFixed(0)}%）`;
    }
  }

  // =========================================================================
  // WHAT-IF SANDBOX (Consistent everywhere + Tap-again-to-undo + Safe Undo toast)
  // =========================================================================

  function syncWhatIfSlidersFromLive() {
    if (!STATE.dashboard) return;
    const inp = STATE.dashboard.model_inputs;
    $('#sim-dxy').value = inp.dxy;
    $('#sim-spread').value = inp.spread10y;
    $('#sim-settle').value = inp.fx_settle;
    $('#sim-dev').value = inp.fixing_dev;
    $('#sim-cfets').value = inp.cfets;
    STATE.simMode = false;
    STATE.simThermo = null;
    STATE.activePreset = null;
    $$('#whatif-presets .preset-chip').forEach((b) => b.classList.remove('active'));
    updateWhatIfLabels();
  }

  function readSimSliderParams() {
    return {
      dxy: Number($('#sim-dxy').value),
      spread10y: Number($('#sim-spread').value),
      fx_settle: Number($('#sim-settle').value),
      fixing_dev: Number($('#sim-dev').value),
      cfets: Number($('#sim-cfets').value),
    };
  }

  function updateWhatIfLabels() {
    $('#val-sim-dxy').textContent = Number($('#sim-dxy').value).toFixed(1);
    $('#val-sim-spread').textContent = `${Number($('#sim-spread').value).toFixed(2)}%`;
    const s = Number($('#sim-settle').value);
    $('#val-sim-settle').textContent = `${s >= 0 ? '+' : ''}${s}亿`;
    const dv = Number($('#sim-dev').value);
    $('#val-sim-dev').textContent = `${dv >= 0 ? '+' : ''}${dv} bp`;
    $('#val-sim-cfets').textContent = Number($('#sim-cfets').value).toFixed(1);
  }

  function renderWhatIfOutput() {
    if (!STATE.dashboard) return;
    updateWhatIfLabels();
    const base = { ...STATE.dashboard.model_inputs };
    const p = readSimSliderParams();
    const simInput = {
      ...base,
      dxy: p.dxy,
      spread10y: p.spread10y,
      fx_settle: p.fx_settle,
      avg_3m_settlement: p.fx_settle,
      fixing_dev: p.fixing_dev,
      cfets: p.cfets,
      settle_gap: p.fx_settle >= 500 ? 4.5 : p.fx_settle <= 0 ? -5.0 : base.settle_gap,
      beta_180d: p.fx_settle < 100 ? 0.55 : base.beta_180d,
    };

    const res = window.FXEngine.computeThermometer(simInput);
    if (STATE.simMode) {
      STATE.simThermo = res;
    }

    let policyHint = '央行维持常态离岸央票与双向弹性中间价，无需动用强硬工具。';
    if (res.pit >= 55) {
      policyHint = '⚠️ 触发防升值“踩刹车”红线：高概率下调跨境融资参数（1.75→1.50）、续调外汇存准率（6%→8%）并定出偏弱中间价。';
    } else if (res.pit <= -55 || res.rert < 25) {
      policyHint = '🚨 触发防贬值托底红线：高概率重启 20% 远期售汇风险准备金率、下调外汇存准率（6%→4%）并香港高息发央票托底。';
    }

    $('#sim-output-box').innerHTML = `
      <div class="sim-metrics-row">
        <div class="sim-kpi">
          <span>推演温度</span>
          <strong style="color:${res.zone.color}">${res.rert.toFixed(1)}℃</strong>
        </div>
        <div class="sim-kpi">
          <span>推演 PIT</span>
          <strong style="color:${res.pit >= 55 ? 'var(--amber)' : res.pit <= -55 ? 'var(--crimson)' : 'var(--gold)'}">${res.pit >= 0 ? '+' : ''}${res.pit.toFixed(1)}</strong>
        </div>
        <div class="sim-kpi">
          <span>内外分歧</span>
          <strong class="text-amber">${res.scissor >= 0 ? '+' : ''}${res.scissor.toFixed(1)}℃</strong>
        </div>
      </div>
      <p class="sim-verdict">
        <strong>${res.regime_name}</strong> · ${res.zone.label}<br/>
        ${policyHint}
      </p>`;
  }

  function exitSimulationWithUndo() {
    if (!STATE.simMode) return;
    const savedParams = readSimSliderParams();
    const savedPreset = STATE.activePreset;
    syncWhatIfSlidersFromLive();
    renderOverviewTab();
    renderStrategyTab(false);
    showToast('已恢复实时数据', {
      actionLabel: '撤销',
      ms: 4200,
      onAction: () => {
        STATE.activePreset = savedPreset;
        applyWhatIfParams(savedParams);
        if (savedPreset) {
          $$('#whatif-presets .preset-chip').forEach((b) =>
            b.classList.toggle('active', b.dataset.preset === savedPreset)
          );
        }
      },
    });
  }

  function applyWhatIfParams(params) {
    STATE.simMode = true;
    $('#sim-dxy').value = params.dxy;
    $('#sim-spread').value = params.spread10y;
    $('#sim-settle').value = params.fx_settle;
    $('#sim-dev').value = params.fixing_dev;
    $('#sim-cfets').value = params.cfets;
    renderWhatIfOutput();
    // Synchronize hero gauge, verdict, guide, and strategy badge so numbers match everywhere!
    renderOverviewTab();
    renderStrategyTab(false);
  }

  // =========================================================================
  // 5. TAB 2: PANAMA CANAL & RESERVE STRESS TEST
  // =========================================================================

  function renderCanalTab() {
    const d = STATE.dashboard;
    const nodes = window.FXEngine.getCanalNodes(d);
    const cur = nodes[STATE.activeCanal] || nodes.lake;

    $$('#canal-selector .canal-node').forEach((b) =>
      b.classList.toggle('active', b.dataset.canal === STATE.activeCanal)
    );

    $('#canal-detail-box').innerHTML = `
      <h3>${cur.title}</h3>
      <p>${cur.desc}</p>
      <div class="kv-grid">
        ${cur.metrics.map((m) => `<div class="kv-box"><span>${m.k}</span><strong>${m.v}</strong></div>`).join('')}
      </div>`;

    $('#reserve-stress-bars').innerHTML = window.FXEngine.RESERVE_STRESS_TIERS.map(
      (tier) => `
      <div class="stress-row">
        <div class="stress-head">
          <strong>${tier.name}</strong>
          <span class="mult" style="color:${tier.color}">${tier.multiple.toFixed(2)}x 覆盖</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${tier.pctWidth}%;background:${tier.color}"></div>
        </div>
        <div class="stress-sub">规模：${tier.exposure}<br/>判定：${tier.verdict}</div>
      </div>`
    ).join('');

    const q = d.quotes;
    $('#trilemma-compare').innerHTML = `
      <div class="compare-col">
        <h3 class="text-jade">🇨🇳 中国模式：独立货币 + 稳定汇率</h3>
        <ul>
          <li><strong>代价：</strong>资本项目实需管理与宏观审慎堤坝。</li>
          <li><strong>2026实证：</strong>中美10Y利差深倒挂 ${q.spread10y.toFixed(2)}%，汇价仍稳守 ${q.usd_cny_parity.toFixed(3)}，年化波动率仅 2.6%。</li>
          <li><strong>对手盘：</strong>无大规模本国居民无序资本外逃，专注调节离岸闸门即可。</li>
        </ul>
      </div>
      <div class="compare-col">
        <h3 class="text-crimson">🇯🇵 日本模式：独立货币 + 资本自由</h3>
        <ul>
          <li><strong>代价：</strong>汇率大幅剧烈波动（2012年80→2026年160+）。</li>
          <li><strong>2026实证：</strong>日银连续加息至 1.50% 且单日干预 7.98 万亿日元，USD/JPY 仍徘徊 ${q.usdjpy.toFixed(2)}。</li>
          <li><strong>对手盘：</strong>外储挡不住本国资金自由流向高息美元套息。</li>
        </ul>
      </div>`;

    $('#audit-list').innerHTML = window.FXEngine.DOC_AUDIT_ITEMS.map(
      (it) => `
      <div class="audit-card">
        <div class="audit-top">
          <strong>${it.title}</strong>
          <span class="audit-tag ${it.cls}">${it.badge}</span>
        </div>
        <p>${it.detail}</p>
      </div>`
    ).join('');
  }

  // =========================================================================
  // 6. TAB 3: FX DEPOSIT RRR & 6-STAGE CAUSAL CHAIN REACTION
  // =========================================================================

  function renderRrrTab() {
    const d = STATE.dashboard;
    if (STATE.activeTab === 'rrr') {
      window.FXCharts.drawRrrHistoryChart($('#canvas-rrr-history'), d.fx_rrr_history);
    }

    $('#rrr-timeline').innerHTML = [...d.fx_rrr_history]
      .reverse()
      .map(
        (h, idx) => `
      <div class="rrr-event ${idx === 0 ? 'latest' : ''}">
        <div class="rrr-event-head">
          <strong>${h.effective} 生效 · ${h.from}% → ${h.to}%</strong>
          <span class="rrr-badge ${h.direction}">${h.delta} (${h.liquidity_usd_bn >= 0 ? '释放' : '冻结'}${Math.abs(h.liquidity_usd_bn)}亿美元)</span>
        </div>
        <p>${esc(h.context)}</p>
        <div class="rrr-event-foot">
          <span>调整前 ${h.usdcny_before} → 1月后 ${h.usdcny_1m} → 3月后 ${h.usdcny_3m}</span>
          <a href="${esc(h.url)}" target="_blank" rel="noopener">查证报道 ↗</a>
        </div>
      </div>`
      )
      .join('');

    renderChainReaction();

    $('#toolbox-grid').innerHTML = window.FXEngine.getToolbox(d)
      .map(
        (tb) => `
      <div class="tool-card">
        <div class="tool-top">
          <strong>${tb.name}</strong>
          <span class="mono">${tb.val}</span>
        </div>
        <div style="margin-bottom:4px"><span class="dim-badge">${tb.tag}</span></div>
        <p>${tb.desc}</p>
      </div>`
      )
      .join('');
  }

  function renderChainReaction() {
    const steps = window.FXEngine.FX_RRR_CHAINS[STATE.activeChainDir];
    $$('#chain-dir-switch .seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.dir === STATE.activeChainDir)
    );

    $('#chain-stepper').innerHTML = steps
      .map(
        (s, i) => `
      <button class="chain-node ${i === STATE.activeChainStep ? 'active' : ''}" data-step="${i}" type="button">
        <span class="cn-step">第 ${i + 1} 级</span>
        <strong>${s.short}</strong>
        <small>${s.sub}</small>
      </button>`
      )
      .join('');

    const cur = steps[STATE.activeChainStep] || steps[0];
    $('#chain-inspector').innerHTML = `
      <h3>${cur.title}</h3>
      <p>${cur.mechanism}</p>
      <p style="color:var(--gold);font-size:12px;">${cur.metrics}</p>
      <div class="asset-impact-grid">
        ${cur.assets.map((a) => `<div class="asset-chip"><strong>${a.name}</strong><span>${a.impact}</span></div>`).join('')}
      </div>`;
  }

  // =========================================================================
  // 7. TAB 4: GLOBAL AUTHORITATIVE NEWS & PROVENANCE DIRECTORY
  // =========================================================================

  function renderNewsTab() {
    const n = STATE.news;
    const d = STATE.dashboard;
    if (!n) return;

    const m = n.nlp_metrics;
    const desc = window.FXEngine.describeNlp(m);
    $('#news-count-chip').textContent = `${n.items.length} 条可核验`;
    $('#nlp-kpi-row').innerHTML = `
      <div class="stat-mini">
        <span>报道整体情绪</span>
        <strong class="${m.s_bar >= 0 ? 'text-jade' : 'text-crimson'}">${desc.sentimentLabel}</strong>
      </div>
      <div class="stat-mini">
        <span>热点共识强度</span>
        <strong class="text-gold">${desc.impactLabel}</strong>
      </div>
      <div class="stat-mini">
        <span>多空观点分歧</span>
        <strong class="text-ice">${desc.dispersionLabel}</strong>
      </div>`;

    // Hide filter categories with 0 items (What's not useful right now doesn't appear!)
    const allCats = [
      { id: 'all', label: '全部权威流' },
      { id: 'policy_anchor', label: '关键政策锚' },
      { id: 'official', label: '央行/官方RSS' },
      { id: 'media_zh', label: '中文深度' },
      { id: 'media_en', label: '国际客观报道' },
      { id: 'gdelt', label: 'GDELT全球流' },
    ];
    const visibleCats = allCats.filter(
      (c) => c.id === 'all' || n.items.some((it) => it.category === c.id)
    );
    if (!visibleCats.some((c) => c.id === STATE.activeNewsFilter)) {
      STATE.activeNewsFilter = 'all';
    }

    $('#news-filter-row').innerHTML = visibleCats
      .map((c) => {
        const cnt = c.id === 'all' ? n.items.length : n.items.filter((x) => x.category === c.id).length;
        return `<button class="filter-pill ${STATE.activeNewsFilter === c.id ? 'active' : ''}" data-filter="${c.id}" type="button">${c.label} (${cnt})</button>`;
      })
      .join('');

    const filtered =
      STATE.activeNewsFilter === 'all'
        ? n.items
        : n.items.filter((it) => it.category === STATE.activeNewsFilter);

    const limit = STATE.newsExpanded ? filtered.length : 8;
    const visibleItems = filtered.slice(0, limit);

    $('#news-feed').innerHTML = visibleItems
      .map(
        (it) => `
      <article class="news-item">
        <div class="news-meta">
          <span class="pol-badge ${it.polarity}">${esc(it.polarity_cn)}</span>
          <span class="dim-badge">${esc(it.dimension_cn)}</span>
          <span>${esc(it.source)}</span>
          <span>· ${esc(it.published)}</span>
        </div>
        <a class="news-title" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)} ↗</a>
        <p class="news-dissection"><strong>影响拆解：</strong>${esc(it.dissection)}</p>
      </article>`
      )
      .join('');

    const moreBtn = $('#btn-news-more');
    if (moreBtn) {
      if (filtered.length > 8) {
        moreBtn.hidden = false;
        moreBtn.textContent = STATE.newsExpanded
          ? '收起多余报道 ▴'
          : `展开其余 ${filtered.length - 8} 条报道 ▾`;
      } else {
        moreBtn.hidden = true;
      }
    }

    $('#provenance-directory').innerHTML = Object.values(d.provenance)
      .map(
        (p) => `
      <div class="prov-row">
        <div class="prov-row-head">
          <strong>${esc(p.label)}</strong>
          <span class="mono">${esc(p.value)}</span>
        </div>
        <div class="prov-row-meta">${esc(p.agency)} · 截点：${esc(p.cutoff)} · ${esc(p.mode)}</div>
        <p class="prov-row-note">${esc(p.note)}</p>
        <div class="prov-links">
          <a href="${esc(p.verify_url)}" target="_blank" rel="noopener">官网查证 ↗</a>
          <a href="${esc(p.endpoint)}" target="_blank" rel="noopener">原始接口 ↗</a>
        </div>
      </div>`
      )
      .join('');
  }

  // =========================================================================
  // 8. TAB 5: CALCULATOR, PLAYBOOK & 2027 SCENARIOS
  // =========================================================================

  function renderStrategyTab(updateCalc = true) {
    const t = getActiveThermo();
    if (!t) return;
    $('#strategy-temp-badge').textContent = `${STATE.simMode ? '模拟 ' : '当前 '}${t.rert.toFixed(1)}℃`;

    $('#scenario-stack').innerHTML = window.FXEngine.SCENARIOS_2027.map(
      (sc) => `
      <div class="scenario-card">
        <div class="scenario-head">
          <strong>${sc.name}</strong>
          <span class="scenario-prob">概率 ${sc.prob}</span>
        </div>
        <div class="scenario-kpis">
          <span>${sc.range}</span>
          <span>${sc.cfetsRange}</span>
          <span>RERT ${sc.rert}</span>
          <span>PIT ${sc.pit}</span>
        </div>
        <p>${sc.detail}</p>
        <button class="preset-chip" data-import-scenario="${sc.id}" type="button">一键导入总览沙盘演练 →</button>
      </div>`
    ).join('');

    $$('#role-switch .seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.role === STATE.activeRole)
    );
    const pb = window.FXEngine.getPlaybook(STATE.activeRole, t);
    $('#playbook-content').innerHTML = `
      <div class="insight-callout" style="margin-top:0;margin-bottom:10px;">
        <strong>核心指令：</strong>${pb.headline}
      </div>
      <div class="alloc-grid">
        ${pb.allocations
          .map(
            (a) => `
          <div class="alloc-tile">
            <div class="al-head"><span>${a.name}</span><strong>${a.pct}</strong></div>
            <p>${a.note}</p>
          </div>`
          )
          .join('')}
      </div>
      <ul class="action-bullets">
        ${pb.bullets.map((b) => `<li>${b}</li>`).join('')}
      </ul>`;

    if (updateCalc) renderCalculator();

    $('#risk-list').innerHTML = window.FXEngine.RISK_REDLINES.map(
      (r) => `
      <div class="risk-item">
        <strong>${r.title}</strong>
        <p>${r.desc}</p>
      </div>`
    ).join('');
  }

  function syncCalcSpotFromData() {
    if (!STATE.dashboard) return;
    const spotEl = $('#calc-spot');
    if (spotEl && !spotEl.dataset.userEdited) {
      spotEl.value = STATE.dashboard.quotes.usd_cny_spot.toFixed(2);
    }
  }

  function renderCalculator() {
    const amountWan = parseFloat($('#calc-amount')?.value) || 50;
    const spot = parseFloat($('#calc-spot')?.value) || 6.71;
    const usdRatePct = parseFloat($('#calc-usd-rate')?.value) || 3.8;
    const rmbRatePct = parseFloat($('#calc-rmb-rate')?.value) || 1.85;
    const spreadCostPct = parseFloat($('#calc-spread-cost')?.value) || 0.45;
    const targetSpot = parseFloat($('#calc-target')?.value) || 6.55;

    const r = window.FXEngine.calcFxBreakeven({
      amountWan, spot, usdRatePct, rmbRatePct, spreadCostPct, targetSpot,
    });

    const isWorthIt = r.diffRmb >= 0;
    const badgeHtml = isWorthIt
      ? `<span class="calc-verdict-badge good">✓ 按 ${targetSpot.toFixed(2)} 测算：换美元更划算（多赚 ¥${r.diffRmb.toLocaleString()}）</span>`
      : `<span class="calc-verdict-badge bad">✕ 按 ${targetSpot.toFixed(2)} 测算：换美元不划算（少赚 ¥${Math.abs(r.diffRmb).toLocaleString()}）</span>`;

    $('#calc-result-box').innerHTML = `
      ${badgeHtml}
      <div class="calc-summary-grid">
        <div class="calc-kpi">
          <span>盈亏平衡汇率红线</span>
          <strong class="text-gold">${r.breakevenSpot.toFixed(4)}</strong>
        </div>
        <div class="calc-kpi">
          <span>能承受人民币最大升幅</span>
          <strong class="text-amber">${r.maxAppreciationPct.toFixed(2)}% (${r.maxAppreciationPips}bp)</strong>
        </div>
        <div class="calc-kpi">
          <span>留人民币 1 年收益</span>
          <strong class="text-jade">+¥${r.rmbGain.toLocaleString()}</strong>
        </div>
        <div class="calc-kpi">
          <span>换美元折回净盈亏</span>
          <strong class="${r.usdNetGain >= 0 ? 'text-jade' : 'text-crimson'}">${r.usdNetGain >= 0 ? '+' : ''}¥${r.usdNetGain.toLocaleString()}</strong>
        </div>
      </div>
      <p class="tiny-note" style="margin-top:0 !important;">只要 1 年后 USD/CNY 跌破 <strong>${r.breakevenSpot.toFixed(4)}</strong>（人民币升值超过 ${r.maxAppreciationPct.toFixed(2)}%），高出的美元利差就会被汇兑损失与双向点差彻底吃光。</p>`;
  }

  // =========================================================================
  // 9. DISCLOSURES, MODALS, NAVIGATION, THEME & SAFE CONTROLS
  // =========================================================================

  function toggleSection(name, forceOpen = null) {
    const next = forceOpen !== null ? forceOpen : !STATE.openSections[name];
    STATE.openSections[name] = next;
    const body = $(`#body-${name}`);
    const trig = document.querySelector(`[data-toggle-section="${name}"]`);
    if (body) body.hidden = !next;
    if (trig) trig.setAttribute('aria-expanded', String(next));

    // Redraw canvas charts cleanly when their disclosure opens
    if (next && name === 'backtest' && STATE.dashboard) {
      window.FXCharts.drawBacktestChart($('#canvas-backtest'), STATE.dashboard.backtest_14);
    }
  }

  function openProvenanceModal(key) {
    const p = STATE.dashboard?.provenance?.[key];
    if (!p) return;
    $('#prov-title').textContent = p.label;
    $('#prov-body').innerHTML = `
      <div class="sync-explain-card">
        <div class="prov-row-head">
          <span>当前读数</span>
          <strong class="mono text-gold" style="font-size:18px">${esc(p.value)}</strong>
        </div>
        <div class="prov-row-meta" style="margin-top:6px">
          来源机构：<strong>${esc(p.agency)}</strong><br/>
          数据截点：${esc(p.cutoff)}<br/>
          更新方式：${esc(p.mode)}
        </div>
        <p style="margin-top:8px">${esc(p.note)}</p>
        <div class="sheet-btn-row" style="margin-top:12px">
          <a class="primary-btn" style="text-align:center;text-decoration:none" href="${esc(p.verify_url)}" target="_blank" rel="noopener">前往官网查证 ↗</a>
          <a class="secondary-btn" style="text-align:center;text-decoration:none" href="${esc(p.endpoint)}" target="_blank" rel="noopener">原始接口 ↗</a>
        </div>
      </div>`;
    $('#provenance-modal').hidden = false;
  }

  function syncSettingsUI() {
    const hasPat = Boolean((localStorage.getItem('rmb_fx_gh_pat') || '').trim());
    const trigBtn = $('#btn-trigger-actions');
    const clearWrap = $('#pat-clear-wrap');
    const clearBtn = $('#btn-clear-pat');
    if (trigBtn) trigBtn.hidden = !hasPat;
    if (clearWrap) clearWrap.hidden = !hasPat;
    if (clearBtn) {
      STATE.patClearArmed = false;
      clearBtn.classList.remove('confirming');
      clearBtn.textContent = '清除本机已保存的 Token';
    }

    // Hide "Add to iPhone Home Screen" guide if already running as installed standalone PWA
    const isStandalone =
      window.navigator.standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;
    const pwaGuide = $('#pwa-install-guide');
    if (pwaGuide) pwaGuide.hidden = isStandalone;
  }

  function switchTab(target) {
    // Native iOS behavior: re-tapping the active tab smoothly scrolls to top; switching tabs restores each tab's scroll!
    if (STATE.activeTab === target) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    STATE.tabScroll[STATE.activeTab] = window.scrollY;
    STATE.activeTab = target;
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.tab === target));
    $$('.bottom-nav .nav-item').forEach((b) => b.classList.toggle('active', b.dataset.target === target));
    window.scrollTo({ top: STATE.tabScroll[target] || 0, behavior: 'instant' });

    if (STATE.dashboard) {
      if (target === 'overview') {
        const t = getActiveThermo();
        window.FXCharts.drawRertGauge($('#canvas-rert-gauge'), t.rert, t.zone.color);
        window.FXCharts.drawPitBar($('#canvas-pit-bar'), t.pit);
        renderRecentTrends(STATE.dashboard.thermometer_trends, STATE.dashboard.thermometer);
        if (STATE.openSections.backtest) {
          window.FXCharts.drawBacktestChart($('#canvas-backtest'), STATE.dashboard.backtest_14);
        }
      } else if (target === 'rrr') {
        window.FXCharts.drawRrrHistoryChart($('#canvas-rrr-history'), STATE.dashboard.fx_rrr_history);
      }
    }
  }

  function initTheme() {
    // Auto-follow iPhone system Light/Dark mode when user hasn't manually overridden!
    const saved = localStorage.getItem('rmb_fx_theme');
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(saved || (prefersLight ? 'light' : 'dark'), false);
  }

  function applyTheme(mode, persist = true) {
    document.documentElement.setAttribute('data-theme', mode);
    if (persist) localStorage.setItem('rmb_fx_theme', mode);
    const meta = $('#meta-theme-color');
    if (meta) meta.setAttribute('content', mode === 'light' ? '#f4f1ea' : '#090d14');
    if (STATE.dashboard) renderAllSafe();
  }

  function bindStaticControls() {
    // Bottom nav
    $$('.bottom-nav .nav-item').forEach((btn) =>
      btn.addEventListener('click', () => switchTab(btn.dataset.target))
    );

    // Header actions
    $('#btn-live-refresh').addEventListener('click', handleOneTapRefresh);
    $('#btn-theme-toggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark', true);
    });
    $('#btn-settings').addEventListener('click', () => {
      $('#input-gh-pat').value = localStorage.getItem('rmb_fx_gh_pat') || '';
      syncSettingsUI();
      $('#settings-modal').hidden = false;
    });

    // Sim banner exit button
    $('#btn-banner-exit-sim').addEventListener('click', exitSimulationWithUndo);
    $('#btn-reset-whatif').addEventListener('click', exitSimulationWithUndo);

    // Smart Alerts toggle
    $('#btn-toggle-all-alerts').addEventListener('click', () => {
      STATE.showAllAlerts = !STATE.showAllAlerts;
      if (STATE.dashboard) renderSmartAlerts(STATE.dashboard.alerts);
    });

    // News pagination toggle
    $('#btn-news-more').addEventListener('click', () => {
      STATE.newsExpanded = !STATE.newsExpanded;
      renderNewsTab();
    });

    // Settings PAT save (never accidentally wipes token on empty input!) & Two-step safe clear
    $('#btn-save-pat').addEventListener('click', () => {
      const v = $('#input-gh-pat').value.trim();
      if (!v) {
        showToast('请先粘贴 GitHub Token（如需删除请点下方清除按钮）');
        return;
      }
      localStorage.setItem('rmb_fx_gh_pat', v);
      syncSettingsUI();
      showToast('Token 已安全保存在本机');
    });
    $('#btn-trigger-actions').addEventListener('click', triggerGitHubActions);
    $('#btn-clear-pat').addEventListener('click', () => {
      const btn = $('#btn-clear-pat');
      if (!STATE.patClearArmed) {
        STATE.patClearArmed = true;
        btn.classList.add('confirming');
        btn.textContent = '再按一次确认清除本机 Token';
        clearTimeout(btn._armTimer);
        btn._armTimer = setTimeout(() => {
          STATE.patClearArmed = false;
          btn.classList.remove('confirming');
          btn.textContent = '清除本机已保存的 Token';
        }, 4000);
        return;
      }
      localStorage.removeItem('rmb_fx_gh_pat');
      $('#input-gh-pat').value = '';
      syncSettingsUI();
      showToast('已清除本机保存的 Token');
    });

    // Modals close (button, backdrop, Escape key)
    $$('[data-close-modal]').forEach((btn) =>
      btn.addEventListener('click', () => {
        $(`#${btn.dataset.closeModal}`).hidden = true;
      })
    );
    $$('.sheet-backdrop').forEach((bg) =>
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.hidden = true;
      })
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $$('.sheet-backdrop').forEach((bg) => (bg.hidden = true));
      }
    });

    // Delegated clicks for disclosures, provenance, ruler zones, presets, tabs
    document.body.addEventListener('click', (e) => {
      const jumpCalc = e.target.closest('#btn-jump-calc');
      if (jumpCalc) {
        switchTab('strategy');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const toggleGuideBtn = e.target.closest('#btn-toggle-guide-detail');
      if (toggleGuideBtn) {
        STATE.guideDetailOpen = !STATE.guideDetailOpen;
        renderThermometerGuide(getActiveThermo());
        return;
      }
      const zoneBtn = e.target.closest('[data-zone-inspect]');
      if (zoneBtn) {
        const zc = zoneBtn.dataset.zoneInspect;
        // Tap again collapses!
        STATE.inspectedZone = STATE.inspectedZone === zc ? null : zc;
        renderThermometerGuide(getActiveThermo());
        return;
      }
      const discBtn = e.target.closest('[data-toggle-section]');
      if (discBtn) {
        toggleSection(discBtn.dataset.toggleSection);
        return;
      }
      const provBtn = e.target.closest('[data-provenance]');
      if (provBtn) {
        openProvenanceModal(provBtn.dataset.provenance);
        return;
      }
      const trendWinBtn = e.target.closest('#trend-window-switch .seg-btn');
      if (trendWinBtn) {
        STATE.activeTrendWindow = trendWinBtn.dataset.window;
        if (STATE.dashboard) {
          renderRecentTrends(STATE.dashboard.thermometer_trends, STATE.dashboard.thermometer);
        }
        return;
      }
      const canalBtn = e.target.closest('#canal-selector .canal-node');
      if (canalBtn) {
        STATE.activeCanal = canalBtn.dataset.canal;
        renderCanalTab();
        return;
      }
      const chainDirBtn = e.target.closest('#chain-dir-switch .seg-btn');
      if (chainDirBtn) {
        STATE.activeChainDir = chainDirBtn.dataset.dir;
        STATE.activeChainStep = 0;
        renderChainReaction();
        return;
      }
      const chainStepBtn = e.target.closest('#chain-stepper .chain-node');
      if (chainStepBtn) {
        STATE.activeChainStep = Number(chainStepBtn.dataset.step);
        renderChainReaction();
        return;
      }
      const newsFilterBtn = e.target.closest('#news-filter-row .filter-pill');
      if (newsFilterBtn) {
        const picked = newsFilterBtn.dataset.filter;
        // Tap active filter a 2nd time resets to 'all'!
        STATE.activeNewsFilter = STATE.activeNewsFilter === picked ? 'all' : picked;
        STATE.newsExpanded = false;
        renderNewsTab();
        return;
      }
      const roleBtn = e.target.closest('#role-switch .seg-btn');
      if (roleBtn) {
        STATE.activeRole = roleBtn.dataset.role;
        renderStrategyTab(false);
        return;
      }
      const targetFxBtn = e.target.closest('[data-target-fx]');
      if (targetFxBtn) {
        $('#calc-target').value = targetFxBtn.dataset.targetFx;
        $$('#calc-target-presets .preset-chip').forEach((b) => b.classList.toggle('active', b === targetFxBtn));
        renderCalculator();
        return;
      }
      const impBtn = e.target.closest('[data-import-scenario]');
      if (impBtn) {
        const sc = window.FXEngine.SCENARIOS_2027.find((x) => x.id === impBtn.dataset.importScenario);
        if (sc) {
          STATE.activePreset = null;
          $$('#whatif-presets .preset-chip').forEach((b) => b.classList.remove('active'));
          applyWhatIfParams(sc.simParams);
          toggleSection('sandbox', true);
          switchTab('overview');
          setTimeout(() => $('#whatif-sandbox')?.scrollIntoView({ behavior: 'smooth' }), 150);
          showToast(`已导入情景：${sc.name.slice(0, 12)}…`);
        }
      }
    });

    // What-If sliders & Tap-again-to-deselect preset chips
    ['#sim-dxy', '#sim-spread', '#sim-settle', '#sim-dev', '#sim-cfets'].forEach((id) => {
      $(id).addEventListener('input', () => {
        STATE.simMode = true;
        STATE.activePreset = null;
        $$('#whatif-presets .preset-chip').forEach((b) => b.classList.remove('active'));
        renderWhatIfOutput();
        renderOverviewTab();
        renderStrategyTab(false);
      });
    });

    $$('#whatif-presets .preset-chip').forEach((btn) =>
      btn.addEventListener('click', () => {
        const p = btn.dataset.preset;
        // Press again to deactivate and return cleanly to live data!
        if (STATE.activePreset === p && STATE.simMode) {
          exitSimulationWithUndo();
          return;
        }
        STATE.activePreset = p;
        $$('#whatif-presets .preset-chip').forEach((b) => b.classList.toggle('active', b === btn));
        const presets = {
          fxrrr8: { dxy: 100.2, spread10y: -2.8, fx_settle: 650, fixing_dev: -280, cfets: 107.8 },
          fedcut: { dxy: 97.5, spread10y: -2.4, fx_settle: 620, fixing_dev: -220, cfets: 106.8 },
          dxy109: { dxy: 109.2, spread10y: -3.85, fx_settle: -150, fixing_dev: 920, cfets: 98.2 },
          fxrrr4: { dxy: 108.0, spread10y: -3.7, fx_settle: -80, fixing_dev: 650, cfets: 99.5 },
        };
        if (presets[p]) applyWhatIfParams(presets[p]);
      })
    );

    // Calculator live updates
    ['#calc-amount', '#calc-spot', '#calc-usd-rate', '#calc-rmb-rate', '#calc-spread-cost', '#calc-target'].forEach(
      (id) => {
        $(id).addEventListener('input', () => {
          if (id === '#calc-spot') $(id).dataset.userEdited = '1';
          if (id === '#calc-target') {
            $$('#calc-target-presets .preset-chip').forEach((b) =>
              b.classList.toggle('active', b.dataset.targetFx === $(id).value)
            );
          }
          renderCalculator();
        });
      }
    );
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
