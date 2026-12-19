// All pages use the same catalog, including when opened from disk.
(() => {
  const main = document.querySelector('[data-view]');
  if (!main || !window.catalog?.resources?.length) return;
  const { categories, resources, featured } = window.catalog;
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

  const storageKey = 'trl.learning.v1';
  const state = { saved: [], done: [], recent: [], projects: [] };
  let persistent = true;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    for (const key in state) {
      if (Array.isArray(stored?.[key])) state[key] = unique(stored[key]).filter(id =>
        key === 'projects' ? Object.hasOwn(categories, id) : byId.has(id));
    }
  } catch { persistent = false; }

  const heading = (label, title, text) => `<header class="intro">
    <p class="eyebrow">${esc(label)}</p><h1>${esc(title)}</h1><p>${esc(text)}</p></header>`;
  const action = (item, key, label, active) => `<button type="button" data-action="${key}"
    data-id="${item.id}" aria-pressed="${state[key].includes(item.id)}">${state[key].includes(item.id) ? active : label}</button>`;
  const visit = (item, label) => `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"
    data-visit="${item.id}">${esc(label)} ↗</a>`;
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
      Provider: item.provider, Format: item.format.join(' · '), Prerequisites: item.prerequisites || 'Check provider',
      Tags: [...item.categories.map(id => categories[id].name), ...item.topics, ...item.languages].join(', '),
      Account: item.account, Certificate: item.certificate, 'Certificate cost': item.certificateCost,
      License: item.license, Eligibility: item.eligibility, 'Estimated time': item.duration,
      Instruction: item.instruction.join(', '), 'Practice options': [item.browser && 'Browser', item.project && 'Project'].filter(Boolean).join(', ')
    };
    return `<article class="entry">
      <div class="badges"><span data-price="${item.price}">${esc(item.price)}</span>
      ${item.openSource ? '<span>Open Source</span>' : ''}<span>${esc(item.type)}</span><span>${esc(item.level)}</span></div>
      <h3>${icon(icons[item.categories[0]] || '📚')}${esc(item.title)}</h3><p>${esc(item.description)}</p>
      <small>${esc(item.provider)} · ${esc(item.format.join(' + '))}</small>
      ${item.warning || item.eligibility ? `<small class="notice">${esc(item.warning || item.eligibility)}</small>` : ''}
      <details><summary>Requirements and terms</summary><dl>${Object.entries(details)
        .filter(([, value]) => value).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        ${item.terms ? link(item.terms,'Check provider terms') : ''}</details>
      <div class="actions">${visit(item, 'Explore')}${action(item, 'saved', '☆ Save', '★ Saved')}
      ${action(item, 'done', 'Mark complete', '✓ Complete')}</div></article>`;
  }
  const grid = items => `<div class="cards">${items.filter(Boolean).map(card).join('')}</div>`;
  const progress = id => {
    const items = inCategory(id);
    const done = items.filter(r => state.done.includes(r.id)).length;
    const percent = Math.round(done * 100 / (items.length || 1));
    return `<small>${done} of ${items.length} resources complete · ${percent}%</small>
      <progress aria-label="${esc(categories[id].name)} completion" max="${items.length || 1}" value="${done}"></progress>`;
  };
  function roadmap(c) {
    const size = c.stages ? 2 : 1;
    const rows = [];
    for (let i = 0; i < c.steps.length; i += size) {
      const stage = c.stages?.[i / size];
      rows.push(`<li>${stage ? `<strong>${esc(stage)}</strong>` : ''}${c.steps.slice(i, i + size).map(id => {
        const item = byId.get(id);
        return item ? `<div>${visit(item, item.title)} ${action(item, 'done', 'Mark complete', '✓ Complete')}</div>` : '';
      }).join('')}</li>`);
    }
    return `<section class="path"><h2>Learning path</h2><div id="progress">${progress(topic)}</div>
      <ol>${rows.join('')}</ol><h2>Practice project</h2><p>${esc(c.project)}</p>
      ${action({id: topic}, 'projects', 'Mark project complete', '✓ Project complete')}</section>`;
  }

  const start = `<p class="start">${link(categories.cs.page,'New to coding? Start with Computer Science →')}
    ${link('platforms.html?list=saved','My checklist')} ${link('platforms.html?list=resume','Continue learning')}
    ${link('platforms.html?list=recent','Recently viewed')} ${link('submit.html','Suggest a resource')}</p>`;
  const summary = `${resources.length} resources · ${entries.length} categories`;
  if (view === 'home') {
    main.innerHTML = heading('Tech Resources Locator', 'Find your next learning project',
      'Choose a skill, explore free material and track your progress in this browser.') +
      `<div class="wrap"><p>${summary}</p>${start}<a class="primary" href="platforms.html">${icon('🔍')} Explore platforms →</a>
      <div id="resume"></div><h2>${icon('🎯')} Featured Resources</h2>${grid(featured.map(id => byId.get(id)))}</div>`;
  } else if (view === 'categories' && !topic) {
    main.innerHTML = heading(summary, 'Categories', 'Choose a starting point and follow a learning path.') +
      `<div class="wrap">${start}<div class="jumps">${groups.map((g,i) => link('#group'+i,g)).join('')}</div>
      <h2>Explore subtopics</h2><div class="jumps">${unique(resources.flatMap(r => r.topics))
        .map(t => link('platforms.html?subtopic=' + encodeURIComponent(t), t)).join('')}</div>
      ${groups.map((g,i) => `<section id="group${i}"><h2>${esc(g)}</h2><div class="cards">${entries
        .filter(([,c]) => c.group === g).map(([id,c]) => `<a class="entry" href="${c.page}">
        <h3>${icon(icons[id] || '📚')}${esc(c.name)} →</h3>${progress(id)}<p>${esc(c.project)}</p>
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
    main.innerHTML = heading(current ? current.group : summary, title, current ?
      'Follow the suggested order or jump to the resource directory below.' : 'Search by skill, provider or programming language.') +
      `<div class="wrap">${current ? '<a href="#directory">Skip to resources ↓</a> · <a href="categories.html">All categories</a>' + roadmap(current) : start}
      <h2 id="directory">Resource directory</h2>
      <form id="filters" role="search">
        <label>Search<input type="search" name="query" placeholder="Try Python or SQL"></label>
        ${current ? '' : select('category','Category',choices)}
        ${select('level','Skill level',options(['Beginner','Intermediate','Advanced','Unspecified']))}
        ${select('list','My learning',option('saved','Saved checklist')+option('done','Completed')+option('recent','Recently viewed')+option('resume','Continue learning'))}
        <details><summary>More filters</summary><div class="fields">${Object.entries(fields).map(([k,label]) =>
          select(k,label,options(items.flatMap(r => valuesFor(r,k))))).join('')}
          ${[['project','Project-based'],['browser','Browser practice'],['openSource','Open Source']].map(([k,l]) =>
            `<label><input type="checkbox" name="${k}"> ${l}</label>`).join('')}</div></details>
        <button type="reset">Clear filters</button>
      </form>
      <p class="hint">Prices cover the linked material. Hosting, exams and hardware may cost extra. Time bands are estimates.
      Check current limits, eligibility, application dates and reuse terms with the provider. Browser practice and project filters show identified examples.</p>
      <p role="status" id="count"></p><div id="results"></div></div>`;
    const form = main.querySelector('form');
    if (params.has('list')) form.elements.list.value = params.get('list');
    if (params.has('subtopic')) {
      form.elements.topics.value = params.get('subtopic');
      form.querySelector('details').open = true;
    }
    const searchable = new Map(items.map(r => [r, [r.title,r.description,r.provider,r.type,...r.languages,...r.topics,
      ...r.categories.map(id => categories[id].name)].join(' ').toLowerCase()]));
    function refresh() {
      const f = Object.fromEntries(new FormData(form));
      const terms = f.query.toLowerCase().trim().split(/\s+/);
      const order = f.list === 'resume' ? unique([...state.recent,...state.saved]).filter(id => !state.done.includes(id)) : state[f.list];
      const matches = items.filter(r => {
        if (order && !order.includes(r.id)) return false;
        if (f.category && !r.categories.includes(f.category)) return false;
        if (f.level && r.level !== 'All levels' && r.level !== 'Beginner to Advanced' && !r.level.includes(f.level)) return false;
        if (['project','browser','openSource'].some(k => f[k] && !r[k])) return false;
        if (!Object.keys(fields).every(k => !f[k] || valuesFor(r,k).includes(f[k]))) return false;
        return terms.every(term => searchable.get(r).includes(term));
      });
      if (order) matches.sort((a,b) => order.indexOf(a.id)-order.indexOf(b.id));
      main.querySelector('#count').textContent = matches.length ? matches.length + ' of ' + items.length + ' resources' :
        'No matching resources. Change your search or clear the filters.';
      main.querySelector('#results').innerHTML = grid(matches);
    }
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('input', refresh);
    form.addEventListener('reset', () => {
      params.delete('list');
      params.delete('subtopic');
      if (location.protocol.startsWith('http')) history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
      queueMicrotask(refresh);
    });
    main.addEventListener('learning', () => { if (form.elements.list.value) refresh(); });
    refresh();
  }

  function resume() {
    const area = main.querySelector('#resume');
    if (!area) return;
    const ids = unique([...state.recent,...state.saved]).filter(id => !state.done.includes(id));
    area.innerHTML = ids.length ? '<h2>Continue learning</h2>' + grid(ids.slice(0,3).map(id => byId.get(id))) : '';
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { persistent = false; }
    if (!persistent && !main.querySelector('#memory')) main.insertAdjacentHTML('afterbegin',
      '<p id="memory" role="alert">Storage unavailable. Progress may only last on this page.</p>');
  }
  resume();
  if (!persistent) save();
  main.addEventListener('click', event => {
    const target = event.target.closest('[data-action], [data-visit]');
    if (!target) return;
    if (target.dataset.visit) {
      state.recent = unique([target.dataset.visit, ...state.recent]).slice(0,30);
      save();
      return;
    }
    const {action:key,id} = target.dataset;
    const was = state[key].includes(id);
    state[key] = was ? state[key].filter(value => value !== id) : [id,...state[key]];
    save();
    const labels = {saved:['☆ Save','★ Saved'],done:['Mark complete','✓ Complete'],projects:['Mark project complete','✓ Project complete']};
    main.querySelectorAll(`[data-action="${key}"][data-id="${id}"]`).forEach(button => {
      button.setAttribute('aria-pressed', String(!was));
      button.textContent = labels[key][Number(!was)];
    });
    if (current) main.querySelector('#progress').innerHTML = progress(topic);
    main.dispatchEvent(new Event('learning'));
    if (key === 'done' || key === 'saved') resume();
    if (!target.isConnected) {
      const next = main.querySelector(`[data-action="${key}"][data-id="${id}"]`) || main.querySelector('[name="list"], .primary');
      next?.focus({preventScroll:true});
    }
  });
})();
