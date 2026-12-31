/* athari.dev — the ventures answer the visitor. Lucid plays its own scenes; each other card draws what its
   product does around the pointer. Without a pointer a slow hand moves for the visitor. Native canvas, no
   dependencies; the only requests are Lucid's own silent clips, asked for as its card comes near. */
(() => {
  'use strict';
  const section = document.querySelector('.ventures');
  if (!section) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = document.documentElement.dir === 'rtl';
  const toggle = section.querySelector('.living-toggle');
  let paused = false;
  const quiet = () => paused || reduced.matches || document.hidden;
  const watch = (el, margin, fn) => {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(list => fn(list[list.length - 1].isIntersecting), { rootMargin: margin }).observe(el);
  };

  const mix = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---------- Project Lucid ----------
  // Four scenes of the game. Each plays through and the next dissolves in; a hand moving across chooses instead.
  const lucid = section.querySelector('.venture.lucid');
  let syncFilm = () => {};
  if (lucid) {
    const stage = lucid.querySelector('.venture-stage'), film = lucid.querySelector('.film'), marks = [...lucid.querySelectorAll('.chapters span')];
    const shots = [...film.querySelectorAll('img')].map(still => ({ still, video: null }));
    const size = stage.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 1000 ? '-hd.mp4' : '.mp4';
    const version = (shots[0].still.getAttribute('src').match(/\?.*$/) || [''])[0];
    let at = 0, near = false, seen = false, held = false, meter = 0, wait = 0, aimed = 0;
    const load = i => {
      const shot = shots[i];
      if (shot.video) return shot.video;
      const video = shot.video = document.createElement('video');
      video.className = 'shot'; video.muted = true; video.playsInline = true; video.preload = 'auto'; video.tabIndex = -1;
      video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
      video.style.cssText = shot.still.style.cssText;
      video.src = shot.still.dataset.clip + size + version;
      // The next scene is asked for only once this one runs, so it is there when its turn comes.
      video.addEventListener('playing', () => { video.classList.add('ready'); if (i === at) load((i + 1) % shots.length); });
      video.addEventListener('ended', () => { if (i !== at) return; if (held) { video.currentTime = 0; syncFilm(); } else show((i + 1) % shots.length); });
      shot.still.after(video);
      return video;
    };
    const measure = () => {
      meter = 0;
      const video = shots[at].video;
      marks[at].style.setProperty('--p', reduced.matches ? 1 : video && video.duration ? (video.currentTime / video.duration).toFixed(4) : 0);
      if (video && !video.paused) meter = requestAnimationFrame(measure);
    };
    syncFilm = () => {
      if (near && !reduced.matches) load(at);
      shots.forEach(({ still, video }, i) => {
        still.classList.toggle('on', i === at);
        marks[i].classList.toggle('on', i === at);
        if (i !== at) marks[i].style.setProperty('--p', 0);
        if (!video) return;
        video.classList.toggle('on', i === at);
        if (i !== at) setTimeout(() => { if (i !== at) video.pause(); }, 700); // it keeps moving while it dissolves
        else if (seen && !quiet()) { const p = video.play(); if (p) p.then(() => { if (!meter) measure(); }, () => {}); }
        else video.pause();
      });
      if (!meter) measure();
    };
    const show = i => {
      if (i === at) return;
      at = i;
      if (near && !reduced.matches) load(at).currentTime = 0;
      syncFilm();
    };
    lucid.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const b = stage.getBoundingClientRect(), x = clamp((e.clientX - b.left) / b.width, 0, .999), y = clamp((e.clientY - b.top) / b.height, 0, 1);
      const i = Math.floor((rtl ? .999 - x : x) * shots.length);
      if (!held || i !== aimed) { held = true; aimed = i; clearTimeout(wait); wait = setTimeout(() => show(i), 130); }
      if (quiet()) return;
      film.style.setProperty('--fx', ((.5 - x) * 14).toFixed(1) + 'px');
      film.style.setProperty('--fy', ((.5 - y) * 7).toFixed(1) + 'px');
    }, { passive: true });
    lucid.addEventListener('pointerleave', () => { held = false; clearTimeout(wait); });
    watch(stage, '500px', v => { near = v; syncFilm(); });
    watch(stage, '-10%', v => { seen = v; syncFilm(); });
  }

  // ---------- the scenes ----------
  const tau = Math.PI * 2;
  const noise = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const line = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const card = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };

  const scenes = {
    // Jobs near you: whatever stands within reach of the visitor wakes up.
    sabab(W, H) {
      const pins = [[.07, .5], [.17, .33], [.12, .74], [.2, .9], [.05, .93], [.93, .47], [.81, .3], [.89, .7], [.8, .9], [.96, .9], [.6, .14], [.76, .12], [.45, .17]]
        .map(([x, y]) => ({ x: (rtl ? 1 - x : x) * W, y: y * H, k: 0 }));
      return (c, x, y) => {
        const reach = W * .3;
        for (let i = 1; i <= 3; i++) {
          c.strokeStyle = `rgba(0,183,142,${.34 - i * .08})`; c.lineWidth = 1;
          c.beginPath(); c.arc(x, y, reach * i / 3, 0, tau); c.stroke();
        }
        for (const p of pins) {
          p.k = mix(p.k, Math.hypot(p.x - x, p.y - y) < reach ? 1 : 0, .16);
          if (p.k > .02) { c.strokeStyle = `rgba(0,200,155,${p.k * .55})`; line(c, x, y, p.x, p.y); }
          const r = 3 + p.k * 5, top = p.y - r * 1.9;
          c.fillStyle = p.k > .4 ? '#00c79a' : '#54605b';
          c.beginPath(); c.arc(p.x, top, r, Math.PI * .85, Math.PI * .15); c.lineTo(p.x, p.y); c.closePath(); c.fill();
          c.fillStyle = '#121315'; c.beginPath(); c.arc(p.x, top, r * .36, 0, tau); c.fill();
        }
        c.fillStyle = '#eafff8'; c.beginPath(); c.arc(x, y, 3.5, 0, tau); c.fill();
      };
    },
    // Search and selection: the weave turns, and the threads nearest the visitor are the ones picked out.
    ajobs(W, H) {
      return (c, x, y, time) => {
        const N = 46, S = 30, yaw = time * .00016 + (x / W - .5) * 1.5, tilt = .95 + (y / H - .5) * .7;
        const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), R = W * .36;
        for (let i = 0; i < N; i++) {
          const u = i / N * tau, pts = [];
          let near = 1e9;
          for (let j = 0; j <= S; j++) {
            const v = j / S * tau, q = 1 + .36 * Math.cos(v), a = q * Math.cos(u + v * .12), b = q * Math.sin(u + v * .12), z = .36 * Math.sin(v);
            const px = a * cy + z * sy, pz = z * cy - a * sy, py = b * ct - pz * st, k = 4 / (4 + b * st + pz * ct);
            const X = W / 2 + px * R * k, Y = H * .56 + py * R * k;
            pts.push(X, Y); near = Math.min(near, Math.hypot(X - x, Y - y));
          }
          const lit = clamp(1 - near / (W * .13), 0, 1);
          c.strokeStyle = lit > .02 ? `rgba(190,224,255,${.2 + lit * .75})` : 'rgba(120,165,205,.2)';
          c.lineWidth = .7 + lit * .8;
          c.beginPath(); c.moveTo(pts[0], pts[1]);
          for (let j = 2; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]);
          c.stroke();
        }
      };
    },
    // Athar means a trace: the plan stays lit where the visitor has walked, then settles.
    athar(W, H) {
      const G = 19, cols = Math.ceil(W / G) + 1, rows = Math.ceil(H / G) + 1, heat = new Float32Array(cols * rows), path = [];
      return (c, x, y) => {
        path.push([x, y]); if (path.length > 46) path.shift();
        c.lineWidth = 1;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const n = j * cols + i, gx = i * G, gy = j * G, d = Math.hypot(gx - x, gy - y);
          heat[n] = Math.max(heat[n] * .972, clamp(1 - d / 62, 0, 1));
          const h = heat[n], rest = Math.abs(gx + G / 2 - W / 2) < 112 && gy > H * .2 ? 0 : .05; // unlit, the grid stops at the phone
          if (h + rest < .012) continue;
          c.strokeStyle = `rgba(${Math.round(mix(207, 222, h))},${Math.round(mix(201, 168, h))},${Math.round(mix(184, 116, h))},${rest + h * .5})`;
          c.beginPath(); c.moveTo(gx + G, gy); c.lineTo(gx, gy); c.lineTo(gx, gy + G); c.stroke();
        }
        for (let i = 1; i < path.length; i++) {
          c.strokeStyle = `rgba(240,214,170,${Math.pow(i / path.length, 2) * .95})`; c.lineWidth = .8 + i / path.length * 1.6;
          line(c, path[i - 1][0], path[i - 1][1], path[i][0], path[i][1]);
        }
        c.fillStyle = '#f6e7c8'; c.beginPath(); c.arc(x, y, 2.6, 0, tau); c.fill();
      };
    },
    // Wherever the visitor stands, the line finds the Kaaba.
    qibla(W, H) {
      const kx = W * .88, ky = H * .84; // the map is north-up in both languages, so this never mirrors
      return (c, x, y, time) => {
        const dx = kx - x, dy = ky - y, far = Math.hypot(dx, dy) || 1, ux = dx / far, uy = dy / far, end = Math.max(0, far - 24);
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(8,10,10,.55)'; c.lineWidth = 6; line(c, x, y, x + ux * end, y + uy * end);
        c.strokeStyle = '#37c79a'; c.lineWidth = 2.6; line(c, x, y, x + ux * end, y + uy * end);
        c.fillStyle = '#7ff0cb';
        for (let s = 26 + (time * .03) % 40; s < end - 4; s += 40) {
          const px = x + ux * s, py = y + uy * s;
          c.beginPath(); c.moveTo(px + ux * 6, py + uy * 6); c.lineTo(px - uy * 4.5 - ux * 3, py + ux * 4.5 - uy * 3); c.lineTo(px + uy * 4.5 - ux * 3, py - ux * 4.5 - uy * 3); c.fill();
        }
        // The Kaaba, plainly: the black cloth and its gold band.
        c.fillStyle = '#e4c38b2e'; c.beginPath(); c.arc(kx, ky, 23 + Math.sin(time * .002) * 1.5, 0, tau); c.fill();
        c.fillStyle = '#08090a'; card(c, kx - 11, ky - 12, 22, 24, 2); c.fill();
        c.strokeStyle = '#ffffff2e'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#e4c38b'; c.fillRect(kx - 11, ky - 6, 22, 3.2);
        const ring = (time * .0006) % 1;
        c.strokeStyle = `rgba(150,185,255,${.7 * (1 - ring)})`; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, 8 + ring * 20, 0, tau); c.stroke();
        c.fillStyle = '#17181a'; c.beginPath(); c.arc(x, y, 9, 0, tau); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 5, 0, tau); c.fill();
      };
    },
    // Ideas keep their threads: notes drift, make room for the visitor, and find their place again.
    brainstorm(W, H) {
      const rnd = noise(11), ink = ['#eee7d9', '#e3b99f', '#d5dccb', '#eee7d9', '#e3b99f', '#d5dccb'];
      const notes = [[.13, .42], [.17, .8], [.87, .36], [.85, .76], [.62, .13]].map(([x, y], i) => {
        const hx = (rtl ? 1 - x : x) * W, hy = y * H;
        return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, a: (rnd() - .5) * .22, c: ink[i], l: [.55 + rnd() * .3, .4 + rnd() * .3, .3 + rnd() * .3] };
      });
      const threads = [[0, 1], [0, 4], [4, 2], [2, 3], [1, 3]];
      return (c, x, y, time) => {
        notes.forEach((n, i) => {
          const dx = n.x - x, dy = n.y - y, d = Math.hypot(dx, dy) || 1, push = Math.max(0, 1 - d / 84) * 3.4;
          n.vx = (n.vx + (n.hx + Math.sin(time * .0007 + i * 2) * 5 - n.x) * .022 + dx / d * push) * .86;
          n.vy = (n.vy + (n.hy + Math.cos(time * .0009 + i) * 5 - n.y) * .022 + dy / d * push) * .86;
          n.x += n.vx; n.y += n.vy;
        });
        c.lineWidth = 1.3;
        const curve = (a, b, tone) => { c.strokeStyle = tone; c.beginPath(); c.moveTo(a.x, a.y); const m = (a.y + b.y) / 2; c.bezierCurveTo(a.x, m, b.x, m, b.x, b.y); c.stroke(); };
        threads.forEach(([a, b]) => curve(notes[a], notes[b], 'rgba(201,149,120,.55)'));
        const close = notes.reduce((a, b) => Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b);
        curve({ x, y }, close, 'rgba(240,190,160,.95)');
        for (const n of notes) {
          c.save(); c.translate(n.x, n.y); c.rotate(n.a + n.vx * .03);
          c.shadowColor = '#0009'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = n.c; card(c, -25, -21, 50, 42, 5); c.fill();
          c.shadowColor = 'transparent'; c.strokeStyle = '#2a211c80'; c.lineWidth = 1.6; c.lineCap = 'round';
          n.l.forEach((w, i) => rtl ? line(c, 17, -9 + i * 9, 17 - 34 * w, -9 + i * 9) : line(c, -17, -9 + i * 9, -17 + 34 * w, -9 + i * 9));
          c.restore();
        }
        c.fillStyle = '#c99578'; c.beginPath(); c.arc(x, y, 4, 0, tau); c.fill();
      };
    },
    // The open seat: a drafting table, measuring from the visitor's hand.
    yours(W, H) {
      return (c, x, y) => {
        c.strokeStyle = 'rgba(200,178,138,.42)'; c.lineWidth = 1; c.setLineDash([4, 5]);
        line(c, 0, y, W, y); line(c, x, 0, x, H); c.setLineDash([]);
        c.strokeStyle = 'rgba(200,178,138,.75)';
        for (let i = 0; i < W; i += 14) line(c, i, H, i, H - (i % 70 ? 4 : 8));
        for (let i = 0; i < H; i += 14) line(c, rtl ? W : 0, i, rtl ? W - (i % 70 ? 4 : 8) : i % 70 ? 4 : 8, i);
        c.beginPath(); c.arc(x, y, 9, 0, tau); c.stroke();
        c.fillStyle = '#e6d6b4'; c.font = '10px ui-monospace,Menlo,monospace'; c.textAlign = x > W * .7 ? 'right' : 'left';
        c.fillText(`${Math.round(x)} × ${Math.round(y)}`, x + (x > W * .7 ? -14 : 14), y < 90 ? y + 22 : y - 10);
      };
    }
  };

  // ---------- one loop for all of them ----------
  const OVER = new Set(['qibla', 'brainstorm', 'athar', 'yours']);
  const cards = [];
  section.querySelectorAll('.venture').forEach((el, i) => {
    const mark = el.querySelector('.venture-mark'), stage = el.querySelector('.venture-stage'), device = el.querySelector('.venture-device');
    const name = el.classList.contains('yp') ? 'yours' : mark && [...mark.classList].map(k => k.replace('venture-mark-', '')).find(k => scenes[k]);
    if (!name || !stage || !device) return;
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = OVER.has(name) ? 'living over' : 'living';
    stage.append(canvas);
    if (name === 'sabab') {
      const deck = document.createElement('span'), top = device.querySelector('img').cloneNode();
      deck.className = 'deck'; deck.append(top); device.append(deck);
    }
    const me = { el, stage, device, canvas, ctx, name, i, W: 0, H: 0, x: .5, y: .5, tx: .5, ty: .5, on: 0, hover: false, visible: false, time: 4000 + i * 2100, draw: null };
    const aim = e => { const b = stage.getBoundingClientRect(); me.tx = clamp((e.clientX - b.left) / b.width, 0, 1); me.ty = clamp((e.clientY - b.top) / b.height, 0, 1); };
    el.addEventListener('pointerenter', e => { me.hover = true; aim(e); wake(); if (name === 'yours' && !reduced.matches) redraw(el); });
    el.addEventListener('pointermove', e => { aim(e); wake(); }, { passive: true });
    for (const type of ['pointerleave', 'pointercancel']) el.addEventListener(type, () => { me.hover = false; wake(); });
    const fit = () => {
      const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!w || !h || (w === me.W && h === me.H)) return;
      me.W = w; me.H = h; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      me.draw = scenes[name](w, h); paint(me);
    };
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage); else window.addEventListener('resize', fit, { passive: true });
    watch(stage, '0px', v => { me.visible = v; wake(); });
    cards.push(me);
    fit();
  });
  if (cards.length) section.classList.add('is-living');

  // The sketch on the open seat is drawn again for whoever comes to look.
  function redraw(el) {
    el.querySelectorAll('.ink path[pathLength]').forEach((p, i) => {
      if (p.animate) p.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], { duration: 900, delay: i * 55, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'backwards' });
    });
  }

  function paint(me) {
    if (!me.draw) return;
    const { ctx, W, H, device } = me;
    ctx.clearRect(0, 0, W, H);
    ctx.save(); me.draw(ctx, me.x * W, me.y * H, me.time); ctx.restore();
    if (reduced.matches) return;
    const lean = .3 + me.on * .7, s = device.style;
    s.setProperty('--on', me.on.toFixed(3));
    s.setProperty('--ry', ((me.x - .5) * 17 * lean).toFixed(2) + 'deg');
    s.setProperty('--rx', ((.5 - me.y) * 9 * lean).toFixed(2) + 'deg');
    if (me.name === 'sabab') { const k = (me.x - .5) * 2; s.setProperty('--sx', (k * 34 * lean).toFixed(1) + 'px'); s.setProperty('--sr', (k * 9 * lean).toFixed(2) + 'deg'); }
    else if (me.name !== 'qibla') s.setProperty('--pan', (clamp((me.y - .25) / .6, 0, 1) * me.on * 100).toFixed(1) + '%');
  }

  let frame = 0, last = 0;
  function tick(now) {
    frame = 0;
    const gap = now - last;
    if (gap >= 15) {
      last = now;
      const dt = Math.min(gap, 50), k = 1 - Math.pow(.88, dt / 16.7);
      for (const me of cards) {
        if (!me.visible) continue;
        const idle = !me.hover;
        if (idle && quiet() && me.on < .004) continue;
        // Nobody here: a slow hand wanders at half the frame rate.
        me.odd = !me.odd;
        if (idle && me.on < .004 && me.odd && dt < 25) { me.time += dt; continue; }
        me.time += dt;
        if (idle && !quiet()) { const wide = me.name === 'qibla' ? .2 : .4;
          me.tx = (me.name === 'qibla' ? .42 : .5) + wide * Math.cos(me.time * .00042 + me.i * 1.7); me.ty = (me.name === 'qibla' ? .56 : .5) + wide * (me.name === 'qibla' ? .6 : .85) * Math.sin(me.time * .00067 + me.i); }
        me.x = mix(me.x, me.tx, reduced.matches ? 1 : idle ? k * .35 : k);
        me.y = mix(me.y, me.ty, reduced.matches ? 1 : idle ? k * .35 : k);
        me.on = reduced.matches ? (idle ? 0 : 1) : mix(me.on, idle ? 0 : 1, k * .7);
        paint(me);
      }
    }
    if (!document.hidden && cards.some(me => me.visible && (me.hover || me.on >= .004 || !quiet()))) frame = requestAnimationFrame(tick);
  }
  function wake() { if (!frame && !document.hidden) { last = performance.now() - 16; frame = requestAnimationFrame(tick); } }

  // ---------- the visitor decides ----------
  const settle = () => { if (toggle) toggle.hidden = reduced.matches; syncFilm(); wake(); };
  if (toggle) toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? toggle.dataset.play : toggle.dataset.pause);
    settle();
  });
  document.addEventListener('visibilitychange', settle);
  reduced.addEventListener('change', settle);
  settle();
})();
