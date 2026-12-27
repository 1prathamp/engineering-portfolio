# Engineering portfolio

CAD and CFD projects using Fusion 360, OpenFOAM, MATLAB and Python.

**Website: https://1prathamp.github.io/engineering-portfolio/**

## Projects

| Project | Tools | Status |
| --- | --- | --- |
| [Test cube](projects/test-cube) ([3D view](projects/test-cube/model/test-cube.stl)) | Fusion 360 | Done |
| [Lid-driven cavity](projects/lid-driven-cavity) | OpenFOAM, Python | Done at Re = 100 |
| [Flow past a cylinder](projects/cylinder-flow) | OpenFOAM | Planned |
| [Airfoil lift and drag](projects/airfoil) | Fusion 360, OpenFOAM | Planned |

[![Test cube with a blind hole](projects/test-cube/images/test-cube.png)](projects/test-cube)

## How this repository is organised

- `projects/` has one folder per project, with its files, pictures and a README.
- `projects/_template/` is the starting point for a new project.
- `index.html` and `assets/` make up the website. There is no build step. Each project page carries the full write-up and shows the project's files, so visitors do not need this repository.

To preview the site, run `python -m http.server` in this folder and open http://localhost:8000.

## License

[MIT](LICENSE). The bundled [three.js](assets/vendor/three/LICENSE) and [Barlow font](assets/fonts/LICENSE) keep their own licenses.
