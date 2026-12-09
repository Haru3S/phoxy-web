export function fieldSize(width: number, height: number, cellWidth = 11, cellHeight = 11) {
  const w = Math.max(1, width), h = Math.max(1, height);
  const cw = Math.max(1, cellWidth), ch = Math.max(1, cellHeight);
  // Reserve 1.5-2 cells at each edge, including outward rounding.
  const scale = Math.min(1, (1400 - 4 * cw) / w, (900 - 4 * ch) / h);
  const renderWidth = (Math.ceil(w * scale / cw) + 3) * cw;
  const renderHeight = (Math.ceil(h * scale / ch) + 3) * ch;
  return { width: renderWidth, height: renderHeight, displayWidth: renderWidth / scale, displayHeight: renderHeight / scale, scale };
}
