// Reject an initialized but transparent/cleared framebuffer as a painted scene.
export function hasArtworkPixels(pixels, background) {
  let foreground = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (
      pixels[i + 3] > 0 &&
      background.some((channel, n) => Math.abs(channel - pixels[i + n]) > 3)
    ) {
      if (++foreground >= 16) {
        return true;
      }
    }
  }
  return false;
}
