// -----------------------------------------------------------------------
// SECURITY DEEP-DIVE RENDERER & SESSION OHLC/VWAP CANVAS
// -----------------------------------------------------------------------
const QUICK_PICK_COUNT = 9;
const SUGGESTION_LIMIT = 50;
const symbolSearch = { symbols: [], active: -1 };

// Orders symbols by turnover, which drives both the quick picks and the suggestions
function rankSymbolsByTurnover() {
  const rows = Array.from(nseState.bhavcopyMap.values())
    .sort((a, b) => (b.turnoverCr || 0) - (a.turnoverCr || 0));
  symbolSearch.symbols = rows.map(r => r.symbol);

  const picks = rows.filter(r => r.series === 'EQ').slice(0, QUICK_PICK_COUNT);
  document.getElementById('quickWatchlist').replaceChildren(...picks.map(r => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'watch-pill';
    pill.dataset.sym = r.symbol;
    pill.textContent = r.symbol;
    return pill;
  }));
}

function closeSymbolSuggestions() {
  const input = document.getElementById('symbolJumpInput');
  document.getElementById('symbolSuggestions').classList.add('hidden');
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
  symbolSearch.active = -1;
}

function showSymbolSuggestions(query) {
  const q = query.trim().toUpperCase();
  const starts = symbolSearch.symbols.filter(s => s.startsWith(q));
  const contains = symbolSearch.symbols.filter(s => !s.startsWith(q) && s.includes(q));
  const matches = starts.concat(contains).slice(0, SUGGESTION_LIMIT);

  closeSymbolSuggestions();
  if (!matches.length) return;

  const list = document.getElementById('symbolSuggestions');
  list.replaceChildren(...matches.map((symbol, i) => {
    const option = document.createElement('li');
    option.id = `symbolOption${i}`;
    option.setAttribute('role', 'option');
    option.className = 'px-3.5 py-2 cursor-pointer hover:bg-elevated aria-selected:bg-elevated aria-selected:text-gold-400';
    option.textContent = symbol;
    return option;
  }));
  list.classList.remove('hidden');
  list.scrollTop = 0;
  document.getElementById('symbolJumpInput').setAttribute('aria-expanded', 'true');
}

function moveSymbolSuggestion(step) {
  const options = document.getElementById('symbolSuggestions').children;
  symbolSearch.active = (Math.max(symbolSearch.active, step > 0 ? -1 : 0) + step + options.length) % options.length;
  Array.from(options).forEach((o, i) => o.setAttribute('aria-selected', String(i === symbolSearch.active)));
  const current = options[symbolSearch.active];
  current.scrollIntoView({ block: 'nearest' });
  document.getElementById('symbolJumpInput').setAttribute('aria-activedescendant', current.id);
}

function pickSymbol(symbol) {
  closeSymbolSuggestions();
  renderSecurityDeepDive(symbol);
}

function bindSymbolSearch() {
  const input = document.getElementById('symbolJumpInput');
  const list = document.getElementById('symbolSuggestions');
  const openAll = () => {
    input.select();
    showSymbolSuggestions('');
  };

  input.addEventListener('focus', openAll);
  input.addEventListener('click', openAll);
  input.addEventListener('input', () => showSymbolSuggestions(input.value));
  input.addEventListener('blur', closeSymbolSuggestions);
  input.addEventListener('keydown', (e) => {
    const open = !list.classList.contains('hidden');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) showSymbolSuggestions('');
      else moveSymbolSuggestion(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter') {
      pickSymbol(list.children[symbolSearch.active]?.textContent || input.value);
    } else if (e.key === 'Escape') {
      // Stops Escape from also closing the stock drawer while suggestions are showing
      if (open) e.preventDefault();
      closeSymbolSuggestions();
    }
  });
  // Keeps focus in the input, so blur does not close the list before the click lands
  list.addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const option = e.target.closest('[role="option"]');
    if (option) pickSymbol(option.textContent);
  });

  document.getElementById('symbolJumpBtn').addEventListener('click', () => pickSymbol(input.value));
  document.getElementById('quickWatchlist').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-sym]');
    if (pill) pickSymbol(pill.dataset.sym);
  });
}

function selectAndScrollToSymbol(sym) {
  renderSecurityDeepDive(sym);
  document.getElementById('security-terminal').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderSecurityDeepDive(symbolInput) {
  const sym = (symbolInput || '').trim().toUpperCase();
  let row = nseState.bhavcopyMap.get(sym);

  if (!row && nseState.bhavcopyRows.length > 0) {
    row = nseState.bhavcopyMap.get('CAMS') || nseState.bhavcopyRows.find(r => r.series === 'EQ') || nseState.bhavcopyRows[0];
  }
  if (!row) return;

  nseState.activeSymbol = row.symbol;
  document.getElementById('symbolJumpInput').value = row.symbol;

  document.querySelectorAll('.watch-pill').forEach(pill => {
    const active = pill.dataset.sym === row.symbol;
    pill.className = active
      ? 'watch-pill px-3 py-1 rounded-sm font-mono text-[11px] border border-gold-400 bg-gold-400/15 text-gold-400'
      : 'watch-pill px-3 py-1 rounded-sm font-mono text-[11px] border border-white/[0.08] bg-surface text-ivory/70 hover:text-ivory';
  });

  const isUp = row.changePct > 0;
  const isFlat = isNaN(row.changePct) || row.changePct === 0;
  const chgColor = isFlat ? 'text-ivory/55' : (isUp ? 'text-emerald-400' : 'text-crimson-400');
  const sign = isUp ? '+' : '';
  const chgStr = isNaN(row.changePct) ? '—' : `${sign}${row.changeAbs.toFixed(2)} (${sign}${row.changePct.toFixed(2)}%)`;

  document.getElementById('secSymbolTitle').textContent = row.symbol;
  document.getElementById('secSeriesBadge').textContent = `NSE: ${row.series}`;
  document.getElementById('secSessionDate').textContent = row.date ? `Session: ${row.date}` : '';
  document.getElementById('secClosePrice').textContent = fmtPrice(row.close);

  const chgEl = document.getElementById('secChangeBadge');
  chgEl.textContent = chgStr;
  chgEl.className = `text-sm font-semibold ${chgColor}`;

  document.getElementById('secAvgPrice').textContent = fmtPrice(row.avg);
  document.getElementById('secPrevClose').textContent = fmtPrice(row.prevClose);
  document.getElementById('secOpen').textContent = fmtPrice(row.open);
  document.getElementById('secHigh').textContent = fmtPrice(row.high);
  document.getElementById('secLow').textContent = fmtPrice(row.low);
  document.getElementById('secLast').textContent = fmtPrice(row.last);
  document.getElementById('secVolume').textContent = isNaN(row.volume) ? '—' : row.volume.toLocaleString('en-IN');
  document.getElementById('secTurnover').textContent = isNaN(row.turnoverCr) ? '—' : `₹${row.turnoverCr.toFixed(2)} Cr`;
  document.getElementById('secTrades').textContent = isNaN(row.trades) ? '—' : row.trades.toLocaleString('en-IN');
  document.getElementById('secDelivQty').textContent = isNaN(row.delivQty) ? '—' : row.delivQty.toLocaleString('en-IN');
  document.getElementById('secDelivPer').textContent = isNaN(row.delivPer) ? '—' : `${row.delivPer.toFixed(2)}%`;

  document.getElementById('sidebarSymbol').textContent = row.symbol;
  document.getElementById('sidebarSeries').textContent = row.series;
  document.getElementById('sidebarClose').textContent = fmtPrice(row.close);
  const sbPct = document.getElementById('sidebarPct');
  sbPct.textContent = isNaN(row.changePct) ? '—' : `${sign}${row.changePct.toFixed(2)}%`;
  sbPct.className = `text-[11px] font-semibold ${chgColor}`;
  document.getElementById('sidebarVwap').textContent = fmtPrice(row.avg);
  document.getElementById('sidebarDeliv').textContent = isNaN(row.delivPer) ? '—' : `${row.delivPer.toFixed(1)}%`;

  const delivPct = isNaN(row.delivPer) ? 0 : Math.min(100, Math.max(0, row.delivPer));
  const intraQty = (!isNaN(row.volume) && !isNaN(row.delivQty)) ? Math.max(0, row.volume - row.delivQty) : NaN;
  document.getElementById('delivSplitRatio').textContent = isNaN(row.delivPer) ? 'N/A (T2T / Non-EQ)' : `${delivPct.toFixed(2)}% Delivery`;
  document.getElementById('delivBarFill').style.width = `${delivPct}%`;
  document.getElementById('intradayBarFill').style.width = `${100 - delivPct}%`;
  document.getElementById('delivShareCount').textContent = isNaN(row.delivQty) ? '—' : row.delivQty.toLocaleString('en-IN');
  document.getElementById('intradayShareCount').textContent = isNaN(intraQty) ? '—' : intraQty.toLocaleString('en-IN');

  const wk52 = week52Range(row);
  const dated = date => (date && date !== '-' ? `on ${date}` : '');
  document.getElementById('sec52wLowDate').textContent = dated(wk52?.lowDate);
  document.getElementById('sec52wHighDate').textContent = dated(wk52?.highDate);
  if (wk52 && wk52.high > wk52.low) {
    const pctPos = Math.min(100, Math.max(0, ((row.close - wk52.low) / (wk52.high - wk52.low)) * 100));
    document.getElementById('sec52wLow').textContent = fmtPrice(wk52.low);
    document.getElementById('sec52wHigh').textContent = fmtPrice(wk52.high);
    document.getElementById('sec52wCloseRef').textContent = `${fmtPrice(row.close)} (${pctPos.toFixed(1)}%)`;
    document.getElementById('sec52wPosLabel').textContent = '52-Week Band Position (CM_52_wk_High_low)';
    document.getElementById('sec52wFill').style.width = `${pctPos}%`;
    document.getElementById('sec52wPin').style.left = `${pctPos}%`;
  } else {
    document.getElementById('sec52wLow').textContent = '—';
    document.getElementById('sec52wHigh').textContent = '—';
    document.getElementById('sec52wCloseRef').textContent = fmtPrice(row.close);
    document.getElementById('sec52wPosLabel').textContent = nseState.week52Map.size
      ? 'No 52-week figures for this security'
      : 'Load CM_52_wk_High_low CSV for 52W Band';
    document.getElementById('sec52wFill').style.width = '0%';
    document.getElementById('sec52wPin').style.left = '0%';
  }

  drawSessionCandleChart();
  renderStockDetails();
  loadStockTrend();
}

function drawSessionCandleChart() {
  const canvas = document.getElementById('sessionCandleCanvas');
  const row = nseState.bhavcopyMap.get(nseState.activeSymbol);
  if (!canvas || !row || isNaN(row.high) || isNaN(row.low)) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  ctx.clearRect(0, 0, width, height);

  const tc = getThemeColors();
  const vals = [row.open, row.high, row.low, row.close, row.prevClose, row.avg].filter(v => !isNaN(v));
  const minP = Math.min(...vals);
  const maxP = Math.max(...vals);
  const span = maxP - minP || (maxP * 0.01) || 1;
  const padMin = minP - span * 0.14;
  const padMax = maxP + span * 0.14;

  const padTop = 18;
  const padBottom = 18;
  const plotH = height - padTop - padBottom;
  const priceToY = (p) => padTop + plotH - ((p - padMin) / (padMax - padMin)) * plotH;

  const centerX = width * 0.34;
  const isBull = row.close >= row.open;
  const candleColor = isBull ? tc.bull : tc.bear;

  if (!isNaN(row.prevClose)) {
    const yPrev = priceToY(row.prevClose);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = tc.muted;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12, yPrev);
    ctx.lineTo(width - 12, yPrev);
    ctx.stroke();
    ctx.restore();

    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.fillStyle = tc.muted;
    ctx.textAlign = 'right';
    ctx.fillText(`Prev Close ${row.prevClose.toFixed(2)}`, width - 10, yPrev - 6);
  }

  const yHigh = priceToY(row.high);
  const yLow = priceToY(row.low);
  ctx.strokeStyle = candleColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX, yHigh);
  ctx.lineTo(centerX, yLow);
  ctx.stroke();

  const yOpen = priceToY(row.open);
  const yClose = priceToY(row.close);
  const bodyTop = Math.min(yOpen, yClose);
  const bodyH = Math.max(4, Math.abs(yClose - yOpen));
  ctx.fillStyle = candleColor;
  ctx.fillRect(centerX - 18, bodyTop, 36, bodyH);

  if (!isNaN(row.avg)) {
    const yVwap = priceToY(row.avg);
    ctx.strokeStyle = tc.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 28, yVwap);
    ctx.lineTo(centerX + 28, yVwap);
    ctx.stroke();

    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.fillStyle = tc.gold;
    ctx.textAlign = 'left';
    ctx.fillText(`VWAP ₹${row.avg.toFixed(2)}`, centerX + 36, yVwap + 3);
  }

  ctx.font = '10px "IBM Plex Mono", monospace';
  ctx.fillStyle = tc.text;
  ctx.textAlign = 'left';
  ctx.fillText(`H: ${row.high.toFixed(2)}`, 10, Math.max(12, yHigh + 3));
  ctx.fillText(`L: ${row.low.toFixed(2)}`, 10, Math.min(height - 8, yLow + 3));
}
