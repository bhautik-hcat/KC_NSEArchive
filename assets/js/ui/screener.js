// -----------------------------------------------------------------------
// REAL NSE BHAVCOPY QUANTITATIVE SCREENER
// -----------------------------------------------------------------------
const SCREENER_PRESET_SORT = {
  turnover: { key: 'turnoverCr', dir: -1 },
  gainers: { key: 'changePct', dir: -1 },
  losers: { key: 'changePct', dir: 1 },
  'high-delivery': { key: 'delivPer', dir: -1 },
  'above-vwap': { key: 'turnoverCr', dir: -1 },
  'reit-invit': { key: 'turnoverCr', dir: -1 },
  'near-high': { key: 'fromHigh', dir: -1 },
  'near-low': { key: 'fromLow', dir: 1 },
  spikes: { key: 'volRatio', dir: -1 }
};

const NEAR_52W_PCT = 5;
const SPIKE_VOLUME_RATIO = 2;
const SPIKE_DELIVERY_POINTS = 20;
const SPIKE_SESSIONS = 20;

const spikeState = { mode: 'both', date: '', data: null, error: '' };

async function loadSpikeAverages(date) {
  Object.assign(spikeState, { date, data: null, error: '' });
  let data = null;
  let error = 'Could not load the 20-session history. Click the tab again to retry.';
  try {
    const res = await fetch(`/api/history/averages?date=${date}&sessions=${SPIKE_SESSIONS}`);
    if (res.ok) data = await res.json();
  } catch (e) {}
  if (spikeState.date !== date) return;
  Object.assign(spikeState, { data, error: data ? '' : error });
  renderScreenerTable();
}

// Averages are only used when they belong to the session on screen
function spikeData() {
  return spikeState.date === nseState.ddmmyyyy ? spikeState.data : null;
}

function withAverages(row) {
  const [avgVolume, avgDeliv] = (spikeData()?.symbols[row.symbol] || []).map(v => (v === null ? NaN : v));
  return {
    ...row,
    avgVolume: avgVolume ?? NaN,
    volRatio: avgVolume > 0 ? row.volume / avgVolume : NaN,
    delivDelta: row.delivPer - (avgDeliv ?? NaN)
  };
}

function isSpike(row) {
  const volume = row.volRatio >= SPIKE_VOLUME_RATIO;
  const delivery = row.delivDelta >= SPIKE_DELIVERY_POINTS;
  if (spikeState.mode === 'volume') return volume;
  if (spikeState.mode === 'delivery') return delivery;
  return volume && delivery;
}

function setSpikeMode(mode) {
  spikeState.mode = mode;
  nseState.screenerSort = null;
  nseState.screenerPage = 1;
  renderScreenerTable();
}

function withWeek52(row) {
  const range = week52Range(row);
  if (!range) return { ...row, high52: NaN, low52: NaN, fromHigh: NaN, fromLow: NaN };
  return {
    ...row,
    high52: range.high,
    low52: range.low,
    fromHigh: (row.close / range.high - 1) * 100,
    fromLow: (row.close / range.low - 1) * 100,
    newHigh: range.newHigh,
    newLow: range.newLow
  };
}

function activeScreenerSort() {
  if (nseState.screenerSort) return nseState.screenerSort;
  if (nseState.activePreset === 'spikes' && spikeState.mode === 'delivery') return { key: 'delivDelta', dir: -1 };
  return SCREENER_PRESET_SORT[nseState.activePreset];
}

function compareScreenerRows({ key, dir }) {
  return (a, b) => {
    const x = a[key];
    const y = b[key];
    if (typeof x === 'string') {
      // Blank values stay at the bottom in both directions
      if (!x || !y) return !x - !y;
      return dir * x.localeCompare(y);
    }
    // Missing values stay at the bottom in both directions
    if (isNaN(x) || isNaN(y)) return isNaN(x) - isNaN(y);
    return dir * (x - y);
  };
}

function sortScreener(key) {
  const current = activeScreenerSort();
  const firstDir = key === 'symbol' || key === 'series' || key === 'sector' ? 1 : -1;
  nseState.screenerSort = { key, dir: current.key === key ? -current.dir : firstDir };
  nseState.screenerPage = 1;
  renderScreenerTable();
}

function goToScreenerPage(page) {
  nseState.screenerPage = page;
  renderScreenerTable();
  document.getElementById('screenerScroll').scrollTop = 0;
}

// Slug -> Set of symbols, or null when the list could not be downloaded
const indexMembers = new Map();

async function loadIndexMembers(slug) {
  if (indexMembers.get(slug)) return;
  indexMembers.delete(slug);
  const text = await fetchNseText(`content/indices/${slug}.csv`);
  indexMembers.set(slug, text && new Set(parseCSVText(text).map(r => r['Symbol']).filter(Boolean)));
}

async function setScreenerIndex(slug) {
  nseState.screenerIndex = slug;
  nseState.screenerPage = 1;
  renderScreenerTable();
  if (!slug || indexMembers.get(slug)) return;
  await loadIndexMembers(slug);
  renderScreenerTable();
}

function filterScreenerRows() {
  const q = nseState.screenerSearch.trim().toUpperCase();
  const members = indexMembers.get(nseState.screenerIndex);
  if (nseState.screenerIndex && !members) return [];
  const sector = nseState.screenerSector;
  const list = nseState.bhavcopyRows
    .filter(r => (!q || r.symbol.includes(q)) && (!members || members.has(r.symbol)))
    .map(r => ({ ...r, sector: sectorOf(r.symbol) }))
    .filter(r => !sector || (sector === UNCLASSIFIED ? !r.sector : r.sector === sector));

  if (nseState.activePreset === 'reit-invit') {
    return list.filter(r => r.series === 'RR' || r.series === 'IV');
  }

  const eq = list.filter(r => r.series === 'EQ');
  switch (nseState.activePreset) {
    case 'gainers':
    case 'losers':
      return eq.filter(r => !isNaN(r.changePct) && r.turnoverCr >= 1);
    case 'high-delivery':
      return eq.filter(r => !isNaN(r.delivPer) && r.delivPer >= 65 && (r.turnoverCr || 0) >= 10);
    case 'above-vwap':
      return eq.filter(r => !isNaN(r.close) && !isNaN(r.avg) && r.close > r.avg && (r.turnoverCr || 0) >= 5);
    case 'near-high':
      return eq.filter(r => r.turnoverCr >= 1).map(withWeek52).filter(r => r.fromHigh >= -NEAR_52W_PCT);
    case 'near-low':
      return eq.filter(r => r.turnoverCr >= 1).map(withWeek52).filter(r => r.fromLow <= NEAR_52W_PCT);
    case 'spikes':
      return eq.filter(r => r.turnoverCr >= 1).map(withAverages).filter(isSpike);
    default:
      return eq;
  }
}

function renderScreenerPager(total, start, shown, pages) {
  document.getElementById('screenerRangeLabel').textContent = total
    ? `Showing ${(start + 1).toLocaleString('en-IN')}–${(start + shown).toLocaleString('en-IN')} of ${total.toLocaleString('en-IN')}`
    : '0 rows';
  document.getElementById('screenerPageLabel').textContent = `Page ${nseState.screenerPage} of ${pages}`;
  document.getElementById('screenerFirstBtn').disabled = document.getElementById('screenerPrevBtn').disabled = nseState.screenerPage === 1;
  document.getElementById('screenerNextBtn').disabled = document.getElementById('screenerLastBtn').disabled = nseState.screenerPage === pages;
}

function renderScreenerTable() {
  const sort = activeScreenerSort();
  document.querySelectorAll('[data-screener-sort]').forEach(btn => {
    const direction = btn.dataset.screenerSort !== sort.key ? 'none' : (sort.dir === 1 ? 'ascending' : 'descending');
    btn.parentElement.setAttribute('aria-sort', direction);
  });

  const is52w = nseState.activePreset === 'near-high' || nseState.activePreset === 'near-low';
  const isSpikes = nseState.activePreset === 'spikes';
  const view = is52w ? 'wk52' : (isSpikes ? 'spike' : 'std');
  const columns = view === 'std' ? 9 : 11;
  document.querySelectorAll('#screenerScroll th[data-cols]').forEach(th => {
    th.classList.toggle('hidden', th.dataset.cols !== view);
  });
  document.getElementById('spikeModeBar').classList.toggle('hidden', !isSpikes);
  if (isSpikes && nseState.hasLocalProxy && nseState.ddmmyyyy && spikeState.date !== nseState.ddmmyyyy) {
    loadSpikeAverages(nseState.ddmmyyyy);
  }
  const sessions = spikeData()?.sessions;
  document.getElementById('spikeBasis').textContent = sessions
    ? `Compared with the previous ${sessions} sessions. Splits and bonuses can distort volume.`
    : '';

  const tbody = document.getElementById('screenerTableBody');
  if (!nseState.bhavcopyRows.length) {
    tbody.innerHTML = `<tr><td colspan="${columns}" class="py-10 text-center text-ivory/50">No Bhavcopy rows loaded yet. Start the server or drop a sec_bhavdata_full CSV here.</td></tr>`;
    return;
  }

  const list = filterScreenerRows().sort(compareScreenerRows(sort));
  const pages = Math.max(1, Math.ceil(list.length / nseState.screenerPageSize));
  nseState.screenerPage = Math.min(Math.max(1, nseState.screenerPage), pages);
  const start = (nseState.screenerPage - 1) * nseState.screenerPageSize;
  const visible = list.slice(start, start + nseState.screenerPageSize);

  document.getElementById('screenerMatchCount').textContent = list.length.toLocaleString('en-IN');
  renderScreenerPager(list.length, start, visible.length, pages);

  if (!list.length) {
    let reason = is52w && !nseState.week52Map.size ? '52-week high/low file is not loaded.' : 'No matching securities found for this filter.';
    if (isSpikes && !spikeData()) {
      reason = !nseState.hasLocalProxy ? 'This tab needs the local server.' : (spikeState.error || 'Loading 20-session history (the first load downloads each session)...');
    }
    if (nseState.screenerIndex && !indexMembers.get(nseState.screenerIndex)) {
      reason = indexMembers.has(nseState.screenerIndex) ? 'The index member list is unavailable.' : 'Loading index members...';
    }
    tbody.innerHTML = `<tr><td colspan="${columns}" class="py-8 text-center text-ivory/50">${reason}</td></tr>`;
    return;
  }

  const newTag = isNew => isNew ? ' <span class="text-[9px] px-1 border border-gold-400 text-gold-400 rounded-sm">NEW</span>' : '';
  const num = 'py-2.5 px-3 text-right text-ivory/75';

  tbody.innerHTML = visible.map(r => {
    const isUp = r.changePct > 0;
    const color = isNaN(r.changePct) || r.changePct === 0 ? 'text-ivory/55' : (isUp ? 'text-emerald-400' : 'text-crimson-400');
    const sign = isUp ? '+' : '';
    const isSelected = r.symbol === nseState.activeSymbol;
    const rowClass = isSelected ? 'bg-canvas border-l-2 border-l-gold-400' : 'hover:bg-canvas';
    return `
      <tr data-symbol="${escapeHtml(r.symbol)}" tabindex="0" class="cursor-pointer transition-colors ${rowClass}">
        <td class="py-2.5 px-4 font-semibold text-ivory">${escapeHtml(r.symbol)}</td>
        <td class="py-2.5 px-3 text-ivory/55">${escapeHtml(r.series)}</td>
        <td class="py-2.5 px-3 text-ivory/75 whitespace-nowrap">${escapeHtml(r.sector || '—')}</td>
        <td class="py-2.5 px-3 text-right font-semibold text-ivory">${fmtNum(r.close)}</td>
        <td class="py-2.5 px-3 text-right font-semibold ${color}">${isNaN(r.changePct) ? '—' : `${sign}${r.changePct.toFixed(2)}%`}</td>
        ${is52w ? `
          <td class="${num} whitespace-nowrap">${fmtNum(r.high52)}${newTag(r.newHigh)}</td>
          <td class="${num}">${fmtNum(r.fromHigh)}%</td>
          <td class="${num} whitespace-nowrap">${fmtNum(r.low52)}${newTag(r.newLow)}</td>
          <td class="${num}">${fmtNum(r.fromLow)}%</td>
        ` : isSpikes ? `
          <td class="${num}">${fmtNum(r.volume, 0)}</td>
          <td class="${num}">${fmtNum(r.avgVolume, 0)}</td>
          <td class="py-2.5 px-3 text-right font-semibold text-ivory">${isNaN(r.volRatio) ? '—' : `${fmtNum(r.volRatio)}×`}</td>
          <td class="py-2.5 px-3 text-right ${netColor(r.delivDelta)}">${isNaN(r.delivDelta) ? '—' : `${r.delivDelta > 0 ? '+' : ''}${fmtNum(r.delivDelta, 1)}`}</td>
        ` : `
          <td class="${num}">${fmtNum(r.avg)}</td>
          <td class="${num}">${isNaN(r.volume) ? '—' : r.volume.toLocaleString('en-IN')}</td>
        `}
        <td class="py-2.5 px-3 text-right text-gold-400">${isNaN(r.turnoverCr) ? '—' : r.turnoverCr.toFixed(2)}</td>
        <td class="py-2.5 px-4 text-right text-ivory font-medium">${isNaN(r.delivPer) ? '—' : `${r.delivPer.toFixed(1)}%`}</td>
      </tr>
    `;
  }).join('');
}
