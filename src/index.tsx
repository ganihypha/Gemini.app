import { Hono } from 'hono'
import { renderer } from './renderer'

const app = new Hono()

app.use(renderer)

// ============================================
// HOROSCOPE & ENERGY DATA (Deterministic by date)
// ============================================
const moonPhases = ['New Twin', 'Waxing Twin', 'First Quarter Twin', 'Waxing Gibbous Twin', 'Full Twin', 'Waning Gibbous Twin', 'Last Quarter Twin', 'Waning Twin']

const dailyVibes = [
  { vibe: 'Curious Explorer', emoji: '🔭', color: 'from-violet-500 to-fuchsia-500', desc: 'Your mind is hungry today. Feed it weird knowledge.' },
  { vibe: 'Social Butterfly', emoji: '🦋', color: 'from-cyan-400 to-blue-500', desc: 'People energy is HIGH. But pace yourself — burnout hits hard.' },
  { vibe: 'Deep Thinker', emoji: '🌌', color: 'from-indigo-500 to-purple-700', desc: 'Twin B is in charge today. Let yourself go inward.' },
  { vibe: 'Chaotic Creator', emoji: '⚡', color: 'from-amber-400 to-pink-500', desc: 'Ideas are flooding in. Catch them before they fly away.' },
  { vibe: 'Restless Wanderer', emoji: '🌀', color: 'from-emerald-400 to-teal-600', desc: 'Stop scrolling. Move your body instead. Trust me.' },
  { vibe: 'Witty Wordsmith', emoji: '💬', color: 'from-rose-400 to-red-600', desc: 'Mercury blesses your tongue today. Send that text.' },
  { vibe: 'Dual Strategist', emoji: '♟️', color: 'from-slate-400 to-zinc-600', desc: 'Both twins are aligned. Big decision day — but ONE only.' }
]

const microMissions = [
  'Finish ONE thing you started this week. Just one.',
  'Text someone you haven\'t talked to in 30+ days.',
  'Put your phone in another room for 45 minutes.',
  'Learn one random fact and tell someone.',
  'Write down 3 ideas. Pick the worst one. Do it.',
  'Take a different route today. Anywhere.',
  'Say no to ONE thing today without explaining.',
  'Drink water. Yes, right now. You forgot again.',
  'Listen to a podcast on 1x speed. Just once.',
  'Make eye contact with a stranger and smile.',
  'Read ONE chapter. Not 5 tabs. ONE chapter.',
  'Journal 2 sentences before scrolling.',
  'Call your mom/dad/friend. Voice, not text.',
  'Cook something. Even instant noodles count.'
]

const curiosityFeed = [
  { title: 'Octopuses have 9 brains', body: 'One central and one in each arm. They literally embody dual-mindedness. Sound familiar, Gemini?', emoji: '🐙' },
  { title: 'There are more trees on Earth than stars in the Milky Way', body: '3 trillion trees vs 400 billion stars. Your "small" planet is wilder than you thought.', emoji: '🌳' },
  { title: 'Your brain uses 20% of your energy', body: 'Even when you\'re "doing nothing". Geminis especially — that overthinking is metabolically expensive.', emoji: '🧠' },
  { title: 'A day on Venus is longer than its year', body: '243 Earth days to rotate, 225 to orbit. Time is fake. Decisions are too.', emoji: '🪐' },
  { title: 'Bananas are berries, strawberries aren\'t', body: 'Botanically. The world is full of these dualities. You were born to notice them.', emoji: '🍌' },
  { title: 'Honey never spoils', body: '3000-year-old honey from Egyptian tombs is still edible. Some things last. Pick your honey.', emoji: '🍯' },
  { title: 'Sharks existed before trees', body: '400 million years vs 350 million. Sharks watched trees evolve. Perspective check.', emoji: '🦈' },
  { title: 'Mercury (your ruler) has ice', body: 'Despite being closest to the sun. Even fire signs can have cold places. So can you.', emoji: '☿️' }
]

const decisionFrameworks = [
  'The 10-10-10 Rule: How will you feel in 10 min, 10 months, 10 years?',
  'Coin Flip Hack: Flip it. Before it lands, notice which side you HOPE for.',
  'The "Hell Yes" Test: If it\'s not a hell yes, it\'s a no.',
  '5-Second Rule: Count 5-4-3-2-1, then move. No more thinking.',
  'The Regret Minimization Filter: Which choice will you regret LESS at 80?',
  'Twin Vote: Imagine both twins arguing. Whoever has the better point wins.',
  'Eisenhower-Lite: Urgent or Important? Not both? Then drop it.',
  'The Reversibility Test: Can you undo it? If yes, just decide and move.'
]

// Get day-of-year for deterministic daily content
function getDayIndex(): number {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 0)
  const diff = now.getTime() - start.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

function getDailyVibe() {
  const day = getDayIndex()
  return dailyVibes[day % dailyVibes.length]
}

function getDailyMission() {
  const day = getDayIndex()
  return microMissions[day % microMissions.length]
}

function getDailyCuriosity() {
  const day = getDayIndex()
  return curiosityFeed[day % curiosityFeed.length]
}

function getMoonPhase() {
  const day = getDayIndex()
  return moonPhases[day % moonPhases.length]
}

// ============================================
// API ROUTES
// ============================================

// Daily personalized dashboard
app.get('/api/daily', (c) => {
  const vibe = getDailyVibe()
  const mission = getDailyMission()
  const curiosity = getDailyCuriosity()
  const moon = getMoonPhase()
  const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  // Energy split between Twin A (social/extrovert) and Twin B (deep/introvert)
  const day = getDayIndex()
  const twinASplit = 30 + ((day * 17) % 40) // 30-70
  const twinBSplit = 100 - twinASplit

  return c.json({
    date,
    moonPhase: moon,
    vibe,
    mission,
    curiosity,
    energy: { twinA: twinASplit, twinB: twinBSplit },
    focusScore: 40 + ((day * 23) % 50), // 40-90
    socialBattery: 30 + ((day * 13) % 60) // 30-90
  })
})

// Twin Decider - AI-style decision helper
app.post('/api/decide', async (c) => {
  const body = await c.req.json<{ optionA: string; optionB: string; context?: string }>()
  const { optionA, optionB, context } = body

  if (!optionA || !optionB) {
    return c.json({ error: 'Both options required' }, 400)
  }

  // Deterministic but feels random - use string hash
  const hash = (str: string) => {
    let h = 0
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i)
    return Math.abs(h)
  }

  const combined = optionA + optionB + (context || '') + getDayIndex()
  const seed = hash(combined)
  const leans = seed % 100

  const twinAPick = leans < 50 ? optionA : optionB
  const twinBPick = leans < 50 ? optionB : optionA
  const winner = (seed % 7) >= 3 ? twinAPick : twinBPick

  const twinAReasons = [
    `"${twinAPick}" sounds more exciting. Live a little.`,
    `"${twinAPick}" — go where the energy is. You\'ll regret playing safe.`,
    `"${twinAPick}" because variety. You\'ve been doing the other thing too long.`,
    `"${twinAPick}". Stop overthinking. Do the thing that scares you.`
  ]

  const twinBReasons = [
    `"${twinBPick}" is the smarter move. The vibe is fleeting; consequences aren\'t.`,
    `"${twinBPick}" — your future self will thank you for the discipline.`,
    `"${twinBPick}". The boring answer is usually correct. You know this.`,
    `"${twinBPick}". Quiet wins compound. Loud ones burn out.`
  ]

  const framework = decisionFrameworks[seed % decisionFrameworks.length]

  return c.json({
    winner,
    twinA: {
      pick: twinAPick,
      reason: twinAReasons[seed % twinAReasons.length],
      confidence: 50 + (seed % 50)
    },
    twinB: {
      pick: twinBPick,
      reason: twinBReasons[(seed + 1) % twinBReasons.length],
      confidence: 50 + ((seed + 13) % 50)
    },
    framework,
    finalNudge: `Twin verdict: go with "${winner}". But honestly? You already knew. Stop spiraling and move.`
  })
})

// Mood Twin tracker - logs both surface mood & inner mood
app.post('/api/mood', async (c) => {
  const body = await c.req.json<{ surface: number; inner: number; note?: string }>()
  const { surface, inner, note } = body

  const gap = Math.abs(surface - inner)
  let insight = ''

  if (gap <= 1) {
    insight = '✨ Your twins are aligned today. Rare and powerful. Use this — make moves, not noise.'
  } else if (gap <= 3) {
    insight = '⚖️ Slight twin tension. Normal Gemini Tuesday. Be honest with one trusted person today.'
  } else if (gap <= 5) {
    insight = '🌀 Big gap between surface & inner. Stop performing. Even just for an hour.'
  } else {
    insight = '🚨 Your twins are at WAR. Cancel one non-essential thing today. Lie down. Breathe. Reset.'
  }

  return c.json({
    surface,
    inner,
    gap,
    insight,
    timestamp: new Date().toISOString()
  })
})

// Scatter Catcher - quick idea capture
app.post('/api/capture', async (c) => {
  const body = await c.req.json<{ idea: string }>()
  const { idea } = body

  if (!idea || idea.trim().length === 0) {
    return c.json({ error: 'Idea required' }, 400)
  }

  // Auto-categorize based on keywords
  const lower = idea.toLowerCase()
  let category = 'random'
  let action = 'Park it. Revisit in 48h. If still exciting, then act.'

  if (/buy|order|shop|get/.test(lower)) {
    category = 'purchase'
    action = '⏳ 48-hour rule. Add to a list. If you still want it Friday, then buy.'
  } else if (/text|call|message|reach out|dm/.test(lower)) {
    category = 'social'
    action = '✅ Do it within 2 hours or it ghosts forever. Set a 1-hour timer NOW.'
  } else if (/learn|read|watch|study|course/.test(lower)) {
    category = 'curiosity'
    action = '📚 ONE source only. No tab hopping. Set a 25-min timer.'
  } else if (/start|build|create|make|launch/.test(lower)) {
    category = 'project'
    action = '⚡ Write the FIRST step (only the first). Schedule it for tomorrow morning.'
  } else if (/worry|anxious|scared|stressed|overthink/.test(lower)) {
    category = 'anxiety'
    action = '🫁 4-7-8 breath x 3. Then ask: "Is this actually true?" Usually no.'
  }

  return c.json({
    idea: idea.trim(),
    category,
    action,
    timestamp: new Date().toISOString(),
    id: Date.now().toString(36)
  })
})

// Horoscope endpoint
app.get('/api/horoscope', (c) => {
  const day = getDayIndex()
  const moods = ['electric', 'introspective', 'restless', 'sharp', 'gentle', 'wild', 'focused']
  const themes = ['communication', 'rest', 'creation', 'connection', 'release', 'decision', 'play']
  const luckyNumbers = [3, 7, 12, 5, 21, 17, 9, 33]
  const colors = ['lavender', 'silver', 'cobalt', 'gold', 'sage', 'rust', 'pearl']

  return c.json({
    sign: 'Gemini ♊',
    date: new Date().toLocaleDateString('en-US', { dateStyle: 'full' }),
    mood: moods[day % moods.length],
    theme: themes[day % themes.length],
    luckyNumber: luckyNumbers[day % luckyNumbers.length],
    luckyColor: colors[day % colors.length],
    message: `Mercury whispers: today is for ${themes[day % themes.length]}, not ${themes[(day + 3) % themes.length]}. Your dual nature wants both — choose one for the next 4 hours.`,
    avoid: `Avoid: ${['doom-scrolling', 'starting a 5th project', 'rage-texting', 'over-explaining', 'agreeing to plans you\'ll cancel'][day % 5]}`,
    embrace: `Embrace: ${['curiosity over certainty', 'one good convo', 'finishing something old', 'silence (just 20 min)', 'asking the weird question'][day % 5]}`
  })
})

// ============================================
// MAIN UI
// ============================================
app.get('/', (c) => {
  return c.render(
    <div class="min-h-screen relative overflow-x-hidden">
      {/* Cosmic background */}
      <div class="fixed inset-0 -z-10 cosmic-bg"></div>
      <div class="fixed inset-0 -z-10 stars"></div>

      {/* HEADER */}
      <header class="px-6 pt-8 pb-4 max-w-5xl mx-auto">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="text-3xl">♊</div>
            <div>
              <h1 class="text-2xl font-bold tracking-tight">TWINMIND</h1>
              <p class="text-xs text-zinc-500 -mt-1">Built for the dual-minded</p>
            </div>
          </div>
          <div class="text-right">
            <div class="text-xs text-zinc-500" id="moonPhase">Loading…</div>
            <div class="text-xs text-zinc-400" id="todayDate"></div>
          </div>
        </div>
      </header>

      {/* HERO - DAILY VIBE */}
      <section class="px-6 max-w-5xl mx-auto mb-8">
        <div id="vibeCard" class="vibe-card relative rounded-3xl p-8 border border-zinc-800 bg-zinc-900/40 backdrop-blur-xl overflow-hidden">
          <div class="relative z-10">
            <div class="flex items-start justify-between mb-4">
              <div>
                <p class="text-xs uppercase tracking-widest text-zinc-400 mb-2">Today's Twin Vibe</p>
                <h2 class="text-4xl md:text-5xl font-bold" id="vibeTitle">—</h2>
              </div>
              <div class="text-6xl md:text-7xl" id="vibeEmoji">♊</div>
            </div>
            <p class="text-zinc-300 text-lg leading-relaxed mb-6" id="vibeDesc">—</p>

            {/* Twin energy split */}
            <div class="mb-2 flex justify-between text-xs">
              <span class="text-cyan-300"><i class="fas fa-bolt mr-1"></i>Twin A (Social)</span>
              <span class="text-purple-300">Twin B (Deep)<i class="fas fa-moon ml-1"></i></span>
            </div>
            <div class="h-3 bg-zinc-800 rounded-full overflow-hidden flex">
              <div id="twinABar" class="bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-700" style="width: 50%"></div>
              <div id="twinBBar" class="bg-gradient-to-r from-purple-500 to-fuchsia-500 transition-all duration-700" style="width: 50%"></div>
            </div>
            <div class="flex justify-between text-xs mt-1 text-zinc-400">
              <span id="twinAPct">50%</span>
              <span id="twinBPct">50%</span>
            </div>
          </div>
        </div>
      </section>

      {/* STATS ROW */}
      <section class="px-6 max-w-5xl mx-auto mb-8 grid grid-cols-2 md:grid-cols-3 gap-3">
        <div class="rounded-2xl p-4 border border-zinc-800 bg-zinc-900/40">
          <div class="text-xs text-zinc-500 mb-1"><i class="fas fa-crosshairs mr-1"></i> Focus Score</div>
          <div class="text-2xl font-bold" id="focusScore">—</div>
          <div class="h-1 bg-zinc-800 rounded mt-2 overflow-hidden">
            <div id="focusBar" class="h-full bg-gradient-to-r from-amber-400 to-orange-500" style="width: 0%"></div>
          </div>
        </div>
        <div class="rounded-2xl p-4 border border-zinc-800 bg-zinc-900/40">
          <div class="text-xs text-zinc-500 mb-1"><i class="fas fa-battery-half mr-1"></i> Social Battery</div>
          <div class="text-2xl font-bold" id="socialBattery">—</div>
          <div class="h-1 bg-zinc-800 rounded mt-2 overflow-hidden">
            <div id="socialBar" class="h-full bg-gradient-to-r from-emerald-400 to-cyan-500" style="width: 0%"></div>
          </div>
        </div>
        <div class="rounded-2xl p-4 border border-zinc-800 bg-zinc-900/40 col-span-2 md:col-span-1">
          <div class="text-xs text-zinc-500 mb-1"><i class="fas fa-moon mr-1"></i> Moon Phase</div>
          <div class="text-xl font-bold truncate" id="moonPhaseBig">—</div>
          <div class="text-xs text-zinc-500 mt-2">Your twin governor today</div>
        </div>
      </section>

      {/* DAILY MISSION */}
      <section class="px-6 max-w-5xl mx-auto mb-8">
        <div class="rounded-2xl p-6 border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-rose-500/10 backdrop-blur-xl">
          <div class="flex items-center gap-2 mb-2">
            <i class="fas fa-flag-checkered text-amber-400"></i>
            <span class="text-xs uppercase tracking-widest text-amber-300">Today's Micro Mission</span>
          </div>
          <p class="text-xl md:text-2xl font-semibold text-zinc-100" id="missionText">—</p>
          <button onclick="markMissionDone()" id="missionBtn" class="mt-4 px-5 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-900 rounded-full text-sm font-semibold transition">
            <i class="fas fa-check mr-1"></i> Mark as Done
          </button>
        </div>
      </section>

      {/* TWIN DECIDER */}
      <section class="px-6 max-w-5xl mx-auto mb-8">
        <div class="rounded-3xl p-6 border border-zinc-800 bg-zinc-900/40 backdrop-blur-xl">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
              <i class="fas fa-balance-scale text-zinc-900"></i>
            </div>
            <div>
              <h3 class="text-xl font-bold">Twin Decider</h3>
              <p class="text-xs text-zinc-500">Stuck choosing? Let your twins debate.</p>
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-3 mb-3">
            <input id="optionA" type="text" placeholder="Option A (e.g. go out tonight)" class="w-full px-4 py-3 bg-zinc-800/60 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-cyan-400 transition" />
            <input id="optionB" type="text" placeholder="Option B (e.g. stay in and recharge)" class="w-full px-4 py-3 bg-zinc-800/60 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-400 transition" />
          </div>
          <input id="decideContext" type="text" placeholder="Any context? (optional — e.g. I have work tomorrow)" class="w-full px-4 py-3 bg-zinc-800/60 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition mb-3" />

          <button onclick="askTwins()" class="w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 rounded-xl font-semibold transition">
            <i class="fas fa-magic-wand-sparkles mr-2"></i> Ask The Twins
          </button>

          <div id="decisionResult" class="mt-5 hidden"></div>
        </div>
      </section>

      {/* MOOD TWIN TRACKER */}
      <section class="px-6 max-w-5xl mx-auto mb-8">
        <div class="rounded-3xl p-6 border border-zinc-800 bg-zinc-900/40 backdrop-blur-xl">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-orange-500 flex items-center justify-center">
              <i class="fas fa-heart-pulse text-zinc-900"></i>
            </div>
            <div>
              <h3 class="text-xl font-bold">Mood Twin Tracker</h3>
              <p class="text-xs text-zinc-500">The mood you show vs the mood you feel</p>
            </div>
          </div>

          <div class="space-y-4 mb-4">
            <div>
              <div class="flex justify-between mb-2">
                <label class="text-sm text-cyan-300"><i class="fas fa-face-smile mr-1"></i> Surface mood (what you show)</label>
                <span id="surfaceVal" class="text-sm font-bold text-cyan-300">5</span>
              </div>
              <input id="surfaceMood" type="range" min="1" max="10" defaultValue="5" class="w-full accent-cyan-400" />
            </div>
            <div>
              <div class="flex justify-between mb-2">
                <label class="text-sm text-purple-300"><i class="fas fa-eye mr-1"></i> Inner mood (what you actually feel)</label>
                <span id="innerVal" class="text-sm font-bold text-purple-300">5</span>
              </div>
              <input id="innerMood" type="range" min="1" max="10" defaultValue="5" class="w-full accent-purple-500" />
            </div>
          </div>

          <button onclick="logMood()" class="w-full py-3 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 rounded-xl font-semibold transition">
            <i class="fas fa-pen-to-square mr-2"></i> Log My Twins
          </button>

          <div id="moodResult" class="mt-5 hidden"></div>

          <div class="mt-5 pt-5 border-t border-zinc-800">
            <h4 class="text-xs uppercase tracking-widest text-zinc-500 mb-2">Recent Logs</h4>
            <div id="moodHistory" class="space-y-2 text-sm"></div>
          </div>
        </div>
      </section>

      {/* SCATTER CATCHER */}
      <section class="px-6 max-w-5xl mx-auto mb-8">
        <div class="rounded-3xl p-6 border border-zinc-800 bg-zinc-900/40 backdrop-blur-xl">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <i class="fas fa-bolt-lightning text-zinc-900"></i>
            </div>
            <div>
              <h3 class="text-xl font-bold">Scatter Catcher</h3>
              <p class="text-xs text-zinc-500">Capture the thought before it flies away</p>
            </div>
          </div>

          <div class="flex gap-2 mb-3">
            <input id="ideaInput" type="text" placeholder="What just popped into your head?" class="flex-1 px-4 py-3 bg-zinc-800/60 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-400 transition" onkeydown="if(event.key==='Enter')captureIdea()" />
            <button onclick="captureIdea()" class="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 rounded-xl font-semibold transition">
              <i class="fas fa-plus"></i>
            </button>
          </div>

          <div id="ideaList" class="space-y-2"></div>
        </div>
      </section>

      {/* CURIOSITY FEED */}
      <section class="px-6 max-w-5xl mx-auto mb-8">
        <div class="rounded-3xl p-6 border border-zinc-800 bg-zinc-900/40 backdrop-blur-xl">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-fuchsia-500 to-pink-500 flex items-center justify-center">
              <i class="fas fa-brain text-zinc-900"></i>
            </div>
            <div>
              <h3 class="text-xl font-bold">Curiosity Snack</h3>
              <p class="text-xs text-zinc-500">One weird fact for your hungry brain</p>
            </div>
          </div>

          <div class="rounded-2xl p-5 bg-gradient-to-br from-fuchsia-500/10 to-pink-500/10 border border-fuchsia-500/20">
            <div class="text-5xl mb-3" id="curiosityEmoji">🧠</div>
            <h4 class="text-xl font-bold mb-2" id="curiosityTitle">—</h4>
            <p class="text-zinc-300" id="curiosityBody">—</p>
          </div>
        </div>
      </section>

      {/* HOROSCOPE */}
      <section class="px-6 max-w-5xl mx-auto mb-8">
        <div class="rounded-3xl p-6 border border-zinc-800 bg-zinc-900/40 backdrop-blur-xl">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <i class="fas fa-star text-zinc-900"></i>
            </div>
            <div>
              <h3 class="text-xl font-bold">Today's Gemini Read</h3>
              <p class="text-xs text-zinc-500">Mercury speaks. Are you listening?</p>
            </div>
          </div>

          <div id="horoscopeBox" class="space-y-3">
            <p class="text-zinc-300 italic" id="horoscopeMsg">Loading the stars…</p>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div class="p-3 rounded-xl bg-zinc-800/40">
                <div class="text-zinc-500">Mood</div>
                <div class="font-bold text-base" id="horoMood">—</div>
              </div>
              <div class="p-3 rounded-xl bg-zinc-800/40">
                <div class="text-zinc-500">Theme</div>
                <div class="font-bold text-base" id="horoTheme">—</div>
              </div>
              <div class="p-3 rounded-xl bg-zinc-800/40">
                <div class="text-zinc-500">Lucky #</div>
                <div class="font-bold text-base" id="horoNum">—</div>
              </div>
              <div class="p-3 rounded-xl bg-zinc-800/40">
                <div class="text-zinc-500">Color</div>
                <div class="font-bold text-base" id="horoColor">—</div>
              </div>
            </div>
            <div class="grid md:grid-cols-2 gap-2 mt-3">
              <div class="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm">
                <span id="horoAvoid">—</span>
              </div>
              <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm">
                <span id="horoEmbrace">—</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer class="px-6 max-w-5xl mx-auto py-8 text-center text-xs text-zinc-600">
        <div class="text-2xl mb-2">♊</div>
        <p>TWINMIND · Built for those born May 21 – June 20</p>
        <p class="mt-1">You contain multitudes. This app gets it.</p>
        <p class="mt-3 text-zinc-700">Made with Mercury's blessing on Cloudflare's edge</p>
      </footer>
    </div>
  )
})

export default app
