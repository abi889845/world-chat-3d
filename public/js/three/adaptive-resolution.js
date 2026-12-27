/** Turunkan resolusi render HANYA saat FPS rendah; naikkan lagi saat perangkat sanggup. */
export function createAdaptiveResolution(renderer) {
  const max = renderer.getPixelRatio(), min = Math.min(max, 0.75);
  let ratio = max, frames = 0, start = performance.now();
  return () => {
    frames++;
    const now = performance.now(), span = now - start;
    if (span < 2000) return;
    const fps = (frames * 1000) / span;
    frames = 0; start = now;
    if (span > 4000) return; // tab sempat tidak aktif
    const next = fps < 28 ? Math.max(min, ratio - 0.15) : fps > 50 ? Math.min(max, ratio + 0.1) : ratio;
    if (next !== ratio) renderer.setPixelRatio((ratio = next));
  };
}
