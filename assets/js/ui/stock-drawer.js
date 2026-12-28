// -----------------------------------------------------------------------
// STOCK DRAWER: SHOWS THE SECURITY DEEP-DIVE BESIDE THE SCREENER
// -----------------------------------------------------------------------
function redrawSecurityCharts() {
  requestAnimationFrame(() => {
    drawSessionCandleChart();
    drawTrendCharts();
  });
}

function openStockDrawer(symbol) {
  const drawer = document.getElementById('stockDrawer');
  if (!drawer.open) {
    const section = document.getElementById('security-terminal');
    // Holds the section's height so the page does not jump while its content is away
    section.style.minHeight = `${section.offsetHeight}px`;
    document.getElementById('stockDrawerBody').append(section.firstElementChild);
    drawer.showModal();
    drawer.scrollTop = 0;
  }
  // Rendered after opening, because the charts cannot be sized while hidden
  renderSecurityDeepDive(symbol);
  redrawSecurityCharts();
}

function bindStockDrawer() {
  const drawer = document.getElementById('stockDrawer');
  document.getElementById('stockDrawerClose').addEventListener('click', () => drawer.close());
  // Only a backdrop click targets the dialog itself
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) drawer.close();
  });
  drawer.addEventListener('close', () => {
    const section = document.getElementById('security-terminal');
    section.append(document.getElementById('stockDrawerBody').firstElementChild);
    section.style.minHeight = '';
    redrawSecurityCharts();
  });
}
