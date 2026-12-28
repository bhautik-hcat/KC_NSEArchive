// -----------------------------------------------------------------------
// THEME & LAYOUT ENGINE (DARK/LIGHT + COLLAPSIBLE SIDEBAR)
// -----------------------------------------------------------------------
function getThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  const token = name => styles.getPropertyValue(name).trim();
  return {
    isDark: document.documentElement.classList.contains('dark'),
    grid: token('--border-hairline'),
    text: token('--text-secondary'),
    muted: token('--text-muted'),
    gold: token('--gold-400'),
    bull: token('--emerald-accent'),
    bear: token('--crimson-accent')
  };
}

function applyTheme(mode) {
  const isDark = mode === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  try { localStorage.setItem('kc_theme', mode); } catch (e) {}

  document.getElementById('iconSun').classList.toggle('hidden', !isDark);
  document.getElementById('iconMoon').classList.toggle('hidden', isDark);
  document.getElementById('themeToggleLabel').textContent = isDark ? 'Light' : 'Dark';

  requestAnimationFrame(() => {
    drawIndicesBarChart();
    drawSessionCandleChart();
    drawTrendCharts();
  });
}

const desktopQuery = window.matchMedia('(min-width: 1024px)');

function syncSidebarButton() {
  const expanded = desktopQuery.matches
    ? !document.body.classList.contains('sidebar-collapsed')
    : document.body.classList.contains('sidebar-open');
  document.getElementById('sidebarToggleBtn').setAttribute('aria-expanded', String(expanded));
}

function setSidebarCollapsed(collapsed) {
  document.body.classList.toggle('sidebar-collapsed', collapsed);
  try { localStorage.setItem('kc_sidebar', collapsed ? 'collapsed' : 'expanded'); } catch (e) {}
  syncSidebarButton();
  // Charts size themselves from their container, which just changed width
  window.dispatchEvent(new Event('resize'));
}

function setSidebarOpen(open) {
  document.body.classList.toggle('sidebar-open', open);
  syncSidebarButton();
}

function toggleSidebar() {
  if (desktopQuery.matches) {
    setSidebarCollapsed(!document.body.classList.contains('sidebar-collapsed'));
  } else {
    setSidebarOpen(!document.body.classList.contains('sidebar-open'));
  }
}

function initSidebarScrollSpy() {
  const spyLinks = document.querySelectorAll('.spy-link');
  const ids = ['nse-indices', 'security-terminal', 'bhavcopy-screener', 'fii-dii', 'deals', 'fo'];
  if (typeof IntersectionObserver === 'undefined') return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        spyLinks.forEach(link => {
          const active = link.dataset.spy === entry.target.id;
          link.classList.toggle('border-l-gold-400', active);
          link.classList.toggle('text-gold-400', active);
          link.classList.toggle('bg-canvas', active);
          link.classList.toggle('border-transparent', !active);
          link.classList.toggle('text-ivory/65', !active);
        });
      }
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
}
