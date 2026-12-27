# Editing the site

The site is plain HTML, CSS and JavaScript, with no build step. GitHub Pages publishes whatever is on `main`.

## Preview it

Run `python -m http.server` in the top folder and open http://localhost:8000.

## Add a project

1. Give the project its own public repository. [project-readme-template.md](project-readme-template.md) is a starting point for its README.
2. Copy `projects/lid-driven-cavity/` to a new folder, and change the text and pictures in it.
3. In the new page, set `data-files` on the `<body>` tag to the new repository. The files on the page are read from there.
4. In `index.html`, copy a project block to the top of the list.
5. Add a row to the top of the table in the README.

## After changing anything in `assets/`

Run `python .github/scripts/stamp_assets.py`. It updates the version on each link, so browsers don't mix an old page with new styling. The automatic check fails if this is missed.
