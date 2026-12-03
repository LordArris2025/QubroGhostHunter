# Compliance: Kiroween 2026 rule to evidence

Project: Qubro Ghost Hunter. Category: **Costume Contest** (haunting, polished UI).
Source of the rules: [Kiroween 2026 overview](https://kiroween.devpost.com/) and
[Official Rules](https://kiroween.devpost.com/rules), read on 2026-11-21 and read again in full on 2026-11-27 (the rules were last updated on 16 Nov 2026, to include residents of Australia).
Check again before submitting: rules can be updated.

Key dates (from the rules): Submission Period 30 Oct 2026 to **4 Dec 2026, 2:00 PM Pacific Time** (5 Dec, 6:00 AM in Malaysia). Judging Period 16 Dec 2026 to 29 Jan 2027, 1:00 PM PT. Winners on or around 3 Feb 2027.
Owner's own target (v11 plan): everything ready by 29 Nov 2026, feature freeze at the end of 27 Nov.
Status on 2026-12-04: the build is at v62 (v62: the live game checked, and the optional blog and social post not entered, documents only; v61: the log entry for v60, documents only; v60: the license is now AGPL-3.0, no game code changed; v59: the models and the texts for the Devpost form, documents only; v58: the demo video link, documents only; v57: credit for the synthetic narration, documents only; v56: shorter notes, documents only; v55: one steering line reworded, documents only; v54: the blog post brought up to date, documents only; v53: the good ghost on the lane, who drops a notebook with a warning; v52: a content note on the title screen; v51: the warnings in the rules, documents only; v50: shorter notes, documents only; v49: the blog post and its pictures, documents only; v48: a system diagram and the setup, documents only; v47: a brighter orang minyak picture; v46: a picture of every ghost in README and JUDGES, documents only; v45: 30 s to look round the hall, a deep "woof"; v44: the dog's bark and howl; v43: new outside scenery; v39 to v42 were documents only); what is left is outside the code (rows marked PENDING).
No changes to a submission after the deadline.

Status words: **VERIFIED** (checked in code or by script), **IN PROGRESS** (being built),
**PENDING** (needs an action outside the code), **FAIL** (blocks submission until fixed).

Automatic check: `npm run check:submission` (see `tools/submission-check.mjs`).

| Rule | Evidence | Status |
|---|---|---|
| Working software application built with Kiro | Kiro IDE for steering, spec, implementation, art generators and documents; Kiro CLI headless as a second checker and, with the Chrome DevTools MCP, for frame-rate measurement; proof in `docs/evidence/`. Write-up in [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md), per-task record in [docs/kiro-log.md](docs/kiro-log.md). The game is playable from the title to a win or lose card (v62: 207 tests, build passes) | VERIFIED |
| New project, built during 30 Oct to 4 Dec 2026 | Repository started on 2026-11-21 from an empty folder. No earlier code reused. Only public libraries (see [CREDITS.md](CREDITS.md)). Local git history: 32 commits from 2026-11-21 to 2026-11-26 (checked 2026-11-26, v40) | VERIFIED |
| Disclose pre-existing code | None. All libraries are listed in CREDITS.md | VERIFIED |
| Category fits: Costume Contest (haunting UI, spooky design that helps the function) | Fog, scarce light and synthesized sound are the main feature ([style-and-atmosphere.md](.kiro/steering/style-and-atmosphere.md)). Built (v43): the graveyard lane of Malay batu nisan, the front yard (an abandoned car, a stable, a fountain) and the ruined manor outside, the dark hall, a level menu, pontianak, toyol and orang minyak with jointed art, the phone-style HUD (status line, life bar, menus) and the paper notebook. The scares carry information (silence before an attack, the inverted cry, captions with a side, the tracker): see [JUDGES.md](JUDGES.md) | VERIFIED |
| Public GitHub repository (not GitLab or Bitbucket) with all source, assets and instructions | Repo `LordArris2025/QubroGhostHunter` on GitHub. On 2026-12-04 the public GitHub API returned 200 without a login: the repository is **public**, and its `.kiro` folder and files open without a login. Keep it public until judging ends. README has run and build instructions | VERIFIED (2026-12-04) |
| The repository holds the **full source**, not a compiled build (rules: all necessary source code, assets and instructions) | `src/`, `index.html`, config, tests, assets and docs are all in the repo. Nothing is minified or hidden. Anyone can read and copy the code once it is public: that is part of the open source rule | VERIFIED |
| Open source license file, detectable in the repo's About section | `LICENSE` is the standard, unmodified text of the **GNU Affero General Public License v3.0** (AGPL-3.0, OSI-approved), taken from GitHub's own license list so that GitHub detects it. The copyright notice (2026 LordArris2025) is in the README, and `package.json` has `"license": "AGPL-3.0-only"`. v1 to v59 used the MIT License, and on 2026-12-04 GitHub showed "MIT License" for the public repository. GitHub detects a license by matching its text, so keep the file unchanged. On 2026-12-04, after the v61 push, GitHub's API reported "GNU Affero General Public License v3.0" (AGPL-3.0) for the repository; the About section uses the same detection | VERIFIED (2026-12-04) |
| `/.kiro` at the repo root, not in `.gitignore` | `.kiro/steering`, `.kiro/specs` exist. `.gitignore` has no `.kiro` entry (the check script fails if one appears, even in a comment) | VERIFIED |
| URL to a working app, free, no login, until judging ends | GitHub Pages via `.github/workflows/deploy.yml`, base path `/QubroGhostHunter/`. The owner turned Pages on (Source: GitHub Actions) on 2026-12-04, and the v61 push and a manual run both deployed. Checked on 2026-12-04 at 02:28 without a login: https://lordarris2025.github.io/QubroGhostHunter/ returns 200, its script is the v61 build, all 60 art files (59 SVG and the manifest) return 200, and headless Chrome showed the title screen and the lane with the good ghost. Keep the site online until judging ends (29 Jan 2027) | VERIFIED (2026-12-04) |
| Platform: runs as intended | Desktop browser, keyboard and mouse. Checked in Chrome only (headless screenshots, Chrome DevTools MCP, the owner's runs). Edge and Firefox not tested | PENDING (Edge, Firefox) |
| Text description of features and functionality | [docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md), aligned with the build in v40 | VERIFIED (paste into the form) |
| Demo video under 3 minutes, public on YouTube, shows the project running on its device | https://youtu.be/1dQL-_obL3k: 2:51 (171 s), published on 28 Nov 2026 (Pacific time). Checked on 2026-11-29 through the Chrome DevTools MCP: public (not unlisted or private) and playable. Its chapters cover the lane and the good ghost, the yard and the door, the hall, catching the ghosts, and Kiro. The link is in README, JUDGES, the Devpost text and the blog post. The agent did not watch the video | VERIFIED (public, under 3:00) |
| Video has no third-party trademarks or copyrighted music | Game audio is synthesized with Web Audio. The narration is a synthetic voice, credited in [CREDITS.md](CREDITS.md). The YouTube description says there is no third-party music; the agent did not listen to the video | VERIFIED so far (owner's statement) |
| Write-up on how Kiro was used (IDE, agents, hooks, specs, steering, MCP, PBT, powers) | [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md), one section per question with proof in `docs/evidence/`: all four hooks fired live (protect-steering since v28, the save hook v33 and v35, both post-task hooks v36); `docs-keeper` run twice and checked; the Chrome DevTools MCP used in v10 to v37 and in v43 (where its console check found a real bug); Kiro Web, Crew and powers not used, said plainly | VERIFIED |
| Third-party SDKs, APIs, data used within their terms | Three.js, Vite, TypeScript, Vitest, fast-check, ESLint, typescript-eslint: all MIT or Apache-2.0. No runtime APIs, no backend | VERIFIED |
| Fonts and assets licensed for use | v43: the graves, the yard and the old car are modelled in code at runtime (canvas textures, no image or model files); the owner's photos of batu nisan and of an abandoned car were a mood reference only, and nothing from them is in the build. Art: 59 original SVG files in `public/art/` (v53: the good ghost, the pontianak's daughter in a white baju kurung, our own invention, from `tools/art/anak_pontianak.py`; v36: the orang minyak in jointed layers from `tools/art/orang_minyak.py`, no gore; v34: the toyol in 14 jointed layers from `tools/art/toyol.py`, the approved look, no baby body, no gore) including `pontianak.svg` (rev2, approved; corrected in v31 from 26) and, from v32, its layers (open mouth with fangs and a little blood only, arms, hands with sharp nails), all generated, none drawn by hand, generated by our own code in `tools/art/` (AGPL-3.0, listed in CREDITS.md), no third-party art. Fonts: none bundled; the notebook uses system cursive fonts (`src/ui/notes.ts`), the HUD uses `system-ui`. Any font added later must be openly licensed and listed in CREDITS.md. The pontianak's tongue is our own invention (not folklore), labelled as such in design and code | VERIFIED |
| Submission materials in English | All docs, UI text and the video will be in English | VERIFIED |
| Original work, no IP infringement | Manor, ghosts, art, notes and HUD are original. Folklore figures are public traditions with our own designs, and the manor uses public architectural styles only (Second Empire, Gothic Revival). No brands, no real people (the v43 car is a generic 1950s saloon with no make or badge) | VERIFIED |
| No sponsor funding or preferential support beyond the hackathon's own offer | Only hackathon-provided Kiro credits, if requested. Nothing else | VERIFIED (confirm yourself) |
| Eligibility: age of majority, country not excluded, team of at most 3 | Entrant to confirm on the Devpost form. The rules list excluded countries | PENDING (entrant) |
| Accessibility and safety (not a rule, but part of "polished") | Built: captions for 51 of the 52 sound cues, all but the flashlight click (`src/audio/captions.ts`), reduced motion from the OS setting, low-flash mode (`L`), the hurt signal is a slow red edge, no rapid full-screen flashes, a limiter on the master, and (v52) a content note on the title screen: horror, sudden screams, a flickering flashlight, `L` for low-flash, `M` for sound. Not built: volume and quality settings | VERIFIED (partly; settings planned) |

## Warnings in the rules (what can disqualify an entry)

Every warning in the rules and the overview page, checked on 2026-11-27. Neither page asks for a content warning in the game, the video or the form.

| Warning in the rules | What we do | Status |
|---|---|---|
| "Do NOT add the /.kiro directory or sub-folders to your .gitignore, as this could disqualify your submission." | `.kiro/` stays committed; `check:submission` fails if `.gitignore` names it | VERIFIED |
| "Insufficient use of Kiro will result in disqualification at the Judges' sole discretion." | Kiro use is shown in [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md), [docs/kiro-log.md](docs/kiro-log.md) and `docs/evidence/` | VERIFIED |
| Only new projects: projects started before 30 Oct 2026, including Kiroween 2025 projects, are not eligible | Started on 2026-11-21 from an empty folder | VERIFIED |
| Entrants "must disclose any other pre-existing code or work incorporated into the Project" | None. "Disclosures" in [docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md); libraries in [CREDITS.md](CREDITS.md) | VERIFIED (paste into the form) |
| "No extensions will be granted. Late Submissions will not be accepted." After the Submission Period, the submission cannot be changed | Submit before 4 Dec 2026, 2:00 PM PT (5 Dec, 6:00 AM in Malaysia); save a draft on Devpost early | PENDING (owner) |
| The project must stay free and open to the judges until the Judging Period ends (29 Jan 2027, 1:00 PM PT). "Failure to provide access to the Project for testing when requested may result in disqualification." | After submitting, keep the repository public and GitHub Pages on until then | PENDING (owner, after submitting) |
| The video "must not include third party trademarks, or copyrighted music or other material" without permission | Only the game's own synthesized sound and a credited synthetic narration; the YouTube description says there is no third-party music | Done (owner's statement; the agent did not listen) |
| Social Blitz: the post must start with `#KiroweenHackathon26`. "Social profiles that do not match other submission details may be disqualified." Posts are judged on "original thoughts vs AI writing" | Post from your own account, matching your Devpost details, in your own words | Not entered (owner's choice, v62) |
| Bonus Blog: the post "must mention it is being written as part of the Kiroween 2026 hackathon" and must be published during the Submission Period | [docs/BLOG_POST.md](docs/BLOG_POST.md) says so at the top and at the end, but it was not published | Not entered (owner's choice, v62) |
| Kiro credits: request by 1 Dec 2026, 12:00 PM PT (2 Dec, 4:00 AM in Malaysia); redeem by 4 Dec. "Expired credit codes will not be replaced." | Only if more credits are needed | Optional |
| Winners: identity and role are verified, and tax forms may be needed (W-8BEN for residents outside the US), returned within 10 business days | Only if a prize is won | Note |

Judges may score from the text, the images and the video alone, without playing, and the judging may use automated AI-driven analysis. So the Devpost text, the gallery pictures and the video must be complete and accurate.

## Optional bonus prizes (all optional, none needed)

| Bonus | What it needs | Status |
|---|---|---|
| Best Demo | Nothing extra | Automatic |
| Social Blitz | A public post starting with `#KiroweenHackathon26`, posted during the Submission Period, with the URL in the form | Not entered (owner's choice, v62) |
| Bonus Blog Prize | A public blog post about Kiro and the project, mentioning Kiroween 2026, published during the Submission Period | Not entered (owner's choice, v62). The post written in v49, [docs/BLOG_POST.md](docs/BLOG_POST.md), stays in the repository as the story of how the game was built; it was not published |
| Student, Startup, Ghost of Kiroween Past, Kiro Crew | Only if you qualify. Check the rules | Not assessed |

## Before you click Submit

1. `npm run check:submission` reports no FAIL.
2. LICENSE unchanged (AGPL-3.0 since v60); after the push the GitHub About section shows "AGPL-3.0 license".
3. Repo is public; `.kiro` visible on GitHub.
4. Live URL opens in a private window with no login.
5. Video is public, under 3:00, and the video placeholder is replaced in README, JUDGES and the Devpost text. Done in v58: https://youtu.be/1dQL-_obL3k (2:51, public).
6. Kiro write-up and description pasted into the form.
7. Submit before **4 Dec 2026, 2:00 PM PT** (5 Dec, 6:00 AM in Malaysia). Do not push after that.
8. In the form, choose the category **Costume Contest**. The blog and social post bonuses are not entered (v62), so leave them unticked.
9. After submitting, keep the repository public and GitHub Pages on until the Judging Period ends (29 Jan 2027, 1:00 PM PT).
