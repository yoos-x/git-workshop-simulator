const workshopGit = (() => {
  'use strict';

  const { initial, editableValues } = workshopScenarios;
  const keys = Object.keys(initial);
  const same = (left, right) => keys.every(key => left[key] === right[key]);
  const baseId = 'a1b2c3d';

  function createState(exercise) {
    return {
      exercise,
      working: { ...initial },
      index: { ...initial },
      commits: {
        [baseId]: { id: baseId, snapshot: { ...initial }, parents: [], message: 'Button anlegen', author: 'Startversion' },
      },
      local: baseId,
      remote: baseId,
      history: [],
      nextCommit: 1,
      completed: new Set(),
      teammate: null,
      conflict: null,
      mergedAutomatically: false,
    };
  }

  function ancestors(state, id) {
    const seen = new Set();
    const pending = [id];
    while (pending.length) {
      const current = pending.pop();
      if (seen.has(current)) continue;
      seen.add(current);
      pending.push(...state.commits[current].parents);
    }
    return seen;
  }

  function inspect(state) {
    const localHistory = ancestors(state, state.local);
    const remoteHistory = ancestors(state, state.remote);
    const local = state.commits[state.local].snapshot;
    return {
      unstaged: keys.filter(key => state.working[key] !== state.index[key]),
      staged: keys.filter(key => state.index[key] !== local[key]),
      ahead: [...localHistory].filter(id => !remoteHistory.has(id)).length,
      behind: [...remoteHistory].filter(id => !localHistory.has(id)).length,
    };
  }

  function saveCommit(state, snapshot, parents, message, author) {
    const id = (0xb4e8100 + state.nextCommit++).toString(16);
    state.commits[id] = { id, snapshot: { ...snapshot }, parents, message, author };
    return id;
  }

  function addTeammate(state) {
    const parent = state.exercise === 'normal' ? state.remote : baseId;
    const patch = state.exercise === 'normal' ? { border: '4px solid #ffd54f' } : { color: 'purple' };
    const message = state.exercise === 'normal' ? 'Gelben Rahmen hinzufügen' : 'Farbe auf purple setzen';
    state.remote = saveCommit(state, { ...state.commits[parent].snapshot, ...patch }, [parent], message, 'Team');
    state.teammate = state.remote;
    return ` Dein Team hat ${state.remote} auf origin/main veröffentlicht.`;
  }

  function editProperty(state, key, value) {
    if (state.conflict || !Object.hasOwn(editableValues, key) || !editableValues[key].includes(value)) return false;
    state.working[key] = value;
    if (key === 'color' && value === 'green') state.completed.add('edit');
    return true;
  }

  function finishMerge(state, snapshot, remote) {
    state.local = saveCommit(state, snapshot, [state.local, remote], 'origin/main zusammenführen', 'Du');
    state.working = { ...snapshot };
    state.index = { ...snapshot };
    state.conflict = null;
    return `Merge-Commit ${state.local} ist lokal gespeichert.`;
  }

  function resolve(state, side) {
    if (!state.conflict || !['local', 'remote'].includes(side)) return null;
    const { remote, merged, keys: conflicts } = state.conflict;
    const version = state.commits[side === 'local' ? state.local : remote].snapshot;
    const snapshot = { ...merged };
    for (const key of conflicts) snapshot[key] = version[key];
    const output = finishMerge(state, snapshot, remote);
    state.completed.add('resolve');
    return output;
  }

  function pull(state, status) {
    if (!status.behind) return 'Dein lokaler Branch hat bereits alle Remote-Commits.';
    if (state.exercise === 'conflict' && !state.completed.has('predict')) {
      return 'Gib zuerst deine Vorhersage unter Tasks ab.';
    }
    if (status.staged.length || status.unstaged.length) {
      return 'Beim Pull könnten deine offenen Änderungen überschrieben werden. Stelle zuerst einen sauberen Working Tree her.';
    }
    const remote = state.remote;
    const theirs = state.commits[remote].snapshot;
    state.completed.add('pull');
    if (!status.ahead) {
      state.local = remote;
      state.working = { ...theirs };
      state.index = { ...theirs };
      return `Fast-forward auf ${remote}. Der Button enthält beide Änderungen.`;
    }

    const ours = state.commits[state.local].snapshot;
    const remoteHistory = ancestors(state, remote);
    const baseId = [...ancestors(state, state.local)].find(id => remoteHistory.has(id));
    const base = state.commits[baseId].snapshot;
    const conflicts = keys.filter(key => ours[key] !== theirs[key] && ours[key] !== base[key] && theirs[key] !== base[key]);
    const merged = Object.fromEntries(keys.map(key => [key, ours[key] === base[key] ? theirs[key] : ours[key]]));
    if (conflicts.length) {
      state.conflict = { remote, merged, keys: conflicts };
      return 'Merge Conflict in button.css. Ihr habt dieselbe CSS-Zeile unterschiedlich geändert. Wähle eine Version.';
    }
    const output = finishMerge(state, merged, remote);
    if (state.exercise !== 'conflict') return output;
    state.mergedAutomatically = true;
    return output + ' Es gab keinen Merge Conflict. Starte diese Übung erneut, um das Auflösen eines Konflikts zu üben.';
  }

  function execute(state, command) {
    const status = inspect(state);
    if (state.conflict) return 'Schließe zuerst den offenen Merge ab.';
    switch (command) {
      case 'stage':
        if (same(state.working, state.index)) return 'Keine neuen Änderungen für Stage.';
        state.index = { ...state.working };
        if (state.index.color === 'green') state.completed.add('stage');
        return 'Stage hat eine Kopie der aktuellen button.css gespeichert.';
      case 'commit': {
        if (!status.staged.length) return 'Keine Änderungen in der Staging Area. Wähle zuerst Stage.';
        const message = 'Button aktualisieren';
        state.local = saveCommit(state, state.index, [state.local], message, 'Du');
        if (state.index.color === 'green') state.completed.add('commit');
        const peer = state.exercise === 'conflict' && state.index.color === 'green' && !state.teammate
          ? addTeammate(state) : '';
        return `Commit ${state.local} ist lokal gespeichert. Er wurde noch nicht gepusht.${peer}`;
      }
      case 'push': {
        if (state.exercise === 'conflict' && !state.completed.has('resolve')) {
          return 'In dieser Übung kommt dein Team zuerst am Remote an. Erstelle einen Commit und versuche dann Pull.';
        }
        if (status.behind) return 'Push abgelehnt. Auf origin/main gibt es neue Commits. Führe zuerst Pull aus.';
        if (!status.ahead) return 'Es gibt keine neuen lokalen Commits für Push.';
        state.remote = state.local;
        if (state.commits[state.local].snapshot.color === 'green') {
          state.completed.add('push');
          if (state.exercise === 'normal' && !state.teammate) return 'Push erfolgreich.' + addTeammate(state);
        }
        return 'Push erfolgreich. origin/main zeigt jetzt auf deinen Commit.';
      }
      case 'pull':
        return pull(state, status);
      default:
        return 'Diese Aktion ist nicht verfügbar.';
    }
  }

  return { createState, inspect, editProperty, execute, resolve };
})();
