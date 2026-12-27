/* ==========================================================================
   RMB FX RADAR — Retina-Aware Interruptible Spring Canvas Engine
   Zero external CDN dependency · 60/120fps rAF interpolation · 1:1 slider drag
   Automatically honors prefers-reduced-motion: reduce
   ========================================================================== */

window.FXCharts = (function () {
  'use strict';

  const animState = {
    rert: { cur: null, raf: 0 },
    pit: { cur: null, raf: 0 },
  };

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  // Unified Apple ease-out spring curve (matches CSS --ease-spring cubic-bezier(0.22, 1, 0.36, 1))
  function easeSpringOut(t) {
    return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3.2);
  }

  function themeColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      text: cs.getPropertyValue('--text').trim() || '#eef2f7',
      muted: cs.getPropertyValue('--text-muted').trim() || '#6f7e94',
      border: cs.getPropertyValue('--border').trim() || 'rgba(255,255,255,0.08)',
      gold: cs.getPropertyValue('--gold').trim() || '#d9a84e',
      jade: cs.getPropertyValue('--jade').trim() || '#26c485',
      crimson: cs.getPropertyValue('--crimson').trim() || '#e85560',
      amber: cs.getPropertyValue('--amber').trim() || '#f09436',
      ice: cs.getPropertyValue('--ice').trim() || '#5ba4e5',
      bg: cs.getPropertyValue('--bg-subtle').trim() || '#171f2e',
    };
  }

  function prepCanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(logicalW * dpr);
    const targetH = Math.round(logicalH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalW, logicalH);
    return ctx;
  }

  // -------------------------------------------------------------------------
  // 1. RERT Semi-Circular Thermometer Gauge (0 - 100°C) — Interruptible Glide
  // -------------------------------------------------------------------------

  function renderRertFrame(canvas, rertValue, zoneColor) {
    const W = 320, H = 204;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const cx = W / 2;
    const cy = H - 36;
    const r = 108;
    const startA = Math.PI;

    const segs = [
      [0, 25, c.crimson],
      [25, 42, c.ice],
      [42, 58, c.jade],
      [58, 75, c.gold],
      [75, 100, c.amber],
    ];

    ctx.lineCap = 'butt';
    segs.forEach(([s, e, col]) => {
      const a0 = startA + (s / 100) * Math.PI;
      const a1 = startA + (e / 100) * Math.PI;
      ctx.beginPath();
      ctx.arc(cx, cy, r, a0 + 0.015, a1 - 0.015);
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 17;
      ctx.stroke();
    });

    const clamped = Math.max(0, Math.min(100, rertValue));
    const valAngle = startA + (clamped / 100) * Math.PI;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, valAngle);
    ctx.strokeStyle = zoneColor || c.jade;
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Subtle 50° neutral divider tick
    const midA = startA + 0.5 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(midA) * (r - 12), cy + Math.sin(midA) * (r - 12));
    ctx.lineTo(cx + Math.cos(midA) * (r + 12), cy + Math.sin(midA) * (r + 12));
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2, 2]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Scale labels
    ctx.fillStyle = c.muted;
    ctx.font = '600 10px -apple-system, BlinkMacSystemFont, monospace';
    ctx.textAlign = 'center';
    [0, 25, 50, 75, 100].forEach((t) => {
      const a = startA + (t / 100) * Math.PI;
      const tx = cx + Math.cos(a) * (r + 22);
      const ty = cy + Math.sin(a) * (r + 22) + 3;
      ctx.fillText(t === 50 ? '50°平衡' : `${t}°`, tx, ty);
    });

    // Outer directional indicator orb + short pointer tick (zero overlap with center number)
    const px = cx + Math.cos(valAngle) * r;
    const py = cy + Math.sin(valAngle) * r;
    const tipX = cx + Math.cos(valAngle) * (r - 15);
    const tipY = cy + Math.sin(valAngle) * (r - 15);

    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(tipX, tipY);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fillStyle = c.bg;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = zoneColor || c.jade;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = c.text;
    ctx.fill();

    // Center Temperature Readout
    ctx.fillStyle = c.text;
    ctx.font = '700 40px "SF Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${rertValue.toFixed(1)}℃`, cx, cy - 26);

    ctx.fillStyle = c.muted;
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('RERT 人民币汇率综合温度计', cx, cy - 6);

    // Intuitive directional hints under arc ends
    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = c.crimson;
    ctx.fillText('← 降温走弱 (贬值压力)', 18, H - 10);

    ctx.textAlign = 'right';
    ctx.fillStyle = c.amber;
    ctx.fillText('升温走强 (升值过热) →', W - 18, H - 10);
  }

  function drawRertGauge(canvas, targetValue, zoneColor, opts = {}) {
    if (!canvas) return;
    const st = animState.rert;
    if (st.raf) {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    }

    const immediate = Boolean(opts.immediate) || prefersReducedMotion();
    const fromVal = st.cur === null ? Math.max(0, targetValue - 14) : st.cur;

    if (immediate || Math.abs(targetValue - fromVal) < 0.05) {
      st.cur = targetValue;
      renderRertFrame(canvas, targetValue, zoneColor);
      return;
    }

    const duration = opts.duration || 320;
    const startTs = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = easeSpringOut(t);
      const val = fromVal + (targetValue - fromVal) * eased;
      st.cur = val;
      renderRertFrame(canvas, val, zoneColor);
      if (t < 1) {
        st.raf = requestAnimationFrame(step);
      } else {
        st.cur = targetValue;
        st.raf = 0;
      }
    }
    st.raf = requestAnimationFrame(step);
  }

  // -------------------------------------------------------------------------
  // 2. PIT Bidirectional Policy Intervention Tension Bar (-100 to +100)
  // -------------------------------------------------------------------------

  function renderPitFrame(canvas, pitVal) {
    const W = 300, H = 56;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const padX = 12;
    const barY = 22;
    const barH = 14;
    const barW = W - padX * 2;
    const midX = padX + barW / 2;

    ctx.fillStyle = 'rgba(130, 148, 175, 0.16)';
    roundRect(ctx, padX, barY, barW, barH, 7);
    ctx.fill();

    const xNeg55 = padX + ((100 - 55) / 200) * barW;
    const xPos55 = padX + ((100 + 55) / 200) * barW;

    ctx.fillStyle = 'rgba(232, 85, 96, 0.25)';
    roundRect(ctx, padX, barY, xNeg55 - padX, barH, 7);
    ctx.fill();

    ctx.fillStyle = 'rgba(240, 148, 54, 0.25)';
    roundRect(ctx, xPos55, barY, padX + barW - xPos55, barH, 7);
    ctx.fill();

    const clamped = Math.max(-100, Math.min(100, pitVal));
    const px = padX + ((clamped + 100) / 200) * barW;
    const fillCol = clamped <= -55 ? c.crimson : clamped >= 55 ? c.amber : clamped >= 0 ? c.gold : c.ice;

    ctx.fillStyle = fillCol;
    const x0 = Math.min(midX, px);
    const w0 = Math.max(2, Math.abs(px - midX));
    ctx.fillRect(x0, barY + 2, w0, barH - 4);

    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 1;
    [xNeg55, midX, xPos55].forEach((mx) => {
      ctx.beginPath();
      ctx.moveTo(mx, barY - 4);
      ctx.lineTo(mx, barY + barH + 4);
      ctx.stroke();
    });

    ctx.fillStyle = c.muted;
    ctx.font = '600 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('-55红线', xNeg55, barY - 7);
    ctx.fillText('+55刹车', xPos55, barY - 7);

    ctx.beginPath();
    ctx.arc(px, barY + barH / 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = c.text;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = fillCol;
    ctx.stroke();
  }

  function drawPitBar(canvas, targetPit, opts = {}) {
    if (!canvas) return;
    const st = animState.pit;
    if (st.raf) {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    }

    const immediate = Boolean(opts.immediate) || prefersReducedMotion();
    const fromVal = st.cur === null ? 0 : st.cur;

    if (immediate || Math.abs(targetPit - fromVal) < 0.1) {
      st.cur = targetPit;
      renderPitFrame(canvas, targetPit);
      return;
    }

    const duration = opts.duration || 280;
    const startTs = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTs) / duration);
      const val = fromVal + (targetPit - fromVal) * easeSpringOut(t);
      st.cur = val;
      renderPitFrame(canvas, val);
      if (t < 1) {
        st.raf = requestAnimationFrame(step);
      } else {
        st.cur = targetPit;
        st.raf = 0;
      }
    }
    st.raf = requestAnimationFrame(step);
  }

  // -------------------------------------------------------------------------
  // 3. 2024-2026 Historical Backtest Chart
  // -------------------------------------------------------------------------

  function drawBacktestChart(canvas, rows) {
    if (!canvas || !rows || !rows.length) return;
    const W = 640, H = 268;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const pad = { l: 38, r: 16, t: 18, b: 36 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xAt = (i) => pad.l + (i / Math.max(1, rows.length - 1)) * pw;
    const yAt = (v) => pad.t + ((100 - v) / 100) * ph;

    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    [0, 25, 50, 75, 100].forEach((val) => {
      const y = yAt(val);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();

      ctx.fillStyle = c.muted;
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${val}°`, pad.l - 6, y + 3);
    });

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = c.muted;
    ctx.beginPath();
    ctx.moveTo(pad.l, yAt(50));
    ctx.lineTo(W - pad.r, yAt(50));
    ctx.stroke();
    ctx.restore();

    function plotLine(getter, color, width, dashed = false) {
      ctx.save();
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      rows.forEach((r, i) => {
        const x = xAt(i), y = yAt(getter(r));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    plotLine((r) => r.t1, c.ice, 2, true);
    plotLine((r) => (r.pit + 100) / 2, c.crimson, 2, false);
    plotLine((r) => r.rert, c.gold, 2.8, false);

    rows.forEach((r, i) => {
      const x = xAt(i);
      const yR = yAt(r.rert);
      const yP = yAt((r.pit + 100) / 2);

      if (r.event && r.event.includes('★')) {
        ctx.beginPath();
        ctx.arc(x, yP, 5, 0, Math.PI * 2);
        ctx.fillStyle = c.crimson;
        ctx.fill();
        ctx.fillStyle = c.text;
        ctx.font = '700 10px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        const tag = r.date === '2025-01' ? '★1 央票防贬' : r.date === '2025-04' ? '★2 关税托底' : '★3 存准刹车';
        const labelY = r.pit < 0 ? Math.min(H - 28, yP + 16) : Math.max(14, yP - 11);
        ctx.fillText(tag, x, labelY);
      }

      ctx.beginPath();
      ctx.arc(x, yR, 3, 0, Math.PI * 2);
      ctx.fillStyle = c.gold;
      ctx.fill();

      if (i === 0 || i === rows.length - 1 || i % 3 === 0) {
        ctx.fillStyle = c.muted;
        ctx.font = '600 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(r.date.slice(2), x, H - 12);
      }
    });
  }

  // -------------------------------------------------------------------------
  // 4. 2021-2026 FX Deposit RRR Step-Line & USD/CNY Response Chart
  // -------------------------------------------------------------------------

  function drawRrrHistoryChart(canvas, history) {
    if (!canvas || !history || !history.length) return;
    const W = 640, H = 232;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const pad = { l: 40, r: 44, t: 18, b: 36 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xAt = (i) => pad.l + ((i + 0.5) / history.length) * pw;
    const yRrr = (v) => pad.t + ((10 - v) / 7) * ph;
    const yFx = (v) => pad.t + ((7.5 - v) / 1.4) * ph;

    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    [4, 6, 8, 10].forEach((rVal) => {
      const y = yRrr(rVal);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();

      ctx.fillStyle = c.gold;
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${rVal}%`, pad.l - 6, y + 3);
    });

    [6.3, 6.7, 7.1, 7.4].forEach((fx) => {
      const y = yFx(fx);
      ctx.fillStyle = c.jade;
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(fx.toFixed(1), W - pad.r + 6, y + 3);
    });

    const bw = Math.min(34, (pw / history.length) * 0.42);
    history.forEach((h, i) => {
      const x = xAt(i);
      const yTop = yRrr(h.to);
      const yBot = pad.t + ph;
      ctx.fillStyle = h.direction === 'hike' ? 'rgba(217, 168, 78, 0.28)' : 'rgba(91, 164, 229, 0.24)';
      roundRect(ctx, x - bw / 2, yTop, bw, yBot - yTop, 5);
      ctx.fill();

      ctx.strokeStyle = h.direction === 'hike' ? c.gold : c.ice;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = c.text;
      ctx.font = '700 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${h.to}%`, x, yTop - 5);

      ctx.fillStyle = c.muted;
      ctx.font = '600 10px monospace';
      ctx.fillText(h.effective.slice(0, 7), x, H - 12);
    });

    function plotFx(key, col) {
      ctx.beginPath();
      history.forEach((h, i) => {
        const x = xAt(i), y = yFx(h[key]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      history.forEach((h, i) => {
        ctx.beginPath();
        ctx.arc(xAt(i), yFx(h[key]), 3.5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      });
    }

    plotFx('usdcny_before', c.jade);
    plotFx('usdcny_1m', c.ice);
  }

  // -------------------------------------------------------------------------
  // 5. Recent 1-Week / 2-Week Daily RERT Temperature vs RMB Strength Chart
  // -------------------------------------------------------------------------

  function drawRecentThermoChart(canvas, rows) {
    if (!canvas || !rows || rows.length < 2) return;
    const W = 640, H = 220;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const pad = { l: 42, r: 48, t: 22, b: 34 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const rerts = rows.map((r) => r.rert);
    const fxVals = rows.map((r) => r.usdcny);

    const minR = Math.floor(Math.min(...rerts, 50) - 2.5);
    const maxR = Math.ceil(Math.max(...rerts, 58) + 2.5);
    const spanR = Math.max(4, maxR - minR);

    const minF = Math.min(...fxVals) - 0.012;
    const maxF = Math.max(...fxVals) + 0.012;
    const spanF = Math.max(0.02, maxF - minF);

    const xAt = (i) => pad.l + (i / (rows.length - 1)) * pw;
    const yR = (v) => pad.t + ((maxR - v) / spanR) * ph;
    const yF = (v) => pad.t + ((v - minF) / spanF) * ph;

    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    for (let t = 0; t <= 3; t++) {
      const rv = minR + (spanR * t) / 3;
      const y = yR(rv);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();

      ctx.fillStyle = c.gold;
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${rv.toFixed(0)}°`, pad.l - 6, y + 3);

      const fv = maxF - (spanF * t) / 3;
      ctx.fillStyle = c.jade;
      ctx.textAlign = 'left';
      ctx.fillText(fv.toFixed(3), W - pad.r + 6, y + 3);
    }

    if (50 >= minR && 50 <= maxR) {
      const y50 = yR(50);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = c.muted;
      ctx.beginPath();
      ctx.moveTo(pad.l, y50);
      ctx.lineTo(W - pad.r, y50);
      ctx.stroke();
      ctx.fillStyle = c.muted;
      ctx.font = '600 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('50° 多空分界线', pad.l + pw * 0.5, y50 + 12);
      ctx.restore();
    }

    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = xAt(i), y = yR(r.rert);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(xAt(rows.length - 1), pad.t + ph);
    ctx.lineTo(xAt(0), pad.t + ph);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
    grad.addColorStop(0, 'rgba(217, 168, 78, 0.22)');
    grad.addColorStop(1, 'rgba(217, 168, 78, 0.01)');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = xAt(i), y = yF(r.usdcny);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = c.jade;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = xAt(i), y = yR(r.rert);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.stroke();

    rows.forEach((r, i) => {
      const x = xAt(i), y = yR(r.rert);
      ctx.beginPath();
      ctx.arc(x, y, i === rows.length - 1 ? 4.5 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = c.gold;
      ctx.fill();

      if (i === 0 || i === rows.length - 1) {
        ctx.fillStyle = c.text;
        ctx.font = '700 10.5px monospace';
        ctx.textAlign = i === 0 ? 'left' : 'right';
        ctx.fillText(`${r.rert.toFixed(1)}℃`, x + (i === 0 ? 4 : -4), Math.max(13, y - 12));
      }

      const step = rows.length <= 7 ? 1 : 3;
      if (i === 0 || i === rows.length - 1 || i % step === 0) {
        ctx.fillStyle = c.muted;
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(r.date.slice(5), x, H - 11);
      }
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  return {
    drawRertGauge,
    drawPitBar,
    drawBacktestChart,
    drawRrrHistoryChart,
    drawRecentThermoChart,
  };
})();
