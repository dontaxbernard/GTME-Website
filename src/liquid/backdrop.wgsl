// The page behind the glass, in linear colour: the site background with a faint
// ruled grid for the glass to bend. The grid fades out toward the canvas edges,
// so the canvas meets the page with no visible seam.
// Adapted from the vgpu Liquid Layout example (MIT, Vercel).

struct Backdrop {
  viewport: vec2f,
  time: f32,
  dim: f32,
  dpr: f32,
  // Linear page colour (rgb) and the grid's ink colour (rgb, a = strength).
  base: vec4f,
  ink: vec4f,
}

@group(0) @binding(0) var<uniform> backdrop: Backdrop;

const MINOR = 24.0;
const MAJOR_EVERY = 5.0;
const MINOR_WIDTH = 0.5;
const MAJOR_WIDTH = 1.0;
const MINOR_INK = 0.35;
const MAJOR_INK = 1.0;
// CSS px over which the grid fades in from each canvas edge.
const EDGE_FADE = 56.0;

fn lineDistance(q: vec2f, pitch: f32) -> f32 {
  let e = abs(fract(q / pitch + 0.5) - 0.5) * pitch;
  return min(e.x, e.y);
}

fn lineInk(dist: f32, width: f32) -> f32 {
  let w = max(width, 1.0);
  return min(width, 1.0) * (1.0 - smoothstep(0.5 * w - 0.5, 0.5 * w + 0.5, dist));
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let dpr = max(backdrop.dpr, 1.0);
  let major = MINOR * MAJOR_EVERY;
  let origin = floor((backdrop.viewport - floor(backdrop.viewport / major) * major) * 0.5 * dpr) + 0.5;
  let q = uv * backdrop.viewport * dpr - origin;
  let minor = lineInk(lineDistance(q, MINOR * dpr), MINOR_WIDTH * dpr);
  let majorLine = lineInk(lineDistance(q, major * dpr), MAJOR_WIDTH * dpr);
  let p = uv * backdrop.viewport;
  let edge = min(min(p.x, backdrop.viewport.x - p.x), min(p.y, backdrop.viewport.y - p.y));
  let fade = smoothstep(0.0, EDGE_FADE, edge);
  let ink = max(MINOR_INK * minor, MAJOR_INK * majorLine) * backdrop.ink.a * fade;
  return vec4f(mix(backdrop.base.rgb, backdrop.ink.rgb, ink), 0.0);
}
