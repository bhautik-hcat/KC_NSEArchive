// -----------------------------------------------------------------------
// CSV PARSER
// -----------------------------------------------------------------------
function parseCSVText(csvText) {
  const lines = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim().length > 0);
  if (lines.length < 2) return [];

  let headerIdx = 0;
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const upper = lines[i].toUpperCase();
    if (upper.includes('SYMBOL') || upper.includes('INDEX NAME')) {
      headerIdx = i;
      break;
    }
  }

  const splitRow = (rowStr) => {
    const cols = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < rowStr.length; i++) {
      const ch = rowStr[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cols.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());
    return cols;
  };

  const headers = splitRow(lines[headerIdx]).map(h => h.replace(/^"|"$/g, '').trim());
  const rows = [];

  for (let i = headerIdx + 1; i < lines.length; i++) {
    const vals = splitRow(lines[i]);
    if (vals.length < 3) continue;
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = (vals[j] || '').replace(/^"|"$/g, '').trim();
    }
    rows.push(obj);
  }
  return rows;
}

// -----------------------------------------------------------------------
// DATA INGESTION & NORMALIZATION (BHAVCOPY, INDICES, 52W)
// -----------------------------------------------------------------------
function ingestBhavcopyCSV(csvText) {
  const raw = parseCSVText(csvText);
  const parsed = [];
  const map = new Map();

  for (const r of raw) {
    const symbol = (r['SYMBOL'] || '').trim();
    const series = (r['SERIES'] || '').trim();
    if (!symbol) continue;

    const prevClose = parseNum(r['PREV_CLOSE']);
    const open = parseNum(r['OPEN_PRICE']);
    const high = parseNum(r['HIGH_PRICE']);
    const low = parseNum(r['LOW_PRICE']);
    const last = parseNum(r['LAST_PRICE']);
    const close = parseNum(r['CLOSE_PRICE']);
    const avg = parseNum(r['AVG_PRICE']);
    const volume = parseNum(r['TTL_TRD_QNTY']);
    const turnoverLacs = parseNum(r['TURNOVER_LACS']);
    const trades = parseNum(r['NO_OF_TRADES']);
    const delivQty = parseNum(r['DELIV_QTY']);
    const delivPer = parseNum(r['DELIV_PER']);
    const changeAbs = (!isNaN(close) && !isNaN(prevClose)) ? (close - prevClose) : NaN;
    const changePct = (!isNaN(changeAbs) && prevClose > 0) ? (changeAbs / prevClose) * 100 : NaN;

    const row = {
      symbol,
      series,
      date: r['DATE1'] || '',
      prevClose,
      open,
      high,
      low,
      last,
      close,
      avg,
      volume,
      turnoverCr: !isNaN(turnoverLacs) ? turnoverLacs / 100 : NaN,
      trades,
      delivQty,
      delivPer,
      changeAbs,
      changePct
    };

    parsed.push(row);

    const existing = map.get(symbol);
    if (!existing || (existing.series !== 'EQ' && (series === 'EQ' || series === 'RR' || series === 'IV'))) {
      map.set(symbol, row);
    }
  }

  if (parsed.length > 0) {
    nseState.bhavcopyRows = parsed;
    nseState.bhavcopyMap = map;
    nseState.sessionDateStr = parsed[0].date || nseState.sessionDateStr;
  }
}

function ingestIndicesCSV(csvText) {
  const raw = parseCSVText(csvText);
  const parsed = [];
  for (const r of raw) {
    const name = r['Index Name'] || '';
    if (!name) continue;
    parsed.push({
      name,
      date: r['Index Date'] || '',
      open: parseNum(r['Open Index Value']),
      high: parseNum(r['High Index Value']),
      low: parseNum(r['Low Index Value']),
      close: parseNum(r['Closing Index Value']),
      pointsChange: parseNum(r['Points Change']),
      changePct: parseNum(r['Change(%)']),
      pe: parseNum(r['P/E']),
      pb: parseNum(r['P/B']),
      divYield: parseNum(r['Div Yield'])
    });
  }
  if (parsed.length > 0) {
    nseState.indicesRows = parsed;
  }
}

function ingest52WeekCSV(csvText) {
  const raw = parseCSVText(csvText);
  const map = new Map();
  for (const r of raw) {
    const symbol = (r['SYMBOL'] || '').trim();
    if (!symbol) continue;
    // A symbol can appear once per series; the EQ row wins
    if (map.has(symbol) && r['SERIES'] !== 'EQ') continue;
    const high = parseNum(r['Adjusted_52_Week_High'] || r['52_Week_High'] || r['High']);
    const low = parseNum(r['Adjusted_52_Week_Low'] || r['52_Week_Low'] || r['Low']);
    if (!isNaN(high) && !isNaN(low)) {
      map.set(symbol, {
        high,
        highDate: r['52_Week_High_Date'] || '',
        low,
        lowDate: r['52_Week_Low_DT'] || r['52_Week_Low_Date'] || ''
      });
    }
  }
  nseState.week52Map = map;
}
