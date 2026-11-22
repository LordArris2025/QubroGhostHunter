# Privacy

Qubro Ghost Hunter is a static website. There is no backend, no account, no analytics,
no advertising and no cookies.

- **Data collected:** none. Nothing is sent from the game to any server after the page loads.
- **Audio:** sound is synthesized in the browser with the Web Audio API. It starts only after
  you click. The microphone is never used.
- **Storage:** none yet. If settings (volume, reduced motion) are saved later, they will stay in
  your browser's `localStorage` and this file will be updated.
- **Development tools (not part of the game):** the developer uses the Chrome DevTools MCP server
  to test the game on `localhost`. It runs with a throwaway browser profile, and its usage statistics and
  CrUX lookups are turned off (`.kiro/settings/mcp.json`). Players are not affected.
- **Hosting:** GitHub Pages serves the files. GitHub may log requests under its own policy.
