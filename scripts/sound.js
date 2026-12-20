// La même mélodie passe d'un lieu à l'autre, réharmonisée à chaque escale.
(() => {
  'use strict';

  const places = {
    title:   { chords: 'dbga', beat: .84, rain: .076, color: 2400 },
    pont:    { chords: 'dfcb', beat: .75, rain: .095, color: 3100 },
    kabe:    { chords: 'bgaf', beat: .70, rain: .036, color:  640 },
    quai:    { chords: 'gbdc', beat: .98, rain: .113, color: 1800 },
    atelier: { chords: 'dgba', beat: .63, rain: .044, color: 1100 },
    tour:    { chords: 'aded', beat: .56, rain: .072, color: 4300 },
    end:     { chords: 'bfcd', beat: .92, rain: .041, color: 2200 }
  };
  // Basse, trois voix de nappe et couleur mélodique (notes MIDI).
  const chords = {
    d: [38, 53, 57, 60, 64], b: [34, 50, 53, 57, 60],
    f: [41, 52, 57, 60, 67], c: [36, 52, 55, 62, 69],
    g: [31, 50, 58, 65, 69], a: [33, 52, 55, 60, 62],
    e: [40, 53, 58, 62, 67]
  };
  const phrases = [
    [0, 0, 4, 3, 0, 2, 0, 0],
    [0, 3, 0, 0, 2, 0, 1, 0],
    [0, 0, 0, 4, 0, 0, 0, 0],
    [2, 0, 0, 0, 0, 3, 4, 0],
    [0, 0, 0, 0, 0, 0, 3, 0]
  ];
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const spread = () => Math.random() * 1.6 - .8;
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context, master, effects, weather, music, rainChannels, echo, staticNoise, wave;
  let receiver, hiss, carrier, pitch, clock;
  let place = 'title', step = 0, next = 0, lastHover = -1;
  let listening = false, strength = 0;

  function gain(out, level) {
    const node = context.createGain();
    node.gain.value = level;
    node.connect(out);
    return node;
  }

  function stereo(out, position) {
    if (!position || !context.createStereoPanner) return out;
    const panner = context.createStereoPanner();
    panner.pan.value = position;
    panner.connect(out);
    return panner;
  }

  function smooth(param, value, seconds = .05) {
    const now = context.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(value, now, seconds);
  }

  function envelope(out, at, level, duration, attack, hold = 0) {
    const volume = gain(out, 0);
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(level, at + attack);
    volume.gain.setTargetAtTime(0, at + attack + hold, (duration - attack - hold) / 7);
    return volume;
  }

  function tone(out, at, frequency, level, duration, {
    pan = 0, attack = .006, hold = 0, end = frequency, shape = 'sine'
  } = {}) {
    const osc = context.createOscillator();
    if (shape === 'pad') osc.setPeriodicWave(wave);
    else osc.type = shape;
    osc.frequency.setValueAtTime(frequency, at);
    if (end !== frequency) osc.frequency.exponentialRampToValueAtTime(end, at + duration);
    osc.connect(envelope(stereo(out, pan), at, level, duration, attack, hold));
    osc.start(at);
    osc.stop(at + duration);
  }

  function noise(out, frequency, at, duration = 0) {
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = .65;
    filter.connect(out);
    const source = context.createBufferSource();
    source.buffer = staticNoise;
    source.loop = true;
    source.connect(filter);
    source.start(at, Math.random() * staticNoise.duration);
    if (duration) source.stop(at + duration);
    return filter.frequency;
  }

  function bell(out, at, midi, level, pan = 0) {
    const fundamental = hz(midi);
    tone(out, at, fundamental, level, 2.6, { pan, attack: .017 });
    tone(out, at, fundamental * 2.006, level * .33, .85, { pan });
    tone(out, at, fundamental * 4.12, level * .14, .26, { pan });
  }

  function tram(at) {
    const rails = stereo(music, -.82);
    rails.pan?.linearRampToValueAtTime(.82, at + 6);
    const rush = envelope(rails, at, .23, 8, 3, .5);
    const rumble = noise(rush, 150, at, 8);
    rumble.linearRampToValueAtTime(430, at + 3);
    rumble.exponentialRampToValueAtTime(95, at + 8);
    tone(rails, at, 226, .022, 7, { end: 197, attack: 3, shape: 'pad' });
    bell(rails, at + 1.2, 81, .033);
    bell(rails, at + 1.4, 81, .026);
  }

  function playBeat(at) {
    const room = places[place];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const chord = chords[room.chords[bar % room.chords.length]];
    const span = 8 * room.beat;
    if (!beat) {
      for (let i = 0; i < 4; i++) {
        const f = hz(chord[i]);
        const pan = [0, -.55, .38, .68][i];
        const pad = { pan, attack: i ? 1.5 : .5, hold: span - 2, shape: 'pad' };
        tone(music, at, f, i ? .034 : .077, span + 3, pad);
        if (i) tone(music, at, f * 1.003, .019, span + 3, { ...pad, pan: -pan });
      }
      if ((place === 'pont' || place === 'title') && bar % 6 === 1) tram(at);
    }

    const voice = phrases[bar % phrases.length][beat];
    if (voice) bell(music, at, chord[voice] + 12, .046, spread());
    if (place === 'quai' && beat % 4 === 0) {
      const water = envelope(stereo(music, spread()), at, .16, 5, 1.8);
      const current = noise(water, 560, at, 5);
      current.exponentialRampToValueAtTime(190, at + 5);
    }
    if (place === 'kabe') {
      if (beat % 2) {
        const brush = envelope(stereo(music, -.36), at + .024, .065, .54, .08);
        noise(brush, 2150, at, .57);
      } else {
        tone(music, at, hz(chord[beat === 6 ? 1 : 0]), .088, .78, { shape: 'pad' });
      }
    }
    if (place === 'tour' || (place === 'atelier' && beat % 2 === 0)) {
      tone(music, at, hz(chord[0] + 12), .065, .57, { shape: 'triangle' });
      noise(envelope(music, at, .042, .18, .008), 840, at, .18);
    }
    if (room.rain > .05 && Math.random() < .65) {
      const drop = stereo(music, spread());
      const time = at + Math.random() * room.beat;
      noise(envelope(drop, time, .077, .15, .001), 2300, time, .15);
      tone(drop, time, 610 + Math.random() * 550, .013, .085, { end: 1560 });
    }
    step++;
  }

  // Les notes utilisent l'horloge audio. Le minuteur ne fait que préparer la suite.
  function schedule() {
    const now = context.currentTime;
    if (next < now) next = now + .03;
    while (next < now + .55) {
      playBeat(next);
      next += places[place].beat;
    }
  }

  function scene(name) {
    if (!Object.keys(places).includes(name) || (place === name && music)) return;
    place = name;
    if (!context) return;
    if (music) smooth(music.gain, 0, .35);
    music = gain(weather, 1);
    music.connect(echo);
    step = 0;
    next = context.currentTime + .06;
    const { rain, color } = places[name];
    for (const { volume, frequency, side } of rainChannels) {
      smooth(volume, rain, .47);
      smooth(frequency, color * (1 + side * .11), .47);
    }
  }

  function fx(name) {
    if (!context || document.hidden) return;
    const t = context.currentTime;
    const notes = (series, spacing, level) => series.forEach((note, i) =>
      bell(effects, t + i * spacing, note, level, spread() * .42));
    switch (name) {
      case 'hover':
        if (t - lastHover < .085) return;
        lastHover = t;
        tone(effects, t, 790, .029, .045, { end: 580, attack: .002 });
        break;
      case 'tap':
        tone(effects, t, 310, .11, .13, { end: 92, attack: .002 });
        noise(envelope(effects, t, .19, .092, .002), 1850, t, .092);
        break;
      case 'clue': notes([74, 81, 88], .105, .078); break;
      case 'travel': {
        const wind = noise(envelope(effects, t, .25, 1.2, .37), 180, t, 1.2);
        wind.exponentialRampToValueAtTime(2150, t + .37);
        wind.exponentialRampToValueAtTime(320, t + 1.2);
        tone(effects, t, 146, .085, 1.7, { end: 55, attack: .25 });
        break;
      }
      case 'error':
        tone(effects, t, 156, .11, .52, { end: 98, shape: 'triangle' });
        tone(effects, t + .09, 149, .085, .44, { end: 92, shape: 'triangle' });
        break;
      case 'success': notes([62, 69, 76], .15, .1); break;
      case 'message':
        for (const offset of [0, .115]) {
          tone(effects, t + offset, offset ? 880 : 660, .071, .14, { hold: .04 });
        }
        break;
      case 'ending': notes([50, 57, 65, 69, 72, 76], .23, .102); break;
    }
  }

  function radio(type, value) {
    if (type === 'start') {
      listening = true;
      strength = 0;
    } else if (type === 'stop') listening = false;
    else if (type === 'tune') strength = Math.min(1, Math.max(0, Number(value) || 0));
    else if (type === 'lock') return fx('success');
    if (!context) return;
    smooth(weather.gain, listening ? .23 : 1, .14);
    smooth(receiver.gain, listening ? 1 : 0);
    // Éviter un sifflement continu quand on s'arrête pour lire un indice.
    if (listening) receiver.gain.setTargetAtTime(.32, context.currentTime + 1, .38);
    smooth(hiss.gain, .18 - .169 * strength);
    smooth(carrier.gain, .005 + .049 * strength);
    smooth(pitch, 310 + 130 * strength, .025);
  }

  function initialize() {
    context = new Audio();
    master = gain(context.destination, .77);
    const mix = context.createDynamicsCompressor();
    mix.threshold.value = -12;
    mix.ratio.value = 6;
    mix.connect(master);
    weather = gain(mix, 1);
    effects = gain(mix, 1);
    echo = context.createDelay();
    echo.delayTime.value = .34;
    const filter = context.createBiquadFilter();
    filter.frequency.value = 2200;
    echo.connect(filter);
    filter.connect(gain(mix, .19));
    filter.connect(gain(echo, .28));
    effects.connect(echo);
    wave = context.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, .38, .15, .06]));
    staticNoise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const samples = staticNoise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    // Deux seules boucles de pluie, même en cas d'allers-retours entre les lieux.
    rainChannels = [-.85, .85].map(side => {
      const channel = gain(stereo(weather, side), 0);
      const frequency = noise(channel, places[place].color, context.currentTime);
      return { volume: channel.gain, frequency, side };
    });
    receiver = gain(mix, 0);
    hiss = gain(receiver, 0);
    carrier = gain(receiver, 0);
    noise(hiss, 2270, context.currentTime);
    const oscillator = context.createOscillator();
    pitch = oscillator.frequency;
    oscillator.connect(carrier);
    oscillator.start();
    scene(place);
    radio('tune', strength);
  }

  function pause() {
    clearInterval(clock);
    clock = null;
    if (context) context.suspend().catch(() => {});
  }

  function resume() {
    if (!context || document.hidden) return;
    context.resume().catch(() => {});
    if (clock == null) {
      schedule();
      clock = setInterval(schedule, 250);
    }
  }

  function dispose() {
    if (master) master.gain.value = 0;
    clearInterval(clock);
    clock = null;
    context?.close().catch(() => {});
    context = master = music = effects = weather = rainChannels = echo = staticNoise = wave = null;
    receiver = hiss = carrier = pitch = null;
    lastHover = -1;
  }

  function enable(on) {
    if (!Audio) return;
    if (!on) return dispose();
    try {
      if (!context) initialize();
      if (document.hidden) pause();
      else resume();
    } catch {
      // L'enquête reste jouable si le navigateur refuse l'accès au périphérique.
      dispose();
    }
  }

  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', resume);
  window.audioGame = Object.freeze({ enable, scene, fx, radio });
})();
