# Credits

## This project

Qubro Ghost Hunter is released under the [GNU Affero General Public License v3.0](LICENSE) (`AGPL-3.0-only`). Versions v1 to v59 used the MIT License. All the libraries below are MIT or Apache-2.0, which can be used in an AGPL-3.0 project.

## Libraries

- [Three.js](https://threejs.org/) (MIT)
- [Vite](https://vite.dev/) (MIT)
- [TypeScript](https://www.typescriptlang.org/) (Apache-2.0)
- [Vitest](https://vitest.dev/) (MIT)
- [fast-check](https://fast-check.dev/) (MIT)
- [ESLint](https://eslint.org/) and [typescript-eslint](https://typescript-eslint.io/) (MIT)

## Assets

- **Art (`public/art/`, 59 SVG files; v53 added the good ghost from `tools/art/anak_pontianak.py`; v36 cut the orang minyak into jointed layers from `tools/art/orang_minyak.py`; v34 rewrote the toyol as 14 jointed layers from `tools/art/toyol.py`; v32 added the pontianak's open mouth, arms, hands and front layer, all from `tools/art/pontianak.py`):** original vector art made for this project, under the same license (AGPL-3.0-only). Nothing was drawn by hand or taken from a stock or CC0 library. The Kiro agent (Claude models) wrote seeded Python generators in [`tools/art/`](tools/art/), and `bash tools/art/build.sh` rebuilds every file byte for byte. The owner reviewed and approved each asset.
- The ghosts come from Malaysian and regional folklore (pontianak, toyol, penanggal, hantu air, jiangshi, orang minyak). These are public traditions; the designs are our own. The manor uses public architectural styles only (Second Empire, Gothic Revival).
- **The 3D world (`src/render/`):** built in code at runtime from simple shapes and canvas textures, with no model, image or texture files. v43: the Malay graves, the front yard and the old car (`graves.ts`, `yard.ts`, `old-car.ts`) are our own procedural models. The owner's photos of batu nisan and of an abandoned car were a reference for the mood only; nothing from them is in the build. The car is a generic 1950s saloon with no make or badge.
- No third-party audio. Sound is synthesized with the Web Audio API.
- **Demo video narration:** a synthetic voice generated with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0), run through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT). It is one of the model's built-in voices; no real person's voice is cloned. The narration is not part of the game.
- Add any future fonts, textures or samples here with author, source URL and license.

## Tools

Built with [Kiro](https://kiro.dev/). The art generators use only the Python 3 standard library; previews use headless Google Chrome. The blog pictures in `docs/blog/` were made in headless Google Chrome from our own art and screenshots; the game-flow picture was laid out with [Mermaid](https://mermaid.js.org/) (MIT), which is not part of the game.
