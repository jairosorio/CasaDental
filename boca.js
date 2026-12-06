/* Boca de Alejandra: mueve los labios y la barbilla sobre las fotos avatar/*.webp (660x880)
   mientras habla, al ritmo de las vocales. Mismo método que la boca de LINA y de Peter (MARE). */
(() => {
  'use strict';
  /* Boca en cada foto, en píxeles: comisuras (x1,y1) y (x2,y2), yc línea de los labios en el centro
     (en las fotos con dientes, el borde de abajo de los dientes de arriba), yb borde de la barbilla,
     aj medio ancho de la mandíbula, cuello zona bajo la barbilla que se estira, dientes si hay que
     dibujarlos (las fotos con la boca cerrada). */
  const POSES = {
    saludo:    { x1: 285, y1: 275, x2: 370, y2: 263, yc: 287, yb: 342, aj: 50, cuello: 16, dientes: false, max: 10 },
    hablando:  { x1: 295, y1: 278, x2: 372, y2: 263, yc: 283, yb: 342, aj: 48, cuello: 16, dientes: false, max: 10 },
    escucha:   { x1: 290, y1: 277, x2: 370, y2: 255, yc: 272, yb: 316, aj: 46, cuello: 2, dientes: true },
    pensando:  { x1: 293, y1: 280, x2: 373, y2: 258, yc: 275, yb: 318, aj: 44, cuello: 2, dientes: true },
    gracias:   { x1: 292, y1: 277, x2: 378, y2: 255, yc: 286, yb: 337, aj: 50, cuello: 16, dientes: false, max: 10 },
    aclara:    { x1: 281, y1: 289, x2: 355, y2: 280, yc: 294, yb: 350, aj: 46, cuello: 16, dientes: false, max: 10 },
    despedida: { x1: 312, y1: 268, x2: 390, y2: 245, yc: 277, yb: 327, aj: 48, cuello: 16, dientes: false, max: 10 },
    reposo:    { x1: 278, y1: 266, x2: 358, y2: 258, yc: 269, yb: 323, aj: 48, cuello: 16, dientes: true }
  };
  const MAX = 13, BASE = 660;
  const VOCAL = { a: 1, 'á': 1, o: 0.85, 'ó': 0.85, e: 0.75, 'é': 0.75, i: 0.45, 'í': 0.45, u: 0.4, 'ú': 0.4, 'ü': 0.4, y: 0.4 };

  function plan(texto, rate) {
    const s = String(texto || '').toLowerCase(), r = rate > 0 ? rate : 1;
    const cuadros = [{ t: 0, v: 0 }], marcas = new Array(s.length + 1);
    let t = 0;
    const poner = (v, ms) => { cuadros.push({ t: t + ms * 0.45 / r, v }); t += ms / r; };
    for (let i = 0; i < s.length; i++) {
      marcas[i] = t;
      const c = s[i];
      if (c in VOCAL) poner(VOCAL[c], 95);
      else if ('mbp'.includes(c)) poner(0, 70);
      else if (c === 'f' || c === 'v') poner(0.15, 65);
      else if (/[0-9]/.test(c)) { poner(0.6, 110); poner(0.2, 80); }
      else if (/[a-zñç]/.test(c)) poner(0.3, 55);
      else if (/[.!?¡¿…\n]/.test(c)) poner(0, 380);
      else if (/[,;:]/.test(c)) poner(0, 220);
      else if (/\s/.test(c)) poner(0.12, 30);
    }
    marcas[s.length] = t;
    cuadros.push({ t: t + 80, v: 0 });
    return { cuadros, marcas, duracion: t + 80 };
  }
  function apertura(cs, t) {
    if (t <= cs[0].t) return cs[0].v;
    let lo = 0, hi = cs.length - 1;
    if (t >= cs[hi].t) return cs[hi].v;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cs[m].t <= t) lo = m; else hi = m; }
    const a = cs[lo], b = cs[hi];
    return a.v + (b.v - a.v) * ((t - a.t) / ((b.t - a.t) || 1));
  }

  /* Dientes: los de arriba asoman bajo el labio de arriba y, si abre bastante, se ven un poco los de abajo.
     Se dibujan solo dentro de la boca abierta (el recorte ya está puesto por la forma de lente). */
  function dientes(c, cols, paso, corte, labio, izq, xm, a, k) {
    c.save();
    c.clip();
    const ancho = u => Math.max(0, 1 - Math.pow(Math.abs(u) / 0.82, 4));
    const arriba = i => Math.min(labio[i] * 0.72, 7.5 * k) * ancho((izq + i * paso - xm) / a);
    const abajo = i => labio[i] > 4 * k ? Math.min((labio[i] - 4 * k) * 0.4, 3 * k) * ancho((izq + i * paso - xm) / (a * 0.85)) : 0;
    const banda = (alto, deArriba, c1, c2) => {
      let y0 = Infinity, y1 = -Infinity;
      c.beginPath();
      for (let i = 0; i <= cols; i++) {
        const y = deArriba ? corte[i] - 1 : corte[i] + labio[i] + 1;
        c.lineTo(i * paso, y); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      for (let i = cols; i >= 0; i--) {
        const y = deArriba ? corte[i] + alto(i) : corte[i] + labio[i] - alto(i);
        c.lineTo(i * paso, y); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      c.closePath();
      const g = c.createLinearGradient(0, deArriba ? y0 : y1, 0, deArriba ? y1 : y0);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      c.fillStyle = g; c.fill();
    };
    banda(arriba, true, '#ece5da', '#cdc1b1');
    banda(abajo, false, '#e2d8cb', '#bfb2a3');
    /* rayitas suaves entre diente y diente, y sombra hacia las comisuras */
    c.strokeStyle = 'rgba(120,95,80,.28)'; c.lineWidth = Math.max(0.6, 0.5 * k);
    const xm0 = xm - izq;
    [-0.62, -0.42, -0.21, 0, 0.21, 0.42, 0.62].forEach(f => {
      const x = xm0 + f * a, i = Math.max(0, Math.min(cols, Math.round(x / paso))), h = arriba(i);
      if (h < 1) return;
      c.beginPath(); c.moveTo(x, corte[i]); c.lineTo(x, corte[i] + h * (f === 0 ? 0.95 : 0.85)); c.stroke();
    });
    const s = c.createLinearGradient(xm0 - a, 0, xm0 + a, 0);
    s.addColorStop(0, 'rgba(40,10,10,.55)'); s.addColorStop(0.3, 'rgba(40,10,10,0)');
    s.addColorStop(0.7, 'rgba(40,10,10,0)'); s.addColorStop(1, 'rgba(40,10,10,.55)');
    c.fillStyle = s; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  }

  window.crearBoca = (canvas, imagenVisible) => {
    const quieta = { hablar() {}, simular() {}, parar() {}, mostrar() {} };
    const ctx = canvas && canvas.getContext && canvas.getContext('2d');
    if (!ctx) return quieta;
    const tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
    let pl = null, inicio = 0, desfase = 0, abre = 0, raf = 0, sucio = false, activo = null, arranque = 0, fin = 0, seguir = () => false;
    const limpiar = () => { if (sucio) { ctx.clearRect(0, 0, canvas.width, canvas.height); sucio = false; } };
    const dibujar = v => {
      limpiar();
      const img = imagenVisible(), m = img && /avatar\/([a-z]+)\.webp/.exec(img.currentSrc || img.src || ''), P = m && POSES[m[1]];
      if (!P || !img.complete || !img.naturalWidth || v < 0.02) return;
      const k = img.naturalWidth / BASE;
      const x1 = P.x1 * k, x2 = P.x2 * k, a = (x2 - x1) / 2, xm = (x1 + x2) / 2;
      const aj = Math.max(P.aj * k, a + 2 * k), izq = Math.floor(xm - aj), w = Math.ceil(2 * aj);
      const tt = (P.y2 - P.y1) / 2 * k, q = ((P.y1 + P.y2) / 2 - P.yc) * k, yc = P.yc * k;
      const linea = u => yc + tt * u + q * u * u;
      const yb = P.yb * k, cuello = P.cuello * k;
      const arriba = Math.floor(Math.min(P.y1, P.y2, P.yc) * k - 3 * k), abajo = Math.ceil(yb + cuello), H = abajo - arriba;
      const d = Math.min((P.max || MAX) * k, (yb - yc) * 0.4) * v;
      if (tmp.width !== w || tmp.height !== H) { tmp.width = w; tmp.height = H; } else tctx.clearRect(0, 0, w, H);
      tctx.drawImage(img, izq, arriba, w, H, 0, 0, w, H);
      const paso = Math.max(1, Math.round(k * 1.5)), cols = Math.ceil(w / paso), corte = [], labio = [], barbilla = [];
      for (let i = 0; i <= cols; i++) {
        const x = izq + i * paso, u = (x - xm) / a, um = Math.min(1, Math.abs(u) / 0.95), uj = Math.min(1, Math.abs(x - xm) / aj);
        corte[i] = linea(Math.max(-1, Math.min(1, u))) - arriba;
        labio[i] = d * Math.pow(1 - um * um, 1.2);
        barbilla[i] = d * 0.8 * Math.pow(1 - uj * uj, 1.5);
      }
      /* dentro de la boca */
      const g = tctx.createLinearGradient(0, yc - arriba, 0, yc - arriba + d + 1);
      g.addColorStop(0, '#250809'); g.addColorStop(0.6, '#3d1013'); g.addColorStop(1, '#6a2426');
      tctx.fillStyle = g;
      const borde = i => Math.min(0.5, labio[i]);
      tctx.beginPath(); tctx.moveTo(0, corte[0] - borde(0));
      for (let i = 1; i <= cols; i++) tctx.lineTo(i * paso, corte[i] - borde(i));
      for (let i = cols; i >= 0; i--) tctx.lineTo(i * paso, corte[i] + labio[i] + borde(i));
      tctx.closePath(); tctx.fill();
      if (P.dientes) dientes(tctx, cols, paso, corte, labio, izq, xm, a, k); else tctx.beginPath();
      /* labio de abajo y barbilla bajan; debajo de la barbilla se estira hasta el cuello */
      const B = yb - arriba;
      for (let i = 0; i < cols; i++) {
        const cw = Math.min(paso, w - i * paso), sx = izq + i * paso, dx = i * paso;
        const c = (corte[i] + corte[i + 1]) / 2, dl = (labio[i] + labio[i + 1]) / 2, db = (barbilla[i] + barbilla[i + 1]) / 2;
        if (dl < 0.05 && db < 0.05) continue;
        const top = c + dl;
        if (B - c > 1) tctx.drawImage(img, sx, arriba + c, cw, B - c, dx, top, cw, Math.max(1, B + db - top));
        if (H - B > 1) tctx.drawImage(img, sx, arriba + B, cw, H - B, dx, B + db, cw, Math.max(1, H - B - db));
      }
      if (canvas.width !== img.naturalWidth) { canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; }
      ctx.drawImage(tmp, izq, arriba);
      sucio = true;
    };
    const silabas = t => 0.15 + 0.7 * Math.pow(Math.abs(Math.sin(t / 135)), 1.5) * (0.7 + 0.3 * Math.sin(t / 470));
    const cuadro = ahora => {
      raf = 0;
      let objetivo = 0;
      if (pl && inicio) {
        const t = ahora - inicio + desfase;
        objetivo = t < pl.duracion ? apertura(pl.cuadros, t) : seguir() ? silabas(t) : 0;
      }
      abre += (objetivo - abre) * (objetivo > abre ? 0.6 : 0.4);
      dibujar(abre);
      if (pl || abre > 0.02) raf = requestAnimationFrame(cuadro);
      else { abre = 0; limpiar(); }
    };
    const correr = () => { if (!raf) raf = requestAnimationFrame(cuadro); };
    const empezar = () => { clearTimeout(arranque); if (!inicio) { inicio = performance.now(); desfase = 0; } correr(); };
    const parar = () => { clearTimeout(arranque); clearTimeout(fin); pl = null; activo = null; inicio = 0; seguir = () => false; correr(); };
    const hablar = u => {
      parar();
      if (!u) return;
      activo = u;
      pl = plan(u.text, u.rate);
      seguir = () => activo === u && speechSynthesis.speaking;
      const mio = f => e => { if (activo === u) f(e); };
      u.addEventListener('start', mio(empezar));
      u.addEventListener('boundary', mio(e => {
        empezar();
        const t = pl.marcas[Math.min(e.charIndex || 0, pl.marcas.length - 1)];
        if (t != null) desfase = t - (performance.now() - inicio);
      }));
      u.addEventListener('end', mio(parar));
      u.addEventListener('error', mio(parar));
      arranque = setTimeout(() => { if (activo === u) empezar(); }, 700);
    };
    const simular = (texto, ms) => {
      parar();
      const p = plan(texto), f = ms && p.duracion > ms ? ms / p.duracion : 1;
      pl = { cuadros: p.cuadros.map(c => ({ t: c.t * f, v: c.v })), marcas: p.marcas, duracion: p.duracion * f };
      empezar();
      fin = setTimeout(parar, pl.duracion + 50);
    };
    return { hablar, simular, parar, mostrar: v => dibujar(v) };
  };
})();
