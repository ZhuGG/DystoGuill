// Le sens des phrases fournit l’ordre. Le magnétophone se manipule aussi sans le son.
window.mountTape = function mountTape(host, { onSolve, sound }) {
  const clips = [
    '« Ici Mika. Il est trois heures. Ils ont ouvert. On se noie dans la galerie. »',
    '« Mika, précise la galerie. Celle du nord ou celle du sud ? »',
    '« Sud ! On voit le toit du café par la grille. Fermez la vanne ! »'
  ];
  const order = [];
  host.innerHTML = `
    <div class="tapeScene" aria-hidden="true">
      <div class="cassette">
        <div class="side"></div><div class="bottom"></div>
        <div class="spoolLabel">A &nbsp; / &nbsp; POMPE 04 &nbsp; — &nbsp; NUIT</div>
        <div class="reels"><i></i><i></i></div><div class="head"></div>
      </div>
    </div>
    <p>Choisis les extraits dans l’ordre de la conversation. Touche un extrait numéroté pour l’enlever.</p>
    <div class="clips">${[2, 0, 1].map(n => `
      <button data-clip="${n}"><span></span>${clips[n]}</button>`).join('')}</div>
    <p class="fine" role="status">Trois extraits à raccorder.</p>
    <div class="row"><button class="action" data-tip>Indice</button>
    <button class="action red" data-test disabled>Lire la bande</button></div>`;
  const play = host.querySelector('[data-test]');
  const note = host.querySelector('[role=status]');
  const cassette = host.querySelector('.cassette');
  let stop;
  const controller = new AbortController();
  const buttons = host.querySelectorAll('[data-clip]');
  function update() {
    buttons.forEach(b => {
      const index = order.indexOf(+b.dataset.clip);
      b.setAttribute('aria-pressed', index >= 0);
      b.firstChild.textContent = index >= 0 ? index + 1 : '·';
    });
    play.disabled = order.length !== 3;
  }
  update();
  host.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-tip')) {
      note.textContent = 'D’abord l’appel de Mika, ensuite la question de la Régie, enfin la réponse de Mika.';
      return;
    }
    if (b === play) {
      if (order.every((n, i) => n === i)) {
        sound('success');
        onSolve();
      } else {
        sound('error');
        note.textContent = 'Le raccord saute. Cherche qui pose la question et qui y répond.';
        order.length = 0;
        update();
      }
    } else if (b.hasAttribute('data-clip')) {
      const n = +b.dataset.clip;
      if (order.includes(n)) order.splice(order.indexOf(n), 1);
      else order.push(n);
      sound('tap');
      note.textContent = order.length + '/3 extraits en place.';
      cassette.classList.add('spin');
      clearTimeout(stop);
      stop = setTimeout(() => cassette.classList.remove('spin'), 700);
      update();
    }
  }, { signal: controller.signal });
  return () => { controller.abort(); clearTimeout(stop); };
};
