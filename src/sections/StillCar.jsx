// A flat side view of the car, used before the 3D loads, without WebGL,
// and as the hero on low-data connections.
export default function StillCar() {
  return (
    <div className="stage__fallback">
      <svg viewBox="0 0 1200 460" width="100%" style={{ maxWidth: 1100 }} role="img" aria-label="Side view of an open-wheel race car">
        <defs>
          <linearGradient id="sc-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a3a3a" />
            <stop offset="1" stopColor="#141414" />
          </linearGradient>
          <radialGradient id="sc-floor" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000" stopOpacity="0.55" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="600" cy="370" rx="520" ry="26" fill="url(#sc-floor)" />
        {/* airflow */}
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M 40 ${300 - i * 14} C 300 ${280 - i * 18}, 520 ${150 - i * 10}, 700 ${160 - i * 8} S 1000 ${120 - i * 10}, 1180 ${100 - i * 12}`} fill="none" stroke="#3859f9" strokeOpacity={0.5 - i * 0.07} strokeWidth="1.4" />
        ))}
        {/* floor plank */}
        <rect x="250" y="342" width="620" height="8" rx="3" fill="#161616" />
        {/* body */}
        <path d="M 1110 312 C 1020 300, 900 290, 800 278 L 690 262 C 650 210, 600 188, 540 186 L 420 196 C 360 200, 300 240, 260 268 L 190 300 C 170 312, 172 330, 200 334 L 760 336 C 900 336, 1040 330, 1110 322 Z" fill="url(#sc-body)" stroke="#4a4a4a" strokeWidth="1" />
        {/* airbox */}
        <path d="M 640 205 C 650 178, 680 170, 700 178 L 690 238 Z" fill="#202020" stroke="#4a4a4a" />
        {/* halo */}
        <path d="M 735 262 C 712 214, 650 206, 610 214" fill="none" stroke="#2e2e2e" strokeWidth="9" strokeLinecap="round" />
        {/* front wing */}
        <path d="M 1050 336 L 1170 334 L 1172 344 L 1046 346 Z" fill="#222" />
        <rect x="1150" y="300" width="22" height="46" rx="3" fill="#1a1a1a" />
        {/* rear wing */}
        <rect x="120" y="150" width="120" height="16" rx="6" fill="#262626" />
        <rect x="138" y="176" width="92" height="10" rx="5" fill="#222" />
        <rect x="114" y="140" width="10" height="150" rx="3" fill="#1c1c1c" />
        <circle cx="150" cy="268" r="5" fill="#ff6a2a" />
        {/* wheels */}
        {[[300, 286, 82], [930, 290, 78]].map(([cx, cy, r]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r={r} fill="#101010" stroke="#2c2c2c" strokeWidth="2" />
            <circle cx={cx} cy={cy} r={r * 0.62} fill="#1d1d1f" stroke="#3a3a3a" />
            <circle cx={cx} cy={cy} r={r * 0.12} fill="#9a9a9a" />
          </g>
        ))}
      </svg>
    </div>
  )
}
