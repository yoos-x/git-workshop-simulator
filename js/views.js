const workshopViews = (() => {
  'use strict';

  const { initial, editableValues, tasks, exercises } = workshopScenarios;
  const $ = id => document.getElementById(id);
  const el = (tag, text = '', className = '') => {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const names = { color: 'background-color', radius: 'border-radius', padding: 'padding', border: 'border' };

  function renderTasks(state, showHint) {
    const { title, description, steps } = exercises[state.exercise];
    const current = steps.find(step => !state.completed.has(step));
    const completed = steps.filter(step => state.completed.has(step)).length;
    $('scenario-title').textContent = title;
    $('scenario-description').textContent = description;
    $('progress-label').textContent = `${completed} / ${steps.length} erledigt`;
    $('progress-bar').style.width = `${100 * completed / steps.length}%`;
    $('task-list').replaceChildren(...steps.map(step => {
      const done = state.completed.has(step);
      const active = step === current;
      const row = el('li', '', done ? 'done' : active ? 'current-task' : '');
      if (active) row.setAttribute('aria-current', 'step');
      row.append(el('span', done ? 'Erledigt' : active ? 'Jetzt' : 'Offen', 'task-state'), el('span', tasks[step][0]));
      return row;
    }));
    $('hint').setAttribute('aria-expanded', showHint);
    $('hint').textContent = showHint ? 'Tipp ausblenden' : 'Tipp anzeigen';
    $('hint-text').hidden = !showHint;
    $('hint-text').textContent = current ? tasks[current][1] : 'Übung abgeschlossen. Prüfe das Ergebnis in Code und im Branch-Diagramm.';
    $('prediction').hidden = current !== 'predict';
    $('retry').hidden = !state.mergedAutomatically;
    const { unstaged, staged, ahead } = workshopGit.inspect(state);
    let question = '';
    if (staged.length && unstaged.length) {
      question = 'Welche Änderungen landen im nächsten Commit?';
    } else if (current === 'predict') {
      question = 'Was passiert, wenn beide dieselbe CSS-Zeile unterschiedlich ändern?';
    } else if (current === 'push' && ahead) {
      question = 'Kann euer Team diesen Commit jetzt schon abrufen?';
    } else if (current === 'stage') {
      question = 'Was muss passieren, damit Git diese Änderung beim nächsten Commit speichert?';
    }
    $('host-question').hidden = !question;
    $('host-question-text').textContent = question;
  }

  function renderStatus(state, status) {
    const { ahead, behind } = status;
    const sync = $('sync');
    sync.textContent = ahead || behind ? [ahead && `${ahead} voraus`, behind && `${behind} zurück`].filter(Boolean).join(' · ') : 'Commits synchron';
    sync.classList.toggle('unsynced', Boolean(ahead || behind));
    const changes = (keys, from, to) => keys.map(key => `${names[key]}: ${from[key]} → ${to[key]}`).join(', ') || 'Keine Änderungen';
    const local = state.commits[state.local];
    const remote = state.commits[state.remote];
    const rows = [
      ['Working Directory', changes(status.unstaged, state.index, state.working)],
      ['Staging Area', changes(status.staged, local.snapshot, state.index)],
      ['main · lokal', `${local.id} · ${local.message}`],
      ['origin/main · remote', `${remote.id} · ${remote.message}`],
    ];
    if (state.conflict) rows.push(['Merge Conflict', 'button.css · background-color']);
    $('status-fields').replaceChildren(...rows.map(([name, value]) => {
      const row = el('div');
      row.append(el('dt', name), el('dd', value));
      return row;
    }));
  }

  function buttonPreview(snapshot) {
    const frame = el('div', '', 'button-preview');
    const button = el('button', 'Workshop', 'sample-button');
    button.type = 'button';
    button.inert = true;
    button.style.backgroundColor = snapshot.color;
    button.style.borderRadius = snapshot.radius;
    button.style.padding = snapshot.padding;
    button.style.border = snapshot.border;
    frame.append(button);
    return frame;
  }

  function codeSample(snapshot, baseline, editable = false) {
    const code = el('div', '', 'source-code');
    code.append(el('div', 'button.css', 'source-name'), el('div', '.workshop-button {'));
    for (const [key, property] of Object.entries(names)) {
      if (snapshot[key] !== baseline[key]) code.append(el('div', `− ${property}: ${baseline[key]};`, 'diff-before'));
      const row = el('div', `  ${property}: `, snapshot[key] !== baseline[key] ? 'diff-after' : '');
      if (editable && Object.hasOwn(editableValues, key)) {
        const select = el('select');
        select.id = key;
        select.dataset.property = key;
        select.setAttribute('aria-label', `${property} ändern`);
        select.append(...editableValues[key].map(value => new Option(value, value)));
        select.value = snapshot[key];
        row.append(select);
      } else {
        row.append(document.createTextNode(snapshot[key]));
      }
      row.append(document.createTextNode(';'));
      code.append(row);
    }
    code.append(el('div', '}'));
    return code;
  }

  function graph(state, selected) {
    const commits = Object.values(state.commits);
    const depths = new Map();
    const positions = new Map();
    let maxDepth = 0;
    for (const commit of commits) {
      const depth = commit.parents.length ? 1 + Math.max(...commit.parents.map(parent => depths.get(parent))) : 0;
      depths.set(commit.id, depth);
      maxDepth = Math.max(maxDepth, depth);
      positions.set(commit.id, [74 + depth * 150, commit.author === 'Team' ? 119 : 43]);
    }
    const width = Math.max(320, 148 + maxDepth * 150);
    const scroll = el('div', '', 'graph-scroll');
    const chart = el('div', '', 'graph');
    chart.style.width = `${width}px`;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${width} 160`);
    svg.setAttribute('aria-hidden', 'true');
    for (const commit of commits) {
      const [x, y] = positions.get(commit.id);
      for (const parent of commit.parents) {
        const [px, py] = positions.get(parent);
        const line = document.createElementNS(svg.namespaceURI, 'path');
        const mid = (px + x) / 2;
        line.setAttribute('d', `M ${px} ${py} C ${mid} ${py}, ${mid} ${y}, ${x} ${y}`);
        svg.append(line);
      }
    }
    chart.append(svg);
    for (const commit of commits) {
      const [x, y] = positions.get(commit.id);
      const node = el('button', commit.id, 'commit-node');
      node.type = 'button';
      node.dataset.commit = commit.id;
      node.setAttribute('aria-pressed', selected === commit.id);
      node.setAttribute('aria-label', `${commit.id}, ${commit.author}: ${commit.message}`);
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      const refs = [state.local === commit.id && 'main', state.remote === commit.id && 'origin/main'].filter(Boolean);
      node.append(el('small', refs.join(' · ') || commit.author));
      chart.append(node);
    }
    scroll.append(chart);
    return scroll;
  }

  function renderBranchDiagram(state, selected) {
    const body = $('branch-diagram');
    const scrollLeft = body.firstElementChild?.scrollLeft ?? 0;
    const commit = state.commits[selected];
    const hint = state.conflict
      ? 'Unter Code siehst du die beiden Versionen des offenen Merge.'
      : 'Wähle einen Commit aus, um ihn in Code zu öffnen.';
    body.replaceChildren(graph(state, selected), el('p', commit ? `${commit.author} · ${commit.message}` : hint));
    body.firstElementChild.scrollLeft = scrollLeft;
  }

  function renderCode(state, selected, choice) {
    const body = $('workflow');
    $('resolution').hidden = !state.conflict;
    $('merge').disabled = !choice;
    $('stage-note').hidden = Boolean(state.conflict) || selected === 'index' || !workshopGit.inspect(state).staged.length;
    $('snapshot-controls').hidden = Boolean(state.conflict);
    const select = $('snapshot');
    select.replaceChildren(new Option('Working Directory', 'working'), new Option('Staging Area', 'index'),
      ...Object.values(state.commits).reverse().map(commit => new Option(`${commit.id} · ${commit.author} · ${commit.message}`, commit.id)));
    select.value = selected;
    if (state.conflict) {
      const comparison = el('div', '', 'version-comparison');
      for (const [name, id] of [['Deine Version', state.local], ['Version deines Teams', state.conflict.remote]]) {
        const snapshot = state.commits[id].snapshot;
        const card = el('section', '', 'version-card conflict-version');
        card.append(el('h3', name), buttonPreview(snapshot), codeSample(snapshot, initial));
        comparison.append(card);
      }
      body.replaceChildren(comparison);
      return;
    }

    const commit = state.commits[selected];
    const baseline = commit ? state.commits[commit.parents[0]]?.snapshot ?? initial
      : selected === 'index' ? state.commits[state.local].snapshot : state.index;
    const snapshot = commit?.snapshot ?? state[selected];
    const source = el('details', '', 'html-source');
    source.append(el('summary', 'HTML anzeigen'), el('pre', '<button class="workshop-button">Workshop</button>'));
    const workspace = el('div', '', 'code-workspace');
    const code = el('div', '', 'version-card');
    const preview = el('section', '', 'version-card');
    code.append(codeSample(snapshot, baseline, selected === 'working'), source);
    preview.append(el('h3', 'Vorschau'), buttonPreview(snapshot));
    workspace.append(code, preview);
    body.replaceChildren(workspace);
  }

  function renderTerminal(history) {
    const log = $('history');
    log.replaceChildren(el('p', 'Wähle eine Git-Aktion. Hier siehst du, was dabei passiert.', 'terminal-intro'));
    for (const { command, output } of history) {
      const block = el('div', '', 'terminal-entry');
      block.append(el('div', command, 'prompt'), el('pre', output));
      log.append(block);
    }
    log.scrollTop = log.scrollHeight;
  }

  return { $, renderTasks, renderStatus, renderBranchDiagram, renderCode, renderTerminal };
})();
