// -----------------------------------------------------------------------
// DATE & NUMBER HELPERS
// -----------------------------------------------------------------------
function formatDDMMYYYY(dateObj) {
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const yyyy = dateObj.getFullYear();
  return `${dd}${mm}${yyyy}`;
}

function formatInputDate(dateObj) {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getLastWeekday(dateObj) {
  const d = new Date(dateObj);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() - 1);
  }
  return d;
}

// CSV text can come from a user-loaded file, so it is escaped before going into HTML
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// The 52W file stops at the previous session, so the viewed session's range is folded in
function week52Range(row) {
  const wk52 = nseState.week52Map.get(row.symbol);
  if (!wk52) return null;
  const newHigh = row.high > wk52.high;
  const newLow = row.low < wk52.low;
  return {
    high: Math.max(wk52.high, row.high || wk52.high),
    low: Math.min(wk52.low, row.low || wk52.low),
    highDate: newHigh ? row.date : wk52.highDate,
    lowDate: newLow ? row.date : wk52.lowDate,
    newHigh,
    newLow
  };
}

function parseNum(val) {
  if (val === undefined || val === null) return NaN;
  const cleaned = String(val).replace(/,/g, '').replace(/%/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned === 'NA') return NaN;
  return parseFloat(cleaned);
}

function fmtPrice(v) {
  return isNaN(v) ? '—' : `₹${v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtNum(v, decimals = 2) {
  return isNaN(v) ? '—' : v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
