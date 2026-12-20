window.mountCartridge = function mountCartridge(host, { number = 1, reduced = false } = {}) {
  const code = String(Math.max(1, Math.floor(Number(number) || 1))).padStart(2, '0');
  const paper = '#eee9d9', ink = '#131411', red = '#ff492f';
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  const shell = document.createElement('button');
  shell.type = 'button';
  shell.title = 'Glisse pour examiner la cassette. Clique pour la retourner.';
  shell.style.cssText = 'display:block;width:100%;height:100%;position:relative;perspective:920px;overflow:clip;cursor:grab;touch-action:pan-y;user-select:none;background:transparent;padding:0;border:0';
  const body = document.createElement('span');
  body.style.cssText = 'position:absolute;inset:50% auto auto 50%;width:500px;height:316px;margin:-158px -250px;transform-style:preserve-3d;pointer-events:none';
  body.setAttribute('aria-hidden', 'true');
  shell.append(body);
  host.replaceChildren(shell);

  // Six panneaux jointifs, en unités de 0,2 mm avant projection.
  const panel = (w, h, transform, content) => `
    <svg viewBox="0 0 ${w} ${h}" style="position:absolute;left:${250 - w / 2}px;top:${158 - h / 2}px;
      width:${w}px;height:${h}px;backface-visibility:hidden;transform:${transform};background:${ink};fill:${ink}">
      <rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="#24251f" stroke="${paper}" stroke-opacity=".65" stroke-width="2"/>
      ${content}
    </svg>`;
  const reel = x => `
    <g transform="translate(${x} 141)">
      <circle r="39" stroke="#525148" stroke-width="4"/>
      <g data-reel>
        <circle r="28" fill="${paper}"/><circle r="20"/>
        ${repeat(6, i => `<path transform="rotate(${i * 60})" d="M-5-21h10l-1 8h-8Z" fill="${paper}"/>`)}
        <path d="M-5-29h10v9h-10Z" fill="${red}"/>
      </g>
    </g>`;
  const face = back => panel(500, 316, `rotateY(${back ? 180 : 0}deg) translateZ(29px)`, `
    <path d="M32 13h436M32 19h436M22 221h456" stroke="${paper}" stroke-opacity=".25" stroke-width="2"/>
    ${repeat(17, i => `<path d="M8 ${54 + i * 9}h17m450 0h17" stroke="#56564b" stroke-width="3"/>`)}
    <rect x="33" y="29" width="434" height="186" rx="8" fill="${back ? red : paper}"/>
    <path d="M33 95h434v91H33Z" fill="${back ? paper : red}"/>
    <path d="M42 37h51v51H42Z"/>
    <g style="font:900 42px var(--display, sans-serif)">
      <text x="67" y="78" text-anchor="middle" fill="${paper}">${back ? 'B' : 'A'}</text>
      <text x="106" y="76" textLength="223" lengthAdjust="spacingAndGlyphs">${back ? 'LA GUILLOTIÈRE' : 'RADIO GUILLE'}</text>
      <g transform="rotate(-4 402 60)">
        <rect x="348" y="43" width="106" height="39" stroke="${ink}" stroke-width="3" fill="none"/>
        <text x="401" y="73" font-size="32" text-anchor="middle" textLength="90" lengthAdjust="spacingAndGlyphs">FIN ${code}</text>
      </g>
    </g>
    <path d="M33 109h434M33 115h434M33 121h434M33 168h434" stroke="${ink}" stroke-width="3"/>
    <rect x="83" y="96" width="334" height="90" rx="45"/>
    <rect x="189" y="119" width="122" height="44" rx="5" fill="#777367"/>
    <path d="M189 119h${back ? 14 : 35}q5 22 0 44H189ZM311 119h-${back ? 35 : 14}q-5 22 0 44H311Z" fill="#2b231e"/>
    ${repeat(15, i => `<path d="M${194 + i * 8} 111v${i % 7 ? 8 : 13}" stroke="${paper}" stroke-width="2"/>`)}
    ${reel(133)}${reel(367)}
    <g style="font:bold 19px var(--mono, monospace)">
      <text x="53" y="207">93,7 FM</text><text x="440" y="207" text-anchor="end">LYON VII / C60</text>
    </g>
    <path d="M151 201h115" stroke="${ink}" stroke-width="2"/>
    <path d="M81 314l24-70h290l24 70Z" fill="#32332b" stroke="#6b6a61" stroke-width="3"/>
    ${repeat(4, i => `<circle cx="${[130, 185, 315, 370][i]}" cy="${i % 3 ? 271 : 286}" r="${i % 3 ? 9 : 13}" stroke="#777469" stroke-width="3"/>`)}
    ${repeat(7, i => `<path d="M225 ${264 + i * 6}h50" stroke="${ink}" stroke-width="3"/>`)}
    ${[[18,18], [482,18], [18,298], [482,298], [250,231]].map(([x,y]) => `
      <g transform="translate(${x} ${y}) rotate(${x % 70})"><circle r="10" stroke="#585749" stroke-width="3"/>
        <path d="M-6 0H6M0-6V6" stroke="${paper}" stroke-width="3"/></g>`).join('')}
    <path d="M25 67l45-17M301 211l82-15M380 196l31-5M91 240l49-9M19 285l68-19M408 242l75-52" stroke="${paper}" stroke-opacity=".41" stroke-width="2"/>
  `);
  const edge = angle => panel(58, 316, `rotateY(${angle}deg) translateZ(250px)`, `
    <rect x="1" y="1" width="56" height="314" fill="${paper}" fill-opacity=".09"/>
    <path d="M29 0v316" stroke="${ink}" stroke-width="5"/>
    ${repeat(19, i => `<path d="M7 ${58 + i * 10}h44" stroke="#55554b" stroke-width="3"/>`)}`);
  body.innerHTML = face(false) + face(true) + edge(-90) + edge(90) +
    panel(500, 58, 'rotateX(90deg) translateZ(158px)', `
      <path d="M0 29h500" stroke="${ink}" stroke-width="4"/><rect x="61" y="7" width="378" height="44" fill="${paper}"/>
      <text x="250" y="39" text-anchor="middle" style="font:900 31px var(--display, sans-serif)" textLength="346" lengthAdjust="spacingAndGlyphs">DERNIÈRE FRÉQUENCE / ${code}</text>`) +
    panel(500, 58, 'rotateX(-90deg) translateZ(158px)', `
      <path d="M44 5h412v48H44Z"/><path d="M44 29h412" stroke="${red}" stroke-opacity=".46" stroke-width="24"/>
      ${repeat(4, i => `<rect x="${[77, 176, 304, 403][i]}" width="20" height="58" fill="#373831"/>`)}`);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const { signal } = controller;
  const reels = [...body.querySelectorAll('[data-reel]')].map((el, i) => el.animate(
    [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
    { duration: i === 0 || i === 3 ? 4300 : 2900, iterations: Infinity, direction: i < 2 ? 'normal' : 'reverse' }
  ));
  let yaw = -21, pitch = 9, drag, moved = false;
  let lastYaw = yaw, lastPitch = pitch, turn;
  const limit = a => Math.max(-40, Math.min(40, a));
  // Marge de perspective au bord le plus proche de la caméra.
  function project(horizontal, vertical) {
    const a = horizontal * Math.PI / 180, b = Math.abs(vertical) * Math.PI / 180;
    const z = 250 * Math.abs(Math.sin(a)) + 29 * Math.abs(Math.cos(a));
    const near = (158 * Math.sin(b) + z * Math.cos(b)) / 920;
    const height = 158 * Math.cos(b) + z * Math.sin(b);
    const width = 250 * Math.abs(Math.cos(a)) + 29 * Math.abs(Math.sin(a));
    const w = shell.clientWidth / 2 - 7, h = shell.clientHeight / 2 - 6;
    const scale = Math.max(0, Math.min(.54, w / (width + w * near), h / (height + h * near)));
    return `scale3d(${scale},${scale},${scale}) rotateX(${vertical}deg) rotateY(${horizontal}deg)`;
  }
  function draw(animate = false) {
    turn?.cancel();
    if (animate && !reduced && !motion.matches) {
      const frames = Array.from({ length: 17 }, (_, i) => ({
        transform: project(lastYaw + (yaw - lastYaw) * i / 16, lastPitch + (pitch - lastPitch) * i / 16)
      }));
      turn = body.animate(frames, { duration: Math.abs(yaw - lastYaw) > 30 ? 510 : 130, easing: 'ease-in-out' });
    }
    body.style.transform = project(yaw, pitch);
    lastYaw = yaw;
    lastPitch = pitch;
    const side = Math.round(yaw / 180) % 2 ? 'B' : 'A';
    shell.setAttribute('aria-label', `Cassette de la fin ${code}, face ${side}. Entrée pour retourner, flèches pour pivoter.`);
  }
  function syncMotion() {
    for (const reel of reels) reduced || motion.matches ? reel.pause() : reel.play();
    draw();
  }
  shell.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    shell.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
    moved = false;
    shell.style.cursor = 'grabbing';
  }, { signal });
  shell.addEventListener('pointermove', e => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    yaw = drag.yaw + dx * 1.12;
    pitch = limit(drag.pitch - dy * .45);
    draw();
  }, { signal });
  shell.addEventListener('lostpointercapture', () => {
    drag = null;
    shell.style.cursor = 'grab';
  }, { signal });
  shell.addEventListener('click', e => {
    if (e.detail && moved) return;
    yaw = (Math.round(yaw / 180) + 1) * 180 - 21;
    pitch = 9;
    draw(true);
  }, { signal });
  shell.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    yaw += e.key === 'ArrowLeft' ? -15 : e.key === 'ArrowRight' ? 15 : 0;
    pitch = limit(pitch + (e.key === 'ArrowDown' ? -8 : e.key === 'ArrowUp' ? 8 : 0));
    draw(true);
  }, { signal });
  motion.addEventListener('change', syncMotion, { signal });
  const observer = new ResizeObserver(() => draw());
  observer.observe(shell);
  syncMotion();
  return () => {
    observer.disconnect();
    turn?.cancel();
    for (const reel of reels) reel.cancel();
    controller.abort();
    shell.remove();
  };
};
