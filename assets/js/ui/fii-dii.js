// -----------------------------------------------------------------------
// FII / DII ACTIVITY: CASH MARKET (JSON API) & DERIVATIVES (ARCHIVE CSV)
// -----------------------------------------------------------------------
const fiiDiiState = { cash: {}, scope: 'all', reports: {}, report: 'oi', date: '' };

const FO_INSTRUMENTS = [
  ['Index Futures', 'Future Index Long', 'Future Index Short'],
  ['Stock Futures', 'Future Stock Long', 'Future Stock Short'],
  ['Index Calls', 'Option Index Call Long', 'Option Index Call Short'],
  ['Index Puts', 'Option Index Put Long', 'Option Index Put Short'],
  ['Stock Calls', 'Option Stock Call Long', 'Option Stock Call Short'],
  ['Stock Puts', 'Option Stock Put Long', 'Option Stock Put Short'],
  ['Total', 'Total Long Contracts', 'Total Short Contracts']
];

function netColor(v) {
  return v > 0 ? 'text-emerald-400' : (v < 0 ? 'text-crimson-400' : 'text-ivory/55');
}

async function loadCashFlows() {
  await Promise.all(['all', 'nse'].map(async scope => {
    try {
      const res = await fetch(`/api/fiidii?scope=${scope}`);
      fiiDiiState.cash[scope] = res.ok ? await res.json() : null;
    } catch (e) {
      fiiDiiState.cash[scope] = null;
    }
  }));
  renderCashFlows();
}

function renderCashSession(rows, emptyText) {
  const row = document.createElement('tr');
  const cell = (text, className) => {
    const td = document.createElement('td');
    td.className = `py-2 px-3 whitespace-nowrap ${className}`;
    td.textContent = text;
    row.append(td);
    return td;
  };
  const signed = v => `${v > 0 ? '+' : ''}${fmtNum(v)}`;
  const fii = rows.find(r => r.category === 'FII/FPI');
  const dii = rows.find(r => r.category === 'DII');

  if (fii && dii) {
    cell(fii.date, 'text-left text-ivory');
    for (const who of [fii, dii]) {
      const net = parseNum(who.netValue);
      cell(fmtNum(parseNum(who.buyValue)), 'text-ivory/75');
      cell(fmtNum(parseNum(who.sellValue)), 'text-ivory/75');
      cell(signed(net), `font-semibold ${netColor(net)}`);
    }
    const combined = parseNum(fii.netValue) + parseNum(dii.netValue);
    cell(signed(combined), `font-semibold ${netColor(combined)}`);
  } else {
    cell(emptyText, 'py-8 text-center text-ivory/50').colSpan = 8;
  }
  document.getElementById('cashSessionBody').replaceChildren(row);
}

function renderCashFlows() {
  const rows = fiiDiiState.cash[fiiDiiState.scope];
  const cards = document.getElementById('fiiDiiCashCards');
  const dateLabel = document.getElementById('fiiDiiCashDate');
  const latest = Array.isArray(rows) && rows.length ? rows[0].date : '';
  dateLabel.textContent = latest ? `Latest published session: ${latest}` : '—';

  // NSE's feed takes no date, so another session's figures must not appear under the picked one
  const picked = nseState.ddmmyyyy;
  let problem = latest ? '' : 'Cash market figures are unavailable right now.';
  if (latest && picked && picked !== formatDDMMYYYY(new Date(latest.replace(/-/g, ' ')))) {
    problem = `No cash figures for ${picked.slice(0, 2)}-${picked.slice(2, 4)}-${picked.slice(4)}. NSE publishes only the latest session.`;
  }
  renderCashSession(problem ? [] : rows, problem);

  if (problem) {
    cards.innerHTML = `<p class="font-mono text-xs text-ivory/50">${escapeHtml(problem)}</p>`;
    return;
  }

  cards.innerHTML = [['FII/FPI', 'FII / FPI'], ['DII', 'DII']].map(([category, label]) => {
    const row = rows.find(r => r.category === category);
    if (!row) return '';
    const buy = parseNum(row.buyValue);
    const sell = parseNum(row.sellValue);
    const net = parseNum(row.netValue);
    const max = Math.max(buy, sell) || 1;
    const bar = (name, value, fill) => `
      <div>
        <div class="flex justify-between text-[11px] mb-1">
          <span class="text-ivory/55">${name}</span>
          <span class="text-ivory font-semibold">${fmtNum(value)}</span>
        </div>
        <div class="h-2 bg-elevated rounded-sm overflow-hidden">
          <div class="h-full ${fill}" style="width: ${(value / max) * 100}%"></div>
        </div>
      </div>
    `;
    return `
      <div class="bento-card border border-white/[0.08] bg-surface rounded-sm p-5 space-y-3 font-mono">
        <div class="flex items-baseline justify-between">
          <span class="text-[11px] uppercase tracking-widest text-gold-400">${label}</span>
          <span class="text-[10px] uppercase ${netColor(net)}">${net >= 0 ? 'Net buyer' : 'Net seller'}</span>
        </div>
        <span class="block text-3xl font-semibold ${netColor(net)}">${net > 0 ? '+' : ''}${fmtNum(net)}</span>
        ${bar('Bought', buy, 'bg-emerald-400')}
        ${bar('Sold', sell, 'bg-crimson-400')}
      </div>
    `;
  }).join('');
}

function parseParticipantCSV(text) {
  const lines = text.split(/\r?\n/).map(l => l.split(',').map(c => c.trim()));
  const headerIdx = lines.findIndex(cols => cols[0] === 'Client Type');
  if (headerIdx < 0) return null;
  const headers = lines[headerIdx];
  return Object.fromEntries(
    lines.slice(headerIdx + 1)
      .filter(cols => cols[0])
      .map(cols => [cols[0], Object.fromEntries(headers.map((h, i) => [h, parseNum(cols[i])]))])
  );
}

async function loadParticipantData(ddmmyyyy) {
  fiiDiiState.date = ddmmyyyy;
  await Promise.all(['oi', 'vol'].map(async kind => {
    const url = `https://nsearchives.nseindia.com/content/nsccl/fao_participant_${kind}_${ddmmyyyy}.csv`;
    let data = null;
    try {
      const res = await fetch(`/api/nse?url=${encodeURIComponent(url)}`);
      if (res.ok) data = parseParticipantCSV(await res.text());
    } catch (e) {}
    if (fiiDiiState.date === ddmmyyyy) fiiDiiState.reports[kind] = data;
  }));
  renderParticipantTable();
}

function renderParticipantTable() {
  const { date, report } = fiiDiiState;
  const data = fiiDiiState.reports[report];
  const body = document.getElementById('fiiDiiFoBody');
  const measure = report === 'oi' ? 'Open positions at close' : 'Contracts traded during the day';
  document.getElementById('fiiDiiFoCaption').textContent =
    `${measure} • ${date.slice(0, 2)}-${date.slice(2, 4)}-${date.slice(4)}`;

  if (!data) {
    body.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-ivory/50">NSE has no participant report for this date.</td></tr>`;
    return;
  }

  body.innerHTML = FO_INSTRUMENTS.map(([name, longKey, shortKey]) => {
    const cells = ['FII', 'DII', 'Pro', 'Client'].map(who => {
      const long = data[who]?.[longKey] ?? NaN;
      const short = data[who]?.[shortKey] ?? NaN;
      const net = long - short;
      return `
        <td class="py-2.5 px-3 text-right whitespace-nowrap">
          <span class="block font-semibold ${netColor(net)}">${net > 0 ? '+' : ''}${fmtNum(net, 0)}</span>
          <span class="block text-[10px] text-ivory/45">L ${fmtNum(long, 0)} · S ${fmtNum(short, 0)}</span>
        </td>
      `;
    }).join('');
    return `<tr class="hover:bg-canvas"><td class="py-2.5 px-4 font-sans font-medium text-ivory whitespace-nowrap">${name}</td>${cells}</tr>`;
  }).join('');
}
