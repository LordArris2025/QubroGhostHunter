# Compliance: Kiroween 2026 rule to evidence

Project: Qubro Ghost Hunter. Category: **Costume Contest** (haunting, polished UI).
Source of the rules: [Kiroween 2026 overview](https://kiroween.devpost.com/) and
[Official Rules](https://kiroween.devpost.com/rules), read on 2026-11-21.
Check again before submitting: rules can be updated.

Key dates (from the rules): Submission Period 30 Oct 2026 to **4 Dec 2026, 2:00 PM Pacific Time**.
Owner's own target (v11 plan): everything ready by 29 Nov 2026, feature freeze at the end of 27 Nov.
No changes to a submission after that.

Status words: **VERIFIED** (checked in code or by script), **IN PROGRESS** (being built),
**PENDING** (needs an action outside the code), **FAIL** (blocks submission until fixed).

Automatic check: `npm run check:submission` (see `tools/submission-check.mjs`).

| Rule | Evidence | Status |
|---|---|---|
| Working software application built with Kiro | Kiro IDE used for steering, spec, implementation and art; Kiro CLI used headless for a reproducibility check (v9) and, with the Chrome DevTools MCP, for a frame-rate measurement (v10); transcripts in `docs/evidence/`. Write-up in [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md), per-task record in [docs/kiro-log.md](docs/kiro-log.md) | IN PROGRESS |
| New project, built during 30 Oct to 4 Dec 2026 | Repository started on 2026-11-21 from an empty folder. No earlier code reused. Only public libraries (see [CREDITS.md](CREDITS.md)). **Make commits early and often so the git history shows the dates.** | VERIFIED (no commits yet: PENDING) |
| Disclose pre-existing code | None. All libraries are listed in CREDITS.md | VERIFIED |
| Category fits: Costume Contest (haunting UI, spooky design that helps the function) | Fog, light, sound and the phone HUD versus handwritten notes are the main feature ([style-and-atmosphere.md](.kiro/steering/style-and-atmosphere.md)). Currently (v24, phase 1, approved by the owner) the outside of the manor exists in 3D: a ruined, unlit manor with broken windows and a shut rotten door, wind-blown fog, a moon, 3D hands (flashlight in the right hand with a ray pointer from its lens, a live ghost tracker in the left), a help button that floats at the player's right, and synthesized sound with captions; v26 adds phase 2's first room, the dark hall (sheeted and broken furniture, creepy portraits, an old chandelier, a warning notebook), with no ghost yet; the styled HUD and the handwritten notes of the interior are not part of phase 1 | IN PROGRESS (tasks 14, 19, 28) |
| Public GitHub repository (not GitLab or Bitbucket) with all source, assets and instructions | Repo `LordArris2025/QubroGhostHunter` exists on GitHub and holds the project up to v0.4.3, but is **private**. It must be set to Public before submitting. README has run and build instructions | PENDING |
| The repository holds the **full source**, not a compiled build (rules: all necessary source code, assets and instructions) | `src/`, `index.html`, config, tests, assets and docs are all in the repo. Nothing is minified or hidden. Anyone can read and copy the code once it is public: that is part of the open source rule | VERIFIED |
| Open source license file, detectable in the repo's About section | `LICENSE` is the standard, unmodified **MIT License** text (OSI-approved), copyright 2026 LordArris2025, and `package.json` has `"license": "MIT"`. GitHub detects a license by matching its text, so keep the file unchanged. After the push, check that the About section shows "MIT license" | VERIFIED in the file; confirm on GitHub after the push |
| `/.kiro` at the repo root, not in `.gitignore` | `.kiro/steering`, `.kiro/specs` exist. `.gitignore` has no `.kiro` entry (the check script fails if one appears, even in a comment) | VERIFIED |
| URL to a working app, free, no login, until judging ends | GitHub Pages via `.github/workflows/deploy.yml`, base path `/QubroGhostHunter/`. Pages must be enabled (Settings, Pages, Source: GitHub Actions) and the first deploy checked | PENDING |
| Platform: runs as intended | Desktop browser (Chrome, Edge, Firefox), keyboard and mouse. No special hardware. Not yet tested in all three | PENDING |
| Text description of features and functionality | Draft in [docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md). Must match the final build | IN PROGRESS |
| Demo video under 3 minutes, public on YouTube, shows the project running on its device | Not recorded. Show the browser game running. Judges need not watch past 3:00 | PENDING |
| Video has no third-party trademarks or copyrighted music | Game audio is synthesized with Web Audio. Do not add stock music to the video unless licensed | VERIFIED so far |
| Write-up on how Kiro was used (IDE, agents, hooks, specs, steering, MCP, PBT, powers) | [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md). Four hooks and a custom agent exist (v5). v11 to v13 recorded whether the hooks fired in a real session, found from the Kiro IDE log that the steering guard was not the thing asking, and fixed it (the live re-test in v15 failed: the hook did not block and the log shows no hook run); the custom agent is not yet run; the Chrome DevTools MCP is used (v10); powers are not used. The write-up is honest about each | IN PROGRESS |
| Third-party SDKs, APIs, data used within their terms | Three.js, Vite, TypeScript, Vitest, fast-check, ESLint, typescript-eslint: all MIT or Apache-2.0. No runtime APIs, no backend | VERIFIED |
| Fonts and assets licensed for use | Art: 58 original SVG files in `public/art/` (v36: the orang minyak in jointed layers from `tools/art/orang_minyak.py`, no gore; v34: the toyol in 14 jointed layers from `tools/art/toyol.py`, the approved look, no baby body, no gore) including `pontianak.svg` (rev2, approved; corrected in v31 from 26) and, from v32, its layers (open mouth with fangs and a little blood only, arms, hands with sharp nails), all generated, none drawn by hand, generated by our own code in `tools/art/` (MIT, listed in CREDITS.md), no third-party art. Fonts: none bundled yet. The handwriting font (task 19) must be an open license (for example SIL OFL) and be listed in CREDITS.md. The pontianak's tongue is our own invention (not folklore), labelled as such in design and code | VERIFIED (art, pontianak approved v30); PENDING (task 19, font) |
| Submission materials in English | All docs, UI text and the video will be in English | VERIFIED |
| Original work, no IP infringement | Manor, ghosts, art, notes and HUD are original. Folklore figures are public traditions with our own designs; the Addams Family is a mood reference only, with no names, characters or designs used. No brands, no real people | VERIFIED |
| No sponsor funding or preferential support beyond the hackathon's own offer | Only hackathon-provided Kiro credits, if requested. Nothing else | VERIFIED (confirm yourself) |
| Eligibility: age of majority, country not excluded, team of at most 3 | Entrant to confirm on the Devpost form. The rules list excluded countries | PENDING (entrant) |
| Accessibility and safety (not a rule, but part of "polished") | Reduced motion and low flash options planned in task 20, visual cues for important sounds in task 19. No rapid full-screen flashes by design | PLANNED (tasks 19, 20) |

## Optional bonus prizes (all optional, none needed)

| Bonus | What it needs | Status |
|---|---|---|
| Best Demo | Nothing extra | Automatic |
| Social Blitz | A public post starting with `#KiroweenHackathon26`, posted during the Submission Period, with the URL in the form | Optional |
| Bonus Blog Prize | A public blog post about Kiro and the project, mentioning Kiroween 2026, published during the Submission Period | Optional |
| Student, Startup, Ghost of Kiroween Past, Kiro Crew | Only if you qualify. Check the rules | Not assessed |

## Before you click Submit

1. `npm run check:submission` reports no FAIL.
2. LICENSE replaced; GitHub About section shows the license.
3. Repo is public; `.kiro` visible on GitHub.
4. Live URL opens in a private window with no login.
5. Video is public, under 3:00, link added.
6. Kiro write-up and description pasted into the form.
7. Submit before **4 Dec 2026, 2:00 PM PT**. Do not push after that.
