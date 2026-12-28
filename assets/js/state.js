// -----------------------------------------------------------------------
// GLOBAL STATE FOR REAL NSE ARCHIVE DATASETS
// -----------------------------------------------------------------------
const nseState = {
  hasLocalProxy: false,
  sessionDateStr: '',      // e.g., "24-Dec-2026"
  ddmmyyyy: '',            // e.g., "24122026"
  bhavcopyRows: [],        // Parsed sec_bhavdata_full rows
  bhavcopyMap: new Map(),  // SYMBOL -> best row (prefers EQ, then RR/IV)
  indicesRows: [],         // Parsed ind_close_all rows
  week52Map: new Map(),    // SYMBOL -> { high, highDate, low, lowDate }
  activeSymbol: 'CAMS',
  activePreset: 'turnover',
  screenerSearch: '',
  screenerIndex: '',       // index member list file name; empty means all securities
  screenerSector: '',      // industry name, 'none' for unclassified; empty means all
  screenerSort: null,      // { key, dir }; null means the preset's own order
  screenerPage: 1,
  screenerPageSize: 10,
  indexSearch: '',
  indexSort: null,         // { key, dir }; null keeps the file's order
  indexPage: 1,
  indexPageSize: 10
};
