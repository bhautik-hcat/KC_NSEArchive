// -----------------------------------------------------------------------
// SECTOR CLASSIFICATION: SCREENER FILTER & SECTOR SUMMARY
// -----------------------------------------------------------------------
// The broadest NSE list with an Industry column; stocks outside it are unclassified
const INDUSTRY_LIST = 'content/indices/ind_niftytotalmarket_list.csv';
const UNCLASSIFIED = 'none';

const industryState = {
  map: null,       // SYMBOL -> industry
  message: 'Awaiting sector classification (requires the local server)...',
  sort: { key: 'turnoverCr', dir: -1 }
};

const sectorOf = symbol => industryState.map?.get(symbol) || '';

async function loadIndustries() {
  if (industryState.map) return;
  const text = await fetchNseText(INDUSTRY_LIST);
  if (text === null) {
    industryState.message = 'The sector classification is unavailable right now.';
    renderIndustrySummary();
    return;
  }
  industryState.map = new Map(parseCSVText(text).map(r => [r['Symbol'], r['Industry']]));
  populateSectorSelect();
  renderIndustrySummary();
  renderScreenerTable();
}

function populateSectorSelect() {
  const select = document.getElementById('screenerSectorSelect');
  const sectors = [...new Set(industryState.map.values())].filter(Boolean).sort();
  select.replaceChildren(
    new Option('All sectors', ''),
    ...sectors.map(s => new Option(s, s)),
    new Option('Not classified', UNCLASSIFIED)
  );
  select.value = nseState.screenerSector;
}

function summariseSectors(eqRows) {
  const groups = new Map();
  for (const r of eqRows) {
    const sector = sectorOf(r.symbol);
    if (!sector) continue;
    if (!groups.has(sector)) {
      groups.set(sector, { sector, stocks: 0, advances: 0, declines: 0, changeSum: 0, changeCount: 0, turnoverCr: 0 });
    }
    const group = groups.get(sector);
    group.stocks++;
    group.turnoverCr += r.turnoverCr || 0;
    if (isNaN(r.changePct)) continue;
    group.changeSum += r.changePct;
    group.changeCount++;
    if (r.changePct > 0) group.advances++;
    else if (r.changePct < 0) group.declines++;
  }
  return [...groups.values()].map(g => ({ ...g, avgChange: g.changeCount ? g.changeSum / g.changeCount : NaN }));
}

function renderIndustrySummary() {
  const eqRows = nseState.bhavcopyRows.filter(r => r.series === 'EQ');
  const { key, dir } = industryState.sort;
  const groups = summariseSectors(eqRows).sort(compareScreenerRows(industryState.sort));

  document.querySelectorAll('[data-sector-sort]').forEach(btn => {
    const direction = btn.dataset.sectorSort !== key ? 'none' : (dir === 1 ? 'ascending' : 'descending');
    btn.parentElement.setAttribute('aria-sort', direction);
  });

  const covered = groups.reduce((sum, g) => sum + g.stocks, 0);
  document.getElementById('sectorCoverage').textContent = covered
    ? `${covered.toLocaleString('en-IN')} of ${eqRows.length.toLocaleString('en-IN')} EQ securities are classified by NSE's Total Market list.`
    : '';

  const cell = (row, content, className) => {
    const td = document.createElement('td');
    td.className = `py-2 px-3 whitespace-nowrap ${className}`;
    td.append(content);
    row.append(td);
    return td;
  };

  const rows = groups.map(g => {
    const row = document.createElement('tr');
    row.className = 'hover:bg-canvas';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'font-semibold text-gold-400 hover:underline';
    button.textContent = g.sector;
    button.addEventListener('click', () => showSectorStocks(g.sector));
    cell(row, button, 'text-left');
    cell(row, fmtNum(g.stocks, 0), 'text-right text-ivory');
    cell(row, fmtNum(g.advances, 0), 'text-right text-emerald-400');
    cell(row, fmtNum(g.declines, 0), 'text-right text-crimson-400');
    cell(row, isNaN(g.avgChange) ? '—' : `${g.avgChange > 0 ? '+' : ''}${fmtNum(g.avgChange)}%`, `text-right font-semibold ${netColor(g.avgChange)}`);
    cell(row, fmtNum(g.turnoverCr), 'text-right text-ivory/75');
    return row;
  });

  if (!rows.length) {
    const row = document.createElement('tr');
    cell(row, industryState.map ? 'No Bhavcopy rows loaded yet.' : industryState.message, 'py-8 text-center text-ivory/50').colSpan = 6;
    rows.push(row);
  }
  document.getElementById('sectorSummaryBody').replaceChildren(...rows);
}

function setScreenerView(view) {
  document.querySelectorAll('[data-screener-view]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.screenerView === view));
  });
  const sectors = view === 'sectors';
  document.getElementById('screenerStocksView').classList.toggle('hidden', sectors);
  document.getElementById('screenerFilters').classList.toggle('hidden', sectors);
  document.getElementById('screenerSectorsView').classList.toggle('hidden', !sectors);
}

function setScreenerSector(sector) {
  nseState.screenerSector = sector;
  nseState.screenerPage = 1;
  renderScreenerTable();
}

// Clears the other filters, so the list matches the count shown in the summary
function showSectorStocks(sector) {
  nseState.screenerSearch = '';
  document.getElementById('screenerSearchInput').value = '';
  document.getElementById('clearScreenerBtn').classList.add('hidden');
  document.getElementById('screenerIndexSelect').value = '';
  nseState.screenerIndex = '';
  nseState.screenerSector = sector;
  document.getElementById('screenerSectorSelect').value = sector;
  setScreenerView('stocks');
  document.querySelector('[data-preset="turnover"]').click();
}

function bindIndustryEvents() {
  document.querySelectorAll('[data-screener-view]').forEach(btn => {
    btn.addEventListener('click', () => setScreenerView(btn.dataset.screenerView));
  });
  document.getElementById('screenerSectorSelect').addEventListener('change', (e) => setScreenerSector(e.target.value));
  document.querySelectorAll('[data-sector-sort]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sectorSort;
      const firstDir = key === 'sector' ? 1 : -1;
      industryState.sort = { key, dir: industryState.sort.key === key ? -industryState.sort.dir : firstDir };
      renderIndustrySummary();
    });
  });
}
