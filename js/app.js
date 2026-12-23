/* ==========================================================================
   RMB FX RADAR — Main iPhone PWA Application Controller
   Handles live JSON snapshots, dual-track one-tap refresh, 5-tab rendering,
   What-If stress simulator, 6-stage FX RRR chain, news filtering, calculator,
   and data provenance verification sheets.
   ========================================================================== */

(function () {
  'use strict';

  const STATE = {
    dashboard: null,
    news: null,
    activeTab: 'overview',
    activeCanal: 'lake',
    activeChainDir: 'hike',
    activeChainStep: 0,
    activeNewsFilter: 'all',
    activeRole: 'personal',
    activeTrendWindow: '14d',
    liveOverrides: null,
    simMode: false,
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function showToast(msg, ms = 2600) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), ms);
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================================
  // 1. INITIALIZATION & DATA LOADING
  // =========================================================================

  async function init() {
    initTheme();
    bindStaticControls();
    registerServiceWorker();

    // Instant 0ms hydration from bundled snapshot.js (works even offline or under strict proxies)
    if (window.__INITIAL_DASHBOARD__ && window.__INITIAL_NEWS__) {
      STATE.dashboard = structuredClone
        ? structuredClone(window.__INITIAL_DASHBOARD__)
        : JSON.parse(JSON.stringify(window.__INITIAL_DASHBOARD__));
      STATE.news = structuredClone
        ? structuredClone(window.__INITIAL_NEWS__)
        : JSON.parse(JSON.stringify(window.__INITIAL_NEWS__));
      syncCalcSpotFromData();
      syncWhatIfSlidersFromLive();
      renderAll();
      updateSyncLabel(`已同步 · ${STATE.dashboard.meta.generated_cst}`, false);
    }

    // Background fresh check from JSON snapshots + live CORS FX APIs
    try {
      const bust = `?v=${Date.now()}`;
      const [dashRes, newsRes] = await Promise.all([
        fetch(`./data/dashboard.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`./data/news.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      if (dashRes && newsRes) {
        STATE.dashboard = dashRes;
        STATE.news = newsRes;
        syncCalcSpotFromData();
        syncWhatIfSlidersFromLive();
        renderAll();
        updateSyncLabel(`云端快照 · ${STATE.dashboard.meta.generated_cst}`, false);
      } else if (!STATE.dashboard) {
        throw new Error('Snapshot unavailable');
      }
      refreshLiveQuotesSilent();
    } catch (err) {
      console.error(err);
      if (!STATE.dashboard) {
        updateSyncLabel('数据加载失败，请点击刷新', false);
        showToast('无法加载初始快照数据，请检查网络后重试');
      }
    }
  }

  function updateSyncLabel(text, isLoading) {
    const lbl = $('#sync-time-label');
    const dot = $('#sync-dot');
    if (lbl) lbl.textContent = text;
    if (dot) dot.classList.toggle('loading', Boolean(isLoading));
  }

  // =========================================================================
  // 2. DUAL-TRACK ONE-TAP LIVE REFRESH (Browser CORS + Optional GH Actions)
  // =========================================================================

  async function fetchBrowserLiveFX() {
    // Track 1: Free public CORS-enabled FX APIs (ECB Frankfurter + Open ER API)
    const endpoints = [
      {
        name: 'Open-ER API',
        url: 'https://open.er-api.com/v6/latest/USD',
        parse: (j) => ({
          usd_cny: j?.rates?.CNY,
          usd_jpy: j?.rates?.JPY,
          eur_usd: j?.rates?.EUR ? 1 / j.rates.EUR : null,
          date: j?.time_last_update_utc?.slice(0, 22) || new Date().toISOString().slice(0, 16),
        }),
      },
      {
        name: 'ECB Frankfurter',
        url: 'https://api.frankfurter.app/latest?from=USD&to=CNY,JPY,EUR,HKD',
        parse: (j) => ({
          usd_cny: j?.rates?.CNY,
          usd_jpy: j?.rates?.JPY,
          eur_usd: j?.rates?.EUR ? 1 / j.rates.EUR : null,
          date: j?.date || new Date().toISOString().slice(0, 10),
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
        // try next fallback
      }
    }
    return { ok: false };
  }

  async function refreshLiveQuotesSilent() {
    if (!STATE.dashboard) return;
    const live = await fetchBrowserLiveFX();
    if (!live.ok) return;
    applyLiveFXToState(live, false);
  }

  async function handleOneTapRefresh() {
    const btn = $('#btn-live-refresh');
    if (btn) btn.classList.add('spinning');
    updateSyncLabel('正在直连公开行情…', true);

    try {
      const bust = `?v=${Date.now()}`;
      const [dashRes, newsRes, live] = await Promise.all([
        fetch(`./data/dashboard.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`./data/news.json${bust}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetchBrowserLiveFX(),
      ]);

      if (dashRes) STATE.dashboard = dashRes;
      if (newsRes) STATE.news = newsRes;

      if (live.ok && STATE.dashboard) {
        applyLiveFXToState(live, true);
        showToast(`实时刷新成功 (${live.source}) · 温度计已重算`);
      } else if (STATE.dashboard) {
        renderAll();
        updateSyncLabel(`已同步快照 · ${STATE.dashboard.meta.generated_cst}`, false);
        showToast('已同步最新公开快照数据');
      } else {
        updateSyncLabel('当前网络受限，请稍后重试', false);
        showToast('实时接口暂不可达，请检查网络');
      }
    } catch (e) {
      updateSyncLabel(
        STATE.dashboard ? `已同步 · ${STATE.dashboard.meta.generated_cst}` : '网络波动',
        false
      );
      showToast('刷新遇到网络波动，已保留当前数据');
    } finally {
      if (btn) btn.classList.remove('spinning');
    }
  }

  function applyLiveFXToState(live, notifyLabel) {
    const d = STATE.dashboard;
    if (!d) return;

    d.quotes.usd_cny_spot = Number(live.usd_cny.toFixed(4));
    d.quotes.usdjpy = Number(live.usd_jpy.toFixed(2));
    if (live.eur_usd) d.quotes.eurusd = Number(live.eur_usd.toFixed(4));

    // Recompute basis & model thermometer live
    d.quotes.cnh_cny_bp = Number(((d.quotes.usd_cnh_spot - d.quotes.usd_cny_spot) * 10000).toFixed(1));
    d.model_inputs.usdjpy = d.quotes.usdjpy;
    d.model_inputs.cnh_cny_bp = d.quotes.cnh_cny_bp;
    d.thermometer = window.FXEngine.computeThermometer(d.model_inputs);

    // Keep 1W/2W/MoM/YoY thermometer trends synced to live refreshed reading
    if (d.thermometer_trends && d.thermometer_trends.daily_14d?.length) {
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

    // Update provenance display
    if (d.provenance.usd_cny_spot) {
      d.provenance.usd_cny_spot.value = d.quotes.usd_cny_spot.toFixed(4);
      d.provenance.usd_cny_spot.cutoff = `实时直连 (${live.source})`;
    }
    if (d.provenance.usdjpy) {
      d.provenance.usdjpy.value = d.quotes.usdjpy.toFixed(2);
      d.provenance.usdjpy.cutoff = `实时直连 (${live.source})`;
    }

    const nowStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    const shortSrc = live.source.replace(' API', '');
    updateSyncLabel(`实时 ${nowStr} · ${shortSrc}`, false);
    if (!STATE.simMode) {
      syncWhatIfSlidersFromLive();
    }
    syncCalcSpotFromData();
    renderAll();
    if (notifyLabel) {
      updateSyncLabel(`实时 ${nowStr} · ${shortSrc}`, false);
    }
  }

  async function triggerGitHubActions() {
    const pat = (localStorage.getItem('rmb_fx_gh_pat') || '').trim();
    const statusEl = $('#actions-dispatch-status');
    if (!pat) {
      showToast('请先输入并保存 GitHub Fine-grained PAT');
      return;
    }
    if (statusEl) statusEl.textContent = '正在请求 GitHub Actions 立即抓取全网官方接口…';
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
        if (statusEl) statusEl.textContent = '已成功触发云端全量更新！预计 30–50 秒后自动写入最新官方快照，届时点击顶部「刷新」即可查看。';
        showToast('已唤醒云端 Actions 全量抓取');
      } else {
        const txt = await resp.text();
        if (statusEl) statusEl.textContent = `触发失败 (HTTP ${resp.status})：请检查 PAT 是否包含 Actions: Write 权限。`;
        console.warn('Actions dispatch error:', txt);
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = `请求异常：${e.message}`;
    }
  }

  // =========================================================================
  // 3. MASTER RENDER PIPELINE
  // =========================================================================

  function renderAll() {
    if (!STATE.dashboard) return;
    renderTicker();
    renderOverviewTab();
    renderCanalTab();
    renderRrrTab();
    renderNewsTab();
    renderStrategyTab();
  }

  function renderTicker() {
    const q = STATE.dashboard.quotes;
    const a = STATE.dashboard.official_anchors;
    const items = [
      { id: 'usd_cny_parity', name: '中间价', val: q.usd_cny_parity.toFixed(4), chg: `${q.usd_cny_parity_bp >= 0 ? '+' : ''}${q.usd_cny_parity_bp}bp`, cls: q.usd_cny_parity_bp <= 0 ? 'text-jade' : 'text-crimson' },
      { id: 'usd_cny_spot', name: '在岸CNY', val: q.usd_cny_spot.toFixed(4), chg: `${q.usd_cny_chg_pct >= 0 ? '+' : ''}${q.usd_cny_chg_pct.toFixed(2)}%`, cls: q.usd_cny_chg_pct <= 0 ? 'text-jade' : 'text-crimson' },
      { id: 'usd_cnh_spot', name: '离岸CNH', val: q.usd_cnh_spot.toFixed(4), chg: `基差${q.cnh_cny_bp >= 0 ? '+' : ''}${q.cnh_cny_bp}bp`, cls: Math.abs(q.cnh_cny_bp) > 250 ? 'text-amber' : 'text-ice' },
      { id: 'fx_deposit_rrr', name: '外汇存准率', val: `${a.fx_deposit_rrr_pct.toFixed(1)}%`, chg: '2026.11上调', cls: 'text-gold' },
      { id: 'dxy', name: '美元DXY', val: q.dxy.toFixed(2), chg: `${q.dxy_chg_pct >= 0 ? '+' : ''}${q.dxy_chg_pct.toFixed(2)}%`, cls: q.dxy_chg_pct >= 0 ? 'text-crimson' : 'text-jade' },
      { id: 'spread10y', name: '中美10Y差', val: `${q.spread10y >= 0 ? '+' : ''}${q.spread10y.toFixed(2)}%`, chg: `美${q.us10y.toFixed(2)}%`, cls: 'text-crimson' },
      { id: 'cfets_index', name: 'CFETS', val: q.cfets.toFixed(2), chg: `${q.cfets_chg >= 0 ? '+' : ''}${q.cfets_chg}`, cls: 'text-gold' },
      { id: 'usdjpy', name: '美日JPY', val: q.usdjpy.toFixed(2), chg: 'BOJ 1.50%', cls: 'text-amber' },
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
  // TAB 1: OVERVIEW · THERMOMETER & WHAT-IF SANDBOX
  // =========================================================================

  function renderOverviewTab() {
    const d = STATE.dashboard;
    const t = d.thermometer;

    // Regime badge
    const rb = $('#regime-badge');
    rb.textContent = t.regime_name;
    rb.className = `regime-badge ${t.regime_code === 'internal_flow' ? 'internal' : 'external'}`;
    $('#regime-explain').textContent = `${t.regime_desc}（当前180日滚动Beta = ${d.quotes.beta_180d.toFixed(3)}，外部T1权重 ${(t.weights.T1 * 100).toFixed(0)}% / 内部T2权重 ${(t.weights.T2 * 100).toFixed(0)}%）`;

    // Gauges
    window.FXCharts.drawRertGauge($('#canvas-rert-gauge'), t.rert, t.zone.color);
    window.FXCharts.drawPitBar($('#canvas-pit-bar'), t.pit);

    const zPill = $('#rert-zone-pill');
    zPill.textContent = t.zone.label;
    zPill.style.color = t.zone.color;
    zPill.style.background = `${t.zone.color}22`;
    $('#rert-static-compare').textContent = `静态基准权重读数 ${t.rert_static.toFixed(1)}℃`;

    $('#pit-readout').textContent = `${t.pit >= 0 ? '+' : ''}${t.pit.toFixed(1)}`;
    $('#pit-readout').style.color = t.pit >= 55 ? 'var(--amber)' : t.pit <= -55 ? 'var(--crimson)' : 'var(--gold)';

    $('#scissor-readout').textContent = `${t.scissor >= 0 ? '+' : ''}${t.scissor.toFixed(1)}℃`;
    $('#scissor-explain').textContent =
      t.scissor >= 35
        ? `极高正剪刀差（T2 内部 ${t.dimensions.T2}℃ vs T1 外部 ${t.dimensions.T1}℃）：内部强结汇硬扛外部冰点利差，紧平衡天平极度敏感。`
        : `当前内外剪刀差处于常态区间（T2 ${t.dimensions.T2}℃ vs T1 ${t.dimensions.T1}℃）。`;

    renderThermometerGuide(t);
    renderRecentTrends(d.thermometer_trends, t);

    // 5 Hard Alert Rules
    const triggeredCnt = d.alerts.filter((a) => a.triggered).length;
    $('#alert-summary-chip').textContent = triggeredCnt > 0 ? `${triggeredCnt} 项触发关注` : '全部正常';
    $('#alert-list').innerHTML = d.alerts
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

    // 4-Dimension Bars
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

    // 12 Tappable Provenance Factor Cards
    const q = d.quotes;
    const a = d.official_anchors;
    const factors = [
      { prov: 'dxy', name: '美元指数 DXY', val: q.dxy.toFixed(2), sub: `T1 · 外部强美元` },
      { prov: 'spread10y', name: '中美10Y利差', val: `${q.spread10y.toFixed(2)}%`, sub: `中${q.cn10y.toFixed(2)}% / 美${q.us10y.toFixed(2)}%` },
      { prov: 'usdjpy', name: '美元/日元', val: q.usdjpy.toFixed(2), sub: `BOJ ${a.boj_rate} · 亚洲比价` },
      { prov: 'fx_settlement', name: '银行月度结售汇', val: `+${a.fx_settlement_monthly_usd_bn}亿`, sub: `1–11月累计 +5,023亿` },
      { prov: 'fx_settlement', name: '结汇率−售汇率', val: `+${a.settle_minus_sales_pct.toFixed(1)}pct`, sub: `结汇63.1% vs 售汇61.1%` },
      { prov: 'usd_cny_parity', name: '中间价官方定盘', val: q.usd_cny_parity.toFixed(4), sub: `影子偏离 ${d.model_inputs.fixing_dev >= 0 ? '+' : ''}${d.model_inputs.fixing_dev}bp` },
      { prov: 'usd_cnh_spot', name: '离在岸基差', val: `${q.cnh_cny_bp >= 0 ? '+' : ''}${q.cnh_cny_bp}bp`, sub: `CNH ${q.usd_cnh_spot.toFixed(4)}` },
      { prov: 'cnh_hibor', name: 'CNH HIBOR', val: `${q.hibor_on.toFixed(2)}% / ${q.hibor_3m.toFixed(2)}%`, sub: `隔夜 / 3M (TMA定盘)` },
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

    // Historical Backtest Chart & Key Inflection Milestones
    window.FXCharts.drawBacktestChart($('#canvas-backtest'), d.backtest_14);
    const keyMarks = d.backtest_14.filter((r) => r.event.includes('★') || r.date === '2026-12');
    $('#milestone-list').innerHTML = keyMarks
      .map(
        (m) => `
      <div class="milestone-item">
        <div>
          <strong class="mono text-gold">${m.date}</strong> · ${esc(m.event)}
        </div>
        <span class="mono" style="white-space:nowrap">RERT ${m.rert}℃ / PIT ${m.pit >= 0 ? '+' : ''}${m.pit}</span>
      </div>`
      )
      .join('');

    renderWhatIfOutput();
  }

  function syncWhatIfSlidersFromLive() {
    if (!STATE.dashboard) return;
    const inp = STATE.dashboard.model_inputs;
    $('#sim-dxy').value = inp.dxy;
    $('#sim-spread').value = inp.spread10y;
    $('#sim-settle').value = inp.fx_settle;
    $('#sim-dev').value = inp.fixing_dev;
    $('#sim-cfets').value = inp.cfets;
    STATE.simMode = false;
    updateWhatIfLabels();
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
    const simSettle = Number($('#sim-settle').value);
    const simInput = {
      ...base,
      dxy: Number($('#sim-dxy').value),
      spread10y: Number($('#sim-spread').value),
      fx_settle: simSettle,
      avg_3m_settlement: simSettle,
      fixing_dev: Number($('#sim-dev').value),
      cfets: Number($('#sim-cfets').value),
      settle_gap: simSettle >= 500 ? 4.5 : simSettle <= 0 ? -5.0 : base.settle_gap,
      beta_180d: simSettle < 100 ? 0.55 : base.beta_180d,
    };

    const res = window.FXEngine.computeThermometer(simInput);

    // Update top gauges live when user is actively sliding in sandbox!
    if (STATE.simMode) {
      window.FXCharts.drawRertGauge($('#canvas-rert-gauge'), res.rert, res.zone.color);
      window.FXCharts.drawPitBar($('#canvas-pit-bar'), res.pit);
    }

    let policyHint = '央行维持常态离岸央票与双向弹性中间价，无需动用强硬工具。';
    if (res.pit >= 55) {
      policyHint = '⚠️ 触发防升值“踩刹车”红线：高概率下调跨境融资参数（1.75→1.50）、续调外汇存准率（6%→8%）并连续定出偏弱中间价！';
    } else if (res.pit <= -55 || res.rert < 25) {
      policyHint = '🚨 触发防贬值托底红线：高概率重启 20% 远期售汇风险准备金率、下调外汇存准率（6%→4%）、香港高息发央票抽水托底！';
    }

    $('#sim-output-box').innerHTML = `
      <div class="sim-metrics-row">
        <div class="sim-kpi">
          <span>推演 RERT 温度</span>
          <strong style="color:${res.zone.color}">${res.rert.toFixed(1)}℃</strong>
        </div>
        <div class="sim-kpi">
          <span>推演 PIT 张力</span>
          <strong style="color:${res.pit >= 55 ? 'var(--amber)' : res.pit <= -55 ? 'var(--crimson)' : 'var(--gold)'}">${res.pit >= 0 ? '+' : ''}${res.pit.toFixed(1)}</strong>
        </div>
        <div class="sim-kpi">
          <span>内外剪刀差</span>
          <strong class="text-amber">${res.scissor >= 0 ? '+' : ''}${res.scissor.toFixed(1)}℃</strong>
        </div>
      </div>
      <p class="sim-verdict">
        <strong>体制判定：${res.regime_name}</strong> · ${res.zone.label}<br/>
        ${policyHint}
      </p>`;
  }

  // =========================================================================
  // TAB 2: PANAMA CANAL & RESERVE STRESS TEST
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
        ${cur.metrics
          .map((m) => `<div class="kv-box"><span>${m.k}</span><strong>${m.v}</strong></div>`)
          .join('')}
      </div>`;

    // 4-Tier Reserve Coverage Bars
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

    // Trilemma China vs Japan 2026
    const q = d.quotes;
    $('#trilemma-compare').innerHTML = `
      <div class="compare-col">
        <h3 class="text-jade">🇨🇳 中国模式：独立货币 + 稳定汇率</h3>
        <ul>
          <li><strong>代价：</strong>资本项目实需管理与宏观审慎堤坝。</li>
          <li><strong>2026实证：</strong>中美10Y利差深倒挂 ${q.spread10y.toFixed(2)}%，但人民币对美元逆势走强至 ${q.usd_cny_parity.toFixed(3)}，年化波动率压在 2.6%。</li>
          <li><strong>对手盘结构：</strong>无大规模本国居民无序资本外逃，官方专注调节离岸闸门即可。</li>
        </ul>
      </div>
      <div class="compare-col">
        <h3 class="text-crimson">🇯🇵 日本模式：独立货币 + 资本自由</h3>
        <ul>
          <li><strong>代价：</strong>汇率大幅度剧烈波动（2012年80→2026年160+）。</li>
          <li><strong>2026实证：</strong>日银连续加息至 1.50%（31年新高）并曾单日干预 7.98 万亿日元，USD/JPY 仍徘徊 ${q.usdjpy.toFixed(2)}。</li>
          <li><strong>对手盘结构：</strong>外储不仅要防海外空头，更挡不住本国资金自由流向高息美元套息。</li>
        </ul>
      </div>`;

    // 6-Item Document Empirical Audit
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
  // TAB 3: FX DEPOSIT RRR & 6-STAGE CAUSAL CHAIN REACTION
  // =========================================================================

  function renderRrrTab() {
    const d = STATE.dashboard;
    window.FXCharts.drawRrrHistoryChart($('#canvas-rrr-history'), d.fx_rrr_history);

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

    // PBOC 6-Tool Toolbox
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
        <span class="cn-step">${s.step}</span>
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
        ${cur.assets
          .map((a) => `<div class="asset-chip"><strong>${a.name}</strong><span>${a.impact}</span></div>`)
          .join('')}
      </div>`;
  }

  // =========================================================================
  // TAB 4: GLOBAL AUTHORITATIVE NEWS & PROVENANCE DIRECTORY
  // =========================================================================

  function renderNewsTab() {
    const n = STATE.news;
    const d = STATE.dashboard;
    if (!n) return;

    const m = n.nlp_metrics;
    $('#news-count-chip').textContent = `${n.items.length} 条可核验`;
    $('#nlp-kpi-row').innerHTML = `
      <div class="stat-mini">
        <span>新闻情绪均值 S̄</span>
        <strong class="mono ${m.s_bar >= 0 ? 'text-jade' : 'text-crimson'}">${m.s_bar >= 0 ? '+' : ''}${m.s_bar.toFixed(3)}</strong>
      </div>
      <div class="stat-mini">
        <span>共识影响力 AI_t</span>
        <strong class="mono text-gold">${m.ai_t >= 0 ? '+' : ''}${m.ai_t.toFixed(2)}</strong>
      </div>
      <div class="stat-mini">
        <span>市场分歧度 σ_t</span>
        <strong class="mono text-ice">${m.sigma_t.toFixed(2)}</strong>
      </div>`;

    const filtered =
      STATE.activeNewsFilter === 'all'
        ? n.items
        : n.items.filter((it) => it.category === STATE.activeNewsFilter);

    $('#news-feed').innerHTML = filtered.length
      ? filtered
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
          <p class="news-dissection"><strong>传导拆解：</strong>${esc(it.dissection)}</p>
        </article>`
          )
          .join('')
      : '<p class="section-lead">当前筛选分类暂无最新条目，请切换「全部权威流」查看。</p>';

    // Provenance Directory
    $('#provenance-directory').innerHTML = Object.values(d.provenance)
      .map(
        (p) => `
      <div class="prov-row">
        <div class="prov-row-head">
          <strong>${esc(p.label)}</strong>
          <span class="mono">${esc(p.value)}</span>
        </div>
        <div class="prov-row-meta">${esc(p.agency)} · 截点：${esc(p.cutoff)} · 模式：${esc(p.mode)}</div>
        <p class="prov-row-note">${esc(p.note)}</p>
        <div class="prov-links">
          <a href="${esc(p.verify_url)}" target="_blank" rel="noopener">打开官方核验页 ↗</a>
          <a href="${esc(p.endpoint)}" target="_blank" rel="noopener">查看原始数据端点 ↗</a>
        </div>
      </div>`
      )
      .join('');
  }

  // =========================================================================
  // TAB 5: 2027 SCENARIOS, PLAYBOOK & BREAKEVEN CALCULATOR
  // =========================================================================

  function renderStrategyTab() {
    const t = STATE.dashboard.thermometer;
    $('#strategy-temp-badge').textContent = `当前 ${t.rert.toFixed(1)}℃`;

    // 2027 Scenarios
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
        <button class="preset-chip" data-import-scenario="${sc.id}" type="button">一键导入总览沙盘推演 →</button>
      </div>`
    ).join('');

    // Role Playbook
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

    renderCalculator();

    // Five Hard Risk Redlines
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
      amountWan,
      spot,
      usdRatePct,
      rmbRatePct,
      spreadCostPct,
      targetSpot,
    });

    const verdictCls = r.diffRmb >= 0 ? 'text-jade' : 'text-crimson';
    const verdictText =
      r.diffRmb >= 0
        ? `若1年后汇率为 ${targetSpot.toFixed(2)}，换汇存美元较留人民币多赚 ¥${r.diffRmb.toLocaleString()}。`
        : `警示：若1年后人民币升至 ${targetSpot.toFixed(2)}，换汇存美元反而比留人民币少赚（或亏损）¥${Math.abs(r.diffRmb).toLocaleString()}！`;

    $('#calc-result-box').innerHTML = `
      <div class="calc-summary-grid">
        <div class="calc-kpi">
          <span>盈亏平衡汇率红线</span>
          <strong class="text-gold">${r.breakevenSpot.toFixed(4)}</strong>
        </div>
        <div class="calc-kpi">
          <span>可承受人民币最大升幅</span>
          <strong class="text-amber">${r.maxAppreciationPct.toFixed(2)}% (${r.maxAppreciationPips}bp)</strong>
        </div>
        <div class="calc-kpi">
          <span>留人民币1年收益</span>
          <strong class="text-jade">+¥${r.rmbGain.toLocaleString()}</strong>
        </div>
        <div class="calc-kpi">
          <span>换美元折回人民币净盈亏</span>
          <strong class="${r.usdNetGain >= 0 ? 'text-jade' : 'text-crimson'}">${r.usdNetGain >= 0 ? '+' : ''}¥${r.usdNetGain.toLocaleString()}</strong>
        </div>
      </div>
      <p class="sim-verdict ${verdictCls}" style="font-weight:600">${verdictText}</p>
      <p class="tiny-note">盈亏平衡含义：只要1年后 USD/CNY 跌破 <strong>${r.breakevenSpot.toFixed(4)}</strong>（即人民币升值超过 ${r.maxAppreciationPct.toFixed(2)}%），表面高出的美元利差将被汇兑损失与双向点差彻底吞噬。</p>`;
  }

  // =========================================================================
  // 4. PROVENANCE MODAL, THEME, NAVIGATION & EVENTS
  // =========================================================================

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
          更新模式：${esc(p.mode)}
        </div>
        <p style="margin-top:8px">${esc(p.note)}</p>
        <div class="sheet-btn-row" style="margin-top:12px">
          <a class="primary-btn" style="text-align:center;text-decoration:none" href="${esc(p.verify_url)}" target="_blank" rel="noopener">前往官方页面查证 ↗</a>
          <a class="secondary-btn" style="text-align:center;text-decoration:none" href="${esc(p.endpoint)}" target="_blank" rel="noopener">原始接口端点 ↗</a>
        </div>
      </div>`;
    $('#provenance-modal').hidden = false;
  }

  function switchTab(target) {
    STATE.activeTab = target;
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.tab === target));
    $$('.bottom-nav .nav-item').forEach((b) => b.classList.toggle('active', b.dataset.target === target));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Redraw charts after becoming visible to ensure crisp layout
    if (STATE.dashboard) {
      if (target === 'overview') {
        const t = STATE.dashboard.thermometer;
        window.FXCharts.drawRertGauge($('#canvas-rert-gauge'), t.rert, t.zone.color);
        window.FXCharts.drawPitBar($('#canvas-pit-bar'), t.pit);
        renderRecentTrends(STATE.dashboard.thermometer_trends, t);
        window.FXCharts.drawBacktestChart($('#canvas-backtest'), STATE.dashboard.backtest_14);
      } else if (target === 'rrr') {
        window.FXCharts.drawRrrHistoryChart($('#canvas-rrr-history'), STATE.dashboard.fx_rrr_history);
      }
    }
  }

  function renderThermometerGuide(thermo) {
    const box = $('#thermo-guide-box');
    if (!box) return;
    const g = window.FXEngine.explainThermometer(thermo);
    box.innerHTML = `
      <div class="guide-head">💡 温度计白话解读</div>
      <p class="guide-text"><strong>${g.headline}</strong><br/>${g.meaning}</p>
      <p class="guide-rule">${g.slideRule}</p>
      <div class="zone-ruler">
        ${g.zones
          .map(
            (z) => `
          <div class="zone-cell ${thermo.zone.code === z.code ? 'active' : ''}" title="${z.desc}">
            <div class="zc-bar" style="background:${z.color}"></div>
            <span class="zc-deg">${z.range}</span>
            <strong style="color:${z.color}">${z.name}</strong>
          </div>`
          )
          .join('')}
      </div>`;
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
            ? `人民币升 ${it.rmb_chg_pct.toFixed(2)}%`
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

    // Chip summary
    const chip = $('#trend-direction-chip');
    if (chip && trends.w2) {
      const d2 = trends.w2.delta_rert;
      chip.textContent = d2 <= -1.5 ? '近2周持续降温' : d2 >= 1.5 ? '近2周回暖升温' : '近2周高位横盘';
    }

    // Window toggle buttons & chart
    $$('#trend-window-switch .seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.window === STATE.activeTrendWindow)
    );
    const full = trends.daily_14d || [];
    const slice = STATE.activeTrendWindow === '7d' ? full.slice(-6) : full;
    window.FXCharts.drawRecentThermoChart($('#canvas-thermo-recent'), slice);

    // Trend verdict
    const vbox = $('#trend-verdict-box');
    if (vbox) {
      vbox.innerHTML = `<strong>近期趋势研判：</strong>${window.FXEngine.diagnoseTrends(trends, thermo)}`;
    }
  }

  function initTheme() {
    const saved = localStorage.getItem('rmb_fx_theme') || 'dark';
    applyTheme(saved);
  }

  function applyTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('rmb_fx_theme', mode);
    const meta = $('#meta-theme-color');
    if (meta) meta.setAttribute('content', mode === 'light' ? '#f4f1ea' : '#090d14');
    if (STATE.dashboard) {
      renderAll();
    }
  }

  function bindStaticControls() {
    // Bottom navigation
    $$('.bottom-nav .nav-item').forEach((btn) =>
      btn.addEventListener('click', () => switchTab(btn.dataset.target))
    );

    // Header actions
    $('#btn-live-refresh').addEventListener('click', handleOneTapRefresh);
    $('#btn-theme-toggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
      showToast(cur === 'dark' ? '已切换至日间浅色研报模式' : '已切换至暗夜金融终端模式', 1600);
    });
    $('#btn-settings').addEventListener('click', () => {
      $('#input-gh-pat').value = localStorage.getItem('rmb_fx_gh_pat') || '';
      $('#settings-modal').hidden = false;
    });

    // Save PAT & Trigger Actions
    $('#btn-save-pat').addEventListener('click', () => {
      const v = $('#input-gh-pat').value.trim();
      if (v) {
        localStorage.setItem('rmb_fx_gh_pat', v);
        showToast('GitHub Token 已安全保存在本机浏览器');
      } else {
        localStorage.removeItem('rmb_fx_gh_pat');
        showToast('已清除本机保存的 Token');
      }
    });
    $('#btn-trigger-actions').addEventListener('click', triggerGitHubActions);

    // Modals close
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

    // Delegated click for Data Provenance Cards & dynamic controls
    document.body.addEventListener('click', (e) => {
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
        STATE.activeNewsFilter = newsFilterBtn.dataset.filter;
        $$('#news-filter-row .filter-pill').forEach((b) => b.classList.toggle('active', b === newsFilterBtn));
        renderNewsTab();
        return;
      }
      const roleBtn = e.target.closest('#role-switch .seg-btn');
      if (roleBtn) {
        STATE.activeRole = roleBtn.dataset.role;
        renderStrategyTab();
        return;
      }
      const impBtn = e.target.closest('[data-import-scenario]');
      if (impBtn) {
        const sc = window.FXEngine.SCENARIOS_2027.find((x) => x.id === impBtn.dataset.importScenario);
        if (sc) {
          applyWhatIfParams(sc.simParams);
          switchTab('overview');
          setTimeout(() => $('#whatif-sandbox')?.scrollIntoView({ behavior: 'smooth' }), 220);
          showToast(`已导入情景：${sc.name.slice(0, 14)}…`);
        }
      }
    });

    // What-If sliders & presets
    ['#sim-dxy', '#sim-spread', '#sim-settle', '#sim-dev', '#sim-cfets'].forEach((id) => {
      $(id).addEventListener('input', () => {
        STATE.simMode = true;
        $$('#whatif-presets .preset-chip').forEach((b) => b.classList.remove('active'));
        renderWhatIfOutput();
      });
    });

    $('#btn-reset-whatif').addEventListener('click', () => {
      syncWhatIfSlidersFromLive();
      renderOverviewTab();
      showToast('已恢复至当前实时数据读数');
    });

    $$('#whatif-presets .preset-chip').forEach((btn) =>
      btn.addEventListener('click', () => {
        $$('#whatif-presets .preset-chip').forEach((b) => b.classList.toggle('active', b === btn));
        const p = btn.dataset.preset;
        if (p === 'live') {
          syncWhatIfSlidersFromLive();
          renderOverviewTab();
          return;
        }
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
          renderCalculator();
        });
      }
    );
  }

  function applyWhatIfParams(params) {
    STATE.simMode = true;
    $('#sim-dxy').value = params.dxy;
    $('#sim-spread').value = params.spread10y;
    $('#sim-settle').value = params.fx_settle;
    $('#sim-dev').value = params.fixing_dev;
    $('#sim-cfets').value = params.cfets;
    renderWhatIfOutput();
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
