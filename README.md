# KASTBHANJAN CAPITAL | Live NSE Archives Equity Terminal

An equity terminal that loads end-of-day (EOD) market data from the official NSE India archives and renders market breadth, indices, a per-security deep dive, and a bhavcopy screener. It runs entirely on your machine with a small Python proxy that avoids browser CORS restrictions.

## Contents

| File | Purpose |
|---|---|
| `index.html` | Terminal page shell. Lists the sections and scripts to load. |
| `partials/` | HTML for each page section (header, sidebar, sync panel, indices, security, screener, FII/DII, deals, F&O, footer). |
| `assets/css/` | Theme colors, component styles, and layout modes. |
| `assets/js/` | Tailwind config, state, helpers, CSV parsing, data sync, and startup. `ui/` holds one renderer per area. |
| `pages/glossary.html` | English and Gujarati stock market glossary. Its terms are in `assets/js/glossary-data.js`. |
| `pages/nse_report_viewer.html` | Paginated, searchable view of a single NSE report. |
| `local_nse_archive_proxy_launcher.py` | Zero-dependency Python HTTP server. Serves the pages and proxies allow-listed NSE CSV files. |
| `backend/fo_bhavcopy.py` | Downloads, unzips, and summarizes the F&O bhavcopy for the server. |
| `backend/nse_history.py` | Builds multi-session price, delivery, and FII/DII history, cached in `.cache/`. |
| `backend/fii_stats.py` | Reads the FII derivatives statistics workbook. |
| `requirements.txt` | Lists `xlrd`, needed only for FII derivatives statistics. |

The scripts are plain (non-module) scripts that share one global scope, so keep the order listed in `index.html`.

## How It Works

```mermaid
flowchart LR
    B[Browser: index.html / report viewer] -- "GET /api/nse?url=..." --> P[Python proxy, port 10000]
    P -- "HTTPS, allow-listed CSV only" --> N[archives.nseindia.com / nsearchives.nseindia.com]
    N -- CSV --> P
    P -- CSV --> B
```

1. On load, the page checks `/api/health`. If the proxy responds, it runs in **Local Proxy** mode. Otherwise it runs in **Standalone** mode.
2. In Local Proxy mode, the page requests the bhavcopy for today's date. If that date is a weekend or has no file (holiday), it steps back up to 10 days, skipping weekends.
3. Once a bhavcopy is found, the page also fetches the indices file (`ind_close_all_DDMMYYYY.csv`) and the 52-week high/low file (`CM_52_wk_High_low_DDMMYYYY.csv`).
4. The session date is taken from the bhavcopy's `DATE1` column, not the filename, because holiday files repeat the previous session.
5. The **Bhavcopy**, **Indices**, and **52W High/Low** buttons open the report viewer in a new tab.
6. In Standalone mode (served without the proxy), those buttons download the CSV files instead. Drag and drop them onto the page, or use **Load CSV**.

## Features

- **Market breadth:** includes advances and declines, computed from the bhavcopy.
- **Live ticker:** scrolling strip of indices and top securities.
- **Indices table:** every index from the indices file, with search, sorting, and pages of 25.
- **Sector heatmap:** daily change for 25 sector and industry indices, listed by name in `assets/js/ui/sectors.js`.
- **Index valuation:** sectors or all indices ranked by P/E, P/B, dividend yield, or daily change.
- **Security view:** search an NSE symbol to see its session OHLC and a candle chart with VWAP, plus company name, P/E, price band, volatility, F&O ban status, and surveillance flags.
- **Screener presets:** Turnover, Gainers, Losers, High Delivery, Closed Above VWAP, REIT/InvIT, and Near 52W High / Low (within 5%, at least ₹1 Cr turnover). Sort by any column; results are split into pages of 25, 50, or 100 rows.
- **FII & DII flows:** cash market buy, sell and net for the latest published session (all exchanges or NSE only), plus futures and options positions and volume by participant for the selected date.
- **Bulk & block deals:** latest session only, with type and buy/sell filters, search, sorting, and pagination.
- **Futures & options:** option chain with PCR, max pain, and highest open-interest strikes, plus an OI build-up table for all F&O underlyings.
- **Trend charts:** closing price and delivery % for the selected stock, and FII/DII net futures positions, over 10, 20, or 30 sessions. Prices are not adjusted for corporate actions.
- **Index members filter:** limits the screener to the current members of a broad or sector index.
- **Short selling:** shares sold short per stock, shown with its trade date.
- **FII derivatives statistics:** buy, sell, and open interest by product.
- **Delivery & volume spikes:** screener tab for EQ stocks (at least ₹1 Cr turnover) with volume at least 2× the previous 20-session average, delivery % at least 20 points above it, or both.
- **Stock drawer:** clicking a screener row opens the security view in a panel on the right.
- **Sectors:** screener column and filter, plus a sector summary (stocks, advances, declines, average change, turnover). Based on NSE's Total Market list; other securities are unclassified.
- **Sector heatmap:** click a sector to list its index members' prices below the map. Sectors and their member lists are defined in `assets/js/ui/sectors.js`.
- **Glossary:** searchable A–Z list of the terms used in the terminal, in English and Gujarati. Open it from the sidebar, or use **Terms explained** under a section heading.
- **Report viewer:** sorting by any column, pagination (25 to 250 rows), search across all columns, and a link to the original CSV.
- **Layout and theme:** A collapsible sidebar (a slide-out drawer on small screens) with a dark and light theme toggle. Both choices are saved in `localStorage`.

## Requirements

- Python 3.8 or newer. Run `py -m pip install -r requirements.txt` to enable FII derivatives statistics; everything else uses the standard library.
- A modern browser (Chrome, Edge, or Firefox).
- Internet access to `cdn.tailwindcss.com` and `fonts.googleapis.com` for styling, `cdn.jsdelivr.net` for GSAP animations (the terminal works without them), and to the NSE archive hosts for data.

## How to Run

1. Keep the files and folders together. The Python script serves them from its own directory.
2. Open a terminal in that folder.
3. Start the proxy:

   ```powershell
   py local_nse_archive_proxy_launcher.py
   ```

   On macOS or Linux, use `python3` instead of `py`.

4. Open `http://localhost:10000/` in your browser.
5. Press `Ctrl+C` in the terminal to stop the server.

To use another port, set the `PORT` environment variable before starting:

```powershell
$env:PORT=8080; py local_nse_archive_proxy_launcher.py
```

### Deploying on Render

The repo includes a `render.yaml` Blueprint (Python web service, health check on `/api/health`, Python 3.12.8).

1. Push the repo to GitHub or GitLab.
2. In Render, choose **New > Blueprint** and select the repo. Render reads `render.yaml`.
3. Deploy. The service runs `pip install -r requirements.txt` and then `python local_nse_archive_proxy_launcher.py`. Render supplies `PORT`, and `RENDER=true` makes the server bind to `0.0.0.0`.

Notes for the hosted version:

- The free plan has an ephemeral disk. The `.cache/` folder and `data/fiidii_history.json` reset on every restart or redeploy. Use a paid plan with a persistent disk to keep FII/DII history.
- The free plan sleeps after inactivity, so the first load can take a minute.
- NSE may block requests from cloud IP ranges. If data does not load, the page falls back to Standalone mode.

### Opening the page without the proxy

`index.html` cannot be opened directly from disk, because browsers block it from loading the files in `partials/`. Always start the server first.

## Proxy Endpoints

| Route | Description |
|---|---|
| `/` | Redirects to `index.html`. |
| `/api/health` | Returns `{"ok":true}`. Used by the page for proxy detection. |
| `/api/nse?url=<csv-url>` | Fetches an NSE CSV. Only HTTPS `.csv` URLs on `archives.nseindia.com` or `nsearchives.nseindia.com` are accepted. Returns 400 for anything else. |
| `/api/fo/overview?date=DDMMYYYY` | Futures open-interest summary per underlying, from the zipped F&O bhavcopy. |
| `/api/fo/chain?date=DDMMYYYY&symbol=&expiry=` | Option chain for one underlying and expiry. |
| `/api/history/stock?symbol=&date=DDMMYYYY&sessions=10\|20\|30` | Close and delivery % per session for one symbol. |
| `/api/history/participants?date=DDMMYYYY&sessions=10\|20\|30` | FII/DII net futures contracts per session. |
| `/api/fii-stats?date=DDMMYYYY` | FII derivatives statistics from the `.xls` report. |
| `/api/history/averages?date=DDMMYYYY&sessions=10\|20\|30` | Average volume and delivery % per symbol over the sessions before the date. |
| `/api/fiidii?scope=all\|nse` | Returns FII/DII cash market JSON from `www.nseindia.com` (`fiidiiTradeReact` or `fiidiiTradeNse`). NSE offers only the latest session, and these responses are not cached. |

Only `index.html`, `pages/nse_report_viewer.html`, `pages/glossary.html`, `assets/`, and `partials/` are served as static files.

## Security and Behavior Notes

- The server listens on `127.0.0.1` only. To host it for other machines, set the `HOST` environment variable to `0.0.0.0`.
- The allow-list blocks any other host, scheme, or non-CSV path.
- If one NSE mirror fails, the proxy retries the alternate mirror.
- Responses that are HTML instead of CSV are rejected with HTTP 404, even when NSE returns HTTP 200.
- Successful responses for dated CSV files are cached in memory for the life of the process. Undated files such as `bulk.csv` are never cached.
- Data is for reference only and is not investment advice. Figures come from NSE EOD files and may be revised.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Could not load the page sections" or a blank page | Start the server and open `http://localhost:10000/`, not the file on disk. |
| Status says "Standalone browser mode" | The page cannot reach `/api/health`. Serve it with `local_nse_archive_proxy_launcher.py` and reload. |
| "Could not retrieve NSE CSV for recent dates via local proxy" | NSE may be unreachable or the files for recent dates are not yet published. Check your connection, or load CSVs manually. |
| `python` is not recognized | Use `py` on Windows, or install Python from python.org. |
| Port already in use | Set the `PORT` environment variable to a free port. |

## Loading CSV Files

Loading a Bhavcopy moves the date-based panels to its session. FII/DII cash figures and bulk/block deals always show the latest session.
