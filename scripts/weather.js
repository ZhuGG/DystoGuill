(() => {
  const paper = '#eee9d9';
  const vermilion = '#ff492f';
  const rain = {
    pont: { wind: -0.75, lights: [0.16, 0.83] },
    quai: { wind: -1.65, lights: [0.19, 0.52, 0.85] },
    tour: { wind: -3.1, lights: [0.24, 0.68] }
  };
  let active;

  window.weatherScene = (canvas, name, reduced) => {
    if (!reduced && active && active.canvas === canvas && active.name === name) return;
    active?.stop();
    active = null;
    if (reduced || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const storm = rain[name];
    const scraps = name === 'title' || name === 'end';
    const particles = [];
    const ripples = [];
    let width, height, focal, frame, last, time = 0;
    let aimX = 0, aimY = 0, panX = 0, panY = 0;

    // World units are metres, y points down from the eye to the street.
    const floor = 1.65;
    const horizon = 0.51;
    function spawn(p, initial) {
      p.z = 2.2 + Math.random() * 12;
      const top = -(horizon + 0.08) * p.z * height / focal;
      const bottom = (1.1 - horizon) * p.z * height / focal;
      p.y = initial ? top + Math.random() * ((storm ? Math.min(floor, bottom) : bottom) - top) : top;
      p.x = (Math.random() - 0.5) * (width + 64) * p.z / focal;
      p.speed = 6.5 + Math.random() * 2.5;
      p.phase = Math.random() * Math.PI * 2;
      return p;
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(2400000 / (width * height)));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      focal = 1.13 * height;
      particles.length = ripples.length = 0;
      if (!width || !height) return;
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      const density = Math.min(390, 0.24 * Math.sqrt(width * height));
      const count = storm ? density : density / (scraps ? 18 : 8);
      for (let i = 0; i < count; i++) {
        particles.push(spawn({}, true));
      }
    }

    function warmLight(x, y) {
      return y > 0.36 * height && storm.lights.some(u => Math.abs(x - u * width) < height * 0.065);
    }

    function drop(p, dt, wind) {
      const step = Math.min(dt, (floor - p.y) / p.speed);
      p.x += wind * step;
      p.y += p.speed * step;
      p.z -= 0.32 * step;
      const scale = focal / p.z;
      const x = width / 2 + (p.x - panX) * scale;
      const y = horizon * height + (p.y - panY) * scale;
      const warm = warmLight(x, y);
      if (p.y >= floor || y > height * 1.1) {
        const water = name === 'pont' || (name === 'quai' && x > width * 0.32 && x < width * 0.76);
        if (water && y > height * 0.78 && y < height && x > 0 && x < width && Math.random() < 0.3) {
          ripples.push({ x, y, scale, warm, age: 0 });
        }
        spawn(p, false);
        return;
      }
      // Recycle drops beyond the frame so crosswinds don't leave a dry edge.
      if (x < -32 || x > width + 32) {
        p.x += (x < 0 ? 1 : -1) * (width + 64) / scale;
        return;
      }
      const glint = 0.76 + 0.24 * Math.sin(time * 9 + p.phase);
      ctx.globalAlpha = (0.08 + 0.42 / p.z + (warm ? 0.1 : 0)) * glint;
      ctx.strokeStyle = warm ? vermilion : paper;
      ctx.lineWidth = Math.min(2, 0.55 + scale * 0.0023);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - wind * scale / 75, y - p.speed * scale / 75);
      ctx.stroke();
    }

    function splash(r, dt, i) {
      r.age += dt;
      if (r.age >= 0.36) {
        ripples.splice(i, 1);
        return;
      }
      const radius = 0.9 + r.scale * r.age * 0.17;
      ctx.globalAlpha = 0.36 - r.age;
      ctx.strokeStyle = r.warm ? vermilion : paper;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, radius, radius * 0.24, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }

    function dust(p, dt) {
      const gust = Math.max(0, Math.sin(time * 0.85 + p.phase * 0.2));
      p.y -= (scraps ? 0.012 + 0.015 * gust : 0.007) * p.speed * dt;
      const scale = focal / p.z;
      const drift = (scraps ? 0.25 : 0.12) * Math.sin(time * 0.62 + p.phase);
      const x = width / 2 + (p.x - panX + drift) * scale;
      const y = horizon * height + (p.y - panY) * scale;
      if (y < -8) {
        spawn(p, false);
        p.y = (1.05 - horizon) * height * p.z / focal;
        return;
      }
      ctx.globalAlpha = 0.24 + 0.2 * Math.cos(time + p.phase);
      ctx.fillStyle = paper;
      if (scraps) {
        // Tiny uneven paper fibres turn edge-on as the draught lifts them.
        const angle = time * 0.7 + p.phase;
        const size = Math.min(4, 1 + scale * 0.009);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(size, size * (0.25 + 0.75 * Math.abs(Math.sin(angle * 1.7))));
        ctx.beginPath();
        ctx.moveTo(-1, -0.2);
        ctx.lineTo(0.7, -0.45);
        ctx.lineTo(1, 0.3);
        ctx.lineTo(-0.45, 0.5);
        ctx.fill();
        ctx.restore();
        return;
      }
      ctx.beginPath();
      ctx.arc(x, y, Math.min(2.2, 0.53 + scale * 0.004), 0, 2 * Math.PI);
      ctx.fill();
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now - last < (storm ? 15 : 31)) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      panX += (aimX - panX) * dt * 4;
      panY += (aimY - panY) * dt * 4;
      ctx.clearRect(0, 0, width, height);
      if (storm) {
        const wind = storm.wind + 0.44 * Math.sin(time * 1.35);
        for (const p of particles) drop(p, dt, wind);
        for (let i = ripples.length - 1; i >= 0; i--) splash(ripples[i], dt, i);
      } else {
        for (const p of particles) dust(p, dt);
      }
    }

    function point(event) {
      if (event.pointerType === 'touch') return;
      aimX = (event.clientX / window.innerWidth - 0.5) * 0.16;
      aimY = (event.clientY / window.innerHeight - 0.5) * 0.09;
    }

    function play() {
      cancelAnimationFrame(frame);
      if (document.hidden || !width || !height) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return;
      resize();
      play();
    });
    observer.observe(canvas);
    window.addEventListener('pointermove', point, { passive: true });
    document.addEventListener('visibilitychange', play);
    resize();
    play();
    active = {
      canvas, name,
      stop() {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener('pointermove', point);
        document.removeEventListener('visibilitychange', play);
        ctx.clearRect(0, 0, width, height);
      }
    };
  };
})();
