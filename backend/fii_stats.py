"""FII derivatives statistics, which NSE publishes only as a legacy .xls workbook."""

import urllib.request

URL = "https://nsearchives.nseindia.com/content/fo/fii_stats_{:%d-%b-%Y}.xls"
MAX_BYTES = 2 * 1024 * 1024
FIELDS = ("buyContracts", "buyValue", "sellContracts", "sellValue", "oiContracts", "oiValue")


def load(day, headers):
    import xlrd  # Imported here so the rest of the app runs without the package

    request = urllib.request.Request(
        URL.format(day), headers={**headers, "Accept-Encoding": "identity"}
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        raw = response.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("The workbook is larger than expected.")

    sheet = xlrd.open_workbook(file_contents=raw).sheet_by_index(0)
    rows = []
    for index in range(sheet.nrows):
        product, *cells = (str(value).strip() for value in sheet.row_values(index))
        try:
            numbers = [float(cell) for cell in cells[: len(FIELDS)]]
        except ValueError:
            continue
        if product and len(numbers) == len(FIELDS):
            rows.append({"product": product, **dict(zip(FIELDS, numbers))})
    if not rows:
        raise ValueError("The workbook layout was not recognised.")
    return rows
