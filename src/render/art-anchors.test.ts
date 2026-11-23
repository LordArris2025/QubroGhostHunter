import { describe, expect, it } from 'vitest';
import manifestJson from '../../public/art/manifest.json';
import { findAnchors, layoutFromAnchors } from './art-anchors';
/** The real manifest the game fetches at runtime. */
const manifest: unknown = manifestJson;
describe('art anchors from the manifest', () => {
  it('finds the pontianak anchors in the real manifest', () => {
    const a = findAnchors(manifest, 'pontianak.svg');
    expect(a).not.toBeNull();
    expect(a?.worldHeightMeters).toBeGreaterThan(1);
  });
  it('places the feet anchor worldHeightMeters below the top, and the eye centre at the origin', () => {
    const a = findAnchors(manifest, 'pontianak.svg');
    if (!a) throw new Error('no anchors');
    const l = layoutFromAnchors(a);
    const top = l.offsetY + l.height / 2;
    const feetY = top - (a.feet[1] / a.viewBox[1]) * l.height;
    const eyeY = top - (a.eyeCenter[1] / a.viewBox[1]) * l.height;
    const eyeX = l.offsetX - l.width / 2 + (a.eyeCenter[0] / a.viewBox[0]) * l.width;
    expect(top - feetY).toBeCloseTo(a.worldHeightMeters, 6);
    expect(eyeY).toBeCloseTo(0, 6);
    expect(eyeX).toBeCloseTo(0, 6);
  });
  it('returns null for a missing file or broken anchors', () => {
    expect(findAnchors(manifest, 'no-such.svg')).toBeNull();
    expect(findAnchors(null, 'pontianak.svg')).toBeNull();
    expect(findAnchors({ assets: [{ file: 'x.svg', viewBox: [1, 1], eyeCenter: [0, 0], feet: [0, 0], worldHeightMeters: 1 }] }, 'x.svg')).toBeNull();
  });
});
