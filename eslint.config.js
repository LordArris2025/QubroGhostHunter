import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // src/game must stay pure: no Three.js, no DOM, no Web Audio.
    files: ['src/game/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['three', 'three/*', '../render/*', '../audio/*', '../ui/*'] },
      ],
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'navigator',
        'AudioContext',
        'requestAnimationFrame',
        'localStorage',
      ],
      // v31: tech.md says no Math.random in src/game (use the seeded RNG in rng.ts); now enforced.
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use the seeded RNG in src/game/rng.ts.' },
      ],
    },
  },
);
