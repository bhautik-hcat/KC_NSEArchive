// -----------------------------------------------------------------------
// STOCK DETAILS: NAME, P/E, PRICE BAND, VOLATILITY, F&O BAN, SURVEILLANCE
// -----------------------------------------------------------------------
// A null map means the file could not be loaded, which must not read as "no flags"
const stockInfo = { banDate: '', sessionDate: '', names: null, pe: null, bands: null, volatility: null, ban: null, surveillance: null, short: null };

const STAGED_MEASURES = [
  [/^GSM$/, 'GSM'],
  [/Long Term ASM/, 'Long-term ASM'],
  [/Short Term ASM/, 'Short-term ASM'],
  [/^ESM$/, 'ESM']
];

async function fetchNseText(path) {
  try {
    const url = `https://nsearchives.nseindia.com/${path}`;
    const res = await fetch(`/api/nse?url=${encodeURIComponent(url)}`);
    return res.ok ? await res.text() : null;
  } catch (e) {
    return null;
  }
}

function mapBy(text, keyOf, valueOf = r => r) {
  if (text === null) return null;
  return new Map(parseCSVText(text).map(r => [keyOf(r), valueOf(r)]));
}

// The ban file is a title line followed by "serial,SYMBOL" rows, not a regular CSV
function parseBanList(text) {
  if (text === null) return null;
  const lines = text.split(/\r?\n/);
  stockInfo.banDate = (/\d{2}-[A-Z]{3}-\d{4}/i.exec(lines[0]) || [''])[0];
  return new Set(lines.slice(1).map(l => (l.split(',')[1] || '').trim()).filter(Boolean));
}

async function fetchShortFile(ddmmyyyy) {
  const text = await fetchNseText(`archives/equities/shortSelling/shortselling_${ddmmyyyy}.csv`);
  if (text === null) return null;
  const rows = parseCSVText(text);
  if (!rows.length) return null;
  const quantities = new Map();
  for (const r of rows) {
    const symbol = r['Symbol Name'];
    quantities.set(symbol, (quantities.get(symbol) || 0) + parseNum(r['Quantity']));
  }
  return { tradeDate: rows[0]['Trade Date'], quantities };
}

function isSameDay(nseDate, date) {
  return new Date(nseDate.replace(/-/g, ' ')).toDateString() === date.toDateString();
}

// A session's short sales appear in the file dated the next trading day
async function fetchShortSelling(ddmmyyyy) {
  const session = new Date(ddmmyyyy.slice(4), ddmmyyyy.slice(2, 4) - 1, ddmmyyyy.slice(0, 2));
  for (let offset = 1; offset <= 5; offset++) {
    const day = new Date(session);
    day.setDate(day.getDate() + offset);
    if (day > new Date()) break;
    if (day.getDay() === 0 || day.getDay() === 6) continue;
    const file = await fetchShortFile(formatDDMMYYYY(day));
    if (file && isSameDay(file.tradeDate, session)) return { ...file, isSessionDate: true };
  }
  return fetchShortFile(ddmmyyyy);
}

async function loadStockDetails(ddmmyyyy) {
  stockInfo.sessionDate = ddmmyyyy;
  const shortSelling = fetchShortSelling(ddmmyyyy);
  const ddmmyy = ddmmyyyy.slice(0, 4) + ddmmyyyy.slice(6);
  const [names, pe, bands, volatility, ban, surveillance] = await Promise.all([
    'content/equities/EQUITY_L.csv',
    `content/equities/peDetail/PE_${ddmmyy}.csv`,
    `content/equities/sec_list_${ddmmyyyy}.csv`,
    `archives/nsccl/volt/CMVOLT_${ddmmyyyy}.CSV`,
    `archives/fo/sec_ban/fo_secban_${ddmmyyyy}.csv`,
    `content/cm/REG1_IND${ddmmyy}.csv`
  ].map(fetchNseText));
  if (stockInfo.sessionDate !== ddmmyyyy) return;

  stockInfo.names = mapBy(names, r => r['SYMBOL']);
  stockInfo.pe = mapBy(pe, r => r['SYMBOL']);
  stockInfo.bands = mapBy(bands, r => `${r['Symbol']}|${r['Series']}`);
  stockInfo.volatility = mapBy(volatility, r => r['Symbol']);
  stockInfo.ban = parseBanList(ban);
  stockInfo.surveillance = mapBy(surveillance, r => r['Symbol']);
  stockInfo.short = await shortSelling;
  renderStockDetails();
}

// Any code other than 100 marks the stock as flagged in that column
function surveillanceFlags(record) {
  return Object.entries(record).slice(5)
    .filter(([column, code]) => !column.startsWith('Filler') && code && code !== '100')
    .map(([column, code]) => {
      const staged = STAGED_MEASURES.find(([pattern]) => pattern.test(column));
      if (staged) return { label: `${staged[1]} • stage ${code}`, serious: true };
      if (/IRP/.test(column)) return { label: 'Insolvency resolution (IRP)', serious: true };
      return { label: column.replace(/_/g, ' ').replace(/perc/g, '%'), serious: false };
    })
    .sort((a, b) => b.serious - a.serious);
}

function flagChip(label, tone) {
  const chip = document.createElement('span');
  chip.className = `px-2 py-1 rounded-sm border ${tone}`;
  chip.textContent = label;
  return chip;
}

function renderStockFlags(symbol, bandRecord) {
  const container = document.getElementById('stockFlags');
  const serious = 'border-crimson-400 text-crimson-400';
  const neutral = 'border-white/[0.12] text-ivory/70';

  if (!stockInfo.surveillance) {
    const remark = bandRecord?.['Remarks'];
    const chips = [flagChip('Surveillance report unavailable', neutral)];
    if (remark && remark !== '-') chips.push(flagChip(remark, serious));
    return container.replaceChildren(...chips);
  }

  const record = stockInfo.surveillance.get(symbol);
  if (!record) return container.replaceChildren(flagChip('Not listed in the surveillance report', neutral));

  const flags = surveillanceFlags(record);
  container.replaceChildren(...(flags.length
    ? flags.map(f => flagChip(f.label, f.serious ? serious : neutral))
    : [flagChip('No flags', 'border-emerald-400 text-emerald-400')]));
}

function renderStockDetails() {
  const row = nseState.bhavcopyMap.get(nseState.activeSymbol);
  if (!row) return;
  const set = (id, text) => { document.getElementById(id).textContent = text; };
  const percent = value => isNaN(value) ? '—' : `${(value * 100).toFixed(2)}%`;

  const master = stockInfo.names?.get(row.symbol);
  const bandRecord = stockInfo.bands?.get(`${row.symbol}|${row.series}`);
  set('stockCompanyName', master?.['NAME OF COMPANY'] || bandRecord?.['Security Name'] || row.symbol);
  set('stockCompanyMeta', master
    ? `ISIN ${master['ISIN NUMBER']} • Listed ${master['DATE OF LISTING']} • Face value ₹${master['FACE VALUE']}`
    : 'Listing details unavailable');

  const pe = stockInfo.pe?.get(row.symbol);
  set('stockPe', fmtNum(parseNum(pe?.['SYMBOL P/E'])));
  set('stockPeAdjusted', `Adjusted ${fmtNum(parseNum(pe?.['ADJUSTED P/E']))}`);

  const band = bandRecord?.['Band'];
  set('stockBand', !band ? '—' : (isNaN(parseNum(band)) ? band : `±${band}%`));

  const volatility = Object.entries(stockInfo.volatility?.get(row.symbol) || {});
  const column = prefix => parseNum(volatility.find(([name]) => name.startsWith(prefix))?.[1]);
  set('stockVolDaily', percent(column('Current Day Underlying Daily Volatility')));
  set('stockVolAnnual', percent(column('Underlying Annualised Volatility')));

  const banned = stockInfo.ban?.has(row.symbol);
  const banEl = document.getElementById('stockBan');
  banEl.textContent = !stockInfo.ban ? '—' : (banned ? 'In ban' : 'Not in ban');
  banEl.className = `text-sm font-semibold mt-1 ${banned ? 'text-crimson-400' : 'text-ivory'}`;
  set('stockBanDate', stockInfo.ban ? `Trade date ${stockInfo.banDate}` : 'Ban list unavailable');

  const shortFile = stockInfo.short;
  const shortQty = shortFile?.quantities.get(row.symbol);
  set('stockShort', !shortFile ? '—' : (shortQty === undefined ? 'None reported' : fmtNum(shortQty, 0)));
  const share = shortFile?.isSessionDate && shortQty && row.volume ? ` • ${fmtNum((shortQty / row.volume) * 100)}% of volume` : '';
  set('stockShortNote', shortFile ? `Shares, ${shortFile.tradeDate}${share}` : 'File unavailable');

  renderStockFlags(row.symbol, bandRecord);
}
