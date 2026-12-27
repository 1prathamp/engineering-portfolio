# Editing the site

The site is plain HTML, CSS and JavaScript, with no build step. GitHub Pages publishes whatever is on `main`.

## Preview it

Run `python -m http.server` in the top folder and open http://localhost:8000.

## Add a project

1. Give the project its own public repository. [project-readme-template.md](project-readme-template.md) is a starting point for its README.
2. Put the pictures for the page in that repository too, in an `images/` folder.
3. Copy `projects/lid-driven-cavity.html` to a new file, such as `projects/new-project.html`, and change the text.
4. In the new page, change the repository name in `data-files` on the `<body>` tag and in each picture's `src`. The files and pictures are loaded from there, so nothing is copied into this repository.
5. In `index.html`, copy a project block to the top of the list.
6. Add a row to the top of the table in the README.

## After changing anything in `assets/`

Run `python .github/scripts/stamp_assets.py`. It updates the version on each link, so browsers don't mix an old page with new styling. The automatic check fails if this is missed.

## Moving or renaming things in a project repository

The project's page points at its pictures and files by name. If you rename one, change it on the page as well, or it will stop loading.
