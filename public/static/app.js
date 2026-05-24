// TWINMIND - Frontend Logic
// Built for those who can't pick. Then pick. Then change their mind. Then pick again.

const STORAGE = {
  ideas: 'twinmind_ideas',
  moods: 'twinmind_moods',
  mission: 'twinmind_mission_done'
};

// ===========================
// INIT
// ===========================
document.addEventListener('DOMContentLoaded', async () => {
  await loadDaily();
  await loadHoroscope();
  setupMoodSliders();
  renderIdeas();
  renderMoodHistory();
  checkMissionState();
  setTodayDate();
});

function setTodayDate() {
  const el = document.getElementById('todayDate');
  if (el) el.textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// ===========================
// DAILY DASHBOARD
// ===========================
async function loadDaily() {
  try {
    const { data } = await axios.get('/api/daily');

    // Vibe
    document.getElementById('vibeTitle').textContent = data.vibe.vibe;
    document.getElementById('vibeEmoji').textContent = data.vibe.emoji;
    document.getElementById('vibeDesc').textContent = data.vibe.desc;

    // Apply vibe gradient
    const card = document.getElementById('vibeCard');
    const gradientMap = {
      'from-violet-500 to-fuchsia-500': 'linear-gradient(135deg, rgba(139, 92, 246, 0.25), rgba(217, 70, 239, 0.25))',
      'from-cyan-400 to-blue-500': 'linear-gradient(135deg, rgba(34, 211, 238, 0.25), rgba(59, 130, 246, 0.25))',
      'from-indigo-500 to-purple-700': 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(126, 34, 206, 0.25))',
      'from-amber-400 to-pink-500': 'linear-gradient(135deg, rgba(251, 191, 36, 0.25), rgba(236, 72, 153, 0.25))',
      'from-emerald-400 to-teal-600': 'linear-gradient(135deg, rgba(52, 211, 153, 0.25), rgba(13, 148, 136, 0.25))',
      'from-rose-400 to-red-600': 'linear-gradient(135deg, rgba(251, 113, 133, 0.25), rgba(220, 38, 38, 0.25))',
      'from-slate-400 to-zinc-600': 'linear-gradient(135deg, rgba(148, 163, 184, 0.25), rgba(82, 82, 91, 0.25))'
    };
    card.style.setProperty('--vibe-gradient', gradientMap[data.vibe.color] || gradientMap['from-violet-500 to-fuchsia-500']);

    // Twin energy split
    document.getElementById('twinABar').style.width = data.energy.twinA + '%';
    document.getElementById('twinBBar').style.width = data.energy.twinB + '%';
    document.getElementById('twinAPct').textContent = data.energy.twinA + '%';
    document.getElementById('twinBPct').textContent = data.energy.twinB + '%';

    // Stats
    document.getElementById('focusScore').textContent = data.focusScore + '/100';
    document.getElementById('socialBattery').textContent = data.socialBattery + '%';
    document.getElementById('focusBar').style.width = data.focusScore + '%';
    document.getElementById('socialBar').style.width = data.socialBattery + '%';

    // Moon phase
    document.getElementById('moonPhase').textContent = '🌙 ' + data.moonPhase;
    document.getElementById('moonPhaseBig').textContent = data.moonPhase;

    // Mission
    document.getElementById('missionText').textContent = data.mission;

    // Curiosity
    document.getElementById('curiosityEmoji').textContent = data.curiosity.emoji;
    document.getElementById('curiosityTitle').textContent = data.curiosity.title;
    document.getElementById('curiosityBody').textContent = data.curiosity.body;
  } catch (e) {
    console.error('Daily load failed', e);
  }
}

// ===========================
// HOROSCOPE
// ===========================
async function loadHoroscope() {
  try {
    const { data } = await axios.get('/api/horoscope');
    document.getElementById('horoscopeMsg').textContent = '"' + data.message + '"';
    document.getElementById('horoMood').textContent = data.mood;
    document.getElementById('horoTheme').textContent = data.theme;
    document.getElementById('horoNum').textContent = data.luckyNumber;
    document.getElementById('horoColor').textContent = data.luckyColor;
    document.getElementById('horoAvoid').textContent = data.avoid;
    document.getElementById('horoEmbrace').textContent = data.embrace;
  } catch (e) {
    console.error('Horoscope failed', e);
  }
}

// ===========================
// TWIN DECIDER
// ===========================
async function askTwins() {
  const optionA = document.getElementById('optionA').value.trim();
  const optionB = document.getElementById('optionB').value.trim();
  const context = document.getElementById('decideContext').value.trim();

  if (!optionA || !optionB) {
    flashError('Both twins need something to argue about. Fill both options.');
    return;
  }

  const resultBox = document.getElementById('decisionResult');
  resultBox.classList.remove('hidden');
  resultBox.innerHTML = '<div class="text-center py-4 text-zinc-400"><i class="fas fa-spinner fa-spin mr-2"></i>The twins are deliberating…</div>';

  try {
    const { data } = await axios.post('/api/decide', { optionA, optionB, context });

    const isAWinner = data.winner === data.twinA.pick;

    resultBox.innerHTML = `
      <div class="fade-in space-y-3">
        <div class="grid md:grid-cols-2 gap-3">
          <div class="p-4 rounded-2xl border ${isAWinner ? 'winner-glow border-amber-400' : 'border-cyan-500/30'} bg-cyan-500/5">
            <div class="flex items-center justify-between mb-2">
              <div class="text-xs uppercase tracking-widest text-cyan-300"><i class="fas fa-bolt mr-1"></i> Twin A says</div>
              <div class="text-xs text-cyan-400 font-bold">${data.twinA.confidence}%</div>
            </div>
            <p class="text-zinc-200 mb-2">${escapeHtml(data.twinA.reason)}</p>
            ${isAWinner ? '<div class="text-xs text-amber-400 font-bold">★ WINNER</div>' : ''}
          </div>
          <div class="p-4 rounded-2xl border ${!isAWinner ? 'winner-glow border-amber-400' : 'border-purple-500/30'} bg-purple-500/5">
            <div class="flex items-center justify-between mb-2">
              <div class="text-xs uppercase tracking-widest text-purple-300"><i class="fas fa-moon mr-1"></i> Twin B says</div>
              <div class="text-xs text-purple-400 font-bold">${data.twinB.confidence}%</div>
            </div>
            <p class="text-zinc-200 mb-2">${escapeHtml(data.twinB.reason)}</p>
            ${!isAWinner ? '<div class="text-xs text-amber-400 font-bold">★ WINNER</div>' : ''}
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 to-rose-500/10 border border-amber-500/30">
          <div class="text-xs uppercase tracking-widest text-amber-300 mb-1"><i class="fas fa-lightbulb mr-1"></i> Decision Framework</div>
          <p class="text-zinc-200 italic">${escapeHtml(data.framework)}</p>
        </div>

        <div class="p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700 text-center">
          <p class="text-zinc-300 mb-2">${escapeHtml(data.finalNudge)}</p>
          <div class="text-3xl font-bold bg-gradient-to-r from-amber-400 to-rose-400 bg-clip-text text-transparent">→ ${escapeHtml(data.winner)}</div>
        </div>
      </div>
    `;
  } catch (e) {
    resultBox.innerHTML = '<div class="text-rose-400 text-sm">The twins are fighting. Try again.</div>';
  }
}

// ===========================
// MOOD TRACKER
// ===========================
function setupMoodSliders() {
  const surface = document.getElementById('surfaceMood');
  const inner = document.getElementById('innerMood');
  const sv = document.getElementById('surfaceVal');
  const iv = document.getElementById('innerVal');

  if (!surface || !inner) return;

  surface.value = 5;
  inner.value = 5;

  surface.addEventListener('input', () => { sv.textContent = surface.value; });
  inner.addEventListener('input', () => { iv.textContent = inner.value; });
}

async function logMood() {
  const surface = parseInt(document.getElementById('surfaceMood').value);
  const inner = parseInt(document.getElementById('innerMood').value);

  try {
    const { data } = await axios.post('/api/mood', { surface, inner });

    const resultBox = document.getElementById('moodResult');
    resultBox.classList.remove('hidden');
    resultBox.innerHTML = `
      <div class="fade-in p-4 rounded-2xl bg-gradient-to-br from-rose-500/10 to-orange-500/10 border border-rose-500/30">
        <div class="flex justify-between mb-2 text-xs">
          <span class="text-cyan-300">Surface: ${data.surface}/10</span>
          <span class="text-zinc-500">Gap: ${data.gap}</span>
          <span class="text-purple-300">Inner: ${data.inner}/10</span>
        </div>
        <p class="text-zinc-200">${data.insight}</p>
      </div>
    `;

    // Save to localStorage
    const moods = JSON.parse(localStorage.getItem(STORAGE.moods) || '[]');
    moods.unshift({ surface, inner, gap: data.gap, time: Date.now() });
    localStorage.setItem(STORAGE.moods, JSON.stringify(moods.slice(0, 10)));
    renderMoodHistory();
  } catch (e) {
    console.error('Mood log failed', e);
  }
}

function renderMoodHistory() {
  const moods = JSON.parse(localStorage.getItem(STORAGE.moods) || '[]');
  const container = document.getElementById('moodHistory');
  if (!container) return;

  if (moods.length === 0) {
    container.innerHTML = '<div class="text-zinc-600 text-xs italic">No twin logs yet today. Drag those sliders.</div>';
    return;
  }

  container.innerHTML = moods.slice(0, 5).map(m => {
    const time = new Date(m.time).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const gapColor = m.gap <= 1 ? 'text-emerald-400' : m.gap <= 3 ? 'text-amber-400' : m.gap <= 5 ? 'text-orange-400' : 'text-rose-400';
    return `
      <div class="flex items-center justify-between p-2 rounded-lg bg-zinc-800/40 text-xs">
        <span class="text-zinc-500">${time}</span>
        <div class="flex items-center gap-3">
          <span class="text-cyan-300">${m.surface}</span>
          <span class="text-zinc-600">↔</span>
          <span class="text-purple-300">${m.inner}</span>
          <span class="${gapColor} font-bold">Δ${m.gap}</span>
        </div>
      </div>
    `;
  }).join('');
}

// ===========================
// SCATTER CATCHER
// ===========================
async function captureIdea() {
  const input = document.getElementById('ideaInput');
  const idea = input.value.trim();
  if (!idea) return;

  try {
    const { data } = await axios.post('/api/capture', { idea });
    const ideas = JSON.parse(localStorage.getItem(STORAGE.ideas) || '[]');
    ideas.unshift(data);
    localStorage.setItem(STORAGE.ideas, JSON.stringify(ideas.slice(0, 20)));
    input.value = '';
    renderIdeas();
  } catch (e) {
    flashError('Could not capture. Try again.');
  }
}

function deleteIdea(id) {
  const ideas = JSON.parse(localStorage.getItem(STORAGE.ideas) || '[]');
  const filtered = ideas.filter(i => i.id !== id);
  localStorage.setItem(STORAGE.ideas, JSON.stringify(filtered));
  renderIdeas();
}

function renderIdeas() {
  const ideas = JSON.parse(localStorage.getItem(STORAGE.ideas) || '[]');
  const container = document.getElementById('ideaList');
  if (!container) return;

  if (ideas.length === 0) {
    container.innerHTML = '<div class="text-zinc-600 text-xs italic text-center py-3">No scattered thoughts captured yet. Your brain WILL produce one in the next 5 minutes.</div>';
    return;
  }

  const categoryStyles = {
    purchase: { color: 'amber', icon: 'fa-cart-shopping' },
    social: { color: 'cyan', icon: 'fa-comments' },
    curiosity: { color: 'fuchsia', icon: 'fa-book-open' },
    project: { color: 'orange', icon: 'fa-rocket' },
    anxiety: { color: 'rose', icon: 'fa-wind' },
    random: { color: 'zinc', icon: 'fa-shuffle' }
  };

  container.innerHTML = ideas.slice(0, 8).map(i => {
    const style = categoryStyles[i.category] || categoryStyles.random;
    return `
      <div class="idea-card p-3 rounded-xl bg-zinc-800/40 border border-zinc-700 flex items-start gap-3">
        <div class="w-8 h-8 rounded-full bg-${style.color}-500/20 flex items-center justify-center flex-shrink-0">
          <i class="fas ${style.icon} text-${style.color}-400 text-sm"></i>
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-zinc-100">${escapeHtml(i.idea)}</div>
          <div class="text-xs text-zinc-500 mt-1">${escapeHtml(i.action)}</div>
        </div>
        <button onclick="deleteIdea('${i.id}')" class="text-zinc-600 hover:text-rose-400 transition flex-shrink-0">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
  }).join('');
}

// ===========================
// MISSION TRACKER
// ===========================
function markMissionDone() {
  const today = new Date().toDateString();
  localStorage.setItem(STORAGE.mission, today);
  checkMissionState();
}

function checkMissionState() {
  const stored = localStorage.getItem(STORAGE.mission);
  const today = new Date().toDateString();
  const btn = document.getElementById('missionBtn');
  if (!btn) return;
  if (stored === today) {
    btn.innerHTML = '<i class="fas fa-check-double mr-1"></i> Done! Twin proud of you ✨';
    btn.classList.add('mission-done');
    btn.disabled = true;
  }
}

// ===========================
// UTILS
// ===========================
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function flashError(msg) {
  const el = document.createElement('div');
  el.className = 'fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-rose-500 text-white rounded-full text-sm z-50 fade-in';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
