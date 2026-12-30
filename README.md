# Waveform Peaks

Turn a `Float32Array` of audio samples into normalized peaks for a waveform display. Validate the saved waveform before rendering it.

The library runs in a browser or Node.js with zero runtime dependencies. It works on decoded samples in memory.

## Install and run locally

Requires Node.js 22.18 or newer and npm.

~~~sh
git clone https://github.com/Enrilefty/waveform-peaks.git
cd waveform-peaks
npm ci
npm test
npm run demo
npm pack --dry-run
~~~

The only package dependency is TypeScript for building declarations and JavaScript. Runtime code uses built-in JavaScript features.

## Public API

The root entry point exports downsamplePeaks, validWaveform and WaveformJson.

downsamplePeaks accepts a Float32Array and an optional positive integer bucket count. It calculates the maximum absolute sample in each bucket, scales the largest bucket to 1, and rounds normalized values to four decimal places. Silence produces zero peaks. Empty input, zero or negative counts, and non-integer or non-finite counts return an empty array. Non-finite sample values are ignored as zero.

validWaveform is a runtime guard for version 1 waveform data. Duration must be finite and positive. Peaks must be a dense array with 256 through 4096 finite numbers in the inclusive range 0 through 1.

## Example

Each bucket keeps the largest absolute sample. The strongest bucket scales to 1. Use a small count for a quick preview or the default 1,024 peaks for a saved waveform.

~~~js
import { downsamplePeaks, validWaveform } from "waveform-peaks";

const samples = new Float32Array([0, -0.5, 0.25, 1]);
console.log(downsamplePeaks(samples, 2)); // [0.5, 1]

const waveform = { v: 1, duration: 2.5, peaks: downsamplePeaks(samples) };
console.log(validWaveform(waveform)); // true
~~~

See the [runnable demo](examples/demo.mjs) for a synthetic example. For a real recording, use the duration in seconds from your audio decoder.

## License

[MIT](LICENSE)
