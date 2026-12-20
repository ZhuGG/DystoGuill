// Le tuner utilise des dixièmes de MHz entiers pour que chaque station soit atteignable.
window.mountRadio = function mountRadio(host, { target, level = 1, onSolve, sound = () => {}, reduced = false }) {
  const station = Math.round(target * 10);
  const width = level * 2 + 2;
  const band = Math.min(108 - width, 88 + Math.floor((station - 880) / (10 * width)) * width);
  const phase = (station % 2 ? 1 : -1) * (level === 2 ? 50 : 35 + (station % 4) * 10);
  const controller = new AbortController();
  const { signal } = controller;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const isStill = () => reduced || motion.matches;
  const radio = document.createElement('section');
  radio.className = 'rx';
  radio.setAttribute('aria-label', 'Récepteur FM');
  radio.innerHTML = `
    <div class="rx-rail rx-vent" aria-hidden="true"></div>
    <div class="rx-screen">
      <div class="rx-readout">
        <div class="rx-digits"><b></b> <span></span></div>
        <div class="rx-strength">
          <div><span></span> <b></b></div>
          <div class="rx-bars" aria-hidden="true"></div>
        </div>
      </div>
      <svg class="rx-wave" viewBox="0 0 480 96" preserveAspectRatio="none" aria-hidden="true">
        <path class="rx-ref"/>
        <path class="rx-trace"/>
      </svg>
    </div>
    <div class="rx-guide" role="status"></div>
    <div class="rx-controls">
      <button type="button" class="rx-down">−</button>
      <div class="rx-dial">
        <input type="range">
        <div class="rx-scale" aria-hidden="true"></div>
      </div>
      <button type="button" class="rx-up">+</button>
    </div>
    <div class="rx-actions">
      <button type="button" class="rx-hint"></button>
      <button type="button" class="rx-lock"></button>
    </div>
    <div class="rx-rail rx-stripes" aria-hidden="true"></div>`;
  host.replaceChildren(radio);

  const find = (selector) => radio.querySelector(selector);
  const slider = find('input');
  const down = find('.rx-down');
  const up = find('.rx-up');
  const hint = find('.rx-hint');
  const lock = find('.rx-lock');
  const guide = find('.rx-guide');
  const reference = find('.rx-ref');
  const trace = find('.rx-trace');
  let tuningPhase = false;
  let assistance = 0;
  let strength = 0;
  let frame;
  let lastFrame = 0;
  let repeat;
  let held = false;
  let solved = false;

  const goal = () => tuningPhase ? phase : station;
  const format = (n) => tuningPhase ? `${n}°` : (n / 10).toFixed(1).replace('.', ',');
  const unit = () => tuningPhase ? '' : ' MHz';

  // La perturbation disparaît sur la porteuse. En phase, seule la translation varie.
  function draw(time) {
    const drift = time * 0.001;
    const noise = tuningPhase ? 0 : (100 - strength) * 0.29;
    const angle = tuningPhase ? (slider.valueAsNumber - phase) * Math.PI / 180 : 0;
    const wave = x => 48 - 26 * Math.sin(x) - 7 * Math.sin(2 * x + 0.5);
    let ref = 'M';
    let path = 'M';
    for (let x = 0; x <= 480; x += 2) {
      const z = x * Math.PI / 64 - drift;
      const interference = Math.sin(x * 1.71 + 8 * drift) * Math.cos(x * 2.8 - 7 * drift);
      if (tuningPhase) ref += `${x} ${wave(z).toFixed(1)} `;
      const y = wave(z + angle) + noise * (interference + 0.35 * Math.sin(z * 5 + drift));
      path += `${x} ${y.toFixed(1)} `;
    }
    if (tuningPhase) reference.setAttribute('d', ref);
    trace.setAttribute('d', path);
  }

  function animate(time) {
    if (isStill() || signal.aborted) return;
    if (time - lastFrame >= 40) {
      draw(time);
      lastFrame = time;
    }
    frame = requestAnimationFrame(animate);
  }

  function animateIfAllowed() {
    cancelAnimationFrame(frame);
    draw(0);
    if (!isStill()) frame = requestAnimationFrame(animate);
  }

  function instruction(distance) {
    if (!distance) {
      if (!tuningPhase && level > 1) return 'Station trouvée. Fixe la fréquence pour régler la phase.';
      return 'Réception parfaite. Verrouille le signal pour écouter.';
    }
    if (assistance === 2) return `Règle le curseur sur ${format(goal())}${unit()}.`;
    if (assistance === 1 || Math.abs(distance) <= +slider.step * 3) {
      const direction = distance > 0 ? 'droite' : 'gauche';
      const symbol = distance > 0 ? '+' : '−';
      return `Déplace le curseur vers la ${direction}. Affine avec ${symbol}.`;
    }
    if (tuningPhase) return 'Vise 100 % en alignant le tracé rouge sur les pointillés blancs.';
    return `Glisse le curseur entre ${band} et ${band + width} MHz. Affine avec − et + jusqu’à 100 %.`;
  }

  function update() {
    const value = slider.valueAsNumber;
    const distance = goal() - value;
    const margin = Math.abs(distance);
    const loss = tuningPhase
      ? margin / 180
      : 0.48 * Math.sqrt(margin / 200) + 0.52 * Math.min(margin / 60, 1);
    strength = 100 - Math.round(100 * loss);
    find('.rx-digits b').textContent = format(value);
    find('.rx-strength b').textContent = `${strength} %`;
    find('.rx-bars').style.setProperty('--strength', `${strength}%`);
    slider.setAttribute('aria-valuetext', `${format(value)}${unit()}, ${strength} %`);
    down.disabled = value <= +slider.min;
    up.disabled = value >= +slider.max;
    lock.disabled = distance !== 0;
    hint.disabled = !distance;
    hint.textContent = ['Indice', 'Préciser', 'Auto'][assistance];
    hint.setAttribute('aria-label', ['Indice', 'Préciser l’indice', 'Réglage automatique'][assistance]);
    const text = instruction(distance);
    if (guide.textContent !== text) guide.textContent = text;
    radio.classList.toggle('rx-clear', !distance);
    if (isStill()) draw(0);
    sound('tune', strength / 100);
  }

  function setDial() {
    assistance = 0;
    const spread = level === 1 ? 35 : 67;
    const start = station > 980 ? station - spread : station + spread;
    slider.min = tuningPhase ? -90 : 880;
    slider.max = tuningPhase ? 90 : 1080;
    slider.step = tuningPhase ? (level === 2 ? 10 : 5) : 1;
    slider.value = tuningPhase ? 0 : start;
    const parameter = tuningPhase ? 'la phase' : 'la fréquence';
    slider.setAttribute('aria-label', tuningPhase ? 'Phase' : 'Fréquence FM');
    down.setAttribute('aria-label', `Diminuer ${parameter}`);
    up.setAttribute('aria-label', `Augmenter ${parameter}`);
    find('.rx-digits span').textContent = tuningPhase ? 'Phase' : 'MHz';
    find('.rx-strength span').textContent = tuningPhase ? 'Accord' : 'Signal';
    const labels = tuningPhase ? ['−90°', '0°', '90°'] : ['88', '93', '98', '103', '108'];
    find('.rx-scale').innerHTML = labels.map(n => `<span>${n}</span>`).join('');
    radio.style.setProperty('--band-start', `${(band - 88) * 5}%`);
    radio.style.setProperty('--band-end', `${(band - 88 + (tuningPhase ? 0 : width)) * 5}%`);
    lock.textContent = tuningPhase || level === 1 ? 'Verrouiller' : 'Fixer la fréquence';
    update();
  }

  function move(direction) {
    if (direction > 0) slider.stepUp();
    else slider.stepDown();
    update();
  }

  function stopRepeat() {
    clearTimeout(repeat);
  }

  // Un maintien balaie la bande et s’arrête automatiquement sur le signal.
  function bindStep(button, direction) {
    button.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      held = false;
      button.setPointerCapture(e.pointerId);
      repeat = setTimeout(function scan() {
        held = true;
        move(direction);
        if (strength < 100 && !button.disabled) repeat = setTimeout(scan, 55);
      }, 380);
    }, { signal });
    button.addEventListener('lostpointercapture', stopRepeat, { signal });
    button.addEventListener('click', e => {
      if (!held || e.detail === 0) move(direction);
      held = false;
    }, { signal });
  }

  bindStep(down, -1);
  bindStep(up, 1);
  slider.addEventListener('input', update, { signal });
  slider.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.repeat && !lock.disabled) {
      e.preventDefault();
      lock.click();
    }
  }, { signal });
  hint.addEventListener('click', () => {
    if (assistance < 2) assistance++;
    else slider.value = goal();
    update();
    if (!lock.disabled) lock.focus();
  }, { signal });
  lock.addEventListener('click', () => {
    if (solved || lock.disabled) return;
    if (!tuningPhase && level > 1) {
      tuningPhase = true;
      setDial();
      slider.focus();
      return;
    }
    solved = true;
    sound('lock', 1);
    onSolve();
  }, { signal });
  motion.addEventListener('change', animateIfAllowed, { signal });
  sound('start');
  setDial();
  animateIfAllowed();

  return function cleanup() {
    if (signal.aborted) return;
    controller.abort();
    stopRepeat();
    cancelAnimationFrame(frame);
    radio.remove();
    sound('stop');
  };
};
