// -----------------------------------------------------------------------
// SHARED CSV FILE INGESTION (FOR BUTTON UPLOAD & DRAG-AND-DROP)
// -----------------------------------------------------------------------
async function processUploadedFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;

  let loadedTypes = [];
  for (const file of files) {
    const text = await file.text();
    const upper = text.slice(0, 600).toUpperCase();
    if (upper.includes('TTL_TRD_QNTY') || upper.includes('DELIV_PER')) {
      ingestBhavcopyCSV(text);
      loadedTypes.push('Bhavcopy');
    } else if (upper.includes('INDEX NAME') && upper.includes('CLOSING INDEX VALUE')) {
      ingestIndicesCSV(text);
      loadedTypes.push('Indices');
    } else if (upper.includes('52_WEEK_HIGH')) {
      ingest52WeekCSV(text);
      loadedTypes.push('52W High/Low');
    }
  }

  if (loadedTypes.length) {
    setSyncStatus('ok', `Loaded official NSE CSV (${loadedTypes.join(', ')}) • Session: ${nseState.sessionDateStr || 'Uploaded File'}`);
    renderAllViews();
    if (loadedTypes.includes('Bhavcopy')) await followUploadedSession(loadedTypes);
  } else {
    setSyncStatus('warn', 'Unrecognized CSV format. Please drop sec_bhavdata_full, ind_close_all, or CM_52_wk_High_low CSV from archives.nseindia.com.');
  }
}

// Moves the other panels to the uploaded Bhavcopy's session
async function followUploadedSession(uploadedTypes) {
  const sessionDate = new Date(nseState.sessionDateStr.replace(/-/g, ' '));
  if (isNaN(sessionDate) || formatDDMMYYYY(sessionDate) === nseState.ddmmyyyy) return;
  showSession(sessionDate);
  if (!nseState.hasLocalProxy) return;

  const { ddmmyyyy } = nseState;
  const needIndices = !uploadedTypes.includes('Indices');
  const needWeek52 = !uploadedTypes.includes('52W High/Low');
  const [idxCsv, wk52Csv] = await Promise.all([
    needIndices ? fetchIndicesCSV(ddmmyyyy) : null,
    needWeek52 ? fetchWeek52CSV(ddmmyyyy) : null
  ]);
  if (nseState.ddmmyyyy !== ddmmyyyy) return;
  if (idxCsv) ingestIndicesCSV(idxCsv);
  if (wk52Csv) ingest52WeekCSV(wk52Csv);
  renderAllViews();

  const missing = [needIndices && !idxCsv && 'Indices', needWeek52 && !wk52Csv && '52W High/Low'].filter(Boolean);
  if (missing.length) {
    setSyncStatus('warn', `Loaded ${nseState.sessionDateStr} Bhavcopy. ${missing.join(' and ')} could not be fetched and may show an earlier session.`);
  }
}
