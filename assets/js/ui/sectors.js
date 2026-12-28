// -----------------------------------------------------------------------
// SECTOR HEATMAP & INDEX VALUATION RANKING
// -----------------------------------------------------------------------
// ind_close_all has no category column, so each sector index is listed with its member list file
const SECTOR_INDICES = new Map(Object.entries({
  'auto': 'ind_niftyautolist',
  'bank': 'ind_niftybanklist',
  'private bank': 'ind_nifty_privatebanklist',
  'psu bank': 'ind_niftypsubanklist',
  'financial services': 'ind_niftyfinancelist',
  'nbfc': 'ind_niftyNBFC_list',
  'insurance': 'ind_niftyInsurance_list',
  'capital markets': 'ind_niftyCapitalMarkets_list',
  'it': 'ind_niftyitlist',
  'telecommunications': 'ind_niftyTelecommunications_list',
  'media': 'ind_niftymedialist',
  'fmcg': 'ind_niftyfmcglist',
  'consumer durables': 'ind_niftyconsumerdurableslist',
  'healthcare index': 'ind_niftyhealthcarelist',
  'pharma': 'ind_niftypharmalist',
  'hospitals': 'ind_niftyHospitals_list',
  'oil & gas': 'ind_niftyoilgaslist',
  'energy': 'ind_niftyenergylist',
  'power': 'ind_niftyPower_list',
  'metal': 'ind_niftymetallist',
  'chemicals': 'ind_niftyChemicals_list',
  'cement': 'ind_niftyCement_list',
  'capital goods': 'ind_niftyCapitalGoods_list',
  'construction': 'ind_niftyConstruction_list',
  'realty': 'ind_niftyrealtylist'
}).map(([name, list]) => [`nifty ${name}`, list]));

const valuationState = { universe: 'sectors', sort: { key: 'pe', dir: 1 }, page: 1, pageSize: 10 };
const sectorStocksState = { list: '', label: '', sort: { key: 'turnoverCr', dir: -1 }, page: 1, pageSize: 10 };

const isSectorIndex = index => SECTOR_INDICES.has(index.name.toLowerCase());
const signedPct = v => (isNaN(v) ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(2)}%`);

function renderSectorHeatmap() {
  const sectors = nseState.indicesRows
    .filter(r => isSectorIndex(r) && !isNaN(r.changePct))
    .sort((a, b) => b.changePct - a.changePct);
  if (!sectors.length) return;

  const maxAbs = Math.max(...sectors.map(r => Math.abs(r.changePct))) || 1;
  document.getElementById('sectorHeatmap').replaceChildren(...sectors.map(sector => {
    const list = SECTOR_INDICES.get(sector.name.toLowerCase());
    const label = sector.name.replace(/^nifty /i, '').replace(/ Index$/, '');
    const item = document.createElement('li');
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'w-full h-full text-left border border-white/[0.08] rounded-sm p-3 hover:border-gold-400 aria-pressed:ring-2 aria-pressed:ring-gold-400';
    tile.dataset.sectorList = list;
    tile.dataset.sectorLabel = label;
    tile.setAttribute('aria-pressed', String(sectorStocksState.list === list));
    const tone = sector.changePct > 0 ? '--emerald-accent' : '--crimson-accent';
    const strength = sector.changePct === 0 ? 0 : 8 + (Math.abs(sector.changePct) / maxAbs) * 37;
    tile.style.backgroundColor = `color-mix(in srgb, var(${tone}) ${strength}%, transparent)`;
    tile.title = `Show ${label} stocks • Close ${fmtNum(sector.close)} • P/E ${fmtNum(sector.pe)}`;

    const name = document.createElement('span');
    name.className = 'block font-sans text-[11px] text-ivory';
    name.textContent = label;
    const change = document.createElement('span');
    change.className = 'block text-base font-semibold text-ivory mt-1';
    change.textContent = signedPct(sector.changePct);
    tile.append(name, change);
    item.append(tile);
    return item;
  }));

  const up = sectors.filter(r => r.changePct > 0).length;
  const down = sectors.filter(r => r.changePct < 0).length;
  document.getElementById('sectorSummary').textContent = `${up} up • ${down} down`;
}

function compareIndices({ key, dir }) {
  return (a, b) => {
    if (key === 'name') return dir * a.name.localeCompare(b.name);
    if (isNaN(a[key]) || isNaN(b[key])) return isNaN(a[key]) - isNaN(b[key]);
    return dir * (a[key] - b[key]);
  };
}

function renderValuationTable() {
  if (!nseState.indicesRows.length) return;
  // Debt, leveraged and volatility indices publish no valuation figures
  const list = nseState.indicesRows
    .filter(r => [r.pe, r.pb, r.divYield].some(v => !isNaN(v)))
    .filter(r => valuationState.universe === 'all' || isSectorIndex(r))
    .sort(compareIndices(valuationState.sort));

  const pages = Math.max(1, Math.ceil(list.length / valuationState.pageSize));
  valuationState.page = Math.min(Math.max(1, valuationState.page), pages);
  const start = (valuationState.page - 1) * valuationState.pageSize;
  const visible = list.slice(start, start + valuationState.pageSize);

  document.getElementById('valuationBody').replaceChildren(...visible.map((index, i) => {
    const row = document.createElement('tr');
    row.className = 'hover:bg-canvas';
    const cell = (text, className) => {
      const td = document.createElement('td');
      td.className = `py-2 px-3 ${className}`;
      td.textContent = text;
      row.append(td);
    };
    cell(start + i + 1, 'text-ivory/45');
    cell(index.name, 'font-sans font-medium text-ivory');
    cell(signedPct(index.changePct), `text-right ${netColor(index.changePct)}`);
    cell(fmtNum(index.pe), 'text-right text-ivory');
    cell(fmtNum(index.pb), 'text-right text-ivory');
    cell(isNaN(index.divYield) ? '—' : `${index.divYield.toFixed(2)}%`, 'text-right text-gold-400');
    return row;
  }));

  document.querySelectorAll('[data-valuation-sort]').forEach(btn => {
    const { key, dir } = valuationState.sort;
    const direction = btn.dataset.valuationSort !== key ? 'none' : (dir === 1 ? 'ascending' : 'descending');
    btn.parentElement.setAttribute('aria-sort', direction);
  });
  document.getElementById('valuationRange').textContent = list.length
    ? `Showing ${start + 1}–${start + visible.length} of ${list.length}`
    : '0 rows';
  document.getElementById('valuationPage').textContent = `Page ${valuationState.page} of ${pages}`;
  document.getElementById('valuationPrev').disabled = valuationState.page === 1;
  document.getElementById('valuationNext').disabled = valuationState.page === pages;
}

async function toggleSectorStocks(list, label) {
  const closing = sectorStocksState.list === list;
  Object.assign(sectorStocksState, { list: closing ? '' : list, label, page: 1 });
  document.querySelectorAll('[data-sector-list]').forEach(tile => {
    tile.setAttribute('aria-pressed', String(tile.dataset.sectorList === sectorStocksState.list));
  });
  renderSectorStocks();
  if (closing) return;
  document.getElementById('sectorStocks').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  await loadIndexMembers(list);
  renderSectorStocks();
}

function renderSectorStocks() {
  const { list, label, sort, pageSize } = sectorStocksState;
  document.getElementById('sectorStocks').classList.toggle('hidden', !list);
  if (!list) return;

  const members = indexMembers.get(list);
  const stocks = [...(members || [])]
    .map(symbol => nseState.bhavcopyMap.get(symbol))
    .filter(Boolean)
    .sort(compareScreenerRows(sort));
  const pages = Math.max(1, Math.ceil(stocks.length / pageSize));
  sectorStocksState.page = Math.min(Math.max(1, sectorStocksState.page), pages);
  const start = (sectorStocksState.page - 1) * pageSize;
  const visible = stocks.slice(start, start + pageSize);

  const up = stocks.filter(r => r.changePct > 0).length;
  const down = stocks.filter(r => r.changePct < 0).length;
  document.getElementById('sectorStocksTitle').textContent = `${label} stocks`;
  document.getElementById('sectorStocksCount').textContent = members ? `${stocks.length} members • ${up} up • ${down} down` : '';
  document.getElementById('sectorStocksRange').textContent = stocks.length
    ? `Showing ${start + 1}–${start + visible.length} of ${stocks.length}`
    : '0 rows';
  document.getElementById('sectorStocksPage').textContent = `Page ${sectorStocksState.page} of ${pages}`;
  document.getElementById('sectorStocksPrev').disabled = sectorStocksState.page === 1;
  document.getElementById('sectorStocksNext').disabled = sectorStocksState.page === pages;
  document.querySelectorAll('[data-sector-stock-sort]').forEach(btn => {
    const direction = btn.dataset.sectorStockSort !== sort.key ? 'none' : (sort.dir === 1 ? 'ascending' : 'descending');
    btn.parentElement.setAttribute('aria-sort', direction);
  });

  const cell = (row, text, className) => {
    const td = document.createElement('td');
    td.className = `py-2.5 px-3 whitespace-nowrap ${className}`;
    td.textContent = text;
    row.append(td);
    return td;
  };
  const rows = visible.map(r => {
    const row = document.createElement('tr');
    row.className = 'cursor-pointer hover:bg-canvas';
    row.dataset.symbol = r.symbol;
    row.tabIndex = 0;
    cell(row, r.symbol, 'text-left font-semibold text-ivory');
    cell(row, r.series, 'text-left text-ivory/55');
    cell(row, fmtNum(r.close), 'font-semibold text-ivory');
    cell(row, signedPct(r.changePct), `font-semibold ${netColor(r.changePct)}`);
    cell(row, fmtNum(r.avg), 'text-ivory/75');
    cell(row, fmtNum(r.volume, 0), 'text-ivory/75');
    cell(row, fmtNum(r.turnoverCr), 'text-gold-400');
    cell(row, isNaN(r.delivPer) ? '—' : `${r.delivPer.toFixed(1)}%`, 'text-ivory');
    return row;
  });

  if (!rows.length) {
    const message = members ? 'No Bhavcopy rows for this sector\'s members.'
      : (indexMembers.has(list) ? 'The member list is unavailable. Click the sector again to retry.' : 'Loading sector members...');
    const row = document.createElement('tr');
    cell(row, message, 'py-8 text-center text-ivory/50').colSpan = 8;
    rows.push(row);
  }
  document.getElementById('sectorStocksBody').replaceChildren(...rows);
}

function goToSectorStocksPage(page) {
  sectorStocksState.page = page;
  renderSectorStocks();
}

function bindSectorStockEvents() {
  document.getElementById('sectorHeatmap').addEventListener('click', (e) => {
    const tile = e.target.closest('[data-sector-list]');
    if (tile) toggleSectorStocks(tile.dataset.sectorList, tile.dataset.sectorLabel);
  });
  document.getElementById('sectorStocksClose').addEventListener('click', () => {
    toggleSectorStocks(sectorStocksState.list, sectorStocksState.label);
  });

  const body = document.getElementById('sectorStocksBody');
  const openRow = (e) => {
    const row = e.target.closest('[data-symbol]');
    if (row) openStockDrawer(row.dataset.symbol);
  };
  body.addEventListener('click', openRow);
  body.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') openRow(e);
  });

  document.querySelectorAll('[data-sector-stock-sort]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sectorStockSort;
      const firstDir = key === 'symbol' || key === 'series' ? 1 : -1;
      const { sort } = sectorStocksState;
      sectorStocksState.sort = { key, dir: sort.key === key ? -sort.dir : firstDir };
      goToSectorStocksPage(1);
    });
  });
  document.getElementById('sectorStocksPrev').addEventListener('click', () => goToSectorStocksPage(sectorStocksState.page - 1));
  document.getElementById('sectorStocksNext').addEventListener('click', () => goToSectorStocksPage(sectorStocksState.page + 1));
  document.getElementById('sectorStocksPageSize').addEventListener('change', (e) => {
    sectorStocksState.pageSize = Number(e.target.value);
    goToSectorStocksPage(1);
  });
}

function renderSectors() {
  renderSectorHeatmap();
  renderSectorStocks();
  renderValuationTable();
}

function goToValuationPage(page) {
  valuationState.page = page;
  renderValuationTable();
  document.getElementById('valuationScroll').scrollTop = 0;
}

function bindSectorEvents() {
  document.querySelectorAll('[data-valuation-universe]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      valuationState.universe = btn.dataset.valuationUniverse;
      goToValuationPage(1);
    });
  });
  document.querySelectorAll('[data-valuation-sort]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.valuationSort;
      const firstDir = key === 'name' || key === 'pe' || key === 'pb' ? 1 : -1;
      valuationState.sort = { key, dir: valuationState.sort.key === key ? -valuationState.sort.dir : firstDir };
      goToValuationPage(1);
    });
  });
  document.getElementById('valuationPrev').addEventListener('click', () => goToValuationPage(valuationState.page - 1));
  document.getElementById('valuationNext').addEventListener('click', () => goToValuationPage(valuationState.page + 1));
  document.getElementById('valuationPageSize').addEventListener('change', (e) => {
    valuationState.pageSize = Number(e.target.value);
    goToValuationPage(1);
  });
}
