# Git Workshop Simulator

The Git Workshop Simulator is an interactive web application designed to illustrate fundamental concepts of version control with Git.

It was developed as part of the seminar “Interdisziplinäres Arbeiten” at the Technical University of Munich (TUM) in the winter semester 2026/27. 

The exercise instructions are provided in German, while Git terminology is retained in English.

## Features

- Simulation of basic Git operations (`git add`, `git commit`, `git push` and `git pull`)
- Visualization of the working directory, staging area and repository
- Graphical representation of commit history
- Simulation and resolution of merge conflicts
- Real-time preview of code changes

## Workshop Materials

The accompanying worksheet provides the exercises, discussion questions and an overview of the user interface.

[Git-Aufgabenblatt (PDF)](./Git-Aufgabenblatt.pdf)

## Technical Requirements and Execution

The application is implemented using HTML, CSS and JavaScript.
It runs locally in a modern web browser without requiring a Git installation.

After downloading and extracting the repository, the application can be launched by opening `index.html` in a web browser.

## Project Structure

| File | Description |
|---|---|
| `index.html` | Structure of the user interface |
| `style.css` | Visual styling and layout |
| `js/scenario.js` | Definition of exercise scenarios, tasks and hints |
| `js/git.js` | Simulation of Git operations and repository states |
| `js/views.js` | Rendering of application states and visualizations |
| `js/app.js` | Application logic and user interaction handling |

## Scope and Limitations

The simulator implements a simplified model of selected Git operations for educational purposes. 
All operations are simulated locally in the browser without interacting with an actual Git repository or remote server.

## Acknowledgements

ChatGPT was used to support the development of the source code.
