// -----------------------------------------------------------------------
// SAVED FII/DII CASH HISTORY
// -----------------------------------------------------------------------
const CASH_HISTORY_PAGE_SIZE = 10;
const cashHistoryState = { points: {}, page: 1 };

async function loadCashHistory() {
  await Promise.all(['all', 'nse'].map(async scope => {
    try {
      const res = await fetch(`/api/fiidii/history?scope=${scope}`);
      cashHistoryState.points[scope] = res.ok ? (await res.json()).points : null;
    } catch (e) {
      cashHistoryState.points[scope] = null;
    }
  }));
  renderCashHistory();
}

function goToCashHistoryPage(page) {
  cashHistoryState.page = page;
  renderCashHistory();
}

function renderCashHistory() {
  const points = cashHistoryState.points[fiiDiiState.scope];
  if (points === undefined) return;

  trendData.cash = points || [];
  trendMessage.cash = points ? 'No saved sessions yet.' : 'Saved history is unavailable.';
  drawTrendChart('trendCash');

  const newestFirst = [...trendData.cash].reverse();
  const pages = Math.max(1, Math.ceil(newestFirst.length / CASH_HISTORY_PAGE_SIZE));
  cashHistoryState.page = Math.min(Math.max(1, cashHistoryState.page), pages);
  const start = (cashHistoryState.page - 1) * CASH_HISTORY_PAGE_SIZE;

  const total = key => newestFirst.reduce((sum, p) => sum + (p[key] || 0), 0);
  const signed = v => `${v > 0 ? '+' : ''}${fmtNum(v)}`;
  document.getElementById('cashHistorySummary').textContent = newestFirst.length
    ? `${newestFirst.length} saved session${newestFirst.length === 1 ? '' : 's'} • Total net: FII ${signed(total('fiiNet'))}, DII ${signed(total('diiNet'))}`
    : '—';
  document.getElementById('cashHistoryPage').textContent = `Page ${cashHistoryState.page} of ${pages}`;
  document.getElementById('cashHistoryPrev').disabled = cashHistoryState.page === 1;
  document.getElementById('cashHistoryNext').disabled = cashHistoryState.page === pages;

  const cell = (row, text, className) => {
    const td = document.createElement('td');
    td.className = `py-2 px-3 whitespace-nowrap ${className}`;
    td.textContent = text;
    row.append(td);
    return td;
  };

  const rows = newestFirst.slice(start, start + CASH_HISTORY_PAGE_SIZE).map(point => {
    const row = document.createElement('tr');
    row.className = 'hover:bg-canvas';
    cell(row, new Date(`${point.date}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), 'text-left text-ivory');
    for (const who of ['fii', 'dii']) {
      const net = point[`${who}Net`];
      cell(row, fmtNum(point[`${who}Buy`] ?? NaN), 'text-ivory/75');
      cell(row, fmtNum(point[`${who}Sell`] ?? NaN), 'text-ivory/75');
      cell(row, net === null ? '—' : signed(net), `font-semibold ${netColor(net)}`);
    }
    const combined = point.fiiNet == null || point.diiNet == null ? null : point.fiiNet + point.diiNet;
    cell(row, combined === null ? '—' : signed(combined), `font-semibold ${netColor(combined)}`);
    return row;
  });

  if (!rows.length) {
    const row = document.createElement('tr');
    cell(row, trendMessage.cash, 'py-8 text-center text-ivory/50').colSpan = 8;
    rows.push(row);
  }
  document.getElementById('cashHistoryBody').replaceChildren(...rows);
}
