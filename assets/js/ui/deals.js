// -----------------------------------------------------------------------
// BULK & BLOCK DEALS (LATEST SESSION ONLY)
// -----------------------------------------------------------------------
const dealsState = {
  rows: {},          // { bulk: [...] | null, block: [...] | null }
  type: 'bulk',
  side: '',
  search: '',
  sort: { key: 'valueCr', dir: -1 },
  page: 1,
  pageSize: 10
};

const DEALS_TEXT_KEYS = ['symbol', 'name', 'client', 'side'];

async function loadDeals() {
  await Promise.all(['bulk', 'block'].map(async type => {
    const url = `https://nsearchives.nseindia.com/content/equities/${type}.csv`;
    try {
      const res = await fetch(`/api/nse?url=${encodeURIComponent(url)}`);
      dealsState.rows[type] = res.ok ? parseDealsCSV(await res.text()) : null;
    } catch (e) {
      dealsState.rows[type] = null;
    }
  }));
  renderDeals();
}

function parseDealsCSV(text) {
  return parseCSVText(text)
    .filter(r => r['Symbol'])
    .map(r => {
      const quantity = parseNum(r['Quantity Traded']);
      const price = parseNum(r['Trade Price / Wght. Avg. Price']);
      return {
        date: r['Date'] || '',
        symbol: r['Symbol'],
        name: r['Security Name'] || '',
        client: r['Client Name'] || '',
        side: (r['Buy/Sell'] || '').toUpperCase(),
        quantity,
        price,
        valueCr: (quantity * price) / 1e7
      };
    });
}

function sortDeals(key) {
  const firstDir = DEALS_TEXT_KEYS.includes(key) ? 1 : -1;
  dealsState.sort = { key, dir: dealsState.sort.key === key ? -dealsState.sort.dir : firstDir };
  dealsState.page = 1;
  renderDeals();
}

function compareDeals({ key, dir }) {
  return (a, b) => {
    if (DEALS_TEXT_KEYS.includes(key)) return dir * a[key].localeCompare(b[key]);
    if (isNaN(a[key]) || isNaN(b[key])) return isNaN(a[key]) - isNaN(b[key]);
    return dir * (a[key] - b[key]);
  };
}

function goToDealsPage(page) {
  dealsState.page = page;
  renderDeals();
  document.getElementById('dealsScroll').scrollTop = 0;
}

// Client and company names come from a third-party file, so they are only set as text
function dealCell(text, className) {
  const cell = document.createElement('td');
  cell.className = `py-2.5 px-3 whitespace-nowrap ${className}`;
  cell.textContent = text;
  return cell;
}

function dealRow(deal) {
  const row = document.createElement('tr');
  row.className = 'hover:bg-canvas';

  const symbolCell = dealCell(deal.symbol, 'font-semibold text-ivory');
  if (nseState.bhavcopyMap.has(deal.symbol)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'font-semibold text-gold-400 hover:underline';
    button.title = 'Open in Security Deep-Dive';
    button.textContent = deal.symbol;
    button.addEventListener('click', () => selectAndScrollToSymbol(deal.symbol));
    symbolCell.replaceChildren(button);
  }

  row.append(
    symbolCell,
    dealCell(deal.name, 'text-ivory/75'),
    dealCell(deal.client, 'text-ivory'),
    dealCell(deal.side, `font-semibold ${deal.side === 'BUY' ? 'text-emerald-400' : 'text-crimson-400'}`),
    dealCell(fmtNum(deal.quantity, 0), 'text-right text-ivory/75'),
    dealCell(fmtNum(deal.price), 'text-right text-ivory/75'),
    dealCell(fmtNum(deal.valueCr), 'text-right text-gold-400')
  );
  return row;
}

function showDealsMessage(message) {
  const row = document.createElement('tr');
  const cell = dealCell(message, 'py-8 text-center text-ivory/50');
  cell.colSpan = 7;
  row.append(cell);
  document.getElementById('dealsTableBody').replaceChildren(row);
}

function renderDeals() {
  if (!Object.keys(dealsState.rows).length) return;
  const all = dealsState.rows[dealsState.type];
  const q = dealsState.search.trim().toLowerCase();
  const list = (all || [])
    .filter(d => !dealsState.side || d.side === dealsState.side)
    .filter(d => !q || [d.symbol, d.name, d.client].some(v => v.toLowerCase().includes(q)))
    .sort(compareDeals(dealsState.sort));

  const pages = Math.max(1, Math.ceil(list.length / dealsState.pageSize));
  dealsState.page = Math.min(Math.max(1, dealsState.page), pages);
  const start = (dealsState.page - 1) * dealsState.pageSize;
  const visible = list.slice(start, start + dealsState.pageSize);
  const total = side => list.filter(d => d.side === side).reduce((sum, d) => sum + (d.valueCr || 0), 0);

  // Neither file accepts a date, so this can differ from the date picked at the top
  document.getElementById('dealsDate').textContent = all?.length ? `Latest published session: ${all[0].date}` : '—';
  document.getElementById('dealsSummary').textContent = all
    ? `${list.length.toLocaleString('en-IN')} trades • Bought ₹${fmtNum(total('BUY'))} Cr • Sold ₹${fmtNum(total('SELL'))} Cr`
    : '—';
  document.getElementById('dealsRangeLabel').textContent = list.length
    ? `Showing ${start + 1}–${start + visible.length} of ${list.length.toLocaleString('en-IN')}`
    : '0 rows';
  document.getElementById('dealsPageLabel').textContent = `Page ${dealsState.page} of ${pages}`;
  document.querySelectorAll('[data-deals-page]').forEach(btn => {
    const back = btn.dataset.dealsPage === 'first' || btn.dataset.dealsPage === 'prev';
    btn.disabled = dealsState.page === (back ? 1 : pages);
  });
  document.querySelectorAll('[data-deals-sort]').forEach(btn => {
    const { key, dir } = dealsState.sort;
    const direction = btn.dataset.dealsSort !== key ? 'none' : (dir === 1 ? 'ascending' : 'descending');
    btn.parentElement.setAttribute('aria-sort', direction);
  });

  if (!all) return showDealsMessage('This deal report is unavailable right now.');
  if (!list.length) return showDealsMessage(all.length ? 'No deals match this filter.' : 'No deals reported for this session.');
  document.getElementById('dealsTableBody').replaceChildren(...visible.map(dealRow));
}
