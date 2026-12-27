# Pratham Patil: engineering portfolio

The source of my portfolio website: internship experience, and a write-up of each project.

**Website: https://1prathamp.github.io/engineering-portfolio/**

## Projects, newest first

Each project has its own repository.

| Project | Repository | Write-up | Status |
| --- | --- | --- | --- |
| Project 2 | To follow | To follow | Working on right now |
| Lid-driven cavity | [lid-driven-cavity](https://github.com/1prathamp/lid-driven-cavity) | [Web page](https://1prathamp.github.io/engineering-portfolio/projects/lid-driven-cavity/) | Completed |

Plans for later are in [docs/project-ideas.md](docs/project-ideas.md).

## How this repository is organised

- `index.html` is the home page.
- `projects/` has one folder per project, with only its web page and pictures.
- `assets/` has the styling, scripts and fonts. There is no build step.
- `docs/` has project ideas and a README template for new project repositories.

After changing a file in `assets/`, run `python .github/scripts/stamp_assets.py`, so browsers load the new version.

To preview the site, run `python -m http.server` in this folder and open http://localhost:8000.

## License

[MIT](LICENSE). The bundled [Barlow font](assets/fonts/LICENSE) keeps its own license.
