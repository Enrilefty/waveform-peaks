export type WaveformJson = {
  duration: number;
  peaks: number[];
  v: 1;
};

export function downsamplePeaks(samples: Float32Array, count = 1024): number[] {
  if (!Number.isSafeInteger(count) || count < 1 || samples.length === 0) return [];
  const peaks = Array.from({ length: count }, (_, index) => {
    const start = Math.floor((index * samples.length) / count);
    const end = Math.max(start + 1, Math.floor(((index + 1) * samples.length) / count));
    let peak = 0;
    for (let sampleIndex = start; sampleIndex < end && sampleIndex < samples.length; sampleIndex += 1) {
      const sample = samples[sampleIndex] ?? 0;
      if (Number.isFinite(sample)) peak = Math.max(peak, Math.abs(sample));
    }
    return peak;
  });
  const maximum = peaks.reduce((largest, peak) => Math.max(largest, peak), 0);
  return maximum > 0 ? peaks.map((peak) => Number((peak / maximum).toFixed(4))) : peaks;
}

export function validWaveform(value: unknown): value is WaveformJson {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<WaveformJson>;
  if (
    candidate.v !== 1 ||
    typeof candidate.duration !== "number" ||
    !Number.isFinite(candidate.duration) ||
    candidate.duration <= 0 ||
    !Array.isArray(candidate.peaks) ||
    candidate.peaks.length < 256 ||
    candidate.peaks.length > 4096
  ) {
    return false;
  }

  for (let index = 0; index < candidate.peaks.length; index += 1) {
    if (!Object.hasOwn(candidate.peaks, index)) return false;
    const peak = candidate.peaks[index];
    if (typeof peak !== "number" || !Number.isFinite(peak) || peak < 0 || peak > 1) return false;
  }
  return true;
}
