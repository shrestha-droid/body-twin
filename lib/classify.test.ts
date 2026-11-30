import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, countByBucket, finalizeTests, organStatuses, resolveOrgan, worstStatus } from './classify';
import { SAMPLE_RAW } from './sample';

test('1: classify(5, null, null) -> unknown', () => {
  assert.equal(classify(5, null, null), 'unknown');
});

test('2: classify(null, 1, 2) -> unknown', () => {
  assert.equal(classify(null, 1, 2), 'unknown');
});

test('3: classify(NaN, 1, 2) -> unknown', () => {
  assert.equal(classify(NaN, 1, 2), 'unknown');
});

test('4: classify(5, 10, 2) (inverted) -> unknown', () => {
  assert.equal(classify(5, 10, 2), 'unknown');
});

test('5: classify(70, 70, 100) and classify(100, 70, 100) -> normal both', () => {
  assert.equal(classify(70, 70, 100), 'normal');
  assert.equal(classify(100, 70, 100), 'normal');
});

test('6: classify(108, 70, 100) -> borderline', () => {
  assert.equal(classify(108, 70, 100), 'borderline');
});

test('7: classify(110, 70, 100) (exactly 10%) -> borderline', () => {
  assert.equal(classify(110, 70, 100), 'borderline');
});

test('8: classify(111, 70, 100) -> high', () => {
  assert.equal(classify(111, 70, 100), 'high');
});

test('9: classify(150, 70, 100) (exactly 50%) -> high', () => {
  assert.equal(classify(150, 70, 100), 'high');
});

test('10: classify(151, 70, 100) -> critical', () => {
  assert.equal(classify(151, 70, 100), 'critical');
});

test('11: classify(60, 70, 100) -> low', () => {
  assert.equal(classify(60, 70, 100), 'low');
});

test('12: classify(9, 30, 100) -> critical', () => {
  assert.equal(classify(9, 30, 100), 'critical');
});

test('13: classify(228, null, 200) (one-sided) -> high', () => {
  assert.equal(classify(228, null, 200), 'high');
});

test('14: classify(38, 40, null) (one-sided) -> borderline', () => {
  assert.equal(classify(38, 40, null), 'borderline');
});

test('15: classify(-1, 0, 5) (zero bound) -> low', () => {
  assert.equal(classify(-1, 0, 5), 'low');
});

test('16: resolveOrgan(SGPT (ALT), blood) -> liver', () => {
  assert.equal(resolveOrgan('SGPT (ALT)', 'blood'), 'liver');
});

test('17: resolveOrgan fallback and unknown', () => {
  assert.equal(resolveOrgan('Mystery marker', 'heart'), 'heart');
  assert.equal(resolveOrgan('Mystery marker', 'spleen'), 'other');
});

test('18: worstStatus empty and mixed', () => {
  assert.equal(worstStatus([]), 'none');
  assert.equal(worstStatus(['normal', 'borderline', 'unknown']), 'borderline');
});

test('19: countByBucket(finalizeTests(SAMPLE_RAW))', () => {
  assert.deepEqual(countByBucket(finalizeTests(SAMPLE_RAW)), {
    inRange: 8,
    borderline: 5,
    outOfRange: 7,
    unknown: 1,
  });
});

test('20: organStatuses(finalizeTests(SAMPLE_RAW))', () => {
  assert.deepEqual(organStatuses(finalizeTests(SAMPLE_RAW)), {
    blood: 'low',
    heart: 'high',
    liver: 'high',
    kidneys: 'high',
    thyroid: 'high',
    pancreas: 'borderline',
    bones: 'critical',
    lungs: 'none',
    stomach: 'none',
    intestines: 'none',
    other: 'none',
  });
});
