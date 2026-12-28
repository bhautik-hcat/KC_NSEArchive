// -----------------------------------------------------------------------
// VIEW ORCHESTRATION
// -----------------------------------------------------------------------
function renderAllViews() {
  rankSymbolsByTurnover();
  renderMarketBreadth();
  renderLiveTicker();
  renderIndicesTable();
  drawIndicesBarChart();
  renderSectors();
  renderSecurityDeepDive(nseState.activeSymbol);
  renderScreenerTable();
  renderIndustrySummary();
  renderDeals();

  const badge = document.getElementById('tickerDateBadge');
  const pulse = document.getElementById('tickerPulseDot');
  if (nseState.sessionDateStr) {
    badge.textContent = `NSE EOD • ${nseState.sessionDateStr}`;
    pulse.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400';
    document.getElementById('sidebarFeedDate').textContent = `Session: ${nseState.sessionDateStr}`;
  }
}

// -----------------------------------------------------------------------
// UI EVENT LISTENERS
// -----------------------------------------------------------------------
function bindEvents() {
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
  });

  document.getElementById('sidebarToggleBtn').addEventListener('click', toggleSidebar);
  document.getElementById('sidebarBackdrop').addEventListener('click', () => setSidebarOpen(false));
  document.querySelectorAll('#sidebarRail nav a').forEach(link => {
    link.addEventListener('click', () => setSidebarOpen(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setSidebarOpen(false);
  });
  desktopQuery.addEventListener('change', () => setSidebarOpen(false));

  document.getElementById('csvFileInput').addEventListener('change', async (e) => {
    await processUploadedFiles(e.target.files);
    e.target.value = '';
  });

  // Global Drag-and-Drop CSV Support
  let dragCounter = 0;
  window.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragCounter++;
    document.body.classList.add('drag-active');
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dragCounter = Math.max(0, dragCounter - 1);
    if (dragCounter === 0) document.body.classList.remove('drag-active');
  });
  window.addEventListener('drop', async (e) => {
    e.preventDefault();
    dragCounter = 0;
    document.body.classList.remove('drag-active');
    if (e.dataTransfer && e.dataTransfer.files) {
      await processUploadedFiles(e.dataTransfer.files);
    }
  });

  document.getElementById('nseDateInput').addEventListener('click', (e) => e.currentTarget.showPicker?.());

  document.getElementById('syncNseBtn').addEventListener('click', () => {
    const val = document.getElementById('nseDateInput').value;
    const d = val ? new Date(`${val}T12:00:00`) : new Date();
    syncFromNseArchives(d);
  });

  bindSymbolSearch();
  bindIndustryEvents();
  // Fixed layout stops these tables from resizing when a page has longer text
  ['indicesTableBody', 'valuationBody', 'sectorStocksBody', 'screenerTableBody', 'dealsTableBody', 'foBuildupBody', 'cashHistoryBody']
    .forEach(id => document.getElementById(id).closest('table').classList.add('paged-table'));

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach(b => {
        b.className = 'preset-btn px-3 py-1.5 rounded-sm font-mono text-[11px] bg-surface text-ivory/70 hover:text-ivory border border-white/[0.08] transition-colors';
      });
      btn.className = 'preset-btn active px-3 py-1.5 rounded-sm font-mono text-[11px] font-semibold bg-gold-400 text-canvas transition-colors';
      nseState.activePreset = btn.dataset.preset;
      // An empty date makes the next render fetch the averages again
      if (btn.dataset.preset === 'spikes' && spikeState.error) spikeState.date = '';
      nseState.screenerSort = null;
      nseState.screenerPage = 1;
      renderScreenerTable();
    });
  });

  document.querySelectorAll('[data-screener-sort]').forEach(btn => {
    btn.addEventListener('click', () => sortScreener(btn.dataset.screenerSort));
  });
  document.getElementById('screenerFirstBtn').addEventListener('click', () => goToScreenerPage(1));
  document.getElementById('screenerPrevBtn').addEventListener('click', () => goToScreenerPage(nseState.screenerPage - 1));
  document.getElementById('screenerNextBtn').addEventListener('click', () => goToScreenerPage(nseState.screenerPage + 1));
  document.getElementById('screenerLastBtn').addEventListener('click', () => goToScreenerPage(Infinity));
  document.getElementById('screenerPageSize').addEventListener('change', (e) => {
    nseState.screenerPageSize = Number(e.target.value);
    goToScreenerPage(1);
  });

  document.querySelectorAll('[data-spike-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      setSpikeMode(btn.dataset.spikeMode);
    });
  });
  document.getElementById('screenerIndexSelect').addEventListener('change', (e) => setScreenerIndex(e.target.value));
  document.getElementById('fiiStatsBreakdown').addEventListener('change', (e) => {
    fiiStatsState.breakdown = e.target.checked;
    renderFiiStats();
  });

  const screenerInput = document.getElementById('screenerSearchInput');
  const clearScreenerBtn = document.getElementById('clearScreenerBtn');
  screenerInput.addEventListener('input', (e) => {
    nseState.screenerSearch = e.target.value;
    nseState.screenerPage = 1;
    clearScreenerBtn.classList.toggle('hidden', !e.target.value.trim());
    renderScreenerTable();
  });
  clearScreenerBtn.addEventListener('click', () => {
    screenerInput.value = '';
    nseState.screenerSearch = '';
    nseState.screenerPage = 1;
    clearScreenerBtn.classList.add('hidden');
    renderScreenerTable();
  });

  document.getElementById('indexSearchInput').addEventListener('input', (e) => {
    nseState.indexSearch = e.target.value;
    goToIndicesPage(1);
  });
  document.querySelectorAll('[data-index-sort]').forEach(btn => {
    btn.addEventListener('click', () => sortIndices(btn.dataset.indexSort));
  });
  document.getElementById('indicesPrev').addEventListener('click', () => goToIndicesPage(nseState.indexPage - 1));
  document.getElementById('indicesNext').addEventListener('click', () => goToIndicesPage(nseState.indexPage + 1));
  document.getElementById('indicesPageSize').addEventListener('change', (e) => {
    nseState.indexPageSize = Number(e.target.value);
    goToIndicesPage(1);
  });

  document.getElementById('liveTickerTrack').addEventListener('click', (e) => {
    const target = e.target.closest('[data-symbol]');
    if (target) selectAndScrollToSymbol(target.dataset.symbol);
  });

  const screenerBody = document.getElementById('screenerTableBody');
  const openRow = (e) => {
    const target = e.target.closest('[data-symbol]');
    if (target) openStockDrawer(target.dataset.symbol);
  };
  screenerBody.addEventListener('click', openRow);
  screenerBody.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') openRow(e);
  });
  bindStockDrawer();

  document.querySelectorAll('[data-fiidii-scope], [data-fiidii-report]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      if (btn.dataset.fiidiiScope) {
        fiiDiiState.scope = btn.dataset.fiidiiScope;
        renderCashFlows();
      } else {
        fiiDiiState.report = btn.dataset.fiidiiReport;
        if (fiiDiiState.date) renderParticipantTable();
      }
    });
  });

  document.querySelectorAll('[data-deals-type], [data-deals-side]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      if (btn.dataset.dealsType) dealsState.type = btn.dataset.dealsType;
      else dealsState.side = btn.dataset.dealsSide;
      goToDealsPage(1);
    });
  });
  document.getElementById('dealsSearchInput').addEventListener('input', (e) => {
    dealsState.search = e.target.value;
    goToDealsPage(1);
  });
  document.querySelectorAll('[data-deals-sort]').forEach(btn => {
    btn.addEventListener('click', () => sortDeals(btn.dataset.dealsSort));
  });
  document.querySelectorAll('[data-deals-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = { first: 1, prev: dealsState.page - 1, next: dealsState.page + 1, last: Infinity };
      goToDealsPage(target[btn.dataset.dealsPage]);
    });
  });
  document.getElementById('dealsPageSize').addEventListener('change', (e) => {
    dealsState.pageSize = Number(e.target.value);
    goToDealsPage(1);
  });

  document.getElementById('cashHistoryPrev').addEventListener('click', () => goToCashHistoryPage(cashHistoryState.page - 1));
  document.getElementById('cashHistoryNext').addEventListener('click', () => goToCashHistoryPage(cashHistoryState.page + 1));
  bindFoEvents();
  bindSectorEvents();
  bindSectorStockEvents();
  bindTrendEvents();

  window.addEventListener('resize', () => {
    drawIndicesBarChart();
    drawSessionCandleChart();
    drawTrendCharts();
  });
}

// -----------------------------------------------------------------------
// BOOTSTRAP
// -----------------------------------------------------------------------
async function startApp() {
  try {
    await loadPartials();
  } catch (err) {
    setPageLoading(false);
    const notice = document.createElement('p');
    notice.style.cssText = 'padding: 2rem; font-family: monospace;';
    notice.textContent = `Could not load the page sections. Start the server with "py local_nse_archive_proxy_launcher.py". (${err.message})`;
    document.body.prepend(notice);
    return;
  }
  bindEvents();

  let savedTheme = 'dark';
  let savedSidebar = 'expanded';
  try {
    savedTheme = localStorage.getItem('kc_theme') || 'dark';
    savedSidebar = localStorage.getItem('kc_sidebar') || 'expanded';
  } catch (e) {}

  applyTheme(savedTheme);
  setSidebarCollapsed(savedSidebar === 'collapsed');
  initSidebarScrollSpy();

  // The browser cannot jump to a #section that did not exist when the page loaded
  const jumpToHash = () => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  };
  jumpToHash();

  const today = new Date();
  document.getElementById('nseDateInput').value = formatInputDate(today);

  nseState.hasLocalProxy = await detectLocalProxy();
  document.getElementById('loadCsvLabel').classList.toggle('hidden', nseState.hasLocalProxy);

  await syncFromNseArchives(today);
  // Loaded data changes section heights, which moves the target
  jumpToHash();
}

startApp();
