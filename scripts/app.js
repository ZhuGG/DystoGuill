(() => {
  'use strict';
  const { sites, spots, routes, endings, intro, placeOf, fresh, remaining, time, has,
    missing, ready, preview, conclusion, epilogue, valid, act, travel, answer, covered, rewind } = window.story;
  const $ = sel => document.querySelector(sel);
  const stage = $('#stage');
  const dialog = $('#modal');
  const sound = window.audioGame;
  const fx = sound.fx;
  const ink = window.icon;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stickerNames = {
    pont: ['Sous les rails', '« Le rat, c’est le seul contrôleur qui monte encore dans le tram. » — Mika', 34, 39],
    kabe: ['Prix libre', 'Au dos, la recette du mois. Du café, des timbres et deux jours de grève.', 68, 34],
    quai: ['Pêche interdite', 'Sous la passerelle, les anciens marquent au clou la hauteur des crues. Le poisson est déjà sous l’eau.', 64, 34],
    atelier: ['Copie sauvage', 'Kabé en collait une sur chaque enregistrement. La bande qui dépasse dessine le cours du Rhône.', 35, 29],
    tour: ['Veille de nuit', 'Anette a gravé cet œil dans la porte de la Régie le jour de sa retraite.', 65, 36]
  };
  let temporary = false;
  const key = 'dystoguill_fm_v1';
  function load() {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  }
  const loaded = load();
  const memory = loaded && typeof loaded === 'object' ? loaded : {};
  const unique = (arr, choices) => [...new Set(Array.isArray(arr) ? arr.filter(v =>
    typeof v === 'string' && Object.hasOwn(choices, v)) : [])];
  let state = valid(memory.game) ? memory.game : null;
  let enabled = memory.sound !== false;
  let lowMotion = memory.lowMotion === true;
  const archive = unique(memory.archive, endings);
  const collected = unique(memory.collected, sites);
  let onTitle = true;
  let cleanup;
  let statusTimer;
  let lastFocus;

  function notify(message) {
    clearTimeout(statusTimer);
    $('#status').textContent = message;
    statusTimer = setTimeout(() => { $('#status').textContent = ''; }, 3400);
  }

  function save() {
    try { localStorage.setItem(key, JSON.stringify({ game: state, archive, collected, records: memory.records, sound: enabled, lowMotion })); }
    catch {
      if (!temporary) notify('Stockage indisponible. Partie en mémoire seulement.');
      temporary = true;
    }
  }

  function btn(action, label, cls = 'action', icon = '', attrs = '') {
    return `<button type="button" class="${cls}" data-action="${action}" ${attrs}>${icon ? ink(icon) : ''}<span>${label}</span></button>`;
  }
  function tool(action, label, icon) {
    return `<button type="button" class="tool" data-action="${action}" aria-label="${label}" title="${label}">${ink(icon)}</button>`;
  }

  function utilities() {
    return tool('audio', enabled ? 'Couper le son' : 'Activer le son', enabled ? 'speaker' : 'muted') +
      (document.fullscreenEnabled ? tool('size', document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran',
        document.fullscreenElement ? 'shrink' : 'expand') : '');
  }

  function close() {
    cleanup?.();
    cleanup = null;
    dialog.close();
    dialog.replaceChildren();
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
    else stage.focus({ preventScroll: true });
  }

  function modal(kicker, title, inside, type = '') {
    cleanup?.();
    cleanup = null;
    if (!dialog.open) lastFocus = document.activeElement;
    dialog.className = type;
    dialog.innerHTML = `<div class="sheet">
      <header><div class="slug">${kicker}</div>${tool('close', 'Fermer', 'close')}</header>
      <h2 tabindex="-1" id="modalTitle">${title}</h2>${inside}</div>`;
    if (!dialog.open) dialog.showModal();
    $('#modalTitle').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }

  function motion() {
    const reduced = lowMotion || still.matches;
    document.body.classList.toggle('still', reduced);
    window.weatherScene($('#weather'), onTitle ? 'title' : state.ending ? 'end' : state.scene, reduced);
  }

  function title() {
    const ongoing = state && !state.ending;
    const bars = Array.from({ length: 44 }, (_, n) =>
      `<i style="--amp:${3 + ((n * n * 17 + 13 * n) % 21)}px;--delay:-${n * 67}ms"></i>`).join('');
    stage.innerHTML = `<section class="cover">
      <div class="coverPrint"></div>
      <header class="mast">
        <div class="station">${ink('radio')}<div>Radio Guille<small>93.7 FM</small></div></div>
        <div class="tools">${utilities()}</div>
      </header>
      <div class="sleeve">
        <h1>${window.masthead}<span>Dernière fréquence</span></h1>
        <nav class="menu" aria-label="Menu principal">
          ${btn(ongoing ? 'continue' : 'new', ongoing ? 'Continuer' : 'Nouvelle partie', 'play', 'play')}
          ${ongoing ? btn('restart', 'Nouvelle partie', 'bare', 'arrow') : ''}
          ${btn('how', 'Comment jouer', 'bare', 'info')}
          ${btn('archive', 'Archives', 'bare', 'tape')}
          ${btn('prefs', 'Réglages', 'bare', 'settings')}
        </nav>
      </div>
      <footer class="imprint"><div class="wave" aria-hidden="true">${bars}</div> Lyon VII<sup>e</sup> &nbsp; / &nbsp; La Guillotière</footer>
    </section>`;
    const preload = new Image();
    preload.src = 'assets/frequence/pont.webp';
  }

  function mark(id, index) {
    const spot = spots[id];
    const done = has(state, id) || (state.heard && id === 'phone');
    const locked = routes[id] && !ready(state, id);
    const highlight = !state.heard || (routes[id] && !missing(state, id).length);
    return `<button class="mark${done ? ' done' : highlight ? ' signal' : ''}" data-action="spot:${id}"
      style="--x:${spot.x}%;--y:${spot.y}%;--i:${index}" aria-label="${spot.name}${done ? ', terminé' : locked ? ', conditions manquantes' : ''}">
      <i>${ink(done ? 'check' : locked ? 'lock' : spot.icon)}</i><span>${spot.name}</span></button>`;
  }

  function street() {
    const s = state.scene;
    const place = sites[s];
    const finale = s === 'tour';
    const sticker = stickerNames[s];
    const show = state.heard ? place.spots : ['phone'];
    const n = remaining(state);
    const next = Object.keys(routes).find(id => missing(state, id).length === 1);
    const target = next && missing(state, next)[0];
    const hint = target ? spots[target].name + ' · ' + sites[placeOf(target)].name + ' pour ' + routes[next].name.toLowerCase() + '.' :
      place.spots.filter(id => id !== 'phone' && spots[id].note).every(id => has(state, id)) ? 'Explore un autre lieu sur le plan.' :
        s === 'quai' && has(state, 'boat') ? 'Les douze ouvriers sont à l’abri.' : s === 'kabe' && covered(state, 'guides') ?
          'Les guides sont en place. Vérifie tes pistes.' : place.hint;
    const objective = !state.heard ? 'Décroche le téléphone de la cabine.' :
      finale ? 'Choisis ta dernière transmission.' : n === 1 ? 'Dernière intervention avant la crue.' : hint;
    const got = state.stickers.includes(s);
    const previous = $('.street')?.dataset.place === s ? $('.world').scrollLeft : null;
    stage.innerHTML = `<section class="street" data-place="${s}">
      <header class="hud">
        <div class="place"><span class="slug">${finale ? 'La crue' : 'La Guillotière'}</span><h1>${place.name}</h1></div>
        <div class="time" aria-label="${time(state)}, ${n} interventions restantes">
          <strong>${time(state)}</strong><span class="ticks" aria-hidden="true">${Array.from({ length: 5 }, (_, i) =>
            `<i class="${i < n ? 'live' : ''}"></i>`).join('')}</span>
        </div>
        <div class="hudTools"><div class="tools">${utilities()}</div>${tool('pause', 'Menu de pause', 'menu')}</div>
      </header>
      <div class="world">
        <div class="view">
          <img alt="" class="backdrop" src="assets/frequence/${s}.webp">
          <div class="light"></div>
          ${got ? '' : `<button type="button" aria-label="Décoller le sticker" class="collect" data-action="collect" style="--x:${sticker[2]}%;--y:${sticker[3]}%">${window.stickerArt[s]}</button>`}
          ${show.map(mark).join('')}
        </div>
      </div>
      ${state.heard ? `<nav class="quick" aria-label="Explorer le décor">${show.map(k =>
        btn('pan:' + k, spots[k].name, 'shortcut', has(state, k) || k === 'phone' ? 'check' : spots[k].icon)).join('')}</nav>` : ''}
      <footer class="deck">
        <div><div class="slug">${finale ? '03 h • Un seul appel' : state.heard ? n + (n === 1 ? ' intervention restante' : ' interventions restantes') : 'Appel entrant'}</div>
          <p>${objective}</p></div>
        <nav aria-label="Commandes de jeu">
          ${state.heard ? btn('journal', 'Carnet', 'action', 'book') : btn('how', 'Comment jouer', 'action', 'info')}
          ${state.heard && !finale ? btn('map', 'Quartier', 'action red', 'map') : ''}
          ${finale ? btn('rewind', 'Revenir en arrière', 'action', 'back') : ''}
        </nav>
      </footer>
    </section>`;
    const world = $('.world');
    world.scrollLeft = previous ?? (state.heard ? (world.scrollWidth - world.clientWidth) / 2 : 0);
  }

  function end() {
    const [name] = endings[state.ending];
    const text = conclusion(state);
    stage.innerHTML = `<section class="ending">
      <div class="endPrint" data-ending="${state.ending}"></div><article>
      <div class="slug">Au matin &nbsp; / &nbsp; ${archive.length} sur 7 fins découvertes</div>
      <h1>${name}</h1><p>${text}</p>
      ${epilogue(state).map(s => `<p class="post">${s}</p>`).join('')}
      <nav>${btn('again', 'Rejouer le choix', 'action red', 'back')}${btn('archive', 'Archives', 'action', 'tape')}${btn('home', 'Menu', 'action', 'menu')}</nav>
      </article></section>`;
  }

  function draw() {
    if (onTitle) title();
    else if (state.ending) end();
    else street();
    sound.scene(onTitle ? 'title' : state.ending ? 'end' : state.scene);
    motion();
    stage.scrollTop = 0;
    if (!dialog.open) stage.focus({ preventScroll: true });
  }

  function start() {
    state = fresh();
    onTitle = false;
    save();
    draw();
    fx('message');
    modal('Lyon VIIᵉ  /  02 h 10', intro.title,
      `<p>${intro.text}</p>${btn('close', 'Trouver la cabine', 'action red', 'phone')}`);
  }

  function how() {
    modal('Radio Guille  /  Mode d’emploi', 'Comment jouer', `
      <p>Tu es Mymy, la voix de la radio pirate. À 3 h, la Régie va inonder la Guillotière. Décroche dans la cabine pour lancer l’enquête.</p>
      <p><b>Explore librement.</b> Touche les repères dans l’image. Sur mobile, fais glisser le décor. Le plan du quartier te permet de changer de lieu. Le carnet garde tes pistes.</p>
      <p><b>Prépare ton choix.</b> Tu disposes de cinq interventions de dix minutes. Seules les actions marquées « +10 min » avancent l’heure. Les essais, les indices et les trajets sont gratuits.</p>
      <p><b>Sur le toit, à 3 h,</b> un seul appel. Les sirènes fonctionnent toujours. Le micro et la dérivation demandent chacun deux préparatifs.</p>
      <p class="fine">Tab et Entrée pour jouer au clavier. Échap ferme une fenêtre ou met en pause. Un sticker à décoller par lieu, sans effet sur la crue.</p>
      ${btn('close', 'Compris', 'action red', 'check')}`);
  }

  function settings(pause = false) {
    const back = pause ? 'pause' : 'prefs';
    modal('Radio Guille  /  93.7 FM', pause ? 'En pause' : 'Réglages', `
      <div class="column">
        ${btn('audio:' + back, enabled ? 'Son activé' : 'Son coupé', 'action', enabled ? 'speaker' : 'muted', 'aria-pressed="' + enabled + '"')}
        ${btn('motion:' + back, (lowMotion || still.matches) ? 'Animations réduites' : 'Animations actives', 'action', 'settings',
          still.matches ? 'disabled title="Réglage de ton appareil"' : 'aria-pressed="' + !lowMotion + '"')}
        ${still.matches ? '<small>Mouvements réduits sur cet appareil.</small>' : ''}
        ${pause ? btn('how', 'Comment jouer', 'action', 'info') + btn('home', 'Menu principal', 'action', 'menu') : btn('credits', 'Générique', 'action', 'radio')}
      </div>
      <p class="fine">${temporary ? 'Stockage bloqué. La partie sera perdue à la fermeture de cet onglet.' : 'Sauvegarde automatique dans ce navigateur.'}</p>
      ${btn('close', pause ? 'Reprendre' : 'Retour', 'action red', 'back')}`);
  }

  function routePanel(id) {
    const path = routes[id];
    const left = missing(state, id);
    return `<section class="path">
      <h3>${ink(spots[id].icon)}${path.name}<small>${2 - left.length}/2</small></h3>
      <p>${id === 'line' && has(state, 'boat') ? 'Les douze ouvriers sont à l’abri.' : path.desc}</p>
      <div class="needs">${path.needs.map(k => {
        const done = covered(state, k);
        if (done && !has(state, k)) return btn('close', k === 'order' ? 'Témoignage d’Anette' : 'Voisins d’Anette', 'need checked', 'check', 'disabled');
        const attrs = state.scene === 'tour' || done ? 'disabled' : '';
        return btn('find:' + k, spots[k].name + (done ? '' : ' · ' + sites[placeOf(k)].name),
          done ? 'need checked' : 'need', done ? 'check' : 'arrow', attrs);
      }).join('')}</div>
    </section>`;
  }

  const incoming = () => state.done.length === 3 && !state.anette;
  function callAnette() {
    modal('Appel privé  /  02 h 40', 'Deux minutes avant la relève', `
      <div class="voice"><img src="assets/bail-noir/portrait-anette.jpg" alt="Anette"></div>
      <p>« C’est moi qui ai décroché quand ton frère a appelé. On m’a fait signer une feuille blanche. Si tu veux, cette fois, je le dis au micro. Sinon je quitte mon poste et je descends avec les voisins. »</p>
      <div class="column">
        ${btn('answer:voice', 'Enregistrer sa voix', 'action red', 'tape')}
        <p class="fine">${has(state, 'order') ? 'Tu as déjà l’ordre signé. Sa voix restera confidentielle.' : 'Son témoignage peut remplacer l’ordre de la vanne. Le diffuser la met en danger.'}</p>
        ${btn('answer:street', 'L’envoyer dans la rue', 'action', 'talk')}
        <p class="fine">${has(state, 'guides') ? 'Elle rejoindra les volontaires de Kabé.' : 'Elle guidera les voisins vers le tram, même sans les volontaires de Kabé.'}</p>
      </div>
      ${btn('close', 'Raccrocher', 'bare', 'phone')}`);
  }
  function journal() {
    modal('Carnet  /  ' + time(state), 'Tes pistes', `
      ${state.scene === 'tour' ? '<p>La crue est là. Choisis un émetteur sur le toit.</p>' :
        `<p>Encore ${remaining(state)} ${remaining(state) === 1 ? 'intervention' : 'interventions'}. Prépare au moins une des trois voies. Sélectionne une piste pour t’y rendre.</p>`}
      ${incoming() ? btn('anette', 'Rappeler Anette', 'action red', 'phone') : ''}
      ${Object.keys(routes).map(routePanel).join('')}
      <h3 class="logTitle">Journal de Mymy</h3>
      ${state.anette ? `<p class="log"><b>Anette</b> • ${state.anette === 'voice' ? 'Son témoignage peut remplacer l’ordre. Le document signé protégera son identité.' : 'Anette a quitté la Régie pour guider les voisins.'}</p>` : ''}
      ${['phone', ...state.done].reverse().map(id => `<p class="log"><b>${spots[id].name}</b> • ${spots[id].note}</p>`).join('')}
      <div class="row">${state.done.length ? btn('rewind', 'Annuler la dernière intervention', 'action', 'back') : ''}
      ${btn('close', 'Retour', 'action red')}</div>`);
  }

  function map() {
    const places = ['pont', 'kabe', 'quai', 'atelier'];
    modal('La Guillotière  /  ' + time(state), 'Quartier', `
      <p class="fine">Déplacements gratuits. Accès au toit à 03 h.</p>
      <nav class="district" aria-label="Destinations">${places.map(k => {
        const here = state.scene === k;
        return `<button data-action="go:${k}" style="--image:url('../assets/frequence/${k}.webp')" ${here ? 'aria-current="location"' : ''}>
          <span>${here ? 'Ici' : 'Aller à'} ${ink(here ? 'check' : 'arrow')}</span><strong>${sites[k].name}</strong>
          <small>${sites[k].spots.filter(id => id !== 'phone' && spots[id].note)
            .map(id => (has(state, id) ? '✓ ' : '') + spots[id].name).join(' · ')}</small></button>`;
      }).join('')}</nav>
      <div class="row">${btn('journal', 'Tes pistes', 'action', 'book')}${btn('close', 'Retour', 'action', 'back')}</div>`, 'mapSheet');
  }

  function arrive(k) {
    const next = travel(state, k);
    if (next === state) return;
    state = next;
    save();
    close();
    draw();
    fx('travel');
  }

  function inspect(id) {
    const p = spots[id];
    if (p.go) return p.go === 'map' ? map() : arrive(p.go);
    if (routes[id]) {
      const open = ready(state, id);
      return modal('Dernier appel  /  03 h 00', p.title, `
        ${open ? `<p>${preview(state, id)}</p><p class="fine">Cette transmission termine la nuit.</p>` :
          '<p>Cette voie n’est pas prête. Tu peux reprendre la dernière intervention depuis le carnet.</p>' + routePanel(id)}
        <div class="row">${open ? btn('commit:' + id, p.label, 'action red', p.icon) : btn('journal', 'Carnet', 'action', 'book')}
        ${btn('close', 'Retour', 'action', 'back')}</div>`);
    }
    const done = has(state, id) || (id === 'phone' && state.heard);
    if (done) return report(id, true);
    const path = routes[p.path];
    const cost = id !== 'phone';
    const last = cost && remaining(state) === 1;
    const unsafe = last && Object.keys(routes).every(r => missing(act(state, id), r).length);
    const note = cost ? `<div class="effect">${ink(path ? spots[p.path].icon : 'info')}
      <div>${p.extra || (path.name + ' · ' + (missing(state, p.path).length === 1 ? 'Dernier préparatif' : 'Premier préparatif'))}
      ${covered(state, id) ? '<small>Anette couvre déjà cette piste.</small>' : ''}
      ${p.path === 'line' && !has(state, 'boat') ? '<small>Le canot des berges peut sauver les douze ouvriers.</small>' : ''}</div></div>` : '';
    modal(sites[state.scene].name + '  /  ' + p.name, p.title, `
      <p>${p.text}</p>${note}
      ${last ? `<p class="warn">${unsafe ? 'Attention, aucune voie ne sera complète. Seules les sirènes fonctionneront, avec une évacuation incomplète.' : 'Dernière intervention. Tu monteras ensuite sur le toit.'}</p>` : ''}
      <div class="row">${btn('do:' + id, p.label + (cost ? ' &nbsp; +10 min' : ''), 'action red', p.icon)}
      ${btn('close', 'Retour', 'action', 'back')}</div>`);
  }

  function perform(id) {
    const p = spots[id];
    if (!p.puzzle) return commit(id);
    const radio = p.puzzle === 'radio';
    modal(p.name + (id === 'phone' ? '  /  Ligne pirate' : '  /  +10 min si terminé'),
      radio ? 'Cherche le signal' : p.puzzle === 'wire' ? 'Relie les bornes' : 'Raccorde les fragments',
      '<div id="instrument"></div>', 'instrumentSheet');
    const mount = { radio: window.mountRadio, wire: window.mountPatchbay, tape: window.mountTape }[p.puzzle];
    cleanup = mount($('#instrument'), {
      target: p.target, level: p.level, reduced: lowMotion || still.matches,
      sound: radio ? sound.radio : fx, onSolve: () => commit(id)
    });
  }

  function report(id, seen = false) {
    const p = spots[id];
    const first = id === 'phone';
    const roof = state.scene === 'tour' && !seen;
    const next = first && !seen;
    const title = roof ? 'Il est trois heures' : first ? 'La voix de Mika' : p.name;
    modal((seen ? 'Carnet' : first ? '93,7 MHz' : 'Intervention terminée') + '  /  ' + time(state), title, `
      ${first ? '<div class="voice"><img src="assets/bail-noir/portrait-mika.jpg" alt="Mika"></div>' : ''}
      <p>${p.result}</p>
      ${first ? `<p>${p.after}</p>` : `<p class="fine">${p.note}</p>`}
      ${next ? '<p><b>Cinq interventions avant la crue.</b> Explore librement. Chaque action marquée +10 min te rapproche de 3 h, l’heure de ton dernier appel.</p>' : ''}
      ${incoming() && !seen ? '<p><b>La radio grésille. Anette veut te parler.</b> Après ta prochaine intervention, elle aura quitté son poste.</p>' : ''}
      ${roof ? '<p><b>Le toit de Radio Guille.</b> Le groupe électrogène tousse. Tu peux encore émettre une fois. Vérifie les conséquences avant de choisir.</p>' : ''}
      <div class="row">${next ? btn('journal', 'Choisir une piste', 'action red', 'book') : ''}
        ${incoming() && !seen ? btn('anette', 'Répondre à Anette', 'action red', 'phone') : ''}
        ${btn('close', roof ? 'Voir le toit' : 'Explorer', next || incoming() ? 'action' : 'action red', 'arrow')}
        ${!next && !roof && !seen && !incoming() ? btn('map', 'Quartier', 'action', 'map') : ''}</div>`);
  }

  function commit(id) {
    const before = state;
    state = act(state, id);
    if (before === state) return;
    if (state.ending) {
      if (!archive.includes(state.ending)) archive.push(state.ending);
      if (!memory.records || typeof memory.records !== 'object' || Array.isArray(memory.records)) memory.records = {};
      memory.records[state.ending] = { ...state };
    }
    save();
    if (state.ending) {
      close();
      draw();
      fx('ending');
    } else {
      draw();
      report(id);
      if (!spots[id].puzzle) fx('clue');
    }
  }

  function archives() {
    modal('Fréquences enregistrées', 'Archives', `
      <h3>Stickers du quartier · ${collected.length}/5</h3>
      <div class="stickers">${Object.keys(sites).map((id, i) => collected.includes(id) ?
        `<button data-action="sticker:${id}" aria-label="${stickerNames[id][0]}">${window.stickerArt[id]}</button>` :
        `<span title="${sites[id].name}">0${i + 1}</span>`).join('')}</div>
      <p class="fine">Un sticker se cache dans chaque décor. Touche-le pour le décoller.</p>
      <h3>Fins découvertes · ${archive.length}/7</h3>
      <div class="catalog">${Object.keys(endings).map((id, i) => btn('read:' + id,
        '0' + (i + 1) + ' &nbsp; ' + (archive.includes(id) ? endings[id][0] : 'Bande vierge'), 'bare',
        archive.includes(id) ? 'tape' : 'lock', archive.includes(id) ? '' : 'disabled')).join('')}</div>`);
  }

  function sticker(id, found) {
    if (found) {
      if (!collected.includes(id)) collected.push(id);
      if (!state.stickers.includes(id)) state.stickers.push(id);
      save();
      fx('clue');
      draw();
    }
    modal((found ? 'Sticker décollé' : sites[id].name) + '  /  ' + collected.length + ' sur 5', stickerNames[id][0],
      `<div class="sticker">${window.stickerArt[id]}</div><p>${stickerNames[id][1]}</p>
      ${btn(found ? 'close' : 'archive', found ? 'Explorer' : 'Archives', 'action red', 'back')}`);
  }

  function dispatch(cmd, arg) {
    switch (cmd) {
      case 'new': close(); start(); break;
      case 'continue': onTitle = false; draw(); break;
      case 'restart':
        modal('Nouvelle partie', 'Reprendre à zéro ?', `<p>La partie de ${time(state)} sera remplacée. Les stickers et les fins resteront dans les archives.</p>
          <div class="row">${btn('new', 'Recommencer', 'action red')}${btn('close', 'Annuler')}</div>`);
        break;
      case 'again': state.ending = ''; save(); draw(); break;
      case 'home': onTitle = true; close(); draw(); break;
      case 'pause': settings(true); break;
      case 'prefs': settings(); break;
      case 'motion': lowMotion = !lowMotion; motion(); save(); settings(arg === 'pause'); break;
      case 'audio':
        enabled = !enabled;
        sound.enable(enabled);
        save();
        if (arg) settings(arg === 'pause');
        refreshTools();
        break;
      case 'size':
        (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())
          .catch(() => notify('Plein écran indisponible.'));
        break;
      case 'credits':
        modal('DystoGuill  /  Dernière fréquence', 'Générique', `
          <p>Un jeu de ZhuGG. D’après les visages et les lieux de <i>Bail Noir — Guillotière</i>.</p>
          <p>Photomontages générés à partir des images originales du jeu. Musique et bruitages de synthèse. Lettrage original et Barlow Condensed, par Jeremy Tribby.</p>
          <p class="fine">Cette Guillotière, ses habitants et ses installations sont fictifs.</p>${btn('prefs', 'Retour', 'action', 'back')}`);
        break;
      case 'how': how(); break;
      case 'archive': archives(); break;
      case 'read': {
        const record = memory.records?.[arg];
        const text = valid(record) && record.ending === arg ? conclusion(record) : endings[arg][1];
        modal('Archives  /  Épilogue', endings[arg][0],
          `<div id="cartridge"></div><p class="fine">Glisse pour examiner la cassette. Touche-la pour la retourner.</p>
          <p>${text}</p>${btn('archive', 'Archives', 'action', 'back')}`);
        cleanup = window.mountCartridge($('#cartridge'), { number: Object.keys(endings).indexOf(arg) + 1, reduced: lowMotion || still.matches });
        break;
      }
      case 'anette': callAnette(); break;
      case 'answer':
        state = answer(state, arg);
        save();
        close();
        draw();
        fx('message');
        notify(arg === 'street' ? 'Anette mobilise ses voisins.' : 'Témoignage enregistré.');
        break;
      case 'pan':
        document.querySelector('.mark[data-action="spot:' + arg + '"]').scrollIntoView({ block: 'nearest', inline: 'center' });
        inspect(arg);
        break;
      case 'collect': sticker(state.scene, true); break;
      case 'sticker': sticker(arg, false); break;
      case 'close': close(); break;
      case 'spot': inspect(arg); break;
      case 'go': arrive(arg); break;
      case 'find': arrive(placeOf(arg)); inspect(arg); break;
      case 'map': map(); break;
      case 'journal': journal(); break;
      case 'do': perform(arg); break;
      case 'commit': commit(arg); break;
      case 'rewind':
        modal('Retour en arrière', 'Rembobiner dix minutes ?', `
          <p>Tu annuleras ta dernière intervention <b>« ${spots[state.done.at(-1)].name} »</b>. Tu pourras choisir une autre piste.</p>
          <div class="row">${btn('undo', 'Rembobiner', 'action red', 'back')}${btn('close', 'Annuler')}</div>`);
        break;
      case 'undo':
        state = rewind(state);
        save();
        close();
        draw();
        fx('travel');
        break;
    }
  }

  function refreshTools() {
    const focused = document.activeElement?.dataset.action;
    const tools = $('.tools');
    if (!tools) return;
    tools.innerHTML = utilities();
    if (['size', 'audio'].includes(focused)) tools.querySelector('[data-action="' + focused + '"]')?.focus();
  }

  document.addEventListener('click', e => {
    const button = e.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    const [cmd, arg] = button.dataset.action.split(':');
    if (cmd !== 'audio' && enabled) { sound.enable(true); fx('tap'); }
    dispatch(cmd, arg);
  });
  document.addEventListener('pointerover', e => {
    const b = e.target.closest('button[data-action]');
    if (b && !b.disabled && !b.contains(e.relatedTarget) && e.pointerType === 'mouse') fx('hover');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !dialog.open && !onTitle && !state.ending) {
      e.preventDefault();
      settings(true);
    }
  });
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  document.addEventListener('fullscreenchange', refreshTools);
  still.addEventListener('change', motion);
  draw();
})();
