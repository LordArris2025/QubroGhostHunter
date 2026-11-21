# Structure

```
.kiro/steering/        steering docs
.kiro/specs/qubro-ghost-hunter/   requirements.md, design.md, tasks.md
docs/kiro-log.md       per-task log
src/main.ts            entry point, wires modules together
src/game/              pure logic + *.test.ts (no Three.js / DOM)
src/render/            Three.js scene, camera, fog, lights (task 3+)
src/audio/             Web Audio engine (task 7)
src/ui/                phone HUD, handwritten notes, menus (tasks 9, 10, 13)
public/                static assets
```

## Conventions
- Tests live next to the module: `foo.ts` and `foo.test.ts`.
- Dependency direction: `render`, `audio`, `ui` may import `game`. `game` imports nothing from them.
- One responsibility per module. Prefer small named exports over classes.
- Files are kebab-case or single lowercase words. Types are PascalCase.
