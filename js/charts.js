/* ==========================================================================
   RMB FX RADAR — Retina-Aware Pure Canvas Charts & Gauges
   Zero external CDN dependency · Instant rendering on iPhone Safari
   ========================================================================== */

window.FXCharts = (function () {
  'use strict';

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
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalW, logicalH);
    return ctx;
  }

  // 1. RERT Semi-Circular Thermometer Gauge (0 - 100°C)
  function drawRertGauge(canvas, rertValue, zoneColor) {
    if (!canvas) return;
    const W = 320, H = 196;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const cx = W / 2;
    const cy = H - 28;
    const r = 114;
    const startA = Math.PI;
    const endA = 2 * Math.PI;

    // 5 colored thermal segments: 0-25 (red), 25-42 (ice), 42-58 (jade), 58-75 (gold), 75-100 (amber)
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
      ctx.arc(cx, cy, r, a0 + 0.014, a1 - 0.014);
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 18;
      ctx.stroke();
    });

    // Active filled arc up to rertValue
    const clamped = Math.max(0, Math.min(100, rertValue));
    const valAngle = startA + (clamped / 100) * Math.PI;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, valAngle);
    ctx.strokeStyle = zoneColor || c.jade;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Scale tick labels
    ctx.fillStyle = c.muted;
    ctx.font = '600 10px -apple-system, BlinkMacSystemFont, monospace';
    ctx.textAlign = 'center';
    [0, 25, 50, 75, 100].forEach((t) => {
      const a = startA + (t / 100) * Math.PI;
      const tx = cx + Math.cos(a) * (r + 22);
      const ty = cy + Math.sin(a) * (r + 22) + 3;
      ctx.fillText(`${t}°`, tx, ty);
    });

    // Needle pointer
    const nx = cx + Math.cos(valAngle) * (r - 22);
    const ny = cy + Math.sin(valAngle) * (r - 22);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = zoneColor || c.gold;
    ctx.fill();

    // Center Temperature Readout
    ctx.fillStyle = c.text;
    ctx.font = '700 38px "SF Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${rertValue.toFixed(1)}℃`, cx, cy - 34);

    ctx.fillStyle = c.muted;
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('RERT 人民币汇率综合温度计', cx, cy - 14);
  }

  // 2. PIT Bidirectional Policy Intervention Tension Bar (-100 to +100)
  function drawPitBar(canvas, pitVal) {
    if (!canvas) return;
    const W = 300, H = 56;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const padX = 12;
    const barY = 22;
    const barH = 14;
    const barW = W - padX * 2;
    const midX = padX + barW / 2;

    // Background track
    ctx.fillStyle = 'rgba(130, 148, 175, 0.16)';
    roundRect(ctx, padX, barY, barW, barH, 7);
    ctx.fill();

    // Threshold zone shading: <= -55 (crimson) & >= +55 (amber)
    const xNeg55 = padX + ((100 - 55) / 200) * barW;
    const xPos55 = padX + ((100 + 55) / 200) * barW;

    ctx.fillStyle = 'rgba(232, 85, 96, 0.25)';
    roundRect(ctx, padX, barY, xNeg55 - padX, barH, 7);
    ctx.fill();

    ctx.fillStyle = 'rgba(240, 148, 54, 0.25)';
    roundRect(ctx, xPos55, barY, padX + barW - xPos55, barH, 7);
    ctx.fill();

    // Active fill from 0 to pitVal
    const clamped = Math.max(-100, Math.min(100, pitVal));
    const px = padX + ((clamped + 100) / 200) * barW;
    const fillCol = clamped <= -55 ? c.crimson : clamped >= 55 ? c.amber : clamped >= 0 ? c.gold : c.ice;

    ctx.fillStyle = fillCol;
    const x0 = Math.min(midX, px);
    const w0 = Math.max(2, Math.abs(px - midX));
    ctx.fillRect(x0, barY + 2, w0, barH - 4);

    // Center & threshold markers
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 1;
    [xNeg55, midX, xPos55].forEach((mx) => {
      ctx.beginPath();
      ctx.moveTo(mx, barY - 4);
      ctx.lineTo(mx, barY + barH + 4);
      ctx.stroke();
    });

    // Marker labels (-55, +55)
    ctx.fillStyle = c.muted;
    ctx.font = '600 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('-55红线', xNeg55, barY - 7);
    ctx.fillText('+55刹车', xPos55, barY - 7);

    // Current needle dot
    ctx.beginPath();
    ctx.arc(px, barY + barH / 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = c.text;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = fillCol;
    ctx.stroke();
  }

  // 3. 2024-2026 Historical Backtest Chart (RERT vs External T1 vs Scaled PIT)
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

    // Horizontal grid & neutral 50°C band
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

    // Subtle 50°C neutral dashed line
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

    // Plot External T1 (ice dashed), Scaled PIT ((pit+100)/2 crimson), Dynamic RERT (gold solid)
    plotLine((r) => r.t1, c.ice, 2, true);
    plotLine((r) => (r.pit + 100) / 2, c.crimson, 2, false);
    plotLine((r) => r.rert, c.gold, 2.8, false);

    // Highlight 3 landmark inflection points & X-axis labels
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

  // 4. 2021-2026 FX Deposit RRR Step-Line & USD/CNY Response Chart
  function drawRrrHistoryChart(canvas, history) {
    if (!canvas || !history || !history.length) return;
    const W = 640, H = 232;
    const ctx = prepCanvas(canvas, W, H);
    const c = themeColors();

    const pad = { l: 40, r: 44, t: 18, b: 36 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xAt = (i) => pad.l + ((i + 0.5) / history.length) * pw;
    const yRrr = (v) => pad.t + ((10 - v) / 7) * ph; // 3% to 10%
    const yFx = (v) => pad.t + ((7.5 - v) / 1.4) * ph; // 6.1 to 7.5

    // Grid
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

    // RRR bars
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

    // USD/CNY Before (jade) & 1M After (ice)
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
  };
})();
