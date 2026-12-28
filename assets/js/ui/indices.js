// -----------------------------------------------------------------------
// INDICES TABLE & DAILY PERFORMANCE BAR CHART
// -----------------------------------------------------------------------
function compareIndexRows({ key, dir }) {
  return (a, b) => {
    if (key === 'name') return dir * a.name.localeCompare(b.name);
    if (isNaN(a[key]) || isNaN(b[key])) return isNaN(a[key]) - isNaN(b[key]);
    return dir * (a[key] - b[key]);
  };
}

function sortIndices(key) {
  const firstDir = key === 'name' ? 1 : -1;
  const current = nseState.indexSort;
  nseState.indexSort = { key, dir: current?.key === key ? -current.dir : firstDir };
  goToIndicesPage(1);
}

function goToIndicesPage(page) {
  nseState.indexPage = page;
  renderIndicesTable();
  document.getElementById('indicesScroll').scrollTop = 0;
}

function renderIndicesTable() {
  const tbody = document.getElementById('indicesTableBody');
  if (!nseState.indicesRows.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-ivory/50">No index rows loaded. Start the server or drop an ind_close_all CSV here.</td></tr>`;
    return;
  }

  const q = nseState.indexSearch.trim().toLowerCase();
  const filtered = nseState.indicesRows.filter(r => !q || r.name.toLowerCase().includes(q));
  // Without a chosen column the file's own order is kept, which lists the headline indices first
  if (nseState.indexSort) filtered.sort(compareIndexRows(nseState.indexSort));

  const pages = Math.max(1, Math.ceil(filtered.length / nseState.indexPageSize));
  nseState.indexPage = Math.min(Math.max(1, nseState.indexPage), pages);
  const start = (nseState.indexPage - 1) * nseState.indexPageSize;
  const visible = filtered.slice(start, start + nseState.indexPageSize);

  document.querySelectorAll('[data-index-sort]').forEach(btn => {
    const sort = nseState.indexSort;
    const direction = btn.dataset.indexSort !== sort?.key ? 'none' : (sort.dir === 1 ? 'ascending' : 'descending');
    btn.parentElement.setAttribute('aria-sort', direction);
  });
  document.getElementById('indicesRange').textContent = filtered.length
    ? `Showing ${start + 1}–${start + visible.length} of ${filtered.length}`
    : '0 rows';
  document.getElementById('indicesPage').textContent = `Page ${nseState.indexPage} of ${pages}`;
  document.getElementById('indicesPrev').disabled = nseState.indexPage === 1;
  document.getElementById('indicesNext').disabled = nseState.indexPage === pages;

  tbody.innerHTML = visible.map(r => {
    const isUp = r.changePct > 0;
    const color = r.changePct === 0 || isNaN(r.changePct) ? 'text-ivory/55' : (isUp ? 'text-emerald-400' : 'text-crimson-400');
    const sign = isUp ? '+' : '';
    return `
      <tr class="hover:bg-canvas transition-colors">
        <td class="py-2.5 px-4 font-sans font-medium text-ivory">${escapeHtml(r.name)}</td>
        <td class="py-2.5 px-3 text-right text-ivory font-semibold">${fmtNum(r.close)}</td>
        <td class="py-2.5 px-3 text-right font-semibold ${color}">${isNaN(r.changePct) ? '—' : `${sign}${r.changePct.toFixed(2)}%`}</td>
        <td class="py-2.5 px-3 text-right text-ivory/75">${isNaN(r.pe) ? '—' : r.pe.toFixed(2)}</td>
        <td class="py-2.5 px-3 text-right text-ivory/75">${isNaN(r.pb) ? '—' : r.pb.toFixed(2)}</td>
        <td class="py-2.5 px-4 text-right text-gold-400">${isNaN(r.divYield) ? '—' : `${r.divYield.toFixed(2)}%`}</td>
      </tr>
    `;
  }).join('');
}

function drawIndicesBarChart() {
  const canvas = document.getElementById('indicesChartCanvas');
  if (!canvas || !nseState.indicesRows.length) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  ctx.clearRect(0, 0, width, height);

  const tc = getThemeColors();
  const targetNames = ['Nifty 50', 'Nifty Bank', 'Nifty IT', 'Nifty Pharma', 'Nifty Auto', 'Nifty FMCG', 'Nifty Metal', 'Nifty Midcap 100'];
  const data = targetNames
    .map(n => nseState.indicesRows.find(r => r.name.toLowerCase() === n.toLowerCase()))
    .filter(Boolean);

  if (!data.length) return;

  const maxAbs = Math.max(0.5, ...data.map(d => Math.abs(d.changePct || 0))) * 1.15;
  const labelW = 108;
  const rightPad = 48;
  const plotW = Math.max(60, width - labelW - rightPad);
  const zeroX = labelW + plotW / 2;
  const rowH = height / data.length;

  ctx.strokeStyle = tc.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(zeroX, 4);
  ctx.lineTo(zeroX, height - 4);
  ctx.stroke();

  ctx.font = '11px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'middle';

  data.forEach((item, i) => {
    const y = i * rowH + rowH / 2;
    const pct = isNaN(item.changePct) ? 0 : item.changePct;
    const barW = (Math.abs(pct) / maxAbs) * (plotW / 2);
    const isUp = pct >= 0;

    ctx.fillStyle = tc.text;
    ctx.textAlign = 'left';
    ctx.fillText(item.name.replace('Nifty ', ''), 2, y);

    ctx.fillStyle = isUp ? tc.bull : tc.bear;
    const barX = isUp ? zeroX : zeroX - barW;
    ctx.fillRect(barX, y - 6, Math.max(2, barW), 12);

    ctx.textAlign = 'right';
    ctx.fillText(`${isUp ? '+' : ''}${pct.toFixed(2)}%`, width - 2, y);
  });
}
