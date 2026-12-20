// Une partie est la suite de ses décisions. Toutes les conditions se déduisent de cette liste.
(() => {
  const sites = {
    pont: { name: 'Place du Pont', spots: ['phone', 'tram', 'door'], hint: 'Remets le tram en marche ou passe au café.' },
    kabe: { name: 'Chez Kabé', spots: ['juke', 'guides', 'plan'], hint: 'Parle à Kabé pour organiser l’évacuation.' },
    quai: { name: 'Berges du Rhône', spots: ['boat', 'order', 'box'], hint: 'Une équipe travaille encore dans le déversoir.' },
    atelier: { name: 'Atelier pirate', spots: ['tape', 'relay', 'lever'], hint: 'Retrouve la voix de Mika sur les bandes.' },
    tour: { name: 'Toit de la radio', spots: ['alarm', 'mic', 'line'], hint: 'Le groupe de secours tiendra le temps d’un seul appel.' }
  };

  const intro = {
    title: 'Une voix sous la pluie',
    text: 'Tu es Mymy. Chaque nuit, tu tiens le micro de Radio Guille. Ce soir, le Rhône a coupé le courant. Tu rentrais à pied quand la cabine s’est mise à sonner.'
  };

  const spots = {
    phone: {
      name: 'Cabine', x: 20, y: 58, icon: 'phone', title: 'Un appel à contretemps',
      text: '« Mymy ? C’est Anette, de la régie des eaux. Ils vont ouvrir la vanne à trois heures. J’ai branché le standard sur ta fréquence. Écoute. »',
      label: 'Régler la radio', puzzle: 'radio', target: 93.7, level: 1,
      result: '« Ici Mika. Il est trois heures. Ils ont ouvert. On se noie dans la galerie. »',
      after: 'C’est la voix de ton frère. Il est mort il y a six ans, la nuit de la première crue. Il reste cinquante minutes avant qu’ils rouvrent la même vanne.',
      note: 'Anette a remis à l’antenne le dernier appel de Mika. La vanne s’ouvrira à 03 h.'
    },
    tram: {
      name: 'Tram', x: 53, y: 55, icon: 'bolt', title: 'Terminus, les hauteurs',
      text: 'Le conducteur a calé la pédale avec sa chaussure. Il dort, pieds nus, sur deux sièges. Il accepte de faire un dernier trajet si tu rétablis le courant.',
      label: 'Recâbler le tram', puzzle: 'wire', level: 1, path: 'alarm',
      result: 'Le chauffage redémarre avant le moteur. De la buée sur les vitres. Le conducteur écrit « MONTEZ » du bout de l’index.',
      note: 'Le tram peut monter jusqu’au fort. Kabé sait qui a besoin d’aide.'
    },
    door: { name: 'Café Kabé', x: 82, y: 52, icon: 'arrow', go: 'kabe' },
    juke: {
      name: 'Juke-box', x: 20, y: 46, icon: 'tape', title: 'La chanson de trop',
      text: 'Sous les disques, une presse à cassettes clandestine. Elle distribuait tes émissions dans les usines. Si tu la rebranches, tout ce qui passera sur Radio Guille ce soir sera copié.',
      label: 'Relancer les copies', extra: 'Conserver une trace de la dernière émission.',
      result: 'Une à une, les touches rouges s’enfoncent. Douze copies à la fois. Sur chaque étiquette, Kabé écrit la date de demain.',
      note: 'La presse tourne. Même si la station disparaît, ses bandes circuleront.'
    },
    guides: {
      name: 'Kabé', x: 51, y: 44, icon: 'talk', title: 'Les gens du premier',
      text: '« Mymy, j’ai onze volontaires au comptoir. Si ça sonne, les gens vont courir aux abris du métro comme la dernière fois. Mes gars peuvent les détourner vers la place. »',
      label: 'Poster les guides', path: 'alarm',
      result: 'Kabé déchire la nappe en onze brassards. Il reste un bout. Il te le noue autour du poignet, à l’endroit où tu as fait tatouer le prénom de Mika.',
      note: 'Les guides de Kabé conduiront les habitants vers le tram au son des sirènes.'
    },
    plan: { name: 'Plan du quartier', x: 76, y: 64, icon: 'map', go: 'map' },
    boat: {
      name: 'Canot', x: 22, y: 62, icon: 'radio', title: 'Douze au fond',
      text: 'Le déversoir est une galerie de secours, censée être vide. Douze ouvriers y refont les joints cette nuit. Un canot attend de l’autre côté du pont. Sa pilote cherche la bonne entrée.',
      label: 'Guider la pilote', puzzle: 'radio', target: 101.2, level: 2,
      extra: 'Mettre les douze à l’abri avant une éventuelle dérivation.',
      result: '« J’en ai onze… Attends. Douze. Un type était reparti chercher sa gamelle. » Le canot tire sur son moteur. Quelqu’un rit à la radio.',
      note: 'Les douze ouvriers sont sortis. On peut inonder le déversoir sans eux.'
    },
    order: {
      name: 'Vanne', x: 49, y: 46, icon: 'inspect', title: 'Le double carbone',
      text: 'Dans une pochette soudée au grillage, un avis de manœuvre. Pour le lire, il faut passer derrière le garde-corps. Le courant te plaque le pantalon aux jambes.',
      label: 'Récupérer l’ordre', path: 'mic',
      result: '« À 03 h, délester sur la rive gauche. Priorité au centre de données. » La signature du directeur a traversé les trois feuillets.',
      note: 'La Régie noie la Guillotière pour protéger ses serveurs. L’ordre est signé.'
    },
    box: {
      name: 'Coffret', x: 81, y: 50, icon: 'bolt', title: 'La commande de secours',
      text: 'Un trait de peinture barre la position DÉVERSOIR. Quelqu’un a retiré le câble de la télécommande. Il y a de quoi refaire le circuit avec les fils de ton casque.',
      label: 'Rétablir la liaison', path: 'line', puzzle: 'wire', level: 2,
      result: 'Une tonalité continue. Depuis le toit, le téléphone de campagne pourra commander la vanne si l’atelier l’alimente.',
      note: 'La vanne répond au téléphone du toit. Le levier de l’atelier fournit le courant.'
    },
    tape: {
      name: 'Bandes', x: 19, y: 45, icon: 'tape', title: 'Le blanc sur la bande',
      text: 'La bobine de la première crue est en morceaux dans une boîte à biscuits. Trois bouts de scotch marquent les coupes. Le rapport officiel dit que Mika n’a jamais appelé.',
      label: 'Remonter la bande', path: 'mic', puzzle: 'tape',
      result: 'Puis une voix, après le clic que tu prenais pour la fin. « Appel reçu. Maintenez l’ouverture. » Pendant six ans tu as cru que personne ne l’avait entendu.',
      note: 'La Régie avait reçu l’appel de Mika. Sur la bande, elle ordonne de continuer.'
    },
    relay: {
      name: 'Moniteurs', x: 51, y: 47, icon: 'radio', title: 'Service de nuit',
      text: 'Les écrans de surveillance balaient les couloirs du dispensaire. Au rez-de-chaussée, des lits. La ligne des infirmières passe encore dans le souffle de la télévision.',
      label: 'Joindre le dispensaire', extra: 'Faire monter les patients avant la crue.', puzzle: 'radio', target: 89.5, level: 3,
      result: 'Une aide-soignante cale le combiné contre son cou. « On prend les draps par les quatre coins. Reste en ligne, qu’on sache si l’eau monte. »',
      note: 'La dernière chambre du bas est vide. Les patients passent la nuit à l’étage.'
    },
    lever: {
      name: 'Levier', x: 84, y: 45, icon: 'bolt', title: 'La réserve',
      text: 'Mika avait écrit au marqueur sur la tôle. « Pour envoyer la flotte dans la galerie, lever ici, appeler du toit. Vérifier deux fois que tout le monde est sorti. »',
      label: 'Armer le déversoir', path: 'line',
      result: 'Le levier résiste. Quand il cède, le plancher vibre sous tes semelles. Le moteur attend ton appel. Il n’y aura qu’un essai.',
      note: 'Le moteur est armé. Son câble de commande passe par le coffret des berges.'
    },
    alarm: { name: 'Sirènes', x: 19, y: 39, icon: 'speaker', title: 'Donner l’alerte', label: 'Déclencher les sirènes' },
    mic: { name: 'Micro', x: 49, y: 51, icon: 'radio', title: 'Prendre l’antenne', label: 'Diffuser les preuves' },
    line: { name: 'Téléphone', x: 82, y: 50, icon: 'phone', title: 'Changer le cours', label: 'Dévier la crue' }
  };

  const routes = {
    alarm: { name: 'Évacuer le quartier', needs: ['tram', 'guides'], desc: 'Les sirènes marchent même si l’évacuation est mal préparée.' },
    mic: { name: 'Faire éclater la vérité', needs: ['order', 'tape'], desc: 'Diffuser l’ordre et la bande pour faire suspendre la manœuvre.' },
    line: { name: 'Détourner la crue', needs: ['box', 'lever'], desc: 'Inonder la galerie de secours. Douze ouvriers y sont de garde.' }
  };

  const endings = {
    empty: ['Sous la place', 'Les sirènes poussent la foule vers les bouches du métro. Tu cours en sens inverse, les mains en porte-voix. Au matin, Kabé installe des chaises devant l’entrée. Les familles s’assoient sans enlever leurs manteaux.'],
    half: ['Le bout du quai', 'Une partie du quartier gagne les hauteurs. Le reste attend sur les bancs, puis sur les toits des voitures. Dans le gymnase, des gens dictent à Kabé les noms de ceux qui manquent. Sa main n’arrive pas à suivre.'],
    exodus: ['Le dernier tram', 'Les brassards blancs forment une chaîne jusqu’au marchepied. À la dernière montée, le conducteur tient un chat dans sa veste. Depuis le fort, vous regardez la crue effacer les rues où vous habitiez.'],
    air: ['Un long silence', 'Tu lis l’ordre, puis tu laisses tourner la voix de Mika. Les agents du barrage refusent la manœuvre. La Régie coupe l’antenne et saisit la bande à l’aube. L’eau reste au ras des portes. Au tribunal, il faudra vous croire sur parole.'],
    copies: ['Face B', 'Quand la Régie coupe le signal, le juke-box a déjà craché douze copies. Les agents arrêtent la vanne. Le mois suivant, pendant l’audience, douze magnétophones démarrent ensemble. Ta mère reconnaît la toux de Mika avant même son premier mot.'],
    dry: ['Chambre sèche', 'Tu entends les douze ouvriers compter les tours de manivelle depuis le canot. Le déversoir avale la vague. À l’aube, les caves sentent encore la lessive. Le journal de la Régie titre « Incident sans gravité ».'],
    cost: ['L’équipe de nuit', 'Le niveau baisse aux fenêtres de la place. Dans la galerie, les lampes de douze casques remontent une à une contre la grille. Six ans après Mika, c’est ta voix qu’on entend donner l’ordre.']
  };

  const placeOf = id => Object.keys(sites).find(k => sites[k].spots.includes(id));
  const fresh = () => ({ scene: 'pont', heard: false, done: [], ending: '', stickers: [], anette: '' });
  const remaining = s => 5 - s.done.length;
  const time = s => remaining(s) ? '02:' + (10 + 10 * s.done.length) : '03:00';
  const has = (s, id) => s.done.includes(id);
  const covered = (s, id) => has(s, id) || (id === 'order' && s.anette === 'voice') ||
    (id === 'guides' && s.anette === 'street');
  const missing = (s, route) => routes[route].needs.filter(id => !covered(s, id));
  function answer(s, choice) {
    if (s.done.length !== 3 || s.anette || !['voice', 'street'].includes(choice)) return s;
    return { ...s, anette: choice };
  }
  function rewind(s) {
    if (!s.done.length || s.ending) return s;
    const done = s.done.slice(0, -1);
    return { ...s, scene: placeOf(s.done.at(-1)), done, anette: done.length >= 3 ? s.anette : '' };
  }
  const ready = (s, route) => route === 'alarm' || !missing(s, route).length;
  function outcome(s, id) {
    if (!ready(s, id)) return '';
    if (id === 'alarm') return ['exodus', 'half', 'empty'][missing(s, id).length];
    if (id === 'mic') return has(s, 'juke') ? 'copies' : 'air';
    return has(s, 'boat') ? 'dry' : 'cost';
  }

  function preview(s, id) {
    if (id === 'alarm') {
      return [
        'Les guides sont en place. Le tram attend. Les habitants partiront, mais la crue prendra leurs maisons.',
        has(s, 'tram') ? 'Le tram est prêt. Sans guides, une partie de la foule descendra dans le métro.' : 'Les voisins seront guidés, mais il faudra monter à pied. Certains resteront en bas.',
        'Le tram est en panne et personne ne guide la foule. Les panneaux indiquent encore les abris souterrains. Ils seront inondés.'
      ][missing(s, id).length];
    }
    if (id === 'mic') return (s.anette === 'voice' && !has(s, 'order')
      ? 'Diffuser la déclaration d’Anette avec la bande. La Régie reconnaîtra sa voix. '
      : 'Faire entendre les deux preuves aux agents qui commandent la vanne. Miser sur leur refus d’obéir. ') +
      (has(s, 'juke') ? 'Le juke-box en fera des copies.' : 'Une seule bande. La Régie peut la saisir.');
    return 'Le déversoir prendra toute l’eau à la place du quartier. ' +
      (has(s, 'boat') ? 'La galerie est vide.' : 'Les douze ouvriers sont toujours à l’intérieur. Ils n’auront pas le temps de sortir.');
  }

  function conclusion(s) {
    let text = endings[s.ending][1];
    if (s.anette === 'voice' && !has(s, 'order')) {
      text = text.replace('Tu lis l’ordre', 'Tu diffuses le témoignage d’Anette');
    }
    if (s.anette === 'street' && !has(s, 'guides')) {
      text = text.replace('Les brassards blancs', 'Anette et les voisins du premier');
    }
    return text;
  }

  function epilogue(s) {
    const flooded = ['empty', 'half', 'exodus'].includes(s.ending);
    const lines = [];
    if (s.anette === 'street') lines.push('Anette dort sur deux chaises chez Kabé. Pour la première fois en trente ans, elle a raté la relève.');
    if (s.anette === 'voice') lines.push(['air', 'copies'].includes(s.ending) && !has(s, 'order')
      ? 'À huit heures, deux hommes viennent chercher Anette. Sa voix a suffi pour l’identifier.'
      : 'La voix d’Anette reste sur ta cassette, à l’abri des oreilles de la Régie.');
    if (has(s, 'relay')) lines.push('Sur le toit du dispensaire, les malades regardent le jour se lever, enveloppés dans leurs draps.');
    else if (flooded) lines.push('Au dispensaire, le registre du rez-de-chaussée s’arrête au lit 14.');
    if (has(s, 'boat') && s.ending !== 'dry') lines.push('Les douze du canot offrent leurs bras aux équipes de secours.');
    if (has(s, 'juke') && s.ending !== 'copies') lines.push('Les cassettes de la nuit passent de main en main, au marché du dimanche.');
    if (has(s, 'tape') && !['air', 'copies'].includes(s.ending)) lines.push('Tu gardes la bande de Mika dans la poche intérieure de ton blouson.');
    return lines;
  }

  function valid(s) {
    return !!s && typeof s.scene === 'string' && Object.hasOwn(sites, s.scene) && typeof s.heard === 'boolean' &&
      Array.isArray(s.done) && s.done.length <= 5 && new Set(s.done).size === s.done.length &&
      s.done.every(id => typeof id === 'string' && id !== 'phone' && !!spots[id]?.note) &&
      (s.heard || (s.scene === 'pont' && !s.done.length)) &&
      (s.anette === '' || (s.done.length >= 3 && ['voice', 'street'].includes(s.anette))) &&
      (s.scene === 'tour') === !remaining(s) &&
      Array.isArray(s.stickers) && new Set(s.stickers).size === s.stickers.length &&
      s.stickers.every(id => typeof id === 'string' && Object.hasOwn(sites, id)) &&
      (s.ending === '' || (s.scene === 'tour' && Object.keys(routes).some(r => outcome(s, r) === s.ending)));
  }

  function act(s, id) {
    if (s.ending || !sites[s.scene].spots.includes(id)) return s;
    if (!s.heard) return id === 'phone' ? { ...s, heard: true } : s;
    if (s.scene === 'tour') return { ...s, ending: outcome(s, id) };
    if (has(s, id) || !spots[id].note || id === 'phone') return s;
    return { ...s, done: [...s.done, id], scene: remaining(s) === 1 ? 'tour' : s.scene };
  }

  function travel(s, scene) {
    return s.heard && s.scene !== 'tour' && typeof scene === 'string' && scene !== 'tour' && Object.hasOwn(sites, scene)
      ? { ...s, scene } : s;
  }

  const story = { sites, spots, routes, endings, intro, placeOf, fresh, remaining, time, has, covered, answer, rewind,
    missing, ready, outcome, preview, conclusion, epilogue, valid, act, travel };
  if (typeof module !== 'undefined') module.exports = story;
  else window.story = story;
})();
