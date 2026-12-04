const list = document.querySelector('#work-list');
const panel = document.querySelector('#filters');
const rows = [...list.querySelectorAll('.work-row')].map((element, index) => ({
  element,
  index,
  type: element.dataset.type,
  year: Number(element.dataset.year),
  date: element.dataset.date ? Number(element.dataset.date.replaceAll('-', '')) : 0,
  tags: element.dataset.tags.split('|'),
  langs: element.dataset.langs.split(' '),
  source: element.dataset.src,
  title: element.querySelector('.row-link').textContent.trim(),
}));
const ui = {
  en: {
    type: 'Type', topic: 'Topic', sort: 'Sort', group: 'Group by type', clear: 'Clear filters',
    sorts: { new: 'Newest first', old: 'Oldest first', az: 'Title A–Z', src: 'Source' },
    types: { Article: 'Articles', Video: 'Videos', Post: 'Posts' },
    tags: { LLMs: 'LLMs', 'AI coding': 'AI coding', Go: 'Go', Frontend: 'Frontend', Backend: 'Backend', Dataflow: 'Dataflow', Startups: 'Startups', Music: 'Music', Career: 'Career' },
    other: n => `Include Russian-only items (${n})`,
    count: (n, total) => `${n} of ${total}`,
    empty: 'Nothing matches. Clear a filter.',
  },
  ru: {
    type: 'Тип', topic: 'Тема', sort: 'Сортировка', group: 'Группировать по типу', clear: 'Сбросить фильтры',
    sorts: { new: 'Сначала новые', old: 'Сначала старые', az: 'По названию', src: 'По источнику' },
    types: { Article: 'Статьи', Video: 'Видео', Post: 'Посты' },
    tags: { LLMs: 'LLM', 'AI coding': 'ИИ-кодинг', Go: 'Go', Frontend: 'Фронтенд', Backend: 'Бэкенд', Dataflow: 'Dataflow', Startups: 'Стартапы', Music: 'Музыка', Career: 'Карьера' },
    other: n => `Включить материалы только на английском (${n})`,
    count: (n, total) => `${n} из ${total}`,
    empty: 'Ничего не нашлось. Сбросьте фильтр.',
  },
};
const dims = {
  type: { values: ['Article', 'Video', 'Post'], get: row => [row.type], param: 'type', label: 'type', names: t => t.types },
  tag: { values: [...new Set(rows.flatMap(row => row.tags))].sort(), get: row => row.tags, param: 'topic', label: 'topic', names: t => t.tags },
};
const state = { type: new Set(), tag: new Set(), sort: 'new', group: false, other: false };
const params = new URL(location.href).searchParams;
for (const [key, dim] of Object.entries(dims)) {
  (params.get(dim.param) || '').split(',').filter(value => dim.values.includes(value)).forEach(value => state[key].add(value));
}
if (['new', 'old', 'az', 'src'].includes(params.get('sort'))) state.sort = params.get('sort');
state.group = params.get('group') === '1';
state.other = params.get('all') === '1';

const text = () => ui[document.documentElement.lang === 'ru' ? 'ru' : 'en'];
const uiLang = () => (document.documentElement.lang === 'ru' ? 'RU' : 'EN');
const inLanguage = row => state.other || row.langs.includes(uiLang());
const matches = (row, skip) => inLanguage(row) && Object.entries(dims).every(([key, dim]) => key === skip || !state[key].size || dim.get(row).some(value => state[key].has(value)));
const make = (tag, props = {}, ...children) => { const element = Object.assign(document.createElement(tag), props); element.append(...children); return element; };

function saveState() {
  const url = new URL(location.href);
  for (const dim of Object.values(dims)) url.searchParams.delete(dim.param);
  for (const [key, dim] of Object.entries(dims)) if (state[key].size) url.searchParams.set(dim.param, [...state[key]].join(','));
  if (state.sort !== 'new') url.searchParams.set('sort', state.sort); else url.searchParams.delete('sort');
  if (state.group) url.searchParams.set('group', '1'); else url.searchParams.delete('group');
  if (state.other) url.searchParams.set('all', '1'); else url.searchParams.delete('all');
  history.replaceState(null, '', url);
}

function buildPanel() {
  const t = text();
  panel.replaceChildren();
  for (const [key, dim] of Object.entries(dims)) {
    const group = make('div', { className: 'filter-group', role: 'group' });
    group.setAttribute('aria-label', t[dim.label]);
    group.append(make('span', { className: 'filter-label', textContent: t[dim.label] }));
    for (const value of dim.values) {
      const count = rows.filter(row => matches(row, key) && dim.get(row).includes(value)).length;
      const chip = make('button', { type: 'button', className: 'chip' }, dim.names(t)[value], make('small', { textContent: String(count) }));
      chip.setAttribute('aria-pressed', String(state[key].has(value)));
      chip.addEventListener('click', () => { state[key].has(value) ? state[key].delete(value) : state[key].add(value); render(); });
      group.append(chip);
    }
    panel.append(group);
  }
  const select = make('select', { id: 'sort' });
  for (const [value, label] of Object.entries(t.sorts)) select.append(make('option', { value, textContent: label, selected: value === state.sort }));
  select.addEventListener('change', () => { state.sort = select.value; render(); });
  const sortLabel = make('label', {}, t.sort, select);
  const box = make('input', { type: 'checkbox', checked: state.group });
  box.addEventListener('change', () => { state.group = box.checked; render(); });
  const groupLabel = make('label', {}, box, t.group);
  const others = rows.filter(row => !row.langs.includes(uiLang())).length;
  const otherBox = make('input', { type: 'checkbox', checked: state.other });
  otherBox.addEventListener('change', () => { state.other = otherBox.checked; render(); });
  const otherLabel = make('label', {}, otherBox, t.other(others));
  const count = make('span', { id: 'result-count' });
  count.setAttribute('aria-live', 'polite');
  const clear = make('button', { type: 'button', className: 'link-button', textContent: t.clear, disabled: !Object.keys(dims).some(key => state[key].size) });
  clear.addEventListener('click', () => { Object.keys(dims).forEach(key => state[key].clear()); render(); });
  panel.append(make('div', { className: 'filter-bar' }, sortLabel, groupLabel, otherLabel, make('span', { className: 'filter-end' }, count, clear)));
  panel.hidden = false;
}

function render() {
  const t = text();
  const lang = document.documentElement.lang;
  const shown = rows.filter(row => matches(row));
  const key = row => row.year * 10000 + (row.date ? row.date % 10000 : 0);
  shown.sort((a, b) => ({
    new: () => key(b) - key(a) || a.index - b.index,
    old: () => key(a) - key(b) || a.index - b.index,
    az: () => a.element.querySelector('.row-link').textContent.localeCompare(b.element.querySelector('.row-link').textContent, lang),
    src: () => a.source.localeCompare(b.source, lang) || key(b) - key(a) || a.index - b.index,
  })[state.sort]());
  buildPanel();
  panel.querySelector('#result-count').textContent = t.count(shown.length, rows.filter(inLanguage).length);
  list.classList.toggle('is-grouped', state.group);
  const children = [];
  if (!shown.length) children.push(make('p', { className: 'empty', textContent: t.empty }));
  else if (state.group) {
    for (const type of dims.type.values) {
      const part = shown.filter(row => row.type === type);
      if (part.length) children.push(make('h2', { className: 'list-heading', textContent: t.types[type] }), ...part.map(row => row.element));
    }
  } else children.push(...shown.map(row => row.element));
  list.replaceChildren(...children);
  saveState();
}

list.addEventListener('click', event => {
  const tag = event.target.closest('.row-tag');
  if (!tag) return;
  state.tag.has(tag.dataset.tag) ? state.tag.delete(tag.dataset.tag) : state.tag.add(tag.dataset.tag);
  render();
});
new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
render();
