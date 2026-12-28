// -----------------------------------------------------------------------
// TREND CHARTS: STOCK PRICE & DELIVERY, FII/DII NET FUTURES POSITIONS
// -----------------------------------------------------------------------
const trendState = { date: '', sessions: { stock: 20, participants: 20 }, stockKey: '', participantKey: '' };

const TREND_CHARTS = {
  trendPrice: { view: 'stock', kind: 'line', series: [{ key: 'close', label: 'Close', color: 'gold' }], format: v => `₹${fmtNum(v)}` },
  trendDelivery: { view: 'stock', kind: 'bar', series: [{ key: 'delivery', label: 'Delivery', color: 'gold' }], format: v => `${fmtNum(v)}%` },
  trendIndexFut: {
    view: 'participants', kind: 'line', zero: true, format: v => fmtNum(v, 0),
    series: [{ key: 'fiiIndex', label: 'FII', color: 'gold' }, { key: 'diiIndex', label: 'DII', color: 'text' }]
  },
  trendStockFut: {
    view: 'participants', kind: 'line', zero: true, format: v => fmtNum(v, 0),
    series: [{ key: 'fiiStock', label: 'FII', color: 'gold' }, { key: 'diiStock', label: 'DII', color: 'text' }]
  },
  trendCash: {
    view: 'cash', kind: 'line', zero: true, format: v => `${v > 0 ? '+' : ''}${fmtNum(v)} Cr`,
    series: [{ key: 'fiiNet', label: 'FII', color: 'gold' }, { key: 'diiNet', label: 'DII', color: 'text' }]
  }
};
const trendData = { stock: [], participants: [], cash: [] };
const trendMessage = { stock: 'Awaiting history...', participants: 'Awaiting history...', cash: 'No saved sessions yet.' };

async function fetchHistory(view, params) {
  const res = await fetch(`/api/history/${view}?${new URLSearchParams(params)}`);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body.points;
}

async function loadTrend(view, params, keyName) {
  const key = JSON.stringify(params);
  if (trendState[keyName] === key) return;
  trendState[keyName] = key;
  trendData[view] = [];
  trendMessage[view] = 'Loading history (the first load downloads each session)...';
  drawTrendCharts();

  try {
    const points = await fetchHistory(view, params);
    if (trendState[keyName] !== key) return;
    trendData[view] = points;
    trendMessage[view] = points.length ? '' : 'No sessions found.';
  } catch (e) {
    if (trendState[keyName] !== key) return;
    trendState[keyName] = '';
    trendMessage[view] = 'History is unavailable. Press Fetch NSE Data to retry.';
  }
  drawTrendCharts();
}

function loadStockTrend() {
  if (!trendState.date) return;
  loadTrend('stock', { symbol: nseState.activeSymbol, date: trendState.date, sessions: trendState.sessions.stock }, 'stockKey');
}

function loadParticipantTrend() {
  if (!trendState.date) return;
  loadTrend('participants', { date: trendState.date, sessions: trendState.sessions.participants }, 'participantKey');
}

function loadTrends(ddmmyyyy) {
  trendState.date = ddmmyyyy;
  loadStockTrend();
  loadParticipantTrend();
}

function trendDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function trendReadout(config, point) {
  const values = config.series.map(s => {
    const value = point[s.key];
    const text = value === null || value === undefined ? '—' : config.format(value);
    return config.series.length > 1 ? `${s.label} ${text}` : text;
  });
  return `${trendDate(point.date)}: ${values.join(' • ')}`;
}

function drawTrendChart(id, hover = -1) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const config = TREND_CHARTS[id];
  const points = trendData[config.view];
  const readout = document.getElementById(`${id}Readout`);

  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const values = points.flatMap(p => config.series.map(s => p[s.key])).filter(Number.isFinite);
  if (!values.length) {
    readout.textContent = trendMessage[config.view] || 'No data for this period.';
    return;
  }
  readout.textContent = trendReadout(config, points[hover >= 0 ? hover : points.length - 1]);

  const tc = getThemeColors();
  const includeZero = config.zero || config.kind === 'bar';
  let min = Math.min(...values, ...(includeZero ? [0] : []));
  let max = Math.max(...values, ...(includeZero ? [0] : []));
  const spread = (max - min) || Math.abs(max) || 1;
  if (min !== 0 || !includeZero) min -= spread * 0.08;
  max += spread * 0.08;

  const right = 56;
  const top = 6;
  const bottom = 18;
  const plotW = rect.width - right;
  const plotH = rect.height - top - bottom;
  const step = plotW / points.length;
  const x = i => step * i + step / 2;
  const y = v => top + plotH - ((v - min) / (max - min)) * plotH;

  ctx.font = '10px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = tc.grid;
  ctx.fillStyle = tc.muted;
  const compact = v => v.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  [min, (min + max) / 2, max].forEach(tick => {
    ctx.beginPath();
    ctx.moveTo(0, y(tick));
    ctx.lineTo(plotW, y(tick));
    ctx.stroke();
    ctx.fillText(compact(tick), plotW + 6, Math.min(plotH + top - 4, Math.max(8, y(tick))));
  });
  if (config.zero && min < 0 && max > 0) {
    ctx.strokeStyle = tc.muted;
    ctx.beginPath();
    ctx.moveTo(0, y(0));
    ctx.lineTo(plotW, y(0));
    ctx.stroke();
  }

  config.series.forEach(series => {
    ctx.strokeStyle = ctx.fillStyle = tc[series.color];
    if (config.kind === 'bar') {
      points.forEach((p, i) => {
        if (!Number.isFinite(p[series.key])) return;
        ctx.globalAlpha = hover < 0 || hover === i ? 1 : 0.45;
        ctx.fillRect(x(i) - step * 0.3, y(p[series.key]), step * 0.6, y(min) - y(p[series.key]));
      });
      ctx.globalAlpha = 1;
      return;
    }
    ctx.lineWidth = 2;
    ctx.beginPath();
    let drawing = false;
    points.forEach((p, i) => {
      if (!Number.isFinite(p[series.key])) { drawing = false; return; }
      ctx[drawing ? 'lineTo' : 'moveTo'](x(i), y(p[series.key]));
      drawing = true;
    });
    ctx.stroke();
    points.forEach((p, i) => {
      if (!Number.isFinite(p[series.key])) return;
      ctx.beginPath();
      ctx.arc(x(i), y(p[series.key]), hover === i ? 4 : 2, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  ctx.fillStyle = tc.muted;
  ctx.textAlign = 'left';
  ctx.fillText(trendDate(points[0].date), 0, rect.height - 7);
  ctx.textAlign = 'right';
  ctx.fillText(trendDate(points[points.length - 1].date), plotW, rect.height - 7);
}

function drawTrendCharts() {
  Object.keys(TREND_CHARTS).forEach(id => drawTrendChart(id));
}

function bindTrendEvents() {
  Object.keys(TREND_CHARTS).forEach(id => {
    const canvas = document.getElementById(id);
    canvas.addEventListener('mousemove', e => {
      const count = trendData[TREND_CHARTS[id].view].length;
      if (!count) return;
      const rect = canvas.getBoundingClientRect();
      const step = (rect.width - 56) / count;
      drawTrendChart(id, Math.min(count - 1, Math.max(0, Math.floor((e.clientX - rect.left) / step))));
    });
    canvas.addEventListener('mouseleave', () => drawTrendChart(id));
  });

  document.querySelectorAll('[data-trend-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const view = btn.dataset.trendView;
      trendState.sessions[view] = Number(btn.dataset.trendSessions);
      if (view === 'stock') loadStockTrend();
      else loadParticipantTrend();
    });
  });
}
