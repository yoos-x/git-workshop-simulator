# Git Workshop Simulator

An interactive Git simulator for TUM's Seminar Interdisziplinäres Arbeiten. The exercises use German instructions and keep Git terms in English.

## Run locally

Double-click `index.html` to open the simulator in your browser. Keep `index.html`, `style.css`, and the `js` folder together. The simulator runs offline and needs no installation or local server. To host it on GitHub Pages, place those files in the selected publishing directory.

## Use the simulator

In the Terminal, choose a Git command from **Git-Befehl** and click **Ausführen** to run it. Use `git add button.css` to stage the change, then use the commit, push, or pull command as directed.

Select an exercise at the top. In **Code**, click the value next to `background-color` and choose `blue`, `green`, or `purple`. Use the `padding` dropdown to change the button size. Both controls edit the simulated `button.css` in the Working Directory, and the preview updates immediately. The **Version** selector lets you inspect the Working Directory, Staging Area, or a commit. Switch from **Git Status** to **Branch-Diagramm** in the repository panel to see commit relationships and branch pointers. Click a commit to select its code and button preview in **Code**.

- **Grundübung**. Choose `green`, then run **Stage**, **Commit**, and **Push**. A teammate adds a yellow border (`4px solid #ffd54f`) and publishes that commit. Run **Pull** and confirm the button is still green and now has a yellow border.
- **Merge Conflict**. Choose `green`, then run **Stage** and **Commit**. A teammate publishes a `purple` change based on the same initial commit. Make a prediction under **Tasks**, then run **Pull**. Compare both versions and their previews in **Code**, choose either version, and click **Merge abschließen** to create a local merge commit.

To see how Stage works, choose `green`, run **Stage**, then choose `purple` before committing. Git Status shows both changes. Commit records `green`, and the Working Directory stays `purple`. Restore `green` in the Working Directory before pulling.

Switching exercises keeps each exercise's progress during the current page session. Click **Reset** and confirm with **Zurücksetzen** to clear both exercises and return to the first one. If both sides end up with the same color in the conflict exercise, Git merges automatically. Use **Diese Übung neu starten** to retry that exercise and practice resolving a conflict.

## Source code

| File | Responsibility |
| --- | --- |
| `index.html` | Four-panel layout, exercise selector, visualization controls, and Git actions |
| `style.css` | Dashboard, code differences, preview, and branch diagram styles |
| `js/scenario.js` | Initial values, color options, exercises, tasks, and hints |
| `js/git.js` | Working Directory and Staging Area snapshots, history, teammate commits, Pull, and conflict resolution |
| `js/views.js` | Tasks, Git Status, visualization views, and Terminal output |
| `js/app.js` | Exercise sessions, interactions, and reset |
