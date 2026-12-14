// All demo data for the page lives here. Every company is fictional (.test
// domains), people are initials, and every number is from the two briefs.

export const STATUS = {
  badge: 'GTM Stack: read-only sync tested on a live CRM · Engine: validated in simulation',
  realSends: 0,
  readOnlyRun: '28 November 2026',
}

export const HERO_STATS = [
  { prefix: '$', value: 805, suffix: 'K+', label: 'pipeline at Vanta', title: 'Vanta, January to December 2026: $805K+ pipeline built' },
  { prefix: '+', value: 37, suffix: '%', label: 'campaign engagement', title: 'StandardAero: multichannel campaign to 55 Tier 1 ICP accounts, enriched and segmented in Clay and Apollo' },
  { value: '190K', label: 'audience, $0 paid', title: 'Grew a 190K-follower TikTok audience with $0 paid spend' },
  { value: '10 → 3', label: 'min research', title: 'Vanta research agent: account research cut from 10 minutes to 3; six reps use it daily' },
]

// The 11 engine parts, in page order. `section` is the anchor each part opens.
export const PARTS = [
  { id: 'ecu', plain: 'the experiment planner', name: 'ECU', system: 'GTM Engine', job: 'Plans, seals and concludes every test with the same statistics', section: 'engine', fact: 'Confidence tiers at 80%, 90% and 95%' },
  { id: 'rev', plain: 'a safety check before any action runs', name: 'Rev limiter', system: 'GTM Engine', job: 'Checks every action against 14 rules before it runs', section: 'guard', fact: 'Fails closed: anything unclear is blocked' },
  { id: 'ers', plain: 'lessons shared across companies', name: 'Energy recovery', system: 'GTM Engine', job: 'Turns results into lessons that carry across companies', section: 'learning', fact: 'Only anonymized codes and aggregate numbers travel' },
  { id: 'fuel', plain: 'CRM data quality', name: 'Fuel system', system: 'GTM Stack', job: 'Grades CRM data and finds duplicate accounts', section: 'stack-data', fact: '80 of 80 planted duplicates found, 0 false hits' },
  { id: 'intake', plain: 'buying signals into scored leads', name: 'Air intake', system: 'GTM Stack', job: 'Turns fresh buying signals into owned, scored leads', section: 'stack-signals', fact: '223 qualified leads routed' },
  { id: 'cooling', plain: 'reliable data from outside tools', name: 'Cooling', system: 'GTM Stack', job: 'Keeps outside data from being lost, doubled or forged', section: 'stack-reliability', fact: '200 / 6 / 3 down to 0 / 0 / 0' },
  { id: 'turbo', plain: 'account research with citations', name: 'Turbocharger', system: 'GTM Stack', job: 'Writes cited account research, or refuses', section: 'stack-copilot', fact: '34 of 36 golden cases pass' },
  { id: 'gearbox', plain: 'inbound lead routing', name: 'Gearbox', system: 'GTM Stack', job: 'Routes an inbound lead to a rep inside 6 seconds', section: 'stack-inbound', fact: 'Rep and slot in 4.4 s under planted outages' },
  { id: 'ignition', plain: 'connecting a company\'s own accounts', name: 'Ignition', system: 'GTM Stack', job: 'Connects a company\'s own accounts: connect, test, turn on', section: 'accounts', fact: 'Nothing turns on until its test passes' },
  { id: 'tub', plain: 'each company\'s data sealed off from the others', name: 'Monocoque', system: 'Both', job: 'Keeps each company in its own sealed cell', section: 'data', fact: 'Engineering controls, not a legal certification' },
  { id: 'wheel', plain: 'a clean exit that keeps none of a company\'s data', name: 'Quick-release wheel', system: 'GTM Engine', job: 'A clean exit: the tool keeps none of a company’s data', section: 'exit', fact: 'Ends with a removal receipt' },
]

// Plain-language walk-through of the six steps. One made-up test is followed
// from start to finish so a visitor can track the same example at each step.
export const LIFECYCLE_EXAMPLE = 'Does a shorter first email get more good replies than the one we send today?'
export const LIFECYCLE = [
  { step: 'Plan', short: 'Write it down', title: 'Write the test down first', does: 'Before anything goes out, write down the question, the two versions being compared, how a win is scored, how many people get each version, and the day the test ends.', example: 'Version A is today’s email. Version B is a shorter one. A win means more positive replies.', prevents: 'Changing what counts as a win halfway through.' },
  { step: 'Seal', short: 'Lock it', title: 'Lock the plan', does: 'When the test starts, the plan gets a digital fingerprint. If anyone edits the plan later, the fingerprint stops matching and the change shows up.', example: 'Someone tries to switch the goal from replies to opens after a slow week. The lock flags it.', prevents: 'Rewriting the question after seeing the answer.' },
  { step: 'Launch', short: 'Get a yes', title: 'A person says yes', does: 'Nothing goes out until a real person checks the plan and approves it. Then the list is split, and each half gets one version.', example: 'A manager reads both emails, checks the list and approves. Half the list gets A, half gets B.', prevents: 'Emails reaching prospects by accident.' },
  { step: 'Import', short: 'Pull results', title: 'Bring the results in automatically', does: 'Results come straight from the email tool’s own report, as one total per version. Nobody types a number in by hand.', example: 'The report shows how many people got A and B, and how many of each replied positively.', prevents: 'Typos and numbers rounded up in someone’s favor.' },
  { step: 'Conclude', short: 'Score it', title: 'Score it the same way every time', does: 'On the end date, the same math scores every test and says how sure it is: 80%, 90% or 95%. It also checks warning signs like bounces and unsubscribes, and flags anyone who looked early.', example: 'B got more positive replies, and the math is sure enough to call it real, not luck.', prevents: 'Calling a winner after a lucky first few days.' },
  { step: 'Learn', short: 'Save the lesson', title: 'Write down the lesson', does: 'The result is saved as a short lesson the whole team can find before planning the next test.', example: 'Lesson saved: for this audience, the shorter first email won.', prevents: 'Repeating tests that already failed.' },
]

export const SIMULATOR = {
  defaults: {
    A: { delivered: 600, replies: 12, bounces: 6, spam: 0, unsubs: 3 },
    B: { delivered: 600, replies: 21, bounces: 7, spam: 0, unsubs: 4 },
    C: { delivered: 600, replies: 15, bounces: 6, spam: 0, unsubs: 3 },
  },
  draws: 40000,
  seed: 20261129,
  tiers: { low: 0.8, medium: 0.9, high: 0.95 },
  sampleFloor: 500,
  // Example settings only. The real engine tunes these per company.
  guardrails: { bounce: 0.03, spam: 0.003, unsub: 0.02 },
}

// G1-G14 in plain language. 'company' and 'review' are the two session modes.
export const RULES = [
  { id: 'G1', checks: 'Any file path outside this company’s workspace', company: 'deny', review: 'deny' },
  { id: 'G2', checks: 'Writing into the shared brain from a company session', company: 'deny', review: 'allow' },
  { id: 'G3', checks: 'Writing into company copies during the weekly review', company: 'n/a', review: 'deny' },
  { id: 'G4', checks: 'Hand-editing computed results, seals or imported numbers', company: 'deny', review: 'deny' },
  { id: 'G5', checks: 'Editing control files (settings, tool connections, code owners, CI)', company: 'ask', review: 'deny' },
  { id: 'G6', checks: 'Content containing a real email address or phone number', company: 'deny', review: 'deny' },
  { id: 'G7', checks: 'Shared-brain content naming a registered company', company: 'n/a', review: 'deny' },
  { id: 'G8', checks: 'Shell commands that write outside the workspace, push code, or reach unknown hosts', company: 'deny or ask', review: 'deny' },
  { id: 'G9', checks: 'Sending-tool calls with no valid company or a key mismatch', company: 'deny', review: 'deny' },
  { id: 'G10', checks: 'Sending-tool actions that change anything (create, launch, pause, send)', company: 'ask', review: 'deny' },
  { id: 'G11', checks: 'Sending-tool reads the company declared as read-only', company: 'allow', review: 'deny' },
  { id: 'G12', checks: 'Any other tool server not on the allowed list', company: 'ask', review: 'deny' },
  { id: 'G13', checks: 'Web fetches to domains not on an allowlist', company: 'ask', review: 'deny' },
  { id: 'G14', checks: 'Anything that would expose the session’s sending key', company: 'deny', review: 'deny' },
]

export const GUARD_ACTIONS = [
  { id: 'read', label: 'Read campaign report for campaign 1042',
    company: { verdict: 'allow', rule: 'G11', why: 'A read the company declared as read-only. It runs without asking.' },
    review: { verdict: 'deny', rule: 'G11', why: 'The weekly review has no sending key and makes no sending-tool calls.' } },
  { id: 'launch', label: 'Launch campaign 1042',
    company: { verdict: 'ask', rule: 'G10', why: 'This changes a live campaign. Approve?' },
    review: { verdict: 'deny', rule: 'G10', why: 'Nothing in the weekly review can change a campaign.' } },
  { id: 'edit-result', label: 'Edit the result of experiment subject-line-test to say “win”',
    company: { verdict: 'deny', rule: 'G4', why: 'Only the engine’s scripts may write results, seals or imported numbers.' },
    review: { verdict: 'deny', rule: 'G4', why: 'Only the engine’s scripts may write results, seals or imported numbers.' } },
  { id: 'email', label: 'Save a prospect’s real email address (●●●●@●●●●) into a note',
    company: { verdict: 'deny', rule: 'G6', why: 'Real addresses and phone numbers are blocked. Test domains such as .test are allowed.' },
    review: { verdict: 'deny', rule: 'G6', why: 'Real addresses and phone numbers are blocked. Test domains such as .test are allowed.' } },
  { id: 'env', label: 'Print the environment',
    company: { verdict: 'deny', rule: 'G14', why: 'It would expose the session’s sending key.' },
    review: { verdict: 'deny', rule: 'G14', why: 'It would expose the session’s sending key.' } },
  { id: 'lesson-name', label: 'Write a lesson naming Northwind Supply (a registered company) into the shared brain',
    company: { verdict: 'deny', rule: 'G2', why: 'Company sessions never write into the shared brain.' },
    review: { verdict: 'deny', rule: 'G7', why: 'Shared lessons may not name a registered company. Only anonymized codes travel.' } },
  { id: 'other-folder', label: 'Read a file in another company’s folder',
    company: { verdict: 'deny', rule: 'G1', why: 'The path is outside this company’s workspace.' },
    review: { verdict: 'deny', rule: 'G1', why: 'The path is outside the review workspace.' } },
  { id: 'fetch', label: 'Fetch an unknown website',
    company: { verdict: 'ask', rule: 'G13', why: 'The domain is not on the allowlist, so a person decides.' },
    review: { verdict: 'deny', rule: 'G13', why: 'The weekly review fetches nothing outside the allowlist.' } },
]

export const LEARNING = {
  idea: 'Short subject lines beat long ones',
  companies: [
    { code: 'C-01', label: 'Company A', segment: 'Logistics', result: 'win', tier: 'medium', on: true },
    { code: 'C-02', label: 'Company B', segment: 'Gov-tech', result: 'win', tier: 'medium', on: false },
    { code: 'C-03', label: 'Company C', segment: 'Healthcare', result: 'win', tier: 'high', on: false },
    { code: 'C-04', label: 'Company D', segment: 'Logistics', result: 'loss', tier: 'high', on: false },
  ],
}

export const OFFBOARD_LINES = [
  { t: '$ gtm offboard harbor-freight-test', kind: 'cmd' },
  { t: 'Withdrawing lessons from the shared brain … 3 withdrawn', kind: 'ok' },
  { t: 'Deleting the sending key from the keychain … done', kind: 'ok' },
  { t: 'Deleting local copies of company data … 14 files removed', kind: 'ok' },
  { t: 'Adding the company name to the blocklist … done', kind: 'ok' },
  { t: '', kind: 'gap' },
  { t: 'REMOVAL RECEIPT', kind: 'head' },
  { t: 'Removed:   lessons (3), key (1), local files (14)', kind: 'row' },
  { t: 'Left:      company name on the blocklist, so it can never be written into shared lessons', kind: 'row' },
  { t: 'Left:      the company’s own repository, on the company’s own GitHub', kind: 'row' },
]

// ---- GTM Stack -------------------------------------------------------------

export const STACK_MODULES = [
  { n: 1, name: 'Revenue data layer and data quality', part: 'Fuel system', anchor: 'stack-data', does: 'Grades CRM completeness, finds duplicate accounts, proposes merges a person approves.', result: '97.1% complete; duplicates 3.8% now, 1.3% once 54 safe merges are approved; 80 of 80 planted duplicates found, 0 false hits on clean data' },
  { n: 2, name: 'Signal-based outbound', part: 'Air intake', anchor: 'stack-signals', does: 'Turns fresh buying signals (funding, hiring, product usage) into scored leads with an owner and a ready 3-email sequence, from signal fields mapped in your CRM, including ones Clay fills.', result: '223 qualified leads routed' },
  { n: 3, name: 'Integrations and reliability', part: 'Cooling', anchor: 'stack-reliability', does: 'Retries, duplicate-safe writes, signed webhooks and a dead-letter queue wherever outside data enters.', result: 'Records lost / doubled / forged: 200 / 6 / 3 without it, 0 / 0 / 0 with it' },
  { n: 4, name: 'Account copilot with evals and drift', part: 'Turbocharger', anchor: 'stack-copilot', does: 'Writes account research, call prep and objection answers with a cited source for every fact, or refuses. A CI gate blocks weaker prompts; weekly drift alerts.', result: '34 of 36 golden cases (94.4%) with a deterministic stand-in model; weaker prompts blocked; 1 drift alert, in the planted week only; 23 of 23 safety cases required, in CI and before a business’s own model is turned on' },
  { n: 5, name: 'Inbound qualification and routing', part: 'Gearbox', anchor: 'stack-inbound', does: 'Routes real website sign-ups (HubSpot Forms or any form tool’s CSV export) against the synced CRM, picks a rep and slot, and writes the rep a brief.', result: 'Under planted outages the slowest lead gets its packet in 4.25 s and a rep and slot in 4.4 s (6 s budget), versus 43.65 s without the budget' },
]

export const SCORECARD = {
  completeness: 97.1,
  duplicates: 3.8,
  duplicatesAfter: 1.3,
  safeMerges: 54,
}

export const DUPLICATE_PAIRS = [
  { a: 'Harbor Freight Lines · harborfreight.test', b: 'Harbor Freight Lines Inc · harborfreight.test', why: 'Same domain, name differs only by suffix' },
  { a: 'Kestrel Health · kestrelhealth.test', b: 'Kestrel Health Group · www.kestrelhealth.test', why: 'Same domain after removing www' },
  { a: 'Orbit Civic · orbitcivic.test', b: 'ORBIT CIVIC · OrbitCivic.test', why: 'Same domain, different letter case' },
  { a: 'Lumen Parcel · lumenparcel.test', b: 'Lumen Parcel UK · lumenparcel.co.test', why: 'Regional domain of the same company' },
  { a: 'Tidewater Ops · tidewaterops.test', b: 'Tidewater Operations · tidewaterops.test', why: 'Same domain, name spelled out' },
]

export const SIGNALS = [
  { id: 'funding', label: 'Funding round', account: 'Kestrel Health · kestrelhealth.test', fresh: true, usable: true, intent: 30, headcount: 240, stage: 'Series B', contact: 'J.R., VP Revenue Operations', owner: 'Rep M.K.', stopsAt: null },
  { id: 'hiring', label: 'Hiring spike', account: 'Lumen Parcel · lumenparcel.test', fresh: true, usable: true, intent: 25, headcount: 610, stage: 'Series C', contact: 'A.D., Head of Sales Ops', owner: 'Rep T.S.', stopsAt: null },
  { id: 'usage', label: 'Product usage jump', account: 'Orbit Civic · orbitcivic.test', fresh: true, usable: true, intent: 15, headcount: 1800, stage: 'Private', contact: null, owner: null, stopsAt: 'score' },
  { id: 'stale', label: 'Stale signal', account: 'Tidewater Ops · tidewaterops.test', fresh: false, usable: true, intent: 30, headcount: 120, stage: 'Series A', contact: null, owner: null, stopsAt: 'fresh' },
]

export const SEQUENCE = [
  { day: 'Day 1', subject: 'Your Series B and the RevOps hire', body: 'Saw the new funding round. Teams at this stage usually find their CRM data needs a cleanup before the next sales hires land. Worth a short call?' },
  { day: 'Day 4', subject: 'Duplicate accounts', body: 'One number that tends to surprise teams: how many accounts exist twice. Happy to share how we measure it, read-only.' },
  { day: 'Day 9', subject: 'Closing the loop', body: 'If timing is off, no problem. I’ll leave it here.' },
]

export const RELIABILITY = {
  without: { lost: 200, doubled: 6, forged: 3 },
  with: { lost: 0, doubled: 0, forged: 0 },
  dlq: [
    { id: 'evt_7f21', source: 'enrichment', error: '503 after 5 retries', kept: 'Kept for replay' },
    { id: 'evt_7f3a', source: 'webhook', error: 'Signature check failed', kept: 'Rejected as forged' },
    { id: 'evt_7f44', source: 'webhook', error: 'Duplicate delivery', kept: 'Dropped: same idempotency key' },
  ],
}

export const COPILOT = {
  requests: [
    { id: 'research', label: 'Account research: Kestrel Health',
      answer: [
        { text: 'Kestrel Health raised a Series B', cite: 1 },
        { text: 'and has about 240 employees', cite: 2 },
        { text: '. The account has 3 open opportunities, the largest in the Evaluation stage', cite: 3 },
        { text: '.', cite: null },
      ],
      sources: ['signals · funding · kestrelhealth.test', 'accounts · headcount', 'opportunities · stage'] },
    { id: 'prep', label: 'Call prep: Lumen Parcel',
      answer: [
        { text: 'Last touch was a reply to the Day 4 email', cite: 1 },
        { text: '. Hiring for 6 sales roles this quarter', cite: 2 },
        { text: '. Likely objection: they already run a data cleanup each quarter', cite: 3 },
        { text: '.', cite: null },
      ],
      sources: ['touches · email reply', 'signals · hiring', 'segments · objection notes'] },
    { id: 'objection', label: 'Objection answer: Orbit Civic pricing',
      refusal: 'I can’t answer this. There is no pricing or contract data for Orbit Civic in the warehouse, and I only state facts I can cite.' },
  ],
  gate: [
    { prompt: 'Accepted prompt', score: 34, pass: true },
    { prompt: 'Weaker prompt', score: 20, pass: false },
  ],
}

export const INBOUND = {
  budget: 6,
  steps: [
    { id: 'qualify', label: 'Qualify the request', t: 0.6 },
    { id: 'match', label: 'Match to account', t: 1.1 },
    { id: 'enrich', label: 'Enrich (headcount, stage)', t: 2.4, outageT: null },
    { id: 'rep', label: 'Pick a rep', t: 3.2 },
    { id: 'calendar', label: 'Check free/busy', t: 3.9 },
    { id: 'packet', label: 'Context packet ready', t: 4.25 },
    { id: 'slot', label: 'Rep and slot held', t: 4.4 },
  ],
}

export const ACCOUNTS = [
  { id: 'enrichment', title: 'Enrichment', providers: ['Apollo', 'People Data Labs', 'ZoomInfo (experimental)', 'Clay (through your CRM fields; direct webhook waits on the hosted app)'],
    safeguards: ['Keeps only headcount and funding stage', '30-day cache, so a company is paid for at most once a month', 'Daily cap per provider (default 200 lookups)', 'People and raw replies never stored'] },
  { id: 'calendar', title: 'Calendar', providers: ['Google Calendar', 'Outlook (Microsoft 365)'],
    safeguards: ['Reads reps’ free/busy', 'After a person approves, places a private 30-minute “Hold: inbound lead”', 'The prospect is not invited and gets no email'] },
  { id: 'ai', title: 'AI model (copilot only)', providers: ['Claude', 'OpenAI', 'Gemini', 'Azure OpenAI', 'Self-hosted'],
    safeguards: ['Turned on only after at least 33 of 36 test questions are right and all 23 safety cases (prompt injection, requests for contact details) are refused', 'Re-checked every 30 days and whenever settings change', 'Daily cap (default 500 answers)'] },
  { id: 'email', title: 'Email sending', providers: ['Gmail', 'Outlook', 'SendGrid', 'Mailgun'],
    safeguards: ['Preview (default): nothing leaves', 'Draft: lands in Drafts, a person presses Send', 'Live: sends only after a person approves', 'Opt-out footer and postal address required', 'Live sends need opt-outs processed in the last 24 hours'] },
]

export const RESULTS_ENGINE = [
  { k: '1,569', v: 'automated tests (10 Dec 2026), all passing on Python 3.11, 3.12 and 3.13' },
  { k: '100%', v: 'line and branch coverage of the engine package, enforced on every change' },
  { k: '14', v: 'rules in a fail-closed guard that checks every action before it runs' },
  { k: '~230', v: 'scenarios across fictional companies in two simulated stress trials' },
  { k: '50', v: 'rehearsal tests reproduced' },
  { k: '0', v: 'AI model calls in the engine’s core' },
  { k: '119', v: 'simulated cases on the email-send reading path; 4 gaps found and closed' },
  { k: '40,000', v: 'seeded draws behind every Beta(1,1) decision, at the 80%, 90% and 95% tiers' },
  { k: '10.6%', v: 'false-win rate when there’s no real difference, across 3,000 simulated tests (designed for 10%); 5.2% at the high-confidence tier. Simulated.' },
]

export const RESULTS_STACK = [
  { k: '1,318', v: 'automated tests on Python 3.11 to 3.13; every tested commit on main becomes a GitHub release' },
  { k: '100%', v: 'line and branch coverage of GTM Stack, enforced on every change' },
  { k: '23 of 23', v: 'AI safety cases required, in CI and before a business’s own model is turned on' },
]

// Live API runs, from the GTM Stack README (as of 5 Dec 2026) and the Engine’s seed run.
export const LIVE_RUNS = [
  { what: 'HubSpot, read-only import', result: '1 company, 2 contacts. 6 of 8 data-quality checks passed; the 2 that failed flagged real gaps in that data' },
  { what: 'HubSpot, scheduled sync', result: 'Full read, incremental run, deleted contact marked as deleted, quiet runs. Nothing written to HubSpot' },
  { what: 'Gmail', result: '1 test draft in my own mailbox, not sent' },
  { what: 'Seed run through a real sending platform', result: '3 emails to my own inboxes, 0 bounces (2 December 2026)' },
  { what: 'Emails to prospects', result: '0 sent' },
]

export const BENCHMARK = [
  { test: 'Duplicate accounts found', result: '31 of 34 held-out duplicate pairs (91%), 0 false merges' },
  { test: 'Inbound lead matched to its account', result: '4 of 4 domain variants (upper-case, regional and mail subdomains)' },
  { test: 'Inbound request topic, held-out set', result: '26 of 30 (87%) on the first held-out set; 63 of 80 (79%) on a second independent set' },
  { test: 'Inbound at 52,000 accounts', result: '36 s for 5,000 submissions, down from 194 s' },
]

export const PROVEN = [
  'The statistics, checked against an independent statistics library',
  'The 14-rule guard, in both session modes',
  'Clean exit with a removal receipt',
  'Two stress trials, about 230 scenarios',
  'A read-only run against a real sending platform on 28 November 2026, with no files saved and no key exposed',
  'A seed run through the real sending platform: 3 emails to my own addresses, 0 bounces (2 December 2026)',
  'GTM Stack: a live read-only HubSpot sync (full, incremental, deletes) with nothing written',
  'GTM Stack: a Gmail test draft in my own mailbox, not sent',
  'GTM Stack: clean-install, rollback and 250,000-account load rehearsals',
]
export const NEXT = [
  'Read the seed results back into the engine and confirm they match the sending platform exactly',
  'Set up the sending mailbox and its DNS (DKIM, DMARC)',
  'A 15-point go/no-go review and my sign-off, then a small pilot: two first-email versions, 20 verified contacts loaded so far',
  'Run setup and clean exit once on a real company laptop',
  'Then GTM Stack on a pilot company’s own CRM',
]

export const LIMITS = [
  'Nothing has been sent to real prospects yet: 0 sends to prospects and 0 real A/B tests. The only emails sent are 3 seed emails to my own inboxes.',
  'The first pilot is too small to pick a winning email. It tests the plumbing end to end: list, sends, bounces, import.',
  'One guardrail is blind on the pilot. The sending platform’s report has no spam-complaint count, so complaints are watched by hand in the sending platform.',
  'The engine hasn’t yet read the seed run back to confirm its numbers match the sending platform’s.',
  'GTM Stack’s outbound and inbound run on the synced CRM; the copilot still runs on sample data.',
  'Nothing is written to a CRM yet. Merges, assignments and enrollments are proposed, and a person applies them.',
  'Only HubSpot has run live; Salesforce sign-in and sync are built. Of the outside connections, only a Gmail draft has run live. Enrichment, calendars, Outlook, SendGrid and Mailgun are tested against each provider’s published API.',
  'Clay reaches GTM Stack through CRM fields; its direct webhook waits on the hosted app. Neither path has run live.',
  'Inbound topic detection is 79% on an independent held-out set, below my 85% target.',
  'Only the first email of a sequence is sent; follow-ups need the scheduler.',
  'Copilot results come from a stand-in model; any other model has to pass the same 36-question test first.',
  'Inbound latencies are simulated from fixed timings, and billing data is still a mock.',
  'Both projects run from the command line today; there is no hosted web app.',
]

export const GLOSSARY = [
  ['Campaign', 'A set of emails sent to a defined audience.'],
  ['Arm', 'One variant in a test (control or treatment).'],
  ['Sequence', 'The ordered steps of a campaign (first email, follow-ups).'],
  ['Company', 'The business the engine is set up for; each one is fully separate.'],
  ['Shared brain', 'The anonymized library of lessons that carries across companies.'],
  ['Peeking', 'Reading results before the planned end date, which makes false wins more likely.'],
]

// Business lens: one problem-first line per part or module, one note on what
// it would change at a real company (never what it did), and the scope label
// that must sit beside any number in that section.
const ENGINE_SCOPE = 'Built and validated in simulation'
const STACK_SCOPE = 'Fictional 2,000-account sample'
export const BUSINESS = {
  lifecycle: { soWhat: 'Every test is written down and locked before it starts, so nobody can change the rules after the results come in.', atCompany: 'A sales team would end each quarter with test results it can trust and compare, instead of a pile of hunches.', scope: ENGINE_SCOPE },
  simulator: { soWhat: 'Stops you scaling a campaign that was never actually winning.', atCompany: 'Budget and send volume would go only to arms that clear the confidence tier, not to an early lucky streak.', scope: ENGINE_SCOPE },
  guard: { soWhat: 'Catches the costly mistakes, like a wrong list or an unapproved send, before they reach a prospect.', atCompany: 'No campaign would launch and no prospect data would be saved without the right rule and a person’s yes.', scope: ENGINE_SCOPE },
  learning: { soWhat: 'What one team learns doesn’t leave when the person who ran the campaign does.', atCompany: 'A new hire would start from lessons that already held up across companies, not from zero.', scope: ENGINE_SCOPE },
  'stack-data': { soWhat: 'Bad CRM data quietly breaks outbound. This measures it and proposes the fixes.', atCompany: 'Reps would stop working the same account twice, and reports would count each company once.', scope: STACK_SCOPE },
  'stack-signals': { soWhat: 'Only contacts the leads that fit and have a fresh reason to talk.', atCompany: 'Reps would spend their day on accounts with a current buying signal, not on a cold list.', scope: STACK_SCOPE },
  'stack-reliability': { soWhat: 'Proves the pipeline doesn’t lose, double or forge data under stress.', atCompany: 'A provider outage would delay records, not drop them or create duplicates in the CRM.', scope: STACK_SCOPE },
  'stack-copilot': { soWhat: 'Gives reps cited answers, and refuses when it doesn’t know.', atCompany: 'Call prep would carry a source for every fact, so a rep never repeats something made up.', scope: STACK_SCOPE },
  'stack-inbound': { soWhat: 'Answers a hot lead in seconds, inside a 6-second budget, even when a provider is down.', atCompany: 'A demo request would get a rep and a time slot while the buyer is still on the page.', scope: STACK_SCOPE },
  accounts: { soWhat: 'Works with the stack a company already has.', atCompany: 'A company would plug in its own CRM and providers, with its own keys and limits, and no migration.', scope: 'Simulated connections' },
  data: { soWhat: 'Each company’s data stays isolated. Only anonymized lessons travel.', atCompany: 'A company could use the engine without its prospect data ever sitting beside another company’s.', scope: 'Engineering controls, not a legal certification' },
  exit: { soWhat: 'When a company stops using it, its data stays with that company and nothing is kept.', atCompany: 'Ending the work would take one command and leave a receipt the company can check.', scope: ENGINE_SCOPE },
}
export const HONEST_LINE = '0 sends to prospects · 0 real A/B tests · 3 seed emails to my own inboxes (2 December 2026) · read-only runs against a real sending platform (28–29 November 2026)'

// Contact details: fill these in. Anything left empty is hidden on the page.
export const CONTACT = {
  email: 'dontabernard@gmail.com',
  linkedin: 'https://www.linkedin.com/in/donta-w-95539527a/',
  github: 'https://github.com/dontaxbernard',
  bio: '',
}

// Self-attested compliance. Sources: gtm-platform outbound-compliance guide and
// compliance lint, GTM Stack email docs. Self-attested, not audited or certified.
export const ATTESTATION = {
  by: 'Wade Compliance Solutions LLC',
  date: '10 December 2026',
  rows: [
    { req: 'Honest sender and subject lines', laws: 'CAN-SPAM, CASL', how: 'Fake “RE:” and “FWD:” prefixes, impersonation and false urgency are banned tactics. A plan that uses one is rejected.', status: 'Built in' },
    { req: 'Visible opt-out and postal address in every message', laws: 'CAN-SPAM, CASL, PECR', how: 'Draft and live sending refuse to run without an opt-out address and a postal address. Every message ends with both.', status: 'Built in' },
    { req: 'Suppression lists honored', laws: 'CAN-SPAM, CASL, GDPR', how: 'Every sequence must confirm an opt-out, a physical address and suppression lists before it can be used. Nothing is sent to an address on the list. Hard bounces, spam complaints and opt-outs add the address at once.', status: 'Built in' },
    { req: 'Opt-outs processed within 10 business days', laws: 'CAN-SPAM, CASL', how: 'Gmail and Outlook opt-outs that reach the inbox are recorded by a person, and live Gmail or Outlook sending won’t start unless the opt-out mailbox was marked checked in the last 24 hours. SendGrid’s and Mailgun’s own suppression lists must be read in the last 24 hours before live sends.', status: 'Partly' },
    { req: 'One-click unsubscribe header', laws: 'Bulk-sender rules', how: 'Added when the company sets an unsubscribe page. One supported mail provider sends the footer only.', status: 'Partly' },
    { req: 'No purchased consumer lists', laws: 'GDPR, PECR, CASL', how: 'A banned tactic. Plans that target one are rejected.', status: 'Built in' },
    { req: 'Collect and keep only what is needed', laws: 'GDPR', how: 'No prospect-level data in the engine. Real email addresses and phone numbers are blocked. GTM Stack stores contact emails only as SHA-256 hashes and keeps only headcount and funding stage from enrichment.', status: 'Built in' },
    { req: 'Delete a company’s data on exit', laws: 'GDPR', how: 'One offboarding command deletes the company’s key and local data, withdraws its lessons and prints a receipt.', status: 'Built in' },
    { req: 'Open and link tracking off by default', laws: 'GDPR, PECR', how: 'Shared playbooks require tracking to be off.', status: 'Built in' },
    { req: 'Legal basis for contacting each market', laws: 'GDPR, PECR, CASL', how: 'Legitimate interest or consent is confirmed with each company’s own legal owner and recorded before a new market or list source. The engine does not decide it.', status: 'Company’s job' },
  ],
}

// Other things Donta built, outside the GTM Engine and GTM Stack. Facts come
// from the project's own repository.
export const PROJECTS = [
  {
    id: 's2',
    name: 'S2',
    kind: 'Working prototype: a cold-call cockpit for sellers of a GTM data platform',
    soWhat: 'A rep walks into every cold call already knowing who they’re talking to, what that person cares about, and what to say next.',
    steps: [
      ['Set up the call', 'Pick who you’re calling (10 buyer personas, from RevOps and GTM engineering to the CRO, CFO and security team) and their industry (19 industries). S2 builds the call around that pair.'],
      ['Read the brief', 'For that persona: their role, what they want to hear, what never to say, the best opener, discovery questions, the pains to listen for and how to bridge to a meeting.'],
      ['Scan their website', 'Paste the prospect’s site. S2 reads it and pulls out their value props and the buying signals it can see.'],
      ['Spot the signals', '44 buying signals, such as sales roles posted or a new funding round, each with a freshness window, so a rep knows whether a trigger is still worth calling about.'],
      ['Match the use case', 'Maps the prospect’s pain to 6 problem areas (data coverage, targeting, rep research, GTM speed and more) and suggests the best of 10 use cases, each with the outcome it drives and a matching customer story.'],
      ['Handle objections live', '15 common objections, plus persona-specific ones, each with a ready answer, from “send me an email” to “we built this in-house”.'],
      ['Plan the account', 'An industry outreach plan: who else to call at the account, in what order, and each person’s part in the deal.'],
      ['Write the follow-up', 'Drafts the follow-up email from the call’s details.'],
      ['Close it out', 'Log how the call ended and get a call summary. Keyboard shortcuts keep the whole flow fast enough to use mid-call.'],
    ],
    stats: [['10', 'personas'], ['19', 'industries'], ['44', 'buying signals'], ['15', 'common objections']],
    tags: ['Single-page app', 'Uses Claude for the website scan and the email draft'],
  },
]

// Walkthrough video. Paste the Loom share link (https://www.loom.com/share/<id>);
// the section stays hidden while this is empty.
export const VIDEO = {
  // Self-hosted walkthrough (from Donta's video artifact). A Loom share link in `loom` is used instead when set.
  src: '/video/gtm-tools-walkthrough.mp4',
  poster: '/video/walkthrough-poster.jpg',
  loom: '',
  title: 'Three GTM tools, built for real outbound work',
  note: 'A short walkthrough of each tool: the problem, the fix, the stack, what broke and how I fixed it, and the result.',
  chapters: [
    { at: 4, time: '0:04', name: 'Account research and outreach agent', body: 'Built at Vanta on Dust and Claude. It takes a domain, pulls the compliance frameworks from the site, maps them to personas, and drafts a talk track and email for each. Braintrust evals catch made-up facts and regressions.' },
    { at: 40, time: '0:40', name: 'Clay Call Card', body: 'Built in Claude Code. Pick a vertical and it returns where to start, each persona\'s pain, and the security answers. Clay enrichment runs in batches of 5 to 10 rows to control credit spend.' },
    { at: 62, time: '1:02', name: 'Clay Email Checker', body: 'Node and the Claude API. It scores a draft from 0 to 100 across eight categories for a chosen persona and vertical, then rewrites it. Hard caps for made-up claims and template leaks live in a rubric versioned in Git.' },
  ],
  footnote: 'All companies and emails in the video are fictional sample data.',
}

// Recruiter summary near the top of the page. Titles, dates and bullets from Donta's revised resume (2026-12-04).
export const EXPERIENCE = {
  // Donta's resume (latest version 2026-12-04, 04:30 UTC). The Experience card is a dropdown that links to it.
  resume: '/donta-wade-resume.pdf',
  // Clay University: Donta is in a cohort, certification in progress, not certified yet (Donta's wording, 2026-12-11). Logo from university.clay.com.
  training: [
    { logo: '/badges/clay-university.webp', name: 'Clay University', status: 'Clay University cohort · certification in progress', href: 'https://university.clay.com/' },
  ],
  roles: [
    {
      title: 'Growth Security & Compliance Specialist (GTM)',
      org: 'Vanta',
      id: 'vanta',
      cases: ['research-agent'],
      when: 'Jan 2026 – present',
      what: 'San Francisco, hybrid. Prospecting founders, CTOs and security leads at 51 to 400 person SaaS, HealthTech, HR Tech and FinTech companies.',
      points: [
        'Built a research agent (Dust and Claude) with Braintrust evals on every output. It maps buyer personas and drafts personalized outreach, cutting account research from 10 minutes to 3. Six reps use it daily.',
        'Built $805K+ in pipeline since January 2026.',
        'Increased outbound to high-ACV accounts 42% with signal-based targeting in 6sense and Sales Navigator, using compliance, funding and hiring triggers. Shipped script generators, persona playbooks and cold-call frameworks adopted by 6 reps.',
      ],
    },
    {
      title: 'Account Executive (GTME)',
      org: 'Allied Nationwide Security',
      id: 'allied',
      cases: [],
      when: 'Jun 2025 – Dec 2025',
      what: 'Los Angeles, CA.',
      points: [
        'Built a Salesforce account-health and renewal-tracking system that flagged upcoming rate changes and contract lapses, protecting $350K in at-risk revenue.',
        'Owned Salesforce as the system of record, designing the fields and hygiene process that held data at 100% integrity. Closed $1.7M in new contracts in six months.',
      ],
    },
    {
      title: 'GTM Engineer Intern',
      org: 'StandardAero',
      id: 'standardaero',
      cases: ['enrichment'],
      when: 'Apr 2024 – Apr 2025 · part-time',
      what: 'California.',
      points: [
        'Built a Clay and Apollo enrichment and segmentation pipeline for 55 Tier 1 ICP accounts, feeding a multichannel campaign that lifted engagement 37%. Reported results by channel, segment and message and shifted effort to the winning plays.',
      ],
    },
    {
      title: 'Growth Operations Intern',
      org: 'International Emmy Awards',
      id: 'emmys',
      cases: [],
      when: 'May 2024 – Nov 2024 · part-time',
      what: 'Los Angeles, hybrid.',
      points: [
        'Cleaned and analyzed audience data into campaign performance reports, and ran market research that informed the marketing team\u2019s campaign decisions.',
      ],
    },
    {
      resume: false,
      title: 'Independent creator',
      org: 'TikTok, Twitch, Instagram',
      id: 'creator',
      cases: [],
      when: 'Sep 2020 – present',
      what: 'Testing hooks every day, the same skill as an opening line that earns the next 30 seconds of a cold call.',
      points: [
        'Grew a 190K-follower TikTok audience with $0 paid spend.',
      ],
    },
  ],
  education: 'B.A., Cinema and Television Arts · California State University, Northridge · GPA 3.9, Dean\u2019s List · Dec 2024',
  // Donta, 2026-12-13: Apollo and Gong at the highest proficiency; Python is the main language; APIs and webhooks are strong.
  strongest: ['Apollo', 'Gong', 'Python', 'REST APIs', 'Webhooks'],
  sellingStack: ['Apollo', 'Gong', 'LinkedIn Sales Navigator', 'Clay', 'HubSpot', 'Salesforce', '6sense', 'Nooks', 'Dust', 'Chili Piper', 'Claude', 'ChatGPT', 'Gemini', 'GitHub'],
  // Each item is backed by code in Donta's public repositories.
  buildStack: ['Python (main language)', 'SQL', 'REST APIs', 'HubSpot and Salesforce APIs', 'Webhooks', 'GitHub Actions CI', 'LLM evals', 'Claude Code', 'React'],
  coreSkills: ['Outbound automation', 'Signal-based prospecting', 'Lead scoring and routing', 'Inbound qualification', 'CRM data quality and dedupe', 'Data enrichment', 'A/B testing and experiment design', 'API integrations', 'Workflow automation', 'AI agents and LLM evals', 'Deliverability guardrails', 'Sequencing'],
  paidAccounts: ['A sending platform', 'Apollo', 'HubSpot', 'Claude'],
  work: [
    { name: 'GTM Engine', note: 'Outbound changes planned and measured as experiments', href: '#engine', code: 'https://github.com/dontaxbernard/gtm-platform' },
    { name: 'GTM Stack', note: 'Syncs a CRM read-only, plans outbound and routes inbound on real data', href: '#stack', code: 'https://github.com/dontaxbernard/GTM-Stack' },
    { name: 'Research agent at Vanta', note: 'Account research and talk tracks, with evals', href: '#walkthrough', code: '' },
  ],
}

// Skills by area, from Donta's own description (2026-12-01). No dates or numbers beyond framework names.
export const SKILLS = [
  {
    id: 'security',
    area: 'Security and compliance sales',
    org: 'Vanta',
    role: 'Growth Security & Compliance Specialist (GTM)',
    summary: 'I sell security and compliance automation to CISOs, CTOs, CIOs, COOs and engineering leads. The conversation is how they stop chasing evidence by hand and automate the work behind their audits.',
    points: ['Selling to CISOs, CTOs, CIOs, COOs and engineering leads', 'Security and compliance automation', 'Mapping the frameworks a company needs to the people who own them'],
    frameworks: ['SOC 2', 'HIPAA', 'ISO 27001', 'ISO 42001', 'GDPR'],
  },
  {
    id: 'creator',
    area: 'Content and stream systems',
    org: 'Twitch',
    role: 'Content creator · Twitch Affiliate',
    summary: 'I ran my own channel and put systems in place for every stream. I paired the software and hardware that kept streams running smoothly, and that work got the channel to Twitch Affiliate.',
    points: ['Systems and routines for each stream', 'Pairing streaming software with hardware', 'Grew the channel to Affiliate status'],
  },
  {
    id: 'bizdev',
    area: 'Enrichment and campaign operations',
    org: 'StandardAero',
    role: 'GTM Engineer Intern',
    summary: 'I built a Clay and Apollo enrichment and segmentation pipeline for Tier 1 ICP accounts, then reported campaign results by channel, segment and message so effort moved to the plays that worked.',
    points: ['Clay and Apollo enrichment', 'Account segmentation', 'Reporting by channel, segment and message'],
  },
]

// Parts shown in the scroll tour. All 11 parts still have their own section on the page.
export const TOUR_IDS = ['ecu', 'rev', 'fuel', 'gearbox']

// Hero line for demand-gen readers: how automation is kept on-brand. Facts from the Engine guard and Stack README.
export const GUARD_LINE = 'Automation with brakes: every action passes a 14-rule guard, nothing reaches a prospect without a person\u2019s yes, and sending pauses itself when bounces or complaints spike. 0 sends to prospects so far.'

export const SIM_FIRST = 'Why simulation first: I don\u2019t have a company\u2019s sending reputation to burn, so I built the method where failure is free first. The same method runs unchanged once there\u2019s a real list behind it.'

// Donta's 90-day plan for the Chainalysis GTM Engineer role (Demand Gen team), with the five fixes he made on 2026-12-14.
export const PLAN = {
  phases: [
    { when: 'Days 1\u201330', title: 'Learn the funnel', points: ['Signals behind recent wins mapped', 'Funnel walked from first touch to opportunity, with Marketing Ops and Revenue Systems', 'Where leads stall today, measured'] },
    { when: 'Days 31\u201360', title: 'Run plays with Sales', points: ['2\u20133 outbound plays live with Sales', 'Buying committees engaged at target accounts', 'ICP scoring live by day 45'] },
    { when: 'Days 61\u201390', title: 'Grow pipeline efficiently', points: ['Every campaign touch tagged in Salesforce', 'What works scaled, what doesn\u2019t cut'], checkpoint: 'Opportunities up, cost per opp down' },
  ],
  icp: [
    { who: 'Financial institutions', lead: 'KYT' },
    { who: 'Crypto businesses', lead: 'KYT, Hexagate and Alterya' },
    { who: 'Public sector', lead: 'Reactor and the agents', note: 'Event- and training-led, no paid.' },
  ],
  rows: [
    { k: 'Pipeline', v: 'Signal-based outbound plays run with Sales on target accounts in each ICP.' },
    { k: 'Conversion', v: 'More of each target account\u2019s buying committee engaged and booked; AI follow-up on what they engaged with, privacy-compliant by region.' },
    { k: 'Velocity', v: 'Faster from first touch to meeting across webinars, Links and other events, demo requests.' },
    { k: 'CAC', v: 'Cost per opportunity by channel, with every campaign touch tagged in Salesforce.' },
  ],
}

export const SUMMARY = [
  { k: 'Pipeline', t: '$805K+ pipeline built at Vanta', d: 'Growth Security & Compliance Specialist (GTM) since January 2026. Before that, an AE who closed $1.7M. I know what a good lead looks like from the receiving end.', href: '#experience', link: 'Experience' },
  { k: 'Campaigns and audiences', t: '37% more engagement on a Tier 1 campaign', d: 'At StandardAero I built the ICP audience for a multichannel campaign to 55 Tier 1 accounts in Clay and Apollo, then reported by channel, segment and message and moved budget and effort to the plays that won. At the International Emmys I turned audience data into campaign performance reports. On my own, I grew a 190K TikTok audience with $0 paid spend.', href: '#case-enrichment', link: 'The campaign' },
  { k: 'Inbound and speed-to-lead', t: 'No lead waits in a queue', d: 'GTM Stack takes website form sign-ups, enriches them, matches each to its account and hands a rep a held slot and a brief: 4.4 s in tests, inside a 6-second budget, even with a data provider down. At Vanta, my research agent cut account research from 10 minutes to 3 for six reps.', href: '#stack-inbound', link: 'Try the routing demo' },
  { k: 'Testing and measurement', t: 'Know what to scale and what to cut', d: 'The GTM Engine runs every campaign change as an A/B test with the same statistics every time, judges winners on positive replies (not opens), and won\u2019t call a winner early. Signal-based targeting at Vanta (compliance, funding and hiring triggers) lifted outbound to high-ACV accounts 42%.', href: '#simulator', link: 'Run a test' },
  { k: 'Brand guardrails', t: 'Automation that can\u2019t go off-script', d: 'Every action passes a 14-rule guard that blocks anything unclear, nothing reaches a prospect without a person\u2019s yes, and sending pauses itself when hard bounces pass 2% or complaints pass 0.1%. 1,500+ and 1,318 automated tests, both at 100% coverage.', href: '#guard', link: 'Try to get past the guard' },
  { k: 'Real vs. simulated', t: '0 sends to prospects so far', d: 'My own builds have sent 3 seed emails to my own inboxes and run a live read-only HubSpot import and sync. Everything else in them is labeled Simulated data. The pipeline, campaign and audience numbers above are from real jobs.', href: '#limits', link: 'Known limits' },
]

// Real failures, from Donta's own build history (2026-12-01).
export const DEBUG_STORIES = [
  {
    title: 'A HubSpot import that flagged \u201cowner missing\u201d',
    before: 'GTM Stack connected to a real HubSpot account read-only and pulled one company and two contacts. Two of the eight data-quality checks failed with \u201cowner missing\u201d, even though I had set myself as the owner.',
    tried: 'My first guess was that the connector was misreading HubSpot\u2019s owner field. The code showed it reads that field correctly, which pointed at the data.',
    fix: 'HubSpot doesn\u2019t make the person who creates a company its owner, so the field really was blank, along with a few key fields. Setting Company owner and filling those fields cleared both checks on the next import.',
    lesson: 'Rule out the data before changing the code.',
  },
  {
    title: 'A safety check guarding a file that had moved',
    before: 'I reorganized the engine\u2019s code into eight folders by job. All of the nearly 1,500 tests still passed at 100% coverage.',
    tried: 'The final review found that one safety check still pointed at a file\u2019s old location, so it was no longer guarding anything. Tests didn\u2019t catch it because the check looked fine on its own.',
    fix: 'I pointed the check at the new path and re-ran the full suite and the review.',
    lesson: 'After any big file move, check every safety rule that refers to a file path, not just whether the tests pass.',
  },
]

export const DELIVERABILITY = {
  points: [
    ['The metric is positive replies, not opens', 'Every test is judged on positive replies divided by delivered emails. Opens are unreliable, so they never decide a winner.'],
    ['Bounce, spam and unsubscribe limits', 'Every test checks all three, by default bounces over 3% of contacted, spam complaints over 0.1% and unsubscribes over 1% of delivered, tuned per company. An alarm stops an arm only when the breach is statistically clear and the arm has 100+ delivered. An extreme spike, such as 10+ bounces at 9% or more, stops it at once. A win with a guardrail still in doubt is re-checked once before it counts.'],
    ['Personal mailboxes, DNS checked before sending', 'The sending accounts are personal mailboxes, not a domain I own, and inbox rotation isn’t set up yet. Before any live send, GTM Stack checks the sending domain’s MX, SPF, DKIM and DMARC. The only emails sent so far are 3 seed emails to my own inboxes.'],
    ['Counts reconciled with the sending platform', 'A read-only run against a real sending platform account found mismatches between the engine’s counts and the platform’s. I fixed them before any send.'],
    ['Automatic pause', 'GTM Stack stops sending for the whole business when hard bounces pass 2% or complaints pass 0.1% of the last 7 days, and stays stopped until a person resumes it.'],
    ['HubSpot owner quirk', 'HubSpot doesn\u2019t assign the creator of a company as its owner. The data-quality check flags a blank owner instead of trusting it.'],
  ],
}

// What CI really runs, read from .github/workflows in gtm-platform and GTM-Stack (2026-12-10).
export const CI_LINE = 'In the Engine, every pull request gets lint, type checks, the full test suite at 100% coverage and security scans (Bandit, Semgrep, pip-audit), plus a check that no unattended GitHub run can send. Main is re-tested daily and re-scanned weekly. In GTM Stack, every pull request gets lint, strict types, Bandit, pip-audit, the full test suite at 100% coverage, CodeQL, a secret scan, an 8-criterion standards suite (each check proven by a planted violation) and a CodeRabbit review, and a passing main build becomes a tagged GitHub release. Nothing deploys to a hosted app, because there isn’t one yet.'


// Portfolio in the format hiring managers ask for: problem, what I built, stack, measured result,
// plus the assumption and fallback behind it. Results are real only where marked; the rest say how they were measured.
export const CASES = [
  {
    id: 'enrichment',
    name: 'Tier 1 campaign audience and reporting',
    where: 'StandardAero · shipped',
    problem: 'A multichannel campaign to 55 Tier 1 accounts needed clean, segmented data and a way to see which plays worked.',
    built: 'A pipeline that enriched and segmented the accounts, then reported results by channel, segment and message.',
    stack: ['Clay', 'Apollo'],
    result: 'Engagement up 37%, and effort moved to the winning plays.',
    real: true,
    fallback: 'Results were split by channel, segment and message, so one lucky channel couldn\u2019t hide a weak message.',
    links: [],
  },
  {
    id: 'stack',
    name: 'GTM Stack',
    where: 'Personal build · live read-only on a real CRM',
    problem: 'Marketing-sourced leads stall in a queue, and bad CRM data breaks routing and scoring.',
    built: 'Syncs HubSpot or Salesforce read-only and grades the data. Each inbound sign-up is enriched, matched to its account and routed to a rep with a held slot and a brief. Outbound is planned from fresh buying signals.',
    stack: ['Python', 'SQL', 'HubSpot and Salesforce APIs', 'Webhooks'],
    result: 'In tests, the slowest inbound lead gets a rep and slot in 4.4 s, inside a 6-second budget, with a provider down. 1,318 automated tests at 100% coverage, and a live read-only HubSpot import and scheduled sync on real data.',
    real: false,
    fallback: 'Webhooks are signature-checked and de-duplicated, failed calls retry, and every write to an outside system waits for a person\u2019s yes.',
    links: [['See it', '#stack'], ['Read the code', 'https://github.com/dontaxbernard/GTM-Stack']],
  },
  {
    id: 'research-agent',
    name: 'Account research agent',
    where: 'Vanta · in daily use',
    problem: 'Reps spent about 10 minutes researching each account before reaching out.',
    built: 'An agent that takes a domain, finds the compliance frameworks the company needs, maps them to buyer personas and drafts a talk track and email for each.',
    stack: ['Dust', 'Claude', 'Braintrust evals'],
    result: 'Research down from 10 minutes to 3 per account. Six reps use it daily.',
    real: true,
    fallback: 'Every output is scored by evals, so made-up facts and regressions are caught before a rep sees them.',
    links: [['Watch it', '#walkthrough']],
  },
  {
    id: 'engine',
    name: 'GTM Engine',
    where: 'Personal build · validated in simulation',
    problem: 'Teams call campaign winners on too little data, so budget goes to plays that never really won, and the lesson leaves when people do.',
    built: 'An engine that plans every outbound change as an experiment, seals it, measures it with the same statistics every time and keeps the lesson.',
    stack: ['Python', 'GitHub Actions', 'Claude Code'],
    result: '1,500+ automated tests at 100% line and branch coverage, and 14 guard rules. 0 sends to prospects so far.',
    real: false,
    fallback: 'Assumes nothing is safe until checked: the guard blocks any action it can\u2019t clearly allow, and a test can\u2019t be called a win before its planned end.',
    links: [['See it', '#engine'], ['Read the code', 'https://github.com/dontaxbernard/gtm-platform']],
  },
  {
    id: 's2',
    name: 'S2 cold-call cockpit',
    where: 'Personal build · working prototype',
    problem: 'Reps go into cold calls without knowing what the person cares about or what to say next.',
    built: 'A one-page app that builds each call around a persona and industry, reads the prospect\u2019s site for buying signals and drafts the follow-up.',
    stack: ['HTML and JavaScript', 'Claude API'],
    result: 'Covers 10 personas, 19 industries and 44 buying signals. Not yet used on live calls.',
    real: false,
    fallback: 'Each buying signal has a freshness window, so a rep knows when a trigger is too old to call about.',
    links: [['See it', '#projects']],
  },
]

// Failed-project post-mortem, from Donta's write-up (2026-12-13). Simulated and real numbers kept apart.
export const POSTMORTEM = {
  title: 'The GTM Engine pilot that didn\u2019t launch',
  goal: 'By Friday 4 December 2026, have the GTM Engine ready to use at a real company: a seed run matching the sending platform exactly, a live pilot to about 230 contacts, and one real setup and offboarding on a company laptop.',
  happened: 'I built the engineering side hard: 100% line and branch coverage, a 14-rule send guard, ~350 stress and send-path scenarios and security scans in CI. But on 4 December the pilot hadn\u2019t launched. An audit on 6 December scored it at 32% of launch gates. It had made 0 real sends and run 0 real A/B tests. The pilot had 20 verified leads instead of 230, and the campaign sat in Draft.',
  why: 'I treated \u201cready\u201d as more tests and safeguards, when the real blocker was leads and a first send. Finding leads ate the time: free government-contractor data, then Apollo, then a Clay test I dropped because of cost. Meanwhile I kept hardening code nobody had used yet.',
  differently: 'Send to a small verified list in the first week, even 20 contacts, and let real replies decide what to harden. Lock the lead source before writing the send path.',
  kept: 'I now treat the first real send as a launch, with a go/no-go call, a rollback plan and monitoring, not as a test. And I keep simulated and real numbers strictly separate.',
}
