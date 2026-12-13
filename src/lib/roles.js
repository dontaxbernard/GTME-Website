// Opens a role from the Experience list in the role dialog (RoleDialog in Rest.jsx).
// The car's logo decals call this when clicked or tapped.
export function openRole(id) {
  window.dispatchEvent(new CustomEvent('open-role', { detail: id }))
}

// Keyboard buttons that sit over the near-side logo decals (rendered in Stage.jsx).
// The 3D scene moves them over their decal each frame. Keyed by decal key.
export const decalButtons = new Map()
