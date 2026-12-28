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
    Motion.revealNow(section);
    document.getElementById('stockDrawerBody').append(section.firstElementChild);
    drawer.showModal();
    drawer.scrollTop = 0;
    Motion.openDrawer(drawer);
  }
  // Rendered after opening, because the charts cannot be sized while hidden
  renderSecurityDeepDive(symbol);
  redrawSecurityCharts();
}

function bindStockDrawer() {
  const drawer = document.getElementById('stockDrawer');
  document.getElementById('stockDrawerClose').addEventListener('click', () => Motion.closeDrawer(drawer));
  // Only a backdrop click targets the dialog itself
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) Motion.closeDrawer(drawer);
  });
  // Escape would otherwise close the dialog before it can slide out
  drawer.addEventListener('cancel', (e) => {
    if (e.target !== drawer) return;
    e.preventDefault();
    Motion.closeDrawer(drawer);
  });
  drawer.addEventListener('close', () => {
    Motion.resetDrawer(drawer);
    const section = document.getElementById('security-terminal');
    section.append(document.getElementById('stockDrawerBody').firstElementChild);
    section.style.minHeight = '';
    redrawSecurityCharts();
  });
}
