# Compliance: Kiroween 2026 rule to evidence

Project: Qubro Ghost Hunter. Category: **Costume Contest** (haunting, polished UI).
Source of the rules: [Kiroween 2026 overview](https://kiroween.devpost.com/) and
[Official Rules](https://kiroween.devpost.com/rules), read on 2026-11-21.
Check again before submitting: rules can be updated.

Key dates (from the rules): Submission Period 30 Oct 2026 to **4 Dec 2026, 2:00 PM Pacific Time**.
Owner's own target (v11 plan): everything ready by 29 Nov 2026, feature freeze at the end of 27 Nov.
Status on 2026-11-27: the build is at v49 (v49: the blog post and its pictures, documents only; v48: a system diagram and the setup, documents only; v47: a brighter orang minyak picture; v46: a picture of every ghost in README and JUDGES, documents only; v45: 30 s to look round the hall, a deep "woof"; v44: the dog's bark and howl; v43: new outside scenery; v39 to v42 were documents only); what is left is outside the code (rows marked PENDING).
No changes to a submission after the deadline.

Status words: **VERIFIED** (checked in code or by script), **IN PROGRESS** (being built),
**PENDING** (needs an action outside the code), **FAIL** (blocks submission until fixed).

Automatic check: `npm run check:submission` (see `tools/submission-check.mjs`).

| Rule | Evidence | Status |
|---|---|---|
| Working software application built with Kiro | Kiro IDE for steering, spec, implementation, art generators and documents; Kiro CLI headless as a second checker and, with the Chrome DevTools MCP, for frame-rate measurement; proof in `docs/evidence/`. Write-up in [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md), per-task record in [docs/kiro-log.md](docs/kiro-log.md). The game is playable from the title to a win or lose card (v49: 202 tests, build passes) | VERIFIED |
| New project, built during 30 Oct to 4 Dec 2026 | Repository started on 2026-11-21 from an empty folder. No earlier code reused. Only public libraries (see [CREDITS.md](CREDITS.md)). Local git history: 32 commits from 2026-11-21 to 2026-11-26 (checked 2026-11-26, v40) | VERIFIED |
| Disclose pre-existing code | None. All libraries are listed in CREDITS.md | VERIFIED |
| Category fits: Costume Contest (haunting UI, spooky design that helps the function) | Fog, scarce light and synthesized sound are the main feature ([style-and-atmosphere.md](.kiro/steering/style-and-atmosphere.md)). Built (v43): the graveyard lane of Malay batu nisan, the front yard (an abandoned car, a stable, a fountain) and the ruined manor outside, the dark hall, a level menu, pontianak, toyol and orang minyak with jointed art, the phone-style HUD (status line, life bar, menus) and the paper notebook. The scares carry information (silence before an attack, the inverted cry, captions with a side, the tracker): see [JUDGES.md](JUDGES.md) | VERIFIED |
| Public GitHub repository (not GitLab or Bitbucket) with all source, assets and instructions | Repo `LordArris2025/QubroGhostHunter` exists on GitHub (origin of the local repository). On 2026-11-26 the public GitHub API returned 404 for it, so it is still **private**. Set it to Public before submitting. README has run and build instructions | PENDING (owner) |
| The repository holds the **full source**, not a compiled build (rules: all necessary source code, assets and instructions) | `src/`, `index.html`, config, tests, assets and docs are all in the repo. Nothing is minified or hidden. Anyone can read and copy the code once it is public: that is part of the open source rule | VERIFIED |
| Open source license file, detectable in the repo's About section | `LICENSE` is the standard, unmodified **MIT License** text (OSI-approved), copyright 2026 LordArris2025, and `package.json` has `"license": "MIT"`. GitHub detects a license by matching its text, so keep the file unchanged. After the push, check that the About section shows "MIT license" | VERIFIED in the file; confirm on GitHub after the push |
| `/.kiro` at the repo root, not in `.gitignore` | `.kiro/steering`, `.kiro/specs` exist. `.gitignore` has no `.kiro` entry (the check script fails if one appears, even in a comment) | VERIFIED |
| URL to a working app, free, no login, until judging ends | GitHub Pages via `.github/workflows/deploy.yml`, base path `/QubroGhostHunter/`. On 2026-11-26 https://lordarris2025.github.io/QubroGhostHunter/ returned 404. After the repo is public: Settings, Pages, Source: GitHub Actions; check the first deploy in a private window | PENDING (owner) |
| Platform: runs as intended | Desktop browser, keyboard and mouse. Checked in Chrome only (headless screenshots, Chrome DevTools MCP, the owner's runs). Edge and Firefox not tested | PENDING (Edge, Firefox) |
| Text description of features and functionality | [docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md), aligned with the build in v40 | VERIFIED (paste into the form) |
| Demo video under 3 minutes, public on YouTube, shows the project running on its device | Not recorded. A walkthrough with timings is in [JUDGES.md](JUDGES.md). After upload, replace the video placeholder in `README.md`, `JUDGES.md` and `docs/DEVPOST_SUBMISSION.md` | PENDING (owner) |
| Video has no third-party trademarks or copyrighted music | Game audio is synthesized with Web Audio. Do not add stock music to the video unless licensed | VERIFIED so far |
| Write-up on how Kiro was used (IDE, agents, hooks, specs, steering, MCP, PBT, powers) | [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md), one section per question with proof in `docs/evidence/`: all four hooks fired live (protect-steering since v28, the save hook v33 and v35, both post-task hooks v36); `docs-keeper` run twice and checked; the Chrome DevTools MCP used in v10 to v37 and in v43 (where its console check found a real bug); Kiro Web, Crew and powers not used, said plainly | VERIFIED |
| Third-party SDKs, APIs, data used within their terms | Three.js, Vite, TypeScript, Vitest, fast-check, ESLint, typescript-eslint: all MIT or Apache-2.0. No runtime APIs, no backend | VERIFIED |
| Fonts and assets licensed for use | v43: the graves, the yard and the old car are modelled in code at runtime (canvas textures, no image or model files); the owner's photos of batu nisan and of an abandoned car were a mood reference only, and nothing from them is in the build. Art: 58 original SVG files in `public/art/` (v36: the orang minyak in jointed layers from `tools/art/orang_minyak.py`, no gore; v34: the toyol in 14 jointed layers from `tools/art/toyol.py`, the approved look, no baby body, no gore) including `pontianak.svg` (rev2, approved; corrected in v31 from 26) and, from v32, its layers (open mouth with fangs and a little blood only, arms, hands with sharp nails), all generated, none drawn by hand, generated by our own code in `tools/art/` (MIT, listed in CREDITS.md), no third-party art. Fonts: none bundled; the notebook uses system cursive fonts (`src/ui/notes.ts`), the HUD uses `system-ui`. Any font added later must be openly licensed and listed in CREDITS.md. The pontianak's tongue is our own invention (not folklore), labelled as such in design and code | VERIFIED |
| Submission materials in English | All docs, UI text and the video will be in English | VERIFIED |
| Original work, no IP infringement | Manor, ghosts, art, notes and HUD are original. Folklore figures are public traditions with our own designs; the Addams Family is a mood reference only, with no names, characters or designs used. No brands, no real people (the v43 car is a generic 1950s saloon with no make or badge) | VERIFIED |
| No sponsor funding or preferential support beyond the hackathon's own offer | Only hackathon-provided Kiro credits, if requested. Nothing else | VERIFIED (confirm yourself) |
| Eligibility: age of majority, country not excluded, team of at most 3 | Entrant to confirm on the Devpost form. The rules list excluded countries | PENDING (entrant) |
| Accessibility and safety (not a rule, but part of "polished") | Built: captions for 49 of the 50 sound cues, all but the flashlight click (`src/audio/captions.ts`), reduced motion from the OS setting, low-flash mode (`L`), the hurt signal is a slow red edge, no rapid full-screen flashes, a limiter on the master. Not built: volume and quality settings | VERIFIED (partly; settings planned) |

## Optional bonus prizes (all optional, none needed)

| Bonus | What it needs | Status |
|---|---|---|
| Best Demo | Nothing extra | Automatic |
| Social Blitz | A public post starting with `#KiroweenHackathon26`, posted during the Submission Period, with the URL in the form | Optional |
| Bonus Blog Prize | A public blog post about Kiro and the project, mentioning Kiroween 2026, published during the Submission Period | Optional. A draft is ready (v49): [docs/BLOG_POST.md](docs/BLOG_POST.md). Publish it after the repository is public (its pictures load from GitHub), then put its address in the form and in `docs/DEVPOST_SUBMISSION.md` |
| Student, Startup, Ghost of Kiroween Past, Kiro Crew | Only if you qualify. Check the rules | Not assessed |

## Before you click Submit

1. `npm run check:submission` reports no FAIL.
2. LICENSE unchanged (MIT); after the push the GitHub About section shows "MIT license".
3. Repo is public; `.kiro` visible on GitHub.
4. Live URL opens in a private window with no login.
5. Video is public, under 3:00, and the video placeholder is replaced in README, JUDGES and the Devpost text.
6. Kiro write-up and description pasted into the form.
7. Submit before **4 Dec 2026, 2:00 PM PT**. Do not push after that.
