import { describe, expect, it } from 'vitest';
import manifestJson from '../../public/art/manifest.json';
import { anchorOffset, findAnchors, layoutFromAnchors } from './art-anchors';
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
  it('v32: has the open-mouth layer and its anchor, a little below the eyes', () => {
    const a = findAnchors(manifest, 'pontianak.svg');
    if (!a?.mouthCenter) throw new Error('no mouth anchor');
    expect(a.mouthFile).toBe('pontianak-mouth-open.svg');
    const m = anchorOffset(a, a.mouthCenter);
    expect(m.y).toBeLessThan(-0.05);
    expect(m.y).toBeGreaterThan(-0.2);
    expect(Math.abs(m.x)).toBeLessThan(0.05);
    expect(anchorOffset(a, a.eyeCenter)).toEqual({ x: 0, y: -0 });
  });
  it('v32: has the two hand layers in two poses and the wrist pivots at the cuffs, below the eyes', () => {
    const a = findAnchors(manifest, 'pontianak.svg');
    if (!a?.wrists || !a.handFiles) throw new Error('no hand anchors');
    expect(a.handFiles.left.claw).toBe('pontianak-hand-left-claw.svg');
    expect(a.handFiles.right.open).toBe('pontianak-hand-right-open.svg');
    const l = anchorOffset(a, a.wrists[0]);
    const r = anchorOffset(a, a.wrists[1]);
    expect(l.x).toBeLessThan(0);
    expect(r.x).toBeGreaterThan(0);
    expect(l.y).toBeLessThan(-0.6);
  });
  it('v32: the arm joints run down from the shoulder to the elbow to the wrist', () => {
    const a = findAnchors(manifest, 'pontianak.svg');
    if (!a?.shoulders || !a.elbows || !a.wrists) throw new Error('no arm anchors');
    expect(a.frontFile).toBe('pontianak-front.svg');
    for (const i of [0, 1] as const) {
      expect(a.shoulders[i][1]).toBeLessThan(a.elbows[i][1]);
      expect(a.elbows[i][1]).toBeLessThan(a.wrists[i][1]);
    }
  });
  it('v34: the toyol has jointed arms and legs, its eyes about 0.67 m above its feet', () => {
    const a = findAnchors(manifest, 'toyol.svg');
    if (!a?.shoulders || !a.elbows || !a.wrists || !a.hips || !a.knees) throw new Error('no toyol joints');
    expect(a.frontFile).toBe('toyol-front.svg');
    expect(a.ragFile).toBe('toyol-rag.svg');
    for (const i of [0, 1] as const) {
      expect(a.shoulders[i][1]).toBeLessThan(a.elbows[i][1]);
      expect(a.elbows[i][1]).toBeLessThan(a.wrists[i][1]);
      expect(a.knees[i][1]).toBeLessThan(a.hips[i][1]); // crouched: the knees are up beside the chest
      expect(a.hips[i][1]).toBeLessThan(a.feet[1]);
    }
    const eyesUp = -anchorOffset(a, a.feet).y;
    expect(eyesUp).toBeGreaterThan(0.6);
    expect(eyesUp).toBeLessThan(0.75);
  });
  it('v36: the orang minyak has jointed limbs: arms up the wall, legs splayed down, no rag', () => {
    const a = findAnchors(manifest, 'orang-minyak.svg');
    if (!a?.shoulders || !a.elbows || !a.wrists || !a.hips || !a.knees) throw new Error('no orang minyak joints');
    expect(a.frontFile).toBe('orang-minyak-front.svg');
    expect(a.ragFile).toBeUndefined();
    for (const i of [0, 1] as const) {
      expect(a.wrists[i][1]).toBeLessThan(a.shoulders[i][1]); // the hands reach up the wall
      expect(a.shoulders[i][1]).toBeLessThan(a.hips[i][1]);
      expect(a.hips[i][1]).toBeLessThan(a.feet[1]);
    }
    expect(a.shoulders[0][0]).toBeLessThan(a.shoulders[1][0]);
  });
});
