# Structure

```
.kiro/steering/        steering docs
.kiro/specs/qubro-ghost-hunter/   requirements.md, design.md, tasks.md
.kiro/hooks/, .kiro/agents/, .kiro/settings/mcp.json   Kiro automation
docs/                  ARCHITECTURE, USER_GUIDE, KIRO_USAGE, TRACEABILITY, kiro-log, playtest notes
docs/evidence/         raw transcripts (Kiro CLI, MCP)
src/main.ts            entry point, wires modules together
src/game/              pure logic + *.test.ts (no Three.js / DOM / Web Audio)
src/render/            Three.js scene, camera, lights, manor, ghost sprites
src/audio/             Web Audio engine (synthesized, no sound files)
src/ui/                prologue, phone HUD, notes, Field Guide, menus
public/art/            original SVG art + manifest.json (generated, do not hand-edit)
tools/art/             seeded generators for public/art/ (bash tools/art/build.sh)
tools/                 submission check, perf prompt
owner/                 private owner tools, in .gitignore, never read by agents unless asked
```

## Conventions

- Tests live next to the module: `foo.ts` and `foo.test.ts`.
- Dependency direction: `render`, `audio`, `ui` may import `game`. `game` imports nothing from them.
- One responsibility per module. Prefer small named exports over classes.
- Files are kebab-case or single lowercase words. Types are PascalCase.
- Art is placed using the anchor points in `public/art/manifest.json`, not guessed numbers.
  To change art, change the generator in `tools/art/` and rebuild.
- Ghost data (conditions, points, tier) lives in one table in `src/game/`, so a tier can be
  switched off in one place when scope is cut.
