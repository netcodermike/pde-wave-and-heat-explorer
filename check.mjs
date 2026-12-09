import {test} from 'node:test';
import assert from 'node:assert/strict';
import {app, solvePde} from './app.mjs';

test(app.title, () => app.check());

const heat = {equation:'heat', boundary:'periodic', profile:'pulse', rate:.6, duration:.8};
test('rejects unsupported and non-finite inputs before computation', () => {
  for (const changes of [{rate:0},{rate:Infinity},{duration:NaN},{equation:'typo'},{boundary:'typo'},{profile:'typo'}]) {
    assert.throws(() => solvePde({...heat,...changes}), RangeError);
  }
  assert.throws(() => solvePde(heat, 4.2), RangeError);
});

test('periodic heat diffusion retains its spatial mean through every frame', () => {
  const {frames, dt, alpha} = solvePde(heat);
  assert.equal(frames.length, 101);
  assert.ok(dt > 0 && alpha <= .44);
  const mass = frame => frame.reduce((sum, value) => sum + value, 0);
  assert.ok(frames.every(frame => Math.abs(mass(frame) - mass(frames[0])) < 1e-10));
});
