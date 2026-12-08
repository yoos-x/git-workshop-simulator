(() => {
  'use strict';

  const { createState, execute, inspect, editProperty, resolve } = workshopGit;
  const { $, renderTasks, renderStatus, renderBranchDiagram, renderCode, renderTerminal } = workshopViews;
  const sessions = new Map();
  const commandMenu = $('command');
  const [commandPlaceholder, ...commandOptions] = commandMenu.options;

  function shuffleCommands(exercise) {
    const steps = workshopScenarios.exercises[exercise].steps;
    const solution = steps.filter(step => commandOptions.some(option => option.value === step));
    const options = [...commandOptions];
    do {
      for (let index = options.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [options[index], options[other]] = [options[other], options[index]];
      }
    } while (options.filter(option => solution.includes(option.value))
      .every((option, index) => option.value === solution[index]));
    return options;
  }

  function newSession(exercise) {
    return {
      state: createState(exercise), repositoryView: 'status', selected: 'working',
      choice: '', showHint: false, commandOptions: shuffleCommands(exercise),
    };
  }

  let session = newSession($('exercise').value);
  sessions.set(session.state.exercise, session);

  function renderCommandMenu() {
    commandMenu.replaceChildren(commandPlaceholder, ...session.commandOptions);
    commandMenu.value = '';
  }

  function renderRepositoryView() {
    const showStatus = session.repositoryView === 'status';
    $('status-view').hidden = !showStatus;
    $('branch-diagram').hidden = showStatus;
    document.querySelectorAll('[data-repository-view]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.repositoryView === session.repositoryView);
    });
  }

  function renderView() {
    renderRepositoryView();
    const { state, selected, choice } = session;
    renderBranchDiagram(state, selected);
    renderCode(state, selected, choice);
    document.querySelectorAll('[name="side"]').forEach(radio => { radio.checked = radio.value === choice; });
  }

  function render() {
    renderTasks(session.state, session.showHint);
    renderStatus(session.state, inspect(session.state));
    renderView();
    renderTerminal(session.state.history);
  }

  function report(command, output) {
    session.state.history.push({ command, output });
    render();
  }

  $('exercise').addEventListener('change', event => {
    const exercise = event.target.value;
    if (!sessions.has(exercise)) sessions.set(exercise, newSession(exercise));
    session = sessions.get(exercise);
    $('guess').value = '';
    renderCommandMenu();
    render();
  });

  function restart(exercise) {
    session = newSession(exercise);
    sessions.set(exercise, session);
    $('exercise').value = exercise;
    $('guess').value = '';
    renderCommandMenu();
    render();
  }

  const resetDialog = $('reset-dialog');
  $('reset').addEventListener('click', () => {
    resetDialog.returnValue = '';
    resetDialog.showModal();
  });
  resetDialog.addEventListener('close', () => {
    if (resetDialog.returnValue !== 'reset') return;
    sessions.clear();
    restart('normal');
  });

  $('retry-exercise').addEventListener('click', () => {
    restart(session.state.exercise);
    $('color').focus();
  });

  $('show-stage').addEventListener('click', () => {
    session.selected = 'index';
    renderView();
    $('snapshot').focus({ preventScroll: true });
  });

  $('hint').addEventListener('click', () => {
    session.showHint = !session.showHint;
    renderTasks(session.state, session.showHint);
  });

  $('predict').addEventListener('click', () => {
    const guess = $('guess');
    if (!guess.value) {
      guess.focus();
      return;
    }
    session.state.completed.add('predict');
    report('Vorhersage', guess.value === 'conflict'
      ? 'Du erwartest einen Merge Conflict. Prüfe deine Vorhersage mit Pull.'
      : 'Du erwartest eine automatische Zusammenführung. Prüfe deine Vorhersage mit Pull.');
    $('command').value = 'pull';
    $('command').focus();
  });

  document.querySelectorAll('[data-repository-view]').forEach(button => button.addEventListener('click', () => {
    session.repositoryView = button.dataset.repositoryView;
    renderRepositoryView();
  }));

  $('snapshot').addEventListener('change', event => {
    session.selected = event.target.value;
    renderView();
  });

  $('branch-diagram').addEventListener('click', event => {
    const node = event.target.closest('[data-commit]');
    if (!node) return;
    session.selected = node.dataset.commit;
    renderView();
    $('branch-diagram').querySelector(`[data-commit="${session.selected}"]`).focus({ preventScroll: true });
  });

  $('workflow').addEventListener('change', event => {
    const { property } = event.target.dataset;
    if (!property || !editProperty(session.state, property, event.target.value)) return;
    renderTasks(session.state, session.showHint);
    renderStatus(session.state, inspect(session.state));
    renderView();
    $(property).focus({ preventScroll: true });
  });

  $('command-form').addEventListener('submit', event => {
    event.preventDefault();
    const command = $('command');
    const { state } = session;
    const { local, remote, conflict } = state;
    const index = state.index;
    const output = execute(state, command.value);
    if (!conflict && state.conflict) session.choice = '';
    report(command.selectedOptions[0].textContent, output);
    if (!conflict && state.conflict) document.querySelector('[name="side"]').focus();
    if (local !== state.local || remote !== state.remote || index !== state.index || conflict !== state.conflict) {
      const frames = matchMedia('(prefers-reduced-motion: reduce)').matches
        ? [{ opacity: 0.94 }, { opacity: 1 }]
        : [{ opacity: 0.65 }, { opacity: 1 }];
      $('workflow').animate?.(frames, { duration: 220, easing: 'ease-out' });
      if (local !== state.local || remote !== state.remote) {
        $('branch-diagram').animate?.(frames, { duration: 220, easing: 'ease-out' });
      }
    }
  });

  $('resolution').addEventListener('change', event => {
    session.choice = event.target.value;
    $('merge').disabled = !session.choice;
  });

  $('merge').addEventListener('click', () => {
    const output = resolve(session.state, session.choice);
    if (!output) return;
    session.selected = session.state.local;
    session.choice = '';
    report('Merge', output);
    $('snapshot').focus({ preventScroll: true });
  });

  renderCommandMenu();
  render();
})();
