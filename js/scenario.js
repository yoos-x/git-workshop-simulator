const workshopScenarios = (() => {
  'use strict';

  const initial = { color: 'blue', radius: '6px', padding: '10px 14px', border: 'none' };
  const editableValues = {
    color: ['blue', 'green', 'purple'],
    padding: ['3px 6px', '10px 14px', '22px 34px'],
  };
  const tasks = {
    edit: ['Wähle im Bereich Code die Farbe green.', 'Klicke in Code in der CSS-Zeile auf den aktuellen Farbwert.'],
    stage: ['Übernimm die Änderung in die Staging Area.', 'Stage merkt sich die aktuelle Fassung für den nächsten Commit.'],
    commit: ['Erstelle einen lokalen Commit.', 'Commit speichert den Inhalt der Staging Area.'],
    push: ['Übertrage deinen Commit mit Push.', 'Dein Commit ist bisher nur lokal gespeichert.'],
    predict: ['Sage voraus, was beim Pull passiert.', 'Vergleiche im Branch-Diagramm die beiden Commits. Beide ändern dieselbe CSS-Zeile.'],
    pull: ['Hole den neuen Commit mit Pull.', 'origin/main zeigt auf den neuen Commit aus deinem Team.'],
    resolve: ['Wähle eine Version und schließe den Merge ab.', 'Unter Code kannst du beide Versionen und ihre Vorschau vergleichen.'],
  };

  return {
    initial,
    editableValues,
    tasks,
    exercises: {
      normal: {
        title: '1 · Grundübung',
        description: 'Ändere die Farbe des Buttons auf green. Dein Team fügt danach einen gelben Rahmen hinzu.',
        steps: ['edit', 'stage', 'commit', 'push', 'pull'],
      },
      conflict: {
        title: '2 · Merge Conflict',
        description: 'Ändere dieselbe Farbe wie dein Team. Deine Version soll green sein, die Version deines Teams purple.',
        steps: ['edit', 'stage', 'commit', 'predict', 'pull', 'resolve'],
      },
    },
  };
})();
