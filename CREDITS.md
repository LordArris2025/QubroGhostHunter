# Credits

## This project

Qubro Ghost Hunter is released under the [MIT License](LICENSE). All the libraries below are MIT or Apache-2.0, which are compatible with it.

## Libraries

- [Three.js](https://threejs.org/) (MIT)
- [Vite](https://vite.dev/) (MIT)
- [TypeScript](https://www.typescriptlang.org/) (Apache-2.0)
- [Vitest](https://vitest.dev/) (MIT)
- [fast-check](https://fast-check.dev/) (MIT)
- [ESLint](https://eslint.org/) and [typescript-eslint](https://typescript-eslint.io/) (MIT)

## Assets

- **Art (`public/art/`, 58 SVG files; v36 cut the orang minyak into jointed layers from `tools/art/orang_minyak.py`; v34 rewrote the toyol as 14 jointed layers from `tools/art/toyol.py`; v32 added the pontianak's open mouth, arms, hands and front layer, all from `tools/art/pontianak.py`):** original vector art made for this project, under the same MIT License. Nothing was drawn by hand or taken from a stock or CC0 library. The Kiro agent (Claude models) wrote seeded Python generators in [`tools/art/`](tools/art/), and `bash tools/art/build.sh` rebuilds every file byte for byte. The owner reviewed and approved each asset.
- The ghosts come from Malaysian and regional folklore (pontianak, toyol, penanggal, hantu air, jiangshi, orang minyak). These are public traditions; the designs are our own. The Addams Family style was only a mood reference: no names, characters or designs from it are used.
- No third-party audio. Sound is synthesized with the Web Audio API.
- Add any future fonts, textures or samples here with author, source URL and license.

## Tools

Built with [Kiro](https://kiro.dev/). The art generators use only the Python 3 standard library; previews use headless Google Chrome.
