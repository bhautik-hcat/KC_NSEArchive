// -----------------------------------------------------------------------
// GLOSSARY PAGE: SEARCH, FILTERS, A-Z INDEX, LANGUAGE AND DEEP LINKS
// -----------------------------------------------------------------------
const CATEGORY_LABELS = { term: 'Market term', action: 'Verb / action', abbreviation: 'Abbreviation' };
const LANGUAGES = ['both', 'en', 'gu'];

const view = { query: '', category: '', section: '', letter: '' };
const $ = id => document.getElementById(id);

// Hyphens and underscores count as spaces, so "put call" finds "Put-Call" and "avg price" finds AVG_PRICE
function normalize(text) {
  return text.normalize('NFC').toLowerCase().replace(/[-_\s]+/g, ' ').trim();
}

function letterOf(entry) {
  const first = entry.term[0].toUpperCase();
  return first >= 'A' && first <= 'Z' ? first : '#';
}

const entries = [...GLOSSARY_TERMS]
  .sort((a, b) => a.term.localeCompare(b.term))
  .map(entry => ({
    ...entry,
    names: [entry.term, entry.gu, entry.fullForm, ...(entry.aliases || [])].filter(Boolean).map(normalize),
    text: normalize([entry.definition, entry.example, entry.usage].filter(Boolean).map(t => `${t.en} ${t.gu}`).join(' '))
  }));
const entriesById = new Map(entries.map(e => [e.id, e]));

// Lower is a better match; -1 means no match
function searchRank(entry, query) {
  if (entry.names.includes(query)) return 0;
  if (entry.names.some(name => name.startsWith(query))) return 1;
  if (entry.names.some(name => name.includes(query))) return 2;
  return entry.text.includes(query) ? 3 : -1;
}

// Everything except the letter filter, so the A-Z bar knows which letters have results
function matchingEntries() {
  const query = normalize(view.query);
  return entries
    .filter(e => (!view.category || e.category === view.category) && (!view.section || e.sections.includes(view.section)))
    .map(entry => ({ entry, rank: query ? searchRank(entry, query) : 0 }))
    .filter(match => match.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map(match => match.entry);
}

function make(tag, text = '', className = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function inLanguage(tag, lang, text) {
  const el = make(tag, text);
  el.lang = lang;
  return el;
}

function bilingual(label, value) {
  return [make('span', label, 'label'), inLanguage('p', 'en', value.en), inLanguage('p', 'gu', value.gu)];
}

function linkRow(label, links) {
  const row = make('div', '', 'links');
  row.append(...links.map(([text, href]) => {
    const link = make('a', text);
    link.href = href;
    return link;
  }));
  return [make('span', label, 'label'), row];
}

function termCard(entry) {
  const card = make('article');
  card.id = entry.id;
  card.tabIndex = -1;

  const tags = make('span', '', 'tags');
  tags.append(make('span', CATEGORY_LABELS[entry.category], 'tag'));
  if (!entry.usage) tags.append(make('span', 'General term', 'tag'));

  const title = make('div', '', 'title');
  title.append(make('h2', entry.term), inLanguage('span', 'gu', entry.gu), tags);
  card.append(title);

  if (entry.fullForm) card.append(make('p', entry.fullForm, 'full-form'));
  card.append(...bilingual('Meaning', entry.definition), ...bilingual('Example', entry.example));
  if (entry.usage) card.append(...bilingual('In this terminal', entry.usage));
  if (entry.aliases) card.append(make('span', 'Also written as', 'label'), make('p', entry.aliases.join(', '), 'aliases'));
  if (entry.sections.length) {
    card.append(...linkRow('Used in', entry.sections.map(id => [GLOSSARY_SECTIONS[id], `../index.html#${id}`])));
  }
  card.append(...linkRow('Related', entry.related.map(id => [entriesById.get(id).term, `#${id}`])));
  return card;
}

function renderLetters(matches) {
  const available = new Set(matches.map(letterOf));
  const letters = ['', '#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  $('letterBar').replaceChildren(...letters.map(letter => {
    const button = make('button', letter || 'All');
    button.type = 'button';
    button.disabled = letter !== '' && !available.has(letter);
    button.setAttribute('aria-pressed', String(view.letter === letter));
    button.addEventListener('click', () => {
      view.letter = letter;
      render();
      $('letterBar').querySelector('[aria-pressed="true"]').focus();
    });
    return button;
  }));
}

function render() {
  const matches = matchingEntries();
  if (view.letter && !matches.some(e => letterOf(e) === view.letter)) view.letter = '';
  const shown = view.letter ? matches.filter(e => letterOf(e) === view.letter) : matches;

  renderLetters(matches);
  $('resultCount').textContent = shown.length
    ? `${shown.length} of ${entries.length} terms`
    : 'No matching terms. Try a shorter word or clear the filters.';
  $('termList').replaceChildren(...shown.map(termCard));
}

function clearFilters() {
  Object.assign(view, { query: '', category: '', section: '', letter: '' });
  $('searchInput').value = $('categorySelect').value = $('sectionSelect').value = '';
  render();
}

// Scrolls to the term named in the address, clearing filters that would hide it
function revealHashTerm() {
  const id = location.hash.slice(1);
  if (!entriesById.has(id)) return;
  if (!$(id)) clearFilters();
  document.querySelector('article.highlight')?.classList.remove('highlight');
  const card = $(id);
  card.classList.add('highlight');
  card.scrollIntoView();
  card.focus({ preventScroll: true });
}

function setLanguage(lang) {
  document.body.dataset.lang = lang;
  document.querySelectorAll('[data-set-lang]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.setLang === lang)));
  try { localStorage.setItem('kc_glossary_lang', lang); } catch (e) {}
}

function startGlossary() {
  let theme = 'dark';
  let lang = 'both';
  try {
    theme = localStorage.getItem('kc_theme') || theme;
    lang = localStorage.getItem('kc_glossary_lang') || lang;
  } catch (e) {}
  document.documentElement.classList.toggle('dark', theme === 'dark');
  setLanguage(LANGUAGES.includes(lang) ? lang : 'both');

  $('sectionSelect').append(...Object.entries(GLOSSARY_SECTIONS).map(([id, label]) => new Option(label, id)));

  const params = new URLSearchParams(location.search);
  view.query = params.get('q') || '';
  const section = params.get('section') || '';
  view.section = Object.hasOwn(GLOSSARY_SECTIONS, section) ? section : '';
  $('searchInput').value = view.query;
  $('sectionSelect').value = view.section;

  $('searchInput').addEventListener('input', e => {
    view.query = e.target.value;
    view.letter = '';
    render();
  });
  $('categorySelect').addEventListener('change', e => {
    view.category = e.target.value;
    render();
  });
  $('sectionSelect').addEventListener('change', e => {
    view.section = e.target.value;
    render();
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => btn.addEventListener('click', () => setLanguage(btn.dataset.setLang)));
  // A second click on the current term fires no hashchange
  $('termList').addEventListener('click', e => {
    if (e.target.closest('a')?.getAttribute('href') === location.hash) revealHashTerm();
  });
  window.addEventListener('hashchange', revealHashTerm);

  render();
  revealHashTerm();
}

startGlossary();
