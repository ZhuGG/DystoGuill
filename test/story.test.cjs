const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('../scripts/story.js');

const actions = ['tram', 'guides', 'juke', 'order', 'box', 'boat', 'tape', 'lever', 'relay'];
const clocks = ['02:10', '02:20', '02:30', '02:40', '02:50', '03:00'];
const reload = state => JSON.parse(JSON.stringify(state));
const start = () => game.act(game.fresh(), 'phone');
const visit = (state, id) => game.act(game.travel(state, game.placeOf(id)), id);
const play = (...ids) => ids.reduce(visit, start());

test('Chaque point appartient à un seul lieu et indique la bonne piste', () => {
  const all = Object.values(game.sites).flatMap(site => site.spots);
  assert.deepEqual(all.sort(), Object.keys(game.spots).sort());
  for (const id of actions) {
    const spot = game.spots[id];
    assert.ok(spot.note && spot.result && spot.label, id);
    if (spot.path) assert.ok(game.routes[spot.path].needs.includes(id), id);
  }
  for (const [route, { needs }] of Object.entries(game.routes)) {
    assert.equal(game.placeOf(route), 'tour');
    for (const id of needs) assert.equal(game.spots[id].path, route);
  }
});

test('Appel obligatoire et gratuit, déplacements libres, aucune action décomptée deux fois', () => {
  const fresh = game.fresh();
  assert.ok(game.valid(reload(fresh)));
  assert.deepEqual(game.travel(fresh, 'quai'), fresh);
  assert.deepEqual(game.act(fresh, 'tram'), fresh);
  const heard = game.act(fresh, 'phone');
  assert.equal(heard.heard, true);
  assert.equal(game.time(heard), '02:10');
  assert.deepEqual(game.act(heard, 'phone'), heard);
  assert.deepEqual(game.act(heard, 'guides'), heard);
  assert.deepEqual(game.act(heard, 'door'), heard);
  for (const scene of ['tour', 'ailleurs', ['tour'], null, { toString: null }]) {
    assert.deepEqual(game.travel(heard, scene), heard);
  }
  const tram = game.act(heard, 'tram');
  assert.deepEqual(heard.done, []);
  assert.deepEqual(game.act(tram, 'tram'), tram);
  const cafe = game.travel(tram, 'kabe');
  assert.equal(cafe.scene, 'kabe');
  assert.equal(game.time(cafe), '02:20');
  assert.deepEqual(game.act(cafe, 'plan'), cafe);
});

test('À 02 h 40, Anette propose une seule aide gratuite ou laisse partir Mymy', () => {
  const early = play('tram', 'tape');
  const call = visit(early, 'relay');
  const late = visit(call, 'box');
  assert.equal(game.time(call), '02:40');
  for (const [choice, substitute, other] of [['voice', 'order', 'guides'], ['street', 'guides', 'order']]) {
    assert.deepEqual(game.answer(early, choice), early);
    assert.deepEqual(game.answer(late, choice), late);
    const reply = game.answer(call, choice);
    assert.deepEqual(reply, { ...call, anette: choice });
    assert.equal(game.has(reply, substitute), false);
    assert.equal(game.covered(reply, substitute), true);
    assert.equal(game.covered(reply, other), false);
    assert.deepEqual(game.answer(reply, 'voice'), reply);
    assert.deepEqual(game.answer(reply, 'street'), reply);
  }
  for (const invalid of ['', 'ordre', null, ['voice']]) {
    assert.deepEqual(game.answer(call, invalid), call);
  }
});

test('Annuler depuis un autre lieu restitue le temps et permet de changer de réponse', () => {
  assert.deepEqual(game.rewind(game.fresh()), game.fresh());
  assert.deepEqual(game.rewind(start()), start());
  const before = play('tram', 'tape', 'boat');
  const answered = game.answer({ ...before, stickers: ['pont'] }, 'voice');
  const back = game.rewind(game.travel(answered, 'kabe'));
  assert.equal(back.scene, 'quai');
  assert.equal(game.time(back), '02:30');
  assert.deepEqual(back.stickers, ['pont']);
  assert.equal(back.anette, '');
  const revised = game.answer(visit(back, 'lever'), 'street');
  assert.equal(revised.anette, 'street');
  assert.deepEqual(game.missing(revised, 'alarm'), []);
  assert.deepEqual(game.missing(revised, 'mic'), ['order']);
});

// Les conséquences attendues sont indépendantes des prédicats du moteur.
function expected(done, choice) {
  const has = id => done.includes(id);
  const prepared = Number(has('tram')) + Number(has('guides') || choice === 'street');
  const proof = has('order') || choice === 'voice';
  return {
    alarm: ['empty', 'half', 'exodus'][prepared],
    mic: proof && has('tape') ? (has('juke') ? 'copies' : 'air') : '',
    line: has('box') && has('lever') ? (has('boat') ? 'dry' : 'cost') : ''
  };
}

test('Les 45 360 itinéraires mènent au toit, sans impasse, et les sept fins sont jouables', () => {
  let count = 0;
  const endings = new Set();
  function walk(state, done, choice) {
    const saved = reload(done.length === 3 ? game.answer(state, choice) : state);
    assert.ok(game.valid(saved));
    assert.deepEqual(saved.done, done);
    assert.equal(saved.anette, done.length >= 3 ? choice : '');
    assert.equal(game.time(saved), clocks[done.length]);
    assert.equal(game.remaining(saved), 5 - done.length);
    assert.equal(saved.ending, '');
    if (done.length) {
      const back = game.rewind(saved);
      assert.ok(game.valid(back));
      assert.deepEqual(back.done, done.slice(0, -1));
      assert.equal(back.anette, done.length > 3 ? choice : '');
      assert.deepEqual(game.act(back, done.at(-1)), state);
    }
    if (done.length < 5) {
      assert.notEqual(saved.scene, 'tour');
      for (const id of actions) {
        if (!done.includes(id)) walk(visit(saved, id), [...done, id], choice);
      }
      return;
    }

    count++;
    assert.equal(saved.scene, 'tour');
    assert.deepEqual(game.travel(saved, 'pont'), saved);
    const outcomes = expected(done, choice);
    for (const ending of Object.keys(game.endings)) {
      assert.equal(game.valid({ ...saved, ending }), Object.values(outcomes).includes(ending));
    }
    for (const [route, ending] of Object.entries(outcomes)) {
      assert.equal(game.ready(saved, route), Boolean(ending));
      const final = game.act(saved, route);
      if (!ending) {
        assert.deepEqual(final, saved);
        continue;
      }
      assert.equal(final.ending, ending);
      assert.ok(game.valid(reload(final)));
      assert.deepEqual(game.rewind(final), final);
      for (const next of game.sites.tour.spots) assert.deepEqual(game.act(final, next), final);
      endings.add(ending);
    }
  }
  for (const choice of ['', 'voice', 'street']) walk(start(), [], choice);
  assert.equal(count, 45360);
  assert.deepEqual([...endings].sort(), Object.keys(game.endings).sort());
});

test('Une déclaration diffusée expose Anette, récupérer l’ordre permet de la protéger', () => {
  const reply = game.answer(play('tram', 'tape', 'relay'), 'voice');
  const exposed = ['box', 'lever'].reduce(visit, reply);
  const protectedSource = ['box', 'order'].reduce(visit, reply);
  assert.match(game.preview(exposed, 'mic'), /Anette/);
  const fate = state => game.epilogue(game.act(state, 'mic')).find(line => line.includes('Anette'));
  assert.ok(fate(exposed) && fate(protectedSource));
  assert.notEqual(fate(exposed), fate(protectedSource));
});

test('Une action annexe modifie le bilan même si le dernier choix reste identique', () => {
  const base = ['tram', 'guides', 'order', 'box'];
  const evacuated = game.act(play(...base, 'relay'), 'alarm');
  const flooded = game.act(play(...base, 'lever'), 'alarm');
  assert.equal(evacuated.ending, flooded.ending);
  assert.notDeepEqual(game.epilogue(evacuated), game.epilogue(flooded));
  const aid = game.act(play('tram', 'guides', 'juke', 'boat', 'relay'), 'alarm');
  assert.equal(game.epilogue(aid).length, 3);
});

test('Reprise avec souvenirs et rejet des sauvegardes incohérentes', () => {
  const state = { ...play('tape', 'order'), stickers: ['pont', 'quai'] };
  assert.ok(game.valid(reload(state)));
  const roof = ['juke', 'tram', 'guides'].reduce(visit, reload(state));
  assert.deepEqual(roof.stickers, state.stickers);
  assert.equal(game.act(roof, 'mic').ending, 'copies');
  for (const invalid of [
    null, {}, { ...state, heard: false }, { ...state, heard: 1 },
    { ...state, scene: 'tour' }, { ...state, scene: 'absent' },
    { ...state, scene: ['tour'] }, { ...state, scene: { toString: null } },
    { ...state, stickers: [['pont']] }, { ...state, stickers: ['absent'] },
    { ...state, stickers: ['pont', 'pont'] }, { ...state, stickers: null },
    { ...state, done: ['tram', 'tram'] }, { ...state, done: ['phone'] },
    { ...state, done: ['door'] }, { ...state, done: ['unknown'] },
    { ...state, anette: 'voice' }, { ...state, anette: 'street' },
    { ...roof, anette: ['street'] }, { ...roof, anette: 'unknown' }, { ...roof, anette: null },
    { ...state, ending: 'air' }, { ...roof, ending: 'air' }, { ...roof, ending: 'dry' },
    { ...roof, scene: 'pont' }, { ...roof, done: [...roof.done, 'boat'] }
  ]) {
    assert.equal(game.valid(reload(invalid)), false, JSON.stringify(invalid));
  }
});
