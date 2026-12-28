// -----------------------------------------------------------------------
// FII DERIVATIVES STATISTICS (BUY, SELL & OPEN INTEREST BY PRODUCT)
// -----------------------------------------------------------------------
const fiiStatsState = { date: '', rows: [], message: 'Awaiting FII statistics...', breakdown: false };

async function loadFiiStats(ddmmyyyy) {
  Object.assign(fiiStatsState, { date: ddmmyyyy, rows: [], message: 'Loading FII statistics...' });
  renderFiiStats();

  let rows = [];
  let message = 'FII statistics are unavailable right now.';
  try {
    const res = await fetch(`/api/fii-stats?date=${ddmmyyyy}`);
    const body = await res.json();
    if (res.ok) rows = body;
    else message = res.status === 404 ? 'NSE has no FII statistics for this date.' : body.error;
  } catch (e) {}

  if (fiiStatsState.date !== ddmmyyyy) return;
  Object.assign(fiiStatsState, { rows, message });
  renderFiiStats();
}

function renderFiiStats() {
  const { date, rows, message, breakdown } = fiiStatsState;
  const body = document.getElementById('fiiStatsBody');
  document.getElementById('fiiStatsDate').textContent =
    date ? `Session: ${date.slice(0, 2)}-${date.slice(2, 4)}-${date.slice(4)}` : '—';

  const cell = (row, text, className) => {
    const td = document.createElement('td');
    td.className = `py-2 px-3 whitespace-nowrap ${className}`;
    td.textContent = text;
    row.append(td);
    return td;
  };

  if (!rows.length) {
    const row = document.createElement('tr');
    cell(row, message, 'py-8 text-center text-ivory/50').colSpan = 8;
    body.replaceChildren(row);
    return;
  }

  const isTotal = r => /^(INDEX|STOCK) (FUTURES|OPTIONS)$/.test(r.product);
  body.replaceChildren(...rows.filter(r => breakdown || isTotal(r)).map(r => {
    const row = document.createElement('tr');
    row.className = 'hover:bg-canvas';
    const net = r.buyValue - r.sellValue;
    cell(row, r.product, isTotal(r) ? 'text-left font-semibold text-ivory' : 'text-left pl-6 text-ivory/65');
    cell(row, fmtNum(r.buyContracts, 0), 'text-ivory/75');
    cell(row, fmtNum(r.buyValue), 'text-ivory/75');
    cell(row, fmtNum(r.sellContracts, 0), 'text-ivory/75');
    cell(row, fmtNum(r.sellValue), 'text-ivory/75');
    cell(row, `${net > 0 ? '+' : ''}${fmtNum(net)}`, `font-semibold ${netColor(net)}`);
    cell(row, fmtNum(r.oiContracts, 0), 'text-ivory/75');
    cell(row, fmtNum(r.oiValue), 'text-ivory/75');
    return row;
  }));
}
