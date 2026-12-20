window.mountPatchbay = function mountPatchbay(host, { level = 1, onSolve, sound = () => {}, reduced = false }) {
  // Schéma de référence et nombre de quarts de tour pour chaque câble.
  const [rows, steps] = level >= 2
    ? [['─┐┌┐', '┌┘││', '│┌┘│', '└┘─└'], [1, 2, 1, 2, 3, 1, 1, 0, 0, 1, 2, 1, 2, 1, 0, 1]]
    : [['┐└─', '│┌┐', '└┘└'], [0, 0, 0, 1, 3, 2, 1, 1, 0]];
  const n = rows.length;
  const directions = ['haut', 'droite', 'bas', 'gauche'];
  const panel = document.createElement('section');
  panel.className = 'pb';
  panel.classList.toggle('pb-still', reduced);
  panel.setAttribute('aria-label', 'Coffret de relais');
  panel.style.setProperty('--pb-n', n);
  panel.innerHTML = `
    <p class="pb-guide">Relie l’entrée à la sortie. Appuie sur un câble pour le tourner d’un quart de tour vers la droite.</p>
    <div class="pb-case">
      <div class="pb-port pb-in" aria-hidden="true"><i></i>Entrée</div>
      <div class="pb-grid" role="group" aria-label="Câbles. Les flèches déplacent la sélection. Entrée ou Espace tourne le câble."></div>
      <div class="pb-port pb-out" aria-hidden="true"><i></i>Sortie</div>
    </div>
    <div class="pb-state" role="status" aria-atomic="true"></div>
    <div class="pb-actions">
      <button type="button" class="pb-hint">Indice</button>
      <button type="button" class="pb-link" disabled>Établir la liaison</button>
    </div>`;
  host.replaceChildren(panel);
  const grid = panel.querySelector('.pb-grid');
  const hint = panel.querySelector('.pb-hint');
  const link = panel.querySelector('.pb-link');
  const status = panel.querySelector('.pb-state');
  const controller = new AbortController();
  const { signal } = controller;
  let assistance = 0;
  let done = false;

  const cells = [...rows.join('')].map((shape, i) => {
    const straight = '│─'.includes(shape);
    const goal = (straight ? '│─' : '└┌┐┘').indexOf(shape);
    const id = 'ABCD'[i % n] + (1 + Math.floor(i / n));
    const node = document.createElement('button');
    const path = straight ? 'M50 0V100' : 'M50 0V18Q50 50 82 50H100';
    node.type = 'button';
    node.className = 'pb-cell';
    node.tabIndex = i === 0 ? 0 : -1;
    node.innerHTML = `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path class="pb-cable" d="${path}"/>
        <path class="pb-current" d="${path}"/>
      </svg><span aria-hidden="true">${id}</span>`;
    grid.append(node);
    return { node, id, straight, goal, turn: goal - steps[i] + 4 };
  });

  // 0 = nord, puis est, sud et ouest. La sortie ne dépend que de la
  // continuité du câble, même si le joueur trouve un autre chemin.
  function ports(cell, reference = false) {
    const first = (reference ? cell.goal : cell.turn) % 4;
    return [first, (first + (cell.straight ? 2 : 1)) % 4];
  }

  function neighbour(i, direction) {
    if (direction === 1 && i % n === n - 1) return -1;
    if (direction === 3 && i % n === 0) return -1;
    return i + [-n, 1, n, -1][direction];
  }

  function trace(reference = false) {
    const powered = new Map();
    let i = 0;
    let from = 3;
    while (cells[i] && !powered.has(i)) {
      const ends = ports(cells[i], reference);
      if (!ends.includes(from)) break;
      powered.set(i, ends[0] !== from);
      const to = ends[0] === from ? ends[1] : ends[0];
      if (i === cells.length - 1 && to === 1) return { powered, ready: true };
      i = neighbour(i, to);
      from = (to + 2) % 4;
    }
    return { powered, ready: false };
  }

  const route = [...trace(true).powered.keys()];
  const remaining = c => (c.goal - c.turn % 4 + 4) % (c.straight ? 2 : 4);

  function render(mark, message) {
    const { powered, ready } = trace();
    cells.forEach((c, i) => {
      const [a, b] = ports(c);
      const terminal = i === 0 ? 'Entrée à gauche. ' : i === cells.length - 1 ? 'Sortie à droite. ' : '';
      c.node.setAttribute('aria-label', `${c.id}. ${terminal}${directions[a]} et ${directions[b]}. ${powered.has(i) ? 'Sous tension.' : 'Hors tension.'}`);
      c.node.style.setProperty('--pb-angle', c.turn * 90 + 'deg');
      c.node.classList.toggle('pb-live', powered.has(i));
      c.node.classList.toggle('pb-back', powered.get(i) === true);
      c.node.classList.toggle('pb-mark', i === mark && !ready);
    });
    panel.classList.toggle('pb-ready', ready);
    link.disabled = !ready;
    hint.disabled = ready;
    const last = cells[[...powered.keys()].at(-1)];
    const state = last ? `Le courant atteint ${last.id}.` : 'Tourne A1 pour alimenter le circuit.';
    status.textContent = ready ? 'Circuit fermé. Établis la liaison.' : message || state;
    if (ready) link.focus();
  }

  cells.forEach(({ node }, i) => {
    node.addEventListener('focus', () => {
      for (const cell of cells) cell.node.tabIndex = cell.node === node ? 0 : -1;
    }, { signal });
    node.addEventListener('keydown', event => {
      const dir = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(event.key);
      if (dir < 0) return;
      event.preventDefault();
      event.stopPropagation();
      cells[neighbour(i, dir)]?.node.focus();
    }, { signal });
    node.addEventListener('click', () => {
      if (done) return;
      cells[i].turn++;
      sound('tap');
      render();
    }, { signal });
  });

  hint.addEventListener('click', () => {
    if (done || hint.disabled) return;
    sound('tap');
    const i = route.find(index => remaining(cells[index]));
    const c = cells[i];
    if (++assistance === 1) {
      hint.textContent = 'Ajuster';
      const count = ['une', 'deux', 'trois'][remaining(c) - 1];
      render(i, `Tourne ${c.id} ${count} fois vers la droite.`);
    } else if (assistance === 2) {
      c.turn += remaining(c);
      hint.textContent = 'Résoudre';
      render(i, `Câble ${c.id} ajusté. Suis le courant.`);
    } else {
      for (const index of route) cells[index].turn += remaining(cells[index]);
      render();
    }
  }, { signal });

  link.addEventListener('click', () => {
    if (done || link.disabled) return;
    done = true;
    sound('success');
    onSolve();
  }, { signal });

  render();
  return () => {
    controller.abort();
    panel.remove();
  };
};
