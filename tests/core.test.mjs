import { test } from "node:test";
import assert from "node:assert/strict";
import { downsamplePeaks, validWaveform } from "waveform-peaks";

test("downsamples and normalizes absolute sample peaks", () => {
  assert.deepEqual(downsamplePeaks(new Float32Array([0, -0.5, 0.25, 1]), 2), [0.5, 1]);
});

test("keeps silence finite", () => {
  assert.deepEqual(downsamplePeaks(new Float32Array(100), 4), [0, 0, 0, 0]);
});

test("uses 1024 buckets by default", () => {
  assert.equal(downsamplePeaks(new Float32Array([0, 1])).length, 1024);
});

test("returns an empty list for empty samples or a non-positive count", () => {
  assert.deepEqual(downsamplePeaks(new Float32Array(), 4), []);
  assert.deepEqual(downsamplePeaks(new Float32Array([1]), 0), []);
  assert.deepEqual(downsamplePeaks(new Float32Array([1]), -1), []);
});

test("returns an empty list for non-integer or non-finite counts", () => {
  assert.deepEqual(downsamplePeaks(new Float32Array([1]), 1.5), []);
  assert.deepEqual(downsamplePeaks(new Float32Array([1]), Number.NaN), []);
  assert.deepEqual(downsamplePeaks(new Float32Array([1]), Number.POSITIVE_INFINITY), []);
});

test("supports more buckets than input samples", () => {
  assert.deepEqual(downsamplePeaks(new Float32Array([-0.5, 1]), 4), [0.5, 0.5, 1, 1]);
});

test("ignores non-finite samples and keeps the output finite", () => {
  const peaks = downsamplePeaks(new Float32Array([1, Number.NaN, Number.POSITIVE_INFINITY, -0.5]), 4);
  assert.deepEqual(peaks, [1, 0, 0, 0.5]);
  assert.ok(peaks.every(Number.isFinite));
});

test("rounds normalized peaks to four decimal places", () => {
  const peaks = downsamplePeaks(new Float32Array([0.123456, 1]), 2);
  assert.deepEqual(peaks, [0.1235, 1]);
});

test("accepts the minimum valid waveform length", () => {
  assert.equal(validWaveform({ duration: 60, peaks: Array(256).fill(0.5), v: 1 }), true);
});

test("rejects a waveform shorter than the minimum", () => {
  assert.equal(validWaveform({ duration: 60, peaks: Array(255).fill(0.5), v: 1 }), false);
});

test("accepts the maximum valid waveform length", () => {
  assert.equal(validWaveform({ duration: 60, peaks: Array(4096).fill(0), v: 1 }), true);
});

test("rejects a waveform longer than the maximum", () => {
  assert.equal(validWaveform({ duration: 60, peaks: Array(4097).fill(0), v: 1 }), false);
});

test("rejects non-finite and out-of-range peaks", () => {
  for (const peak of [Number.NaN, Number.POSITIVE_INFINITY, -0.01, 1.01]) {
    const peaks = Array(256).fill(0.5);
    peaks[10] = peak;
    assert.equal(validWaveform({ duration: 60, peaks, v: 1 }), false);
  }
});

test("rejects sparse peak arrays", () => {
  const peaks = Array(256);
  peaks[0] = 0.5;
  assert.equal(validWaveform({ duration: 60, peaks, v: 1 }), false);
});

test("requires a finite positive duration", () => {
  for (const duration of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(validWaveform({ duration, peaks: Array(256).fill(0), v: 1 }), false);
  }
});

test("requires version 1", () => {
  assert.equal(validWaveform({ duration: 60, peaks: Array(256).fill(0.5), v: 2 }), false);
});

test("rejects non-object values and non-array peaks", () => {
  assert.equal(validWaveform(null), false);
  assert.equal(validWaveform("waveform"), false);
  assert.equal(validWaveform({ duration: 60, peaks: "0.5", v: 1 }), false);
});
