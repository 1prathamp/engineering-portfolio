# Pratham Patil: engineering portfolio

Internship experience, and engineering projects with their code, results and write-ups.

**Website: https://1prathamp.github.io/engineering-portfolio/**

## Projects, newest first

| Project | Tools | Status |
| --- | --- | --- |
| Project 2 | To follow | Working on right now |
| [Lid-driven cavity](projects/lid-driven-cavity) ([web page](https://1prathamp.github.io/engineering-portfolio/projects/lid-driven-cavity/)) | OpenFOAM, Python | Completed |

Plans for later: [flow past a cylinder](projects/cylinder-flow) and [airfoil lift and drag](projects/airfoil).

[![Speed and streamlines in the lid-driven cavity](projects/lid-driven-cavity/images/flow.png)](projects/lid-driven-cavity)

## How this repository is organised

- `projects/` has one folder per project, with its files, pictures, a README and a web page.
- `projects/_template/` is the starting point for a new project README.
- `index.html` and `assets/` make up the website. There is no build step.

After changing a file in `assets/`, run `python .github/scripts/stamp_assets.py`, so browsers load the new version.

To preview the site, run `python -m http.server` in this folder and open http://localhost:8000.

## License

[MIT](LICENSE). The bundled [Barlow font](assets/fonts/LICENSE) keeps its own license.
