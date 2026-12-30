import { downsamplePeaks, validWaveform } from "waveform-peaks";

const samples = new Float32Array([0, -0.5, 0.25, 1]);
const peaks = downsamplePeaks(samples, 2);
const savedShape = {
  duration: 2.5,
  peaks: downsamplePeaks(samples, 256),
  v: 1,
};

console.log("Synthetic peak buckets:", JSON.stringify(peaks));
console.log("Synthetic waveform shape is valid:", validWaveform(savedShape));
