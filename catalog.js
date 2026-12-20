// All pages use the same catalog, including when opened from disk.
(() => {
  const main = document.querySelector('[data-view]');
  if (!main || !window.catalog?.resources?.length || !window.catalog.categories) return;
  const { categories, featured = [] } = window.catalog;
  const resources = window.catalog.resources.map(item => ({
    ...item,
    topics: item.topics ?? [],
    languages: item.languages ?? [],
    format: item.format ?? [],
    instruction: item.instruction ?? [],
    level: item.level || 'Unspecified',
    price: item.price || 'Unverified'
  }));
  const byId = new Map(resources.map(item => [item.id, item]));
  const params = new URLSearchParams(location.search);
  const topic = main.dataset.topic || params.get('topic');
  const current = Object.hasOwn(categories, topic) && categories[topic];
  const view = main.dataset.view;
  const groups = [...new Set(Object.values(categories).map(c => c.group))];
  const inCategory = id => resources.filter(item => item.categories.includes(id));
  const unique = values => [...new Set(values.filter(Boolean))];
  const esc = value => String(value ?? '').replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const link = (url, label) => `<a href="${esc(url)}">${esc(label)}</a>`;
  const entries = Object.entries(categories);
  const option = (value, label = value) => `<option value="${esc(value)}">${esc(label)}</option>`;
  const choices = groups.map(group => `<optgroup label="${esc(group)}">${entries
    .filter(([, c]) => c.group === group).map(([id, c]) => option(id, c.name)).join('')}</optgroup>`).join('');

  if (view === 'submit') {
    const form = main.querySelector('form');
    form.elements.category.insertAdjacentHTML('beforeend', choices);
    form.addEventListener('input', event => {
      const field = event.target;
      field.setCustomValidity(field.required && !field.value.trim() ? 'Please enter a value.' : '');
      if (field.type === 'url' && field.value) {
        try {
          const url = new URL(field.value);
          if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw Error();
        } catch {
          field.setCustomValidity('Enter a full http or https link.');
        }
      }
    });
    return;
  }

  const heading = (label, title, text, symbol = '', extra = '') => `<header class="intro">
    <p class="eyebrow">${esc(label)}</p><h1>${symbol ? icon(symbol) + " " : ""}${esc(title)}</h1><p>${esc(text)}</p>${extra}</header>`;
  const icons = {
    cs: '💻', languages: '⌨️', dsa: '🧩', math: '📐', linux: '🐧', network: '📡',
    web: '🌐', mobile: '📱', backend: '⚙️', game: '🎮', software: '🛠️', writing: '✍️',
    ai: '🧠', science: '📊', data: '🔄', db: '🗃️', cloud: '☁️', system: '🏗️',
    cyber: '🛡️', blockchain: '🔗', fintech: '💳', iot: '📶', robotics: '🤖',
    design: '🎨', graphics: '🖼️', testing: '🧪', git: '🌿', projects: '🚀',
    tools: '🔧', assets: '📦', books: '📚', datasets: '📋', students: '🎓'
  };
  const icon = symbol => `<span class="graphic" aria-hidden="true" data-icon="${symbol}"></span>`;
  function card(item) {
    const details = {
      Prerequisites: item.prerequisites || 'Check provider',
      Tags: [...item.categories.map(id => categories[id].name), ...item.topics, ...item.languages].join(', '),
      Account: item.account, Certificate: item.certificate, 'Certificate cost': item.certificateCost,
      License: item.license, Eligibility: item.eligibility, 'Estimated time': item.duration,
      Instruction: item.instruction.join(', '), 'Practice options': [item.browser && 'Browser', item.project && 'Project'].filter(Boolean).join(', ')
    };
    return `<article class="entry">
      <h3>${icon(icons[item.categories[0]] || '📚')}${esc(item.title)}</h3><p>${esc(item.description)}</p>
      <strong>${esc(item.provider)}</strong>
      <div class="badges"><span data-price="${esc(item.price)}">${esc(item.price)}</span>
        ${[item.level, item.type, ...item.format, item.openSource && 'Open Source'].filter(Boolean)
          .map(value => `<span>${esc(value)}</span>`).join('')}</div>
      ${item.warning || item.eligibility ? `<small class="notice">${esc(item.warning || item.eligibility)}</small>` : ''}
      <details><summary>Requirements and terms</summary><dl>${Object.entries(details)
        .filter(([, value]) => value).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        ${item.terms ? link(item.terms,'Check provider terms') : ''}</details>
      <a class="primary visit" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"
        aria-label="Visit Resource: ${esc(item.title)} (opens in a new tab)">Visit Resource ↗</a></article>`;
  }
  const grid = items => `<div class="cards">${items.filter(Boolean).map(card).join('')}</div>`;
  const summary = `${resources.length} resources · ${entries.length} categories`;
  if (view === 'home') {
    const search = `<form class="universal" action="platforms.html" role="search">
      <input type="search" name="query" aria-label="Search all resources" placeholder="Search by topic, tool or provider">
      <button class="primary">Explore Resources</button>
      <a class="primary" href="categories.html">Browse Categories</a></form>`;
    main.innerHTML = heading(summary, 'Find technology resources',
      'Compare tools, documentation, courses and datasets by price, format and skill level.', '', search) +
      `<div class="wrap"><h2>Category shortcuts</h2><div class="jumps shortcuts">
      ${['cs','web','ai','projects','tools','students'].filter(id => categories[id]).map(id =>
        `<a href="${esc(categories[id].page)}">${icon(icons[id])} ${esc(categories[id].name)}</a>`).join('')}</div>
      <h2>${icon('🎯')} Featured Resources</h2>${grid(featured.map(id => byId.get(id)))}
      <section><h2>Contribute to the directory</h2>
      <p>Know a useful resource or spotted a broken link? Help others find reliable tools and references.</p>
      <div class="jumps">${link('submit.html','Suggest a resource')}${link('contact.html','Report an issue')}</div></section></div>`;
  } else if (view === 'categories' && !topic) {
    main.innerHTML = heading(summary, 'Categories', 'Browse by subject or jump directly to a subtopic.') +
      `<div class="wrap"><div class="jumps">${groups.map((g,i) => link('#group'+i,g)).join('')}</div>
      <h2>Explore subtopics</h2><div class="jumps">${unique(resources.flatMap(r => r.topics))
        .map(t => link('platforms.html?subtopic=' + encodeURIComponent(t), t)).join('')}</div>
      ${groups.map((g,i) => `<section id="group${i}"><h2>${esc(g)}</h2><div class="cards">${entries
        .filter(([,c]) => c.group === g).map(([id,c]) => `<a class="entry" href="${c.page}">
        <h3>${icon(icons[id] || '📚')}${esc(c.name)} →</h3><small>${inCategory(id).length} resources</small><p>${esc(c.description)}</p>
        <small>${esc(unique(inCategory(id).flatMap(r => r.topics)).join(' · '))}</small></a>`).join('')}</div></section>`).join('')}</div>`;
  } else if (topic && !current) {
    main.innerHTML = '<div class="wrap"><h1>Category unavailable</h1><a href="categories.html">Browse categories</a></div>';
  } else {
    directory();
  }

  function directory() {
    const items = current ? inCategory(topic) : resources;
    const fields = {
      topics:'Subtopic', price:'Pricing', type:'Resource type', languages:'Programming language',
      duration:'Estimated time', certificate:'Certificate', account:'Account required',
      format:'Format', instruction:'Instruction language'
    };
    const select = (name, label, options) => `<label>${label}<select name="${name}">
      <option value="">All</option>${options}</select></label>`;
    const options = values => unique(values).sort().map(v => option(v)).join('');
    function valuesFor(item, field) {
      const values = [item[field]].flat().filter(Boolean);
      return values.length ? values : ['languages', 'topics'].includes(field) ? [] : ['Unverified'];
    }
    const title = current ? current.name : 'Platforms';
    document.title = title + ' | Tech Resources Locator';
    main.innerHTML = heading(current ? `${current.group} · ${items.length} resources` : summary, title,
      current ? current.description : 'Search by skill, provider or programming language.', icons[topic]) +
      `<div class="wrap">
      <form id="filters" role="search">
        <label>Search<input type="search" name="query" placeholder="Try Python or SQL"></label>
        ${current ? '' : select('category','Category',choices)}
        ${select('level','Skill level',options(['Beginner','Intermediate','Advanced','Unspecified']))}
        <details><summary>More filters</summary><div class="fields">${Object.entries(fields).map(([k,label]) =>
          select(k,label,options(items.flatMap(r => valuesFor(r,k))))).join('')}
          ${[['project','Project-based'],['browser','Browser practice'],['openSource','Open Source']].map(([k,l]) =>
            `<label><input type="checkbox" name="${k}"> ${l}</label>`).join('')}</div></details>
        <button type="reset">Clear filters</button>
      </form>
      <p role="status" id="count"></p><div id="results"></div>
      <p class="hint">Prices cover linked material. Hosting, exams and hardware may cost extra.
      Confirm eligibility, fees and reuse terms with the provider. Time estimates are approximate.</p></div>`;
    const form = main.querySelector('form');
    form.elements.query.value = params.get('query') || '';
    if (params.has('subtopic')) {
      form.elements.topics.value = params.get('subtopic');
      form.querySelector('details').open = true;
    }
    const searchable = new Map(items.map(r => [r, [r.title,r.description,r.provider,r.type,r.price,r.level,...r.format,...r.languages,...r.topics,
      ...r.categories.map(id => categories[id].name)].join(' ').toLowerCase()]));
    function refresh() {
      const f = Object.fromEntries(new FormData(form));
      const terms = f.query.toLowerCase().trim().split(/\s+/);
      const matches = items.filter(r => {
        if (f.category && !r.categories.includes(f.category)) return false;
        if (f.level && r.level !== 'All levels' && r.level !== 'Beginner to Advanced' && !r.level.includes(f.level)) return false;
        if (['project','browser','openSource'].some(k => f[k] && !r[k])) return false;
        if (!Object.keys(fields).every(k => !f[k] || valuesFor(r,k).includes(f[k]))) return false;
        return terms.every(term => searchable.get(r).includes(term));
      });
      main.querySelector('#count').textContent = matches.length ? matches.length + ' of ' + items.length + ' resources' :
        'No matching resources. Change your search or clear the filters.';
      main.querySelector('#results').innerHTML = grid(matches);
    }
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('input', refresh);
    form.addEventListener('reset', () => {
      params.delete('query');
      params.delete('subtopic');
      if (location.protocol.startsWith('http')) history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
      queueMicrotask(refresh);
    });
    refresh();
  }
})();
