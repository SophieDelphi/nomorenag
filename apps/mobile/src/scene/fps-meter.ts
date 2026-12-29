export interface FpsSample {
  /** Frames rendered per second over the last window. */
  fps: number;
  /** Longest gap between two frames in the last window, in milliseconds. */
  worstFrameMs: number;
}

/**
 * Counts frames and reports once per window. Feed it the frame timestamp
 * (milliseconds) on every frame; it returns a sample when a window closes.
 */
export class FpsMeter {
  private windowStart: number | null = null;
  private lastFrame: number | null = null;
  private frames = 0;
  private worst = 0;

  constructor(private readonly windowMs = 500) {}

  tick(now: number): FpsSample | null {
    if (this.windowStart === null || this.lastFrame === null) {
      this.windowStart = now;
      this.lastFrame = now;
      return null;
    }
    this.frames += 1;
    this.worst = Math.max(this.worst, now - this.lastFrame);
    this.lastFrame = now;

    const elapsed = now - this.windowStart;
    if (elapsed < this.windowMs) return null;

    const sample = { fps: (this.frames * 1000) / elapsed, worstFrameMs: this.worst };
    this.windowStart = now;
    this.frames = 0;
    this.worst = 0;
    return sample;
  }
}
