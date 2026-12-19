// The optimizer emits additional variants only for direct portrait assets.
export function optimizedImageBase(src: string, portraitThumbnail = false) {
  const extension = src.lastIndexOf('.');
  const base = extension === -1 ? src : src.slice(0, extension);
  return portraitThumbnail && /^\/images\/(?:cats|mice)\/[^/?#]+\.(?:png|jpe?g)$/i.test(src)
    ? base + '.grid'
    : base;
}
