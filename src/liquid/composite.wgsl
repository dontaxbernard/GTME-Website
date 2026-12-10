// Final pass: the lit scene plus a faint bloom on the brightest rim highlights,
// the sRGB transfer for the canvas and a one-step dither. No tone curve and no
// vignette, so the background leaves the canvas as exactly the page colour.
// Adapted from the vgpu Liquid Layout example (MIT, Vercel).

import { linearToSrgb3 } from "@vgpu/wgsl-std/color";
import { pcg2d } from "@vgpu/wgsl-std/hash";

struct Composite {
  aspect: f32,
  bloom: f32,
  exposure: f32,
  vignette: f32,
}

@group(0) @binding(0) var scene: texture_2d<f32>;
@group(0) @binding(1) var bloomTex: texture_2d<f32>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var<uniform> composite: Composite;

@fragment fn fs_main(@location(0) uv: vec2f, @builtin(position) position: vec4f) -> @location(0) vec4f {
  let base = textureSampleLevel(scene, samp, uv, 0.0).rgb;
  let glow = textureSampleLevel(bloomTex, samp, uv, 0.0).rgb;
  let hdr = (base + glow * composite.bloom) * composite.exposure;
  var color = linearToSrgb3(clamp(hdr, vec3f(0.0), vec3f(1.0)));
  let noise = pcg2d(vec2u(position.xy));
  let dither = (f32(noise.x & 0xffffu) + f32(noise.y & 0xffffu)) / 65535.0 - 1.0;
  color += dither / 255.0;
  return vec4f(color, 1.0);
}
