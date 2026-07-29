(() => {
  'use strict';

  const MOVES = {
    up:     { icon: '⬆️', label: 'Up' },
    down:   { icon: '⬇️', label: 'Down' },
    dip:    { icon: '⚡',       label: 'Dip' },
    steady: { icon: '🧘', label: 'Steady' },
  };

  const MOVE_DURATION_MS = { up: 1600, down: 1600, dip: 1400, steady: 2200 };

  const PATTERNS = [
    ['down', 'up', 'down', 'steady'],
    ['up', 'down', 'up', 'steady'],
    ['dip', 'dip', 'steady'],
    ['dip', 'steady', 'dip'],
    ['up', 'up', 'steady'],
    ['down', 'down', 'steady'],
    ['up', 'down', 'steady', 'dip'],
  ];

  const STEADY_THRESH = 4;   // deg, mean tilt considered "centered"
  const STEADY_VAR = 6;      // variance considered "still"
  const TILT_THRESH = 8;     // deg, mean tilt considered a deliberate up/down
  const DIP_RANGE = 20;      // deg, swing range that counts as a quick dip
  const SAMPLE_WINDOW_MS = 900;

  const screens = {
    setup: document.getElementById('screen-setup'),
    calibrate: document.getElementById('screen-calibrate'),
    session: document.getElementById('screen-session'),
    summary: document.getElementById('screen-summary'),
  };

  function showScreen(name) {
    Object.values(screens).forEach(el => el.classList.remove('active'));
    screens[name].classList.add('active');
  }

  let selectedMinutes = 10;
  document.querySelectorAll('.duration-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedMinutes = Number(btn.dataset.minutes);
    });
  });

  // --- Orientation tracking -------------------------------------------------

  let baselineBeta = 0;
  let history = [];
  let liveSupported = false;
  let currentDelta = 0;

  function handleOrientation(e) {
    if (e.beta === null || e.beta === undefined) return;
    liveSupported = true;
    const delta = e.beta - baselineBeta;
    currentDelta = delta;
    const now = performance.now();
    history.push({ t: now, delta });
    history = history.filter(s => now - s.t < SAMPLE_WINDOW_MS);
  }

  function classifyMove() {
    if (!liveSupported || history.length < 3) return null;
    const deltas = history.map(s => s.delta);
    const mean = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    const variance = deltas.reduce((a, b) => a + (b - mean) ** 2, 0) / deltas.length;
    const range = Math.max(...deltas) - Math.min(...deltas);

    if (range > DIP_RANGE && Math.abs(currentDelta) < STEADY_THRESH) return 'dip';
    if (Math.abs(mean) < STEADY_THRESH && variance < STEADY_VAR) return 'steady';
    if (mean > TILT_THRESH) return 'up';
    if (mean < -TILT_THRESH) return 'down';
    return null;
  }

  async function requestMotionPermission() {
    const needsPermission =
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function';

    if (needsPermission) {
      try {
        const result = await DeviceOrientationEvent.requestPermission();
        return result === 'granted';
      } catch (err) {
        return false;
      }
    }
    // Non-iOS browsers: no explicit permission step, assume available.
    return true;
  }

  function calibrate() {
    return new Promise(resolve => {
      const samples = [];
      const collector = e => {
        if (e.beta !== null && e.beta !== undefined) samples.push(e.beta);
      };
      window.addEventListener('deviceorientation', collector);
      setTimeout(() => {
        window.removeEventListener('deviceorientation', collector);
        baselineBeta = samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0;
        resolve();
      }, 1800);
    });
  }

  // --- Session ---------------------------------------------------------------

  const timeLeftEl = document.getElementById('time-left');
  const scoreEl = document.getElementById('score');
  const moveCard = document.getElementById('move-card');
  const moveIcon = document.getElementById('move-icon');
  const moveLabel = document.getElementById('move-label');
  const liveDot = document.getElementById('live-dot');
  const liveIndicatorWrap = document.querySelector('.live-indicator');

  let sessionTimer = null;
  let liveTicker = null;
  let queue = [];
  let totalSteps = 0;
  let matchedSteps = 0;
  let sessionEndsAt = 0;
  let stepTimeout = null;
  let running = false;

  function nextPattern() {
    const pattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    queue.push(...pattern);
  }

  function formatTime(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function updateLiveDot() {
    if (!liveSupported) {
      liveIndicatorWrap.style.opacity = '0.35';
      return;
    }
    const clamped = Math.max(-30, Math.min(30, currentDelta));
    const pct = 50 + (clamped / 30) * 40; // 10%..90% of track height
    liveDot.style.top = `${pct}%`;
  }

  function runStep() {
    if (!running) return;
    const remaining = sessionEndsAt - Date.now();
    if (remaining <= 0) {
      endSession();
      return;
    }

    if (queue.length === 0) nextPattern();
    const move = queue.shift();
    const spec = MOVES[move];
    const duration = Math.min(MOVE_DURATION_MS[move], remaining);

    moveIcon.textContent = spec.icon;
    moveLabel.textContent = spec.label;
    moveCard.classList.remove('matching');

    totalSteps += 1;
    let matchedDuringStep = false;

    liveTicker = setInterval(() => {
      updateLiveDot();
      const detected = classifyMove();
      if (detected === move) {
        matchedDuringStep = true;
        moveCard.classList.add('matching');
      } else {
        moveCard.classList.remove('matching');
      }
    }, 100);

    stepTimeout = setTimeout(() => {
      clearInterval(liveTicker);
      if (matchedDuringStep) matchedSteps += 1;
      scoreEl.textContent = `${matchedSteps} / ${totalSteps}`;
      runStep();
    }, duration);
  }

  function tickClock() {
    const remaining = sessionEndsAt - Date.now();
    timeLeftEl.textContent = formatTime(remaining);
    if (remaining <= 0) endSession();
  }

  async function startSession() {
    const errorEl = document.getElementById('setup-error');
    errorEl.hidden = true;

    const granted = await requestMotionPermission();
    if (!granted) {
      errorEl.textContent = 'Motion access was denied. You can still follow the moves visually, but live feedback will be off.';
      errorEl.hidden = false;
    }

    showScreen('calibrate');
    liveSupported = false;
    history = [];
    window.addEventListener('deviceorientation', handleOrientation);
    await calibrate();

    showScreen('session');
    queue = [];
    totalSteps = 0;
    matchedSteps = 0;
    scoreEl.textContent = '0 / 0';
    sessionEndsAt = Date.now() + selectedMinutes * 60 * 1000;
    running = true;

    sessionTimer = setInterval(tickClock, 250);
    tickClock();
    runStep();
  }

  function endSession() {
    running = false;
    clearInterval(sessionTimer);
    clearInterval(liveTicker);
    clearTimeout(stepTimeout);
    window.removeEventListener('deviceorientation', handleOrientation);

    document.getElementById('summary-duration').textContent =
      `${selectedMinutes} minute session`;
    const pct = totalSteps ? Math.round((matchedSteps / totalSteps) * 100) : 0;
    document.getElementById('summary-score').textContent = `${pct}%`;
    showScreen('summary');
  }

  document.getElementById('start-btn').addEventListener('click', startSession);
  document.getElementById('stop-btn').addEventListener('click', endSession);
  document.getElementById('restart-btn').addEventListener('click', () => showScreen('setup'));
})();
