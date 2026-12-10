// Shared shapes for the liquid glass. Adapted from the vgpu Liquid Layout
// example (MIT, Vercel; see LICENSE-vgpu.txt): the site keeps only the corner
// rule and the layer name, since its cards are laid out by plain CSS.

export type Layer = 'grid' | 'panel';

/** Corner radius (CSS px). Matches --r-lg on .card so glass and focus ring agree. */
export function cornerRadius(width: number, height: number): number {
  return Math.max(4, Math.min(14, Math.floor(Math.min(width, height) / 2)));
}
