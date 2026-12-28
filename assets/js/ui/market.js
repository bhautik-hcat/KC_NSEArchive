// -----------------------------------------------------------------------
// MARKET BREADTH SUMMARY & TICKER MARQUEE
// -----------------------------------------------------------------------
function renderMarketBreadth() {
  const eqRows = nseState.bhavcopyRows.filter(r => r.series === 'EQ');
  let adv = 0, dec = 0, totalTurnCr = 0, delivSum = 0, delivCount = 0;

  for (const r of eqRows) {
    if (!isNaN(r.changePct)) {
      if (r.changePct > 0) adv++;
      else if (r.changePct < 0) dec++;
    }
    if (!isNaN(r.turnoverCr)) totalTurnCr += r.turnoverCr;
    if (!isNaN(r.delivPer)) {
      delivSum += r.delivPer;
      delivCount++;
    }
  }

  const count = v => Math.round(v).toLocaleString('en-IN');
  const byId = id => document.getElementById(id);
  Motion.countUp('stocks', byId('statTotalStocks'), eqRows.length, count);
  const advDec = byId('statAdvDec');
  advDec.innerHTML = `<span class="text-emerald-400"></span> <span class="text-ivory/35">/</span> <span class="text-crimson-400"></span>`;
  Motion.countUp('advances', advDec.firstElementChild, adv, v => String(Math.round(v)));
  Motion.countUp('declines', advDec.lastElementChild, dec, v => String(Math.round(v)));
  Motion.countUp('turnover', byId('statTotalTurnover'), totalTurnCr, v => `₹${count(v)} Cr`);
  Motion.countUp('delivery', byId('statAvgDeliv'), delivCount ? delivSum / delivCount : NaN, v => `${v.toFixed(2)}%`);
}

function renderLiveTicker() {
  const track = document.getElementById('liveTickerTrack');
  const items = [];

  const keyIdxNames = ['Nifty 50', 'Nifty Bank', 'Nifty Next 50', 'Nifty Midcap 100', 'Nifty IT'];
  for (const name of keyIdxNames) {
    const found = nseState.indicesRows.find(i => i.name.toLowerCase() === name.toLowerCase());
    if (found) {
      items.push({ label: found.name.toUpperCase(), price: fmtNum(found.close), pct: found.changePct, sym: null });
    }
  }

  const keySyms = ['CAMS', 'RELIANCE', 'HDFCBANK', 'TCS', 'INFY', 'ICICIBANK', 'IGIL', 'SAGILITY', 'BIRET', 'CUBEINVIT'];
  for (const sym of keySyms) {
    const found = nseState.bhavcopyMap.get(sym);
    if (found) {
      items.push({ label: found.symbol, price: fmtPrice(found.close), pct: found.changePct, sym: found.symbol });
    }
  }

  if (!items.length) return;

  const buildHtml = () => items.map(it => {
    const isUp = it.pct > 0;
    const isFlat = isNaN(it.pct) || it.pct === 0;
    const color = isFlat ? 'text-ivory/50' : (isUp ? 'text-emerald-400' : 'text-crimson-400');
    const arrow = isFlat ? '■' : (isUp ? '▲' : '▼');
    const pctTxt = isNaN(it.pct) ? '0.00%' : `${Math.abs(it.pct).toFixed(2)}%`;
    const clickAttr = it.sym
      ? `data-symbol="${escapeHtml(it.sym)}" class="cursor-pointer hover:bg-surface inline-flex items-center gap-2.5 px-5 border-r border-white/[0.08]"`
      : `class="inline-flex items-center gap-2.5 px-5 border-r border-white/[0.08]"`;
    return `
      <div ${clickAttr}>
        <span class="text-ivory font-semibold">${escapeHtml(it.label)}</span>
        <span class="text-ivory/75">${it.price}</span>
        <span class="${color}">${arrow} ${pctTxt}</span>
      </div>
    `;
  }).join('');

  track.innerHTML = buildHtml() + buildHtml();
}
