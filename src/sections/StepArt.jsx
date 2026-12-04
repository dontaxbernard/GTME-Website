// One simple drawing per lifecycle step. Each drawing follows the same made-up
// test (a short email vs today's email) so a visitor can track it step to step.
// Colors come from CSS variables, so light and dark themes both work.

const T = ({ x, y, children, size = 12, w = 400, anchor = 'start', cls = 'sa-text' }) => (
  <text x={x} y={y} fontSize={size} fontWeight={w} textAnchor={anchor} className={cls}>{children}</text>
)

const Check = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="7" className="sa-accent-fill" />
    <path d="M-3.2 0.2 L-0.8 2.6 L3.4 -2.4" className="sa-check" />
  </g>
)

function PlanCard({ x = 100, y = 22, rows = true, dim = false }) {
  const items = ['Question', 'A vs B', 'Win = replies', 'Who gets it', 'End date']
  return (
    <g transform={`translate(${x} ${y})`} opacity={dim ? 0.55 : 1}>
      <rect width="140" height="156" rx="12" className="sa-card" />
      <rect width="140" height="30" rx="12" className="sa-card-head" />
      <rect y="18" width="140" height="12" className="sa-card-head" />
      <T x={14} y={20} w={600}>Test plan</T>
      {rows && items.map((t, k) => (
        <g key={t}>
          <Check x={22} y={50 + k * 24} />
          <T x={36} y={54 + k * 24} size={11.5}>{t}</T>
        </g>
      ))}
    </g>
  )
}

function Envelope({ x, y, label, accent }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="44" height="30" rx="5" className={accent ? 'sa-card sa-accent-stroke' : 'sa-card'} />
      <path d="M2 3 L22 17 L42 3" className={accent ? 'sa-line sa-accent-stroke' : 'sa-line'} />
      <T x={22} y={48} anchor="middle" w={600} size={12}>{label}</T>
    </g>
  )
}

const People = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${k * 14} 0)`}>
        <circle cx="5" cy="4" r="4" className="sa-soft" />
        <path d="M-1 16 a6 6 0 0 1 12 0 Z" className="sa-soft" />
      </g>
    ))}
  </g>
)

const Arrow = ({ x1, y1, x2, y2 }) => (
  <g className="sa-arrow">
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    <path d={`M${x2 - 6} ${y2 - 5} L${x2} ${y2} L${x2 - 6} ${y2 + 5}`} />
  </g>
)

function Bars({ x, y, a, b, h = 70 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" x2="86" y1={h} y2={h} className="sa-line" />
      <rect x="10" y={h - a} width="26" height={a} rx="4" className="sa-muted-fill" />
      <rect x="50" y={h - b} width="26" height={b} rx="4" className="sa-accent-fill" />
      <T x={23} y={h + 16} anchor="middle" w={600}>A</T>
      <T x={63} y={h + 16} anchor="middle" w={600}>B</T>
    </g>
  )
}

const ARTS = [
  // 01 Plan: the written plan, every box ticked before launch.
  () => (
    <>
      <PlanCard x={90} y={20} />
      <g transform="translate(250 40)" className="sa-pencil">
        <path d="M0 40 L30 10 L38 18 L8 48 L-2 50 Z" />
        <line x1="24" y1="16" x2="32" y2="24" />
      </g>
    </>
  ),
  // 02 Seal: the same plan, now locked.
  () => (
    <>
      <PlanCard x={90} y={20} dim />
      <g transform="translate(160 98)">
        <circle r="38" className="sa-surface sa-accent-stroke" strokeWidth="2" />
        <path d="M-11 -6 v-8 a11 11 0 0 1 22 0 v8" className="sa-line sa-accent-stroke" strokeWidth="3" />
        <rect x="-16" y="-6" width="32" height="24" rx="4" className="sa-accent-fill" />
        <circle cy="4" r="3" className="sa-surface" />
      </g>
      <T x={160} y={194} anchor="middle" w={600} cls="sa-text sa-accent-text">Locked at launch</T>
    </>
  ),
  // 03 Launch: a person approves, then each half of the list gets one version.
  () => (
    <>
      <g transform="translate(46 62)">
        <circle cx="24" cy="16" r="14" className="sa-soft" />
        <path d="M0 66 a24 24 0 0 1 48 0 Z" className="sa-soft" />
        <Check x={42} y={4} />
        <T x={24} y={88} anchor="middle" w={600}>Manager</T>
        <T x={24} y={103} anchor="middle" size={11} cls="sa-text sa-muted-text">says yes</T>
      </g>
      <Arrow x1={110} y1={100} x2={150} y2={70} />
      <Arrow x1={110} y1={110} x2={150} y2={140} />
      <Envelope x={160} y={40} label="A" />
      <Envelope x={160} y={118} label="B" accent />
      <Arrow x1={212} y1={55} x2={238} y2={55} />
      <Arrow x1={212} y1={133} x2={238} y2={133} />
      <People x={246} y={46} />
      <People x={246} y={124} />
    </>
  ),
  // 04 Import: the email tool's report flows into the scoreboard, no typing.
  () => (
    <>
      <g transform="translate(24 40)">
        <rect width="100" height="110" rx="12" className="sa-card" />
        <T x={12} y={22} w={600} size={11.5}>Email tool</T>
        <T x={12} y={37} size={11} cls="sa-text sa-muted-text">report</T>
        {[0, 1, 2, 3].map((k) => <rect key={k} x="12" y={52 + k * 13} width={k % 2 ? 56 : 76} height="6" rx="3" className="sa-muted-fill" />)}
      </g>
      <Arrow x1={134} y1={95} x2={186} y2={95} />
      <T x={160} y={84} anchor="middle" size={11} cls="sa-text sa-muted-text">automatic</T>
      <g transform="translate(196 40)">
        <rect width="100" height="110" rx="12" className="sa-card" />
        <T x={12} y={22} w={600} size={11.5}>Scoreboard</T>
        <Bars x={7} y={20} a={34} b={52} h={64} />
      </g>
      <g transform="translate(160 132)">
        <rect x="-16" y="-10" width="32" height="20" rx="4" className="sa-line" />
        <line x1="-22" y1="14" x2="22" y2="-14" className="sa-bad-stroke" strokeWidth="2.5" />
        <T x={0} y={34} anchor="middle" size={11} cls="sa-text sa-muted-text">no typing</T>
      </g>
    </>
  ),
  // 05 Conclude: on the end date, score it and say how sure.
  () => (
    <>
      <g transform="translate(30 46)">
        <rect width="74" height="74" rx="10" className="sa-card" />
        <rect width="74" height="20" rx="10" className="sa-accent-fill" />
        <rect y="10" width="74" height="10" className="sa-accent-fill" />
        <Check x={37} y={46} />
        <T x={37} y={96} anchor="middle" w={600} size={11.5}>End date</T>
      </g>
      <Arrow x1={114} y1={83} x2={140} y2={83} />
      <Bars x={150} y={30} a={36} b={62} h={84} />
      <g transform="translate(150 146)">
        {['80%', '90%', '95%'].map((t, k) => (
          <g key={t} transform={`translate(${k * 52} 0)`}>
            <rect width="46" height="24" rx="12" className={k === 1 ? 'sa-accent-fill' : 'sa-card'} />
            <T x={23} y={16} anchor="middle" w={600} size={11.5} cls={k === 1 ? 'sa-text sa-on-accent' : 'sa-text'}>{t}</T>
          </g>
        ))}
        <T x={0} y={44} size={11} cls="sa-text sa-muted-text">How sure the math is that B won</T>
      </g>
    </>
  ),
  // 06 Learn: the result joins the team's lesson library.
  () => (
    <>
      <g transform="translate(70 34)">
        <rect x="16" y="-8" width="170" height="120" rx="12" className="sa-card" opacity="0.5" />
        <rect x="8" y="0" width="170" height="120" rx="12" className="sa-card" opacity="0.8" />
        <rect y="8" width="170" height="120" rx="12" className="sa-card" />
        <path d="M140 8 v28 l10 -8 l10 8 v-28 Z" className="sa-accent-fill" />
        <T x={16} y={34} w={600}>Lesson</T>
        <T x={16} y={60} size={11.5}>Shorter first email</T>
        <T x={16} y={76} size={11.5}>won for this audience.</T>
        <T x={16} y={108} size={11} cls="sa-text sa-muted-text">Read before the next test</T>
      </g>
    </>
  ),
]

export function StepArt({ index }) {
  const Art = ARTS[index]
  return (
    <svg key={index} className="step-art" viewBox="0 0 320 200" role="img" aria-hidden="true" focusable="false">
      <Art />
    </svg>
  )
}
