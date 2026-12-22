const missions = [
  { id: 'treat', icon: '🍰', type: 'Vínculo', title: 'Tributo al otro', desc: 'Sorprende al otro con algo rico: un postre, un café o un dulce. Vale compartirlo.' },
  { id: 'bird', icon: '🐦', type: 'Exploración', title: 'El guardián alado', desc: 'Fotografíen un ave nativa del Quindío e intenten identificarla con una guía. Sin acercarse ni molestarla.' },
  { id: 'colors', icon: '🎨', type: 'Exploración', title: 'Los colores de Salento', desc: 'Encuentren dos fachadas que les encanten y tómense una foto frente a una de ellas.' },
  { id: 'view', icon: '⛰️', type: 'Exploración', title: 'La vista del reino', desc: 'Lleguen a un mirador seguro y hagan una foto juntos. Si llueve, cambien por una vista bonita bajo techo.' },
  { id: 'song', icon: '🎶', type: 'Vínculo', title: 'Banda sonora del viaje', desc: 'Cada uno elige una canción para el otro. Escúchenlas juntos y cuenten por qué las eligieron.' },
  { id: 'coffee', icon: '☕', type: 'Descubrimiento', title: 'Poción del cafetal', desc: 'Prueben algo típico del pueblo y pónganle una calificación de aventureros.' },
  { id: 'photo', icon: '📸', type: 'Vínculo', title: 'El retrato menos épico', desc: 'Hagan una foto absurda que solo ustedes entiendan. Entre más ridícula, mejor.' },
  { id: 'kind', icon: '💚', type: 'Vínculo', title: 'Palabras de poder', desc: 'Díganse tres cosas que admiran del otro. No se vale repetir ni mirar el celular.' },
  { id: 'souvenir', icon: '🪙', type: 'Descubrimiento', title: 'Botín sin gastar oro', desc: 'Elijan un recuerdo simbólico de la salida: una foto, un dibujo o una frase. No hace falta comprar nada.' },
  { id: 'pause', icon: '🌿', type: 'Descanso', title: 'Campamento de los dos', desc: 'Paren cinco minutos, guarden los celulares y disfruten el paisaje y la compañía.' }
];

const STORAGE_KEY = 'salento-quest-v1';
const MAXIMUM_LEVEL = 5;
const EXPERIENCE_PER_LEVEL = 100;
const EXPERIENCE_PER_MISSION = 50;
const REWARD_EXPERIENCE = (MAXIMUM_LEVEL - 1) * EXPERIENCE_PER_LEVEL;
const ranks = ['Aventureros novatos', 'Caminantes del Quindío', 'Exploradores de Salento', 'Guardianes del vínculo', 'Leyendas de dos'];
const getElement = id => document.getElementById(id);
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let state = loadProgress();
let filter = 'all';
let toastTimer;

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.done)) {
      const done = [...new Set(saved.done.filter(id => missions.some(mission => mission.id === id)))];
      return { done, claimed: saved.claimed === true && done.length * EXPERIENCE_PER_MISSION >= REWARD_EXPERIENCE };
    }
  } catch {
    // Start a new adventure if storage is unavailable or damaged.
  }

  return { done: [], claimed: false };
}

function getExperience() {
  return state.done.length * EXPERIENCE_PER_MISSION;
}

function getLevel() {
  return Math.min(MAXIMUM_LEVEL, 1 + Math.floor(getExperience() / EXPERIENCE_PER_LEVEL));
}

function persistProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    document.querySelector('.save-info span').textContent = 'El navegador no permitió guardar el progreso.';
  }
}

function announce(message) {
  const toast = getElement('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function renderMission(mission) {
  const completed = state.done.includes(mission.id);

  return `
    <article class="quest ${completed ? 'done' : ''}">
      <div class="qrow">
        <div class="icon" aria-hidden="true">${mission.icon}</div>
        <div class="qdesc">
          <span class="qtype">${mission.type}</span>
          <h3>${mission.title}</h3>
          <p>${mission.desc}</p>
        </div>
      </div>
      <div class="qbottom">
        <span class="qxp">${completed ? '✓ ' : '+'}${EXPERIENCE_PER_MISSION} XP</span>
        <button type="button" class="complete" data-id="${mission.id}" aria-pressed="${completed}" aria-label="${completed ? 'Desmarcar' : 'Completar'} ${mission.title}">${completed ? '✓ Hecha' : 'Completar'}</button>
      </div>
    </article>`;
}

function render() {
  const level = getLevel();
  const experience = getExperience();
  const unlocked = level === MAXIMUM_LEVEL;

  getElement('level').textContent = level;
  getElement('level').setAttribute('aria-label', `Nivel ${level}`);
  getElement('rank').textContent = ranks[level - 1];
  getElement('next').textContent = unlocked
    ? '¡Nivel máximo! Las misiones extra son opcionales.'
    : `Faltan ${level * EXPERIENCE_PER_LEVEL - experience} XP para subir de nivel.`;
  getElement('xp').textContent = experience > REWARD_EXPERIENCE
    ? `${experience} XP · MAX`
    : `${experience} / ${REWARD_EXPERIENCE} XP`;
  getElement('progress').setAttribute('aria-valuenow', Math.min(experience, REWARD_EXPERIENCE));
  getElement('fill').style.width = `${Math.min(100, experience / REWARD_EXPERIENCE * 100)}%`;
  [...getElement('milestones').children].forEach((milestone, index) => milestone.classList.toggle('active', index < level));
  getElement('count').textContent = `${state.done.length} de ${missions.length} completadas`;

  const visibleMissions = missions.filter(mission => {
    if (filter === 'all') return true;
    const completed = state.done.includes(mission.id);
    return filter === 'done' ? completed : !completed;
  });

  getElement('quests').innerHTML = visibleMissions.length
    ? visibleMissions.map(renderMission).join('')
    : `<div class="empty">${filter === 'done' ? 'Aún no hay misiones completadas. ¡La aventura comienza!' : '¡No queda ninguna misión pendiente!'}</div>`;

  getElement('relic').classList.toggle('unlocked', unlocked);
  getElement('relicIcon').innerHTML = unlocked ? '<svg viewBox="0 0 200 200"><use href="#leia"/></svg>' : '🔒';
  getElement('rarity').textContent = unlocked ? '✦ LEGENDARIO · DESBLOQUEADO' : '✦ RECOMPENSA LEGENDARIA · NIVEL 5';
  getElement('relicTitle').textContent = unlocked ? 'Corazón de Leia' : 'Reliquia desconocida';
  getElement('relicText').textContent = unlocked
    ? 'La guardiana de nuestra aventura nos acompañará para siempre.'
    : `Completen ${REWARD_EXPERIENCE / EXPERIENCE_PER_MISSION - state.done.length} misiones más para abrir el cofre.`;
  getElement('claim').hidden = !unlocked;
  getElement('claim').textContent = state.claimed ? 'Ver en inventario ♡' : 'Abrir cofre ✦';
}

function selectFilter(selectedFilter) {
  filter = selectedFilter;
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  render();
}

getElement('quests').addEventListener('click', event => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;

  const missionId = button.dataset.id;
  const previousLevel = getLevel();
  const alreadyCompleted = state.done.includes(missionId);
  state.done = alreadyCompleted ? state.done.filter(id => id !== missionId) : [...state.done, missionId];

  const level = getLevel();
  if (level < MAXIMUM_LEVEL) state.claimed = false;
  persistProgress();
  render();

  const updatedButton = getElement('quests').querySelector(`[data-id="${missionId}"]`);
  const focusedButton = updatedButton || getElement('quests').querySelector('button') || filterButtons.find(filterButton => filterButton.dataset.filter === filter);
  focusedButton.focus({ preventScroll: true });

  if (!alreadyCompleted && level > previousLevel) {
    announce(level === MAXIMUM_LEVEL ? '¡Nivel 5! El cofre legendario está listo.' : `¡Nivel ${level}! ${ranks[level - 1]}`);
    if (level === MAXIMUM_LEVEL) {
      getElement('relic').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
    }
  } else {
    announce(alreadyCompleted ? 'Misión desmarcada · −50 XP' : '¡Misión completada! +50 XP');
  }
});

filterButtons.forEach(button => button.addEventListener('click', () => selectFilter(button.dataset.filter)));

getElement('claim').addEventListener('click', () => {
  if (getLevel() < MAXIMUM_LEVEL) return;
  state.claimed = true;
  persistProgress();
  render();
  getElement('reward').showModal();
});

getElement('close').addEventListener('click', () => getElement('reward').close());

getElement('reset').addEventListener('click', () => {
  if (!confirm('¿Reiniciar la aventura? Se borrará el progreso guardado en este navegador.')) return;
  state = { done: [], claimed: false };
  persistProgress();
  selectFilter('all');
  announce('Nueva aventura. ¡Buen viaje!');
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});

render();
