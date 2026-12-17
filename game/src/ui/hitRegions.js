// Hit-testing for clickable regions returned by the renderer each frame.
export function hitTest(regions, x, y) {
  if (!regions) return null;
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}
