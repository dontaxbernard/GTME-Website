// Camera stops for the scroll tour. 0-1 are the intro; then the TOUR_IDS parts
// in PARTS order; the last pulls back as the page turns light.
import { TOUR_IDS } from '../data/demo-data.js'

export const INTRO_STOPS = 2
const ALL_STOPS = [
  { id: 'intro', pos: [0.2, 1.05, 10.2], target: [-0.1, 0.42, 0] },
  { id: 'rear', pos: [-5.6, 2.1, 5.0], target: [-0.5, 0.45, 0] },
  { id: 'ecu', pos: [-1.35, 2.23, 2.22], target: [-0.42, 0.64, -0.04] },
  { id: 'rev', pos: [-1.35, 2.15, 2.27], target: [-0.42, 0.64, 0.12] },
  { id: 'ers', pos: [-2.19, 0.94, 3.34], target: [-0.7, 0.2, 0.1] },
  { id: 'fuel', pos: [0.93, 2.06, 3.06], target: [-0.42, 0.4, 0.0] },
  { id: 'intake', pos: [1.58, 2.11, 2.36], target: [-0.35, 0.8, 0.0] },
  { id: 'cooling', pos: [1.71, 1.26, 3.16], target: [-0.18, 0.3, 0.45] },
  { id: 'turbo', pos: [-3.3, 2.5, 1.1], target: [-1.6, 0.44, 0.0] },
  { id: 'gearbox', pos: [-4.27, 1.61, 2.98], target: [-2.0, 0.3, 0.0] },
  { id: 'ignition', pos: [-0.85, 2.5, 1.99], target: [-1.08, 0.64, 0.15] },
  { id: 'tub', pos: [3.5, 2.66, 4.55], target: [0.7, 0.42, 0.0] },
  { id: 'wheel', pos: [1.39, 1.62, 1.26], target: [0.36, 0.64, 0.0] },
  { id: 'exit', pos: [-4.6, 2.8, 6.2], target: [-0.4, 0.45, 0] },
]

// Short tour: the intro, the parts in TOUR_IDS, then the pull-back.
export const STOPS = ALL_STOPS.filter((s) => s.id === 'intro' || s.id === 'rear' || s.id === 'exit' || TOUR_IDS.includes(s.id))
