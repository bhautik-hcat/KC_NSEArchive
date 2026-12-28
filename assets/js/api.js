// -----------------------------------------------------------------------
// LOCAL PROXY ACCESS (/api/health, /api/nse) & ARCHIVE SYNC
// -----------------------------------------------------------------------

// Detects if served by the local proxy (/api/health)
async function detectLocalProxy() {
  if (window.location.protocol === 'file:') return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch('/api/health', { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch (e) {
    return false;
  }
}

// Clean fetch exclusively through local /api/nse proxy (zero CORS / public-proxy errors)
async function fetchNseArchiveCSV(targetUrl) {
  if (!nseState.hasLocalProxy) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`/api/nse?url=${encodeURIComponent(targetUrl)}`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const text = await res.text();
    if (text && !text.trim().startsWith('<') && (text.includes('SYMBOL') || text.includes('Index Name'))) {
      return text;
    }
  } catch (err) {
    clearTimeout(timer);
  }
  return null;
}

// Points the date picker, report links and date-based panels at one session
function showSession(sessionDate) {
  const ddmmyyyy = formatDDMMYYYY(sessionDate);
  nseState.ddmmyyyy = ddmmyyyy;
  document.getElementById('nseDateInput').value = formatInputDate(sessionDate);
  renderDirectArchiveLinks(ddmmyyyy);
  if (!nseState.hasLocalProxy) return;
  loadStockDetails(ddmmyyyy);
  loadFoData(ddmmyyyy);
  loadFiiStats(ddmmyyyy);
  loadTrends(ddmmyyyy);
  loadParticipantData(ddmmyyyy);
  renderCashFlows();
}

function fetchIndicesCSV(ddmmyyyy) {
  return fetchNseArchiveCSV(`https://archives.nseindia.com/content/indices/ind_close_all_${ddmmyyyy}.csv`);
}

function fetchWeek52CSV(ddmmyyyy) {
  return fetchNseArchiveCSV(`https://archives.nseindia.com/content/CM_52_wk_High_low_${ddmmyyyy}.csv`);
}

async function syncFromNseArchives(startDateObj) {
  setPageLoading(true);
  try {
    await fetchLatestSession(startDateObj);
  } finally {
    setPageLoading(false);
  }
}

async function fetchLatestSession(startDateObj) {
  const btn = document.getElementById('syncNseBtn');
  const lastWeekday = getLastWeekday(startDateObj);

  if (!nseState.hasLocalProxy) {
    renderDirectArchiveLinks(formatDDMMYYYY(lastWeekday));
    setSyncStatus(
      'warn',
      'Standalone browser mode (CORS restricted). Run "py local_nse_archive_proxy_launcher.py" for automatic sync, OR click the Direct NSE CSV links and drag-and-drop / Load CSV.'
    );
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Syncing...';
  loadCashFlows();
  loadDeals();
  loadIndustries();

  let foundBhav = null;
  let foundDateObj = null;

  for (let offset = 0; offset < 10; offset++) {
    const candidate = new Date(startDateObj);
    candidate.setDate(candidate.getDate() - offset);
    const day = candidate.getDay();
    if (day === 0 || day === 6) continue;

    const ddmmyyyy = formatDDMMYYYY(candidate);
    setSyncStatus('loading', `Fetching NSE Archives via local proxy for ${ddmmyyyy}...`);
    renderDirectArchiveLinks(ddmmyyyy);

    const bhavUrl = `https://archives.nseindia.com/products/content/sec_bhavdata_full_${ddmmyyyy}.csv`;
    const csvText = await fetchNseArchiveCSV(bhavUrl);
    if (csvText) {
      foundBhav = csvText;
      foundDateObj = candidate;
      break;
    }
  }

  if (foundBhav) {
    ingestBhavcopyCSV(foundBhav);
    // Holiday-dated files repeat the previous session, so trust DATE1 over the filename
    const sessionDate = new Date(nseState.sessionDateStr.replace(/-/g, ' '));
    if (!isNaN(sessionDate)) foundDateObj = sessionDate;
    showSession(foundDateObj);

    setSyncStatus('loading', `Loaded ${nseState.bhavcopyRows.length.toLocaleString('en-IN')} securities (${nseState.sessionDateStr}). Fetching Indices & 52W High/Low...`);

    const [idxCsv, wk52Csv] = await Promise.all([
      fetchIndicesCSV(nseState.ddmmyyyy),
      fetchWeek52CSV(nseState.ddmmyyyy)
    ]);

    if (idxCsv) ingestIndicesCSV(idxCsv);
    if (wk52Csv) ingest52WeekCSV(wk52Csv);

    setSyncStatus(
      'ok',
      `Live NSE Archives synced • Session: ${nseState.sessionDateStr} • ${nseState.bhavcopyRows.length.toLocaleString('en-IN')} securities, ${nseState.indicesRows.length} indices`
    );
    renderAllViews();
  } else {
    renderDirectArchiveLinks(formatDDMMYYYY(lastWeekday));
    setSyncStatus(
      'warn',
      'Could not retrieve NSE CSV for recent dates via local proxy. Check your internet connection or load downloaded NSE CSV files directly.'
    );
  }

  btn.disabled = false;
  btn.textContent = 'Fetch NSE Data';
}
