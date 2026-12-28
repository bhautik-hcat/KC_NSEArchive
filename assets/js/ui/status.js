// -----------------------------------------------------------------------
// SYNC STATUS BAR & REPORT LINKS
// -----------------------------------------------------------------------
function setPageLoading(loading) {
  document.getElementById('pageLoader').classList.toggle('hidden', !loading);
  // Keeps keyboard focus off the controls behind the overlay
  document.querySelectorAll('body > header, #appShell').forEach(el => { el.inert = loading; });
  if (!loading) Motion.pageReady();
}

function setSyncStatus(state, message) {
  if (state === 'loading') document.getElementById('pageLoaderText').textContent = message;
  const dot = document.getElementById('syncStatusDot');
  const txt = document.getElementById('syncStatusText');
  txt.textContent = message;
  dot.className = 'w-2 h-2 rounded-full shrink-0 ' + (
    state === 'ok' ? 'bg-emerald-400' :
    state === 'warn' ? 'bg-crimson-400' :
    'bg-gold-400 animate-pulse'
  );
}

function renderDirectArchiveLinks(ddmmyyyy) {
  const bhavUrl = `https://archives.nseindia.com/products/content/sec_bhavdata_full_${ddmmyyyy}.csv`;
  const idxUrl = `https://archives.nseindia.com/content/indices/ind_close_all_${ddmmyyyy}.csv`;
  const wk52Url = `https://archives.nseindia.com/content/CM_52_wk_High_low_${ddmmyyyy}.csv`;

  // The viewer needs the proxy, so standalone mode keeps the direct CSV downloads
  const useViewer = nseState.hasLocalProxy;
  const link = (report, csvUrl, label) => {
    const href = useViewer ? `pages/nse_report_viewer.html?report=${report}&date=${ddmmyyyy}` : csvUrl;
    const title = `${useViewer ? 'View' : 'Download'} ${label} (opens in new tab)`;
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" title="${title}" class="px-3 py-1.5 whitespace-nowrap font-semibold text-gold-400 hover:bg-gold-400 hover:text-canvas focus-visible:bg-gold-400 focus-visible:text-canvas transition-colors">${label}</a>`;
  };
  const dateLabel = new Date(ddmmyyyy.slice(4), ddmmyyyy.slice(2, 4) - 1, ddmmyyyy.slice(0, 2))
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  document.getElementById('archiveDirectLinks').innerHTML = `
    <span class="text-ivory/45 whitespace-nowrap">${useViewer ? 'View reports' : 'Download CSVs'} · ${dateLabel}</span>
    <div role="group" aria-label="NSE reports" class="inline-flex border border-white/[0.12] divide-x divide-white/[0.08] rounded-sm overflow-hidden bg-canvas">
      ${link('bhavcopy', bhavUrl, 'Bhavcopy')}
      ${link('indices', idxUrl, 'Indices')}
      ${link('wk52', wk52Url, '52W High/Low')}
    </div>
  `;
}
