// Shared shapes for the liquid glass. Adapted from the vgpu Liquid Layout
// example (MIT, Vercel; see LICENSE-vgpu.txt): the site keeps only the corner
// rule and the layer name, since its cards are laid out by plain CSS.

export type Layer = 'grid' | 'panel';

/** Corner radius (CSS px). Matches --r-lg on .card so glass and focus ring agree. */
export function cornerRadius(width: number, height: number): number {
  const half = Math.min(width, height) / 2;
  // Small shapes (the pointer droplet) are round; cards keep --r-lg.
  return half < 40 ? Math.max(4, Math.floor(half)) : 14;
}
