// -----------------------------------------------------------------------
// F&O ANALYTICS: OPTION CHAIN, PCR, MAX PAIN & OI BUILD-UP
// -----------------------------------------------------------------------
const foState = {
  date: '',
  symbol: 'NIFTY',
  chain: null,
  buildup: [],
  allStrikes: false,
  signal: '',
  sort: { key: 'oiChangePct', dir: -1 },
  page: 1,
  pageSize: 10
};

const FO_STRIKES_EACH_SIDE = 10;
const FO_SIGNAL_TONE = {
  'Long build-up': 'text-emerald-400',
  'Short covering': 'text-emerald-400',
  'Short build-up': 'text-crimson-400',
  'Long unwinding': 'text-crimson-400'
};

async function fetchFo(view, params) {
  try {
    const res = await fetch(`/api/fo/${view}?${new URLSearchParams(params)}`);
    return res.ok ? await res.json() : null;
  } catch (e) {
    return null;
  }
}

async function loadFoData(ddmmyyyy) {
  foState.date = ddmmyyyy;
  const rows = await fetchFo('overview', { date: ddmmyyyy });
  if (foState.date !== ddmmyyyy) return;

  foState.buildup = rows || [];
  document.getElementById('foDate').textContent = rows
    ? `Session: ${ddmmyyyy.slice(0, 2)}-${ddmmyyyy.slice(2, 4)}-${ddmmyyyy.slice(4)}`
    : 'F&O bhavcopy is unavailable for this date.';

  const symbols = foState.buildup.map(r => r.symbol).sort();
  if (symbols.length && !symbols.includes(foState.symbol)) foState.symbol = symbols[0];
  const select = document.getElementById('foSymbol');
  select.replaceChildren(...symbols.map(s => new Option(s, s)));
  select.value = foState.symbol;

  renderFoBuildup();
  await loadFoChain();
}

async function loadFoChain(expiry = '') {
  const { date, symbol } = foState;
  const chain = await fetchFo('chain', { date, symbol, expiry });
  if (foState.date !== date || foState.symbol !== symbol) return;
  foState.chain = chain;
  renderFoChain();
}

function formatExpiry(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Strike at which option writers would pay out the least at expiry
function maxPain(strikes) {
  let best = NaN;
  let lowest = Infinity;
  for (const { strike: settle } of strikes) {
    const payout = strikes.reduce((sum, s) =>
      sum + (s.ce?.oi || 0) * Math.max(0, settle - s.strike) + (s.pe?.oi || 0) * Math.max(0, s.strike - settle), 0);
    if (payout < lowest) {
      lowest = payout;
      best = settle;
    }
  }
  return best;
}

function foCell(text, className) {
  const cell = document.createElement('td');
  cell.className = `py-2 px-3 whitespace-nowrap ${className}`;
  cell.textContent = text;
  return cell;
}

function foCard(label, value, note, tone = 'text-ivory') {
  const card = document.createElement('div');
  card.className = 'bg-surface border border-white/[0.08] rounded-sm p-3';
  const add = (tag, text, className) => {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    card.append(el);
  };
  add('dt', label, 'text-[10px] text-ivory/45 font-sans');
  add('dd', value, `text-base font-semibold mt-1 ${tone}`);
  add('dd', note, 'text-[10px] text-ivory/45');
  return card;
}

function renderFoCards({ underlying, future, strikes, lotSize }) {
  const total = (side, field) => strikes.reduce((sum, s) => sum + (s[side]?.[field] || 0), 0);
  const ratio = field => {
    const calls = total('ce', field);
    return calls ? total('pe', field) / calls : NaN;
  };
  const peak = side => strikes.reduce((best, s) => ((s[side]?.oi || 0) > (best?.[side]?.oi || 0) ? s : best), null);
  const callPeak = peak('ce');
  const putPeak = peak('pe');
  const hasOi = callPeak || putPeak;
  const contracts = n => `${fmtNum(n, 0)} contracts`;

  document.getElementById('foCards').replaceChildren(
    foCard('Lot Size', lotSize ? fmtNum(lotSize, 0) : '—', 'Units per contract'),
    foCard('Spot', fmtNum(underlying), future ? `Fut ${fmtNum(future.close)} (${formatExpiry(future.expiry)})` : ''),
    foCard('PCR (OI)', fmtNum(ratio('oi')), 'Put OI ÷ Call OI'),
    foCard('PCR (Volume)', fmtNum(ratio('volume')), 'Put volume ÷ Call volume'),
    foCard('Max Pain', hasOi ? fmtNum(maxPain(strikes)) : '—', 'Lowest writer payout', 'text-gold-400'),
    foCard('Highest Call OI', callPeak ? fmtNum(callPeak.strike) : '—', callPeak ? contracts(callPeak.ce.oi) : '', 'text-crimson-400'),
    foCard('Highest Put OI', putPeak ? fmtNum(putPeak.strike) : '—', putPeak ? contracts(putPeak.pe.oi) : '', 'text-emerald-400')
  );
}

function chainLegCells(leg, inTheMoney, maxOi, barColor) {
  const shade = inTheMoney ? 'bg-elevated' : '';
  const change = leg?.oiChange || 0;
  const oi = foCell(leg ? fmtNum(leg.oi, 0) : '—', `text-ivory font-semibold ${shade}`);
  if (leg && maxOi) {
    const width = (leg.oi / maxOi) * 100;
    oi.style.backgroundImage = `linear-gradient(to left, color-mix(in srgb, var(${barColor}) 28%, transparent) ${width}%, transparent ${width}%)`;
  }
  return [
    oi,
    foCell(leg ? `${change > 0 ? '+' : ''}${fmtNum(change, 0)}` : '—', `${netColor(change)} ${shade}`),
    foCell(leg ? fmtNum(leg.volume, 0) : '—', `text-ivory/75 ${shade}`),
    foCell(leg?.volume ? fmtNum(leg.close) : '—', `text-ivory ${shade}`)
  ];
}

function showFoChainMessage(message) {
  const row = document.createElement('tr');
  const cell = foCell(message, 'py-8 text-center text-ivory/50');
  cell.colSpan = 9;
  row.append(cell);
  document.getElementById('foChainBody').replaceChildren(row);
}

function renderFoChain() {
  const chain = foState.chain;
  const select = document.getElementById('foExpiry');
  if (!chain || !chain.strikes.length) {
    select.replaceChildren();
    document.getElementById('foCards').replaceChildren();
    showFoChainMessage(chain ? 'No options are listed for this symbol.' : 'Option chain is unavailable.');
    return;
  }

  select.replaceChildren(...chain.expiries.map(e => new Option(formatExpiry(e), e)));
  select.value = chain.expiry;
  renderFoCards(chain);

  const { strikes, underlying } = chain;
  const atm = strikes.reduce((best, s, i) =>
    (Math.abs(s.strike - underlying) < Math.abs(strikes[best].strike - underlying) ? i : best), 0);
  const visible = foState.allStrikes
    ? strikes
    : strikes.slice(Math.max(0, atm - FO_STRIKES_EACH_SIDE), atm + FO_STRIKES_EACH_SIDE + 1);
  const maxOi = Math.max(0, ...visible.map(s => Math.max(s.ce?.oi || 0, s.pe?.oi || 0)));

  let atmRow = null;
  const rows = visible.map(s => {
    const row = document.createElement('tr');
    const isAtm = s === strikes[atm];
    const [peOi, peChange, peVolume, peClose] = chainLegCells(s.pe, s.strike > underlying, maxOi, '--emerald-accent');
    row.append(
      ...chainLegCells(s.ce, s.strike < underlying, maxOi, '--crimson-accent'),
      foCell(fmtNum(s.strike), `text-center font-semibold ${isAtm ? 'bg-gold-400 text-canvas' : 'text-gold-400'}`),
      peClose, peVolume, peChange, peOi
    );
    if (isAtm) atmRow = row;
    return row;
  });
  document.getElementById('foChainBody').replaceChildren(...rows);

  const scroller = document.getElementById('foChainScroll');
  scroller.scrollTop = atmRow ? Math.max(0, atmRow.offsetTop - scroller.clientHeight / 2) : 0;
}

function compareFoRows({ key, dir }) {
  return (a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === null || y === null) return (x === null) - (y === null);
    return typeof x === 'string' ? dir * x.localeCompare(y) : dir * (x - y);
  };
}

function openFoChain(symbol) {
  foState.symbol = symbol;
  document.getElementById('foSymbol').value = symbol;
  document.querySelector('[data-fo-view="chain"]').click();
  loadFoChain();
}

function foBuildupRow(r) {
  const row = document.createElement('tr');
  row.className = 'hover:bg-canvas';
  const symbol = foCell('', 'text-left');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'font-semibold text-gold-400 hover:underline';
  button.textContent = r.symbol;
  button.addEventListener('click', () => openFoChain(r.symbol));
  symbol.append(button);

  const signed = (v, text) => (v === null ? '—' : `${v > 0 ? '+' : ''}${text}`);
  row.append(
    symbol,
    foCell(fmtNum(r.close), 'text-right text-ivory'),
    foCell(signed(r.priceChangePct, `${fmtNum(r.priceChangePct)}%`), `text-right font-semibold ${netColor(r.priceChangePct)}`),
    foCell(fmtNum(r.oi, 0), 'text-right text-ivory/75'),
    foCell(signed(r.oiChange, fmtNum(r.oiChange, 0)), `text-right ${netColor(r.oiChange)}`),
    foCell(signed(r.oiChangePct, `${fmtNum(r.oiChangePct)}%`), `text-right font-semibold ${netColor(r.oiChangePct)}`),
    foCell(r.pcr === null ? '—' : fmtNum(r.pcr), 'text-right text-ivory/75'),
    foCell(r.signal, `font-semibold ${FO_SIGNAL_TONE[r.signal] || 'text-ivory/55'}`)
  );
  return row;
}

function renderFoBuildup() {
  document.querySelectorAll('[data-fo-signal]').forEach(btn => {
    const signal = btn.dataset.foSignal;
    const count = foState.buildup.filter(r => !signal || r.signal === signal).length;
    btn.textContent = `${signal || 'All'} (${count})`;
  });
  document.querySelectorAll('[data-fo-sort]').forEach(btn => {
    const { key, dir } = foState.sort;
    const direction = btn.dataset.foSort !== key ? 'none' : (dir === 1 ? 'ascending' : 'descending');
    btn.parentElement.setAttribute('aria-sort', direction);
  });

  const list = foState.buildup
    .filter(r => !foState.signal || r.signal === foState.signal)
    .sort(compareFoRows(foState.sort));
  const pages = Math.max(1, Math.ceil(list.length / foState.pageSize));
  foState.page = Math.min(Math.max(1, foState.page), pages);
  const start = (foState.page - 1) * foState.pageSize;
  const visible = list.slice(start, start + foState.pageSize);

  document.getElementById('foRangeLabel').textContent = list.length
    ? `Showing ${start + 1}–${start + visible.length} of ${list.length}`
    : '0 rows';
  document.getElementById('foPageLabel').textContent = `Page ${foState.page} of ${pages}`;
  document.getElementById('foPrevBtn').disabled = foState.page === 1;
  document.getElementById('foNextBtn').disabled = foState.page === pages;

  const body = document.getElementById('foBuildupBody');
  if (!list.length) {
    const row = document.createElement('tr');
    const cell = foCell('No futures match.', 'py-8 text-center text-ivory/50');
    cell.colSpan = 8;
    row.append(cell);
    body.replaceChildren(row);
    return;
  }
  body.replaceChildren(...visible.map(foBuildupRow));
}

function goToFoPage(page) {
  foState.page = page;
  renderFoBuildup();
  document.getElementById('foBuildupScroll').scrollTop = 0;
}

function bindFoEvents() {
  const press = btn => btn.parentElement.querySelectorAll('button')
    .forEach(b => b.setAttribute('aria-pressed', String(b === btn)));

  document.querySelectorAll('[data-fo-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      press(btn);
      document.getElementById('foChainView').classList.toggle('hidden', btn.dataset.foView !== 'chain');
      document.getElementById('foBuildupView').classList.toggle('hidden', btn.dataset.foView !== 'buildup');
    });
  });
  document.getElementById('foSymbol').addEventListener('change', (e) => {
    foState.symbol = e.target.value;
    loadFoChain();
  });
  document.getElementById('foExpiry').addEventListener('change', (e) => loadFoChain(e.target.value));
  document.getElementById('foAllStrikes').addEventListener('change', (e) => {
    foState.allStrikes = e.target.checked;
    renderFoChain();
  });
  document.querySelectorAll('[data-fo-signal]').forEach(btn => {
    btn.addEventListener('click', () => {
      press(btn);
      foState.signal = btn.dataset.foSignal;
      goToFoPage(1);
    });
  });
  document.querySelectorAll('[data-fo-sort]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.foSort;
      const firstDir = key === 'symbol' || key === 'signal' ? 1 : -1;
      foState.sort = { key, dir: foState.sort.key === key ? -foState.sort.dir : firstDir };
      goToFoPage(1);
    });
  });
  document.getElementById('foPrevBtn').addEventListener('click', () => goToFoPage(foState.page - 1));
  document.getElementById('foNextBtn').addEventListener('click', () => goToFoPage(foState.page + 1));
  document.getElementById('foPageSize').addEventListener('change', (e) => {
    foState.pageSize = Number(e.target.value);
    goToFoPage(1);
  });
}
