/* Đầu trang: trái táo treo như quả dọi trên chồng bản vẽ. Dây dọi xuyên qua cùng một cọc trên mọi lớp.
   Chồng giấy chiếu trục đo, tính lại mỗi khung hình nên xoay theo con trỏ và tách lớp được. */
(function () {
  const { S, T } = TK.svgUtil;
  const W = 340, H = 240, CX = 236, BASE = 505, SPAN = 252;
  const ROUTE = 'M-170 72C-110 72 -70 30 0 0S90 -72 170 -62';
  const LAYERS = [
    { name: 'Khảo sát', tabs: ['ggmap', 'dlbd'] },
    { name: 'Tuyến, cọc', tabs: ['tuyen', 'coc', 'nutgiao', 'atgt'] },
    { name: 'San nền, thoát nước', tabs: ['sannen', 'thoatnuoc'] },
    { name: 'Trắc dọc, mặt cắt', tabs: ['tracdoc', 'matcat', 'kluong'] },
    { name: 'Hồ sơ, 3D', tabs: ['matbang', 'inan'] }
  ];

  function paper(p, fill, stroke) {
    S('rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: 8, fill, stroke, 'stroke-width': 1.2, class: 'pp' }, p);
  }
  const clipIn = (p, i) => { const c = S('clipPath', { id: 'hl' + i }, p); S('rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: 8 }, c); return S('g', { 'clip-path': `url(#hl${i})` }, p); };
  const road = (p, w, c, more) => S('path', Object.assign({ d: ROUTE, fill: 'none', stroke: c, 'stroke-width': w }, more || {}), p);

  const DRAW = [
    p => { // địa hình
      paper(p, '#1B232C', '#46525F'); const g = clipIn(p, 0), m = S('g', { transform: 'translate(-170,-120)' }, g);
      const fn = (x, y) => TK.svgUtil.H(x * 2.3 + 60, y * 2);
      for (let lv = 6; lv <= 32; lv += 1.5) { const big = Math.round(lv / 1.5) % 4 === 0; S('path', { d: TK.svgUtil.contourD(fn, 340, 240, 10, lv), fill: 'none', stroke: big ? '#E0A860' : '#8A6B42', 'stroke-width': big ? 1.8 : 1 }, m); }
      for (let i = 0; i < 46; i++) S('circle', { cx: (i * 73) % 330 + 5, cy: (i * 47) % 230 + 5, r: 1.7, fill: '#F2D04B' }, m);
    },
    p => { // tuyến, cọc
      paper(p, '#1B232C', '#46525F'); const g = clipIn(p, 1);
      road(g, 34, '#2C3742'); road(g, 30, '#212B35');
      const r = road(g, 2.6, '#FF5A52'), len = 385;
      let d = ''; const n = 17;
      for (let i = 0; i <= n; i++) {
        const s = Math.min(len, r.getTotalLength()) * i / n, a = r.getPointAtLength(s), b = r.getPointAtLength(s + 1), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, w = i % 4 ? 24 : 34;
        d += `M${(a.x + nx * w).toFixed(1)} ${(a.y + ny * w).toFixed(1)}L${(a.x - nx * w).toFixed(1)} ${(a.y - ny * w).toFixed(1)}`;
      }
      S('path', { d, stroke: '#E6EBF0', 'stroke-width': 1.1, opacity: .85 }, g);
      S('path', { d: 'M-170 72H-60L60 -66H170', stroke: '#5B9BFF', 'stroke-width': 1, 'stroke-dasharray': '6 4', fill: 'none' }, g);
      S('path', { d: 'M60 120C62 60 60 20 66 -34', stroke: '#C4A3FF', 'stroke-width': 9, opacity: .45, fill: 'none' }, g);
    },
    p => { // san nền, thoát nước
      paper(p, '#1B232C', '#46525F'); const g = clipIn(p, 2);
      road(g, 1.4, '#6B3A3A');
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const v = i - j * 1.4; S('rect', { x: -10 + i * 28, y: 22 + j * 24, width: 27, height: 23, fill: v > 1 ? '#E0573F' : '#4C8DF0', opacity: (.25 + Math.abs(v - 1) * .13).toFixed(2) }, g); }
      S('path', { d: ROUTE, transform: 'translate(-14,-26)', fill: 'none', stroke: '#3FC8E8', 'stroke-width': 4.5, class: 'h-flow' }, g);
      S('path', { d: 'M-120 -110L-96 26M10 -120L-14 -26M100 -120L86 -82', stroke: '#3FC8E8', 'stroke-width': 2.6, fill: 'none' }, g);
      [[-96, 26], [-55, 0], [-14, -26], [36, -58], [86, -84]].forEach(c => S('rect', { x: c[0] - 6, y: c[1] - 6, width: 12, height: 12, fill: '#0E1726', stroke: '#C9F3FF', 'stroke-width': 1.8 }, g));
    },
    p => { // trắc dọc, mặt cắt
      paper(p, '#1B232C', '#46525F'); const g = clipIn(p, 3);
      let d = ''; for (let i = 0; i <= 12; i++) d += `M${-156 + i * 26} 30V84`; d += 'M-156 48H156M-156 66H156M-156 30H156M-156 84H156';
      S('path', { d, stroke: '#3E8E4C', 'stroke-width': 1, fill: 'none' }, g);
      S('path', { d: 'M-156 0L-120 -14L-84 -2L-44 14L0 6L44 -20L88 -8L124 8L156 -4', stroke: '#62D26F', 'stroke-width': 2, fill: 'none' }, g);
      S('path', { d: 'M-156 6L-60 -10Q-30 -14 0 0T70 -6L156 4', stroke: '#FF5A52', 'stroke-width': 2.8, fill: 'none' }, g);
      [-118, -20, 78].forEach(x => { S('path', { d: `M${x - 34} -62L${x + 40} -58`, stroke: '#62D26F', 'stroke-width': 1.6 }, g); S('path', { d: `M${x - 30} -62L${x - 14} -82H${x + 20}L${x + 38} -58`, stroke: '#FF5A52', 'stroke-width': 2, fill: 'rgba(91,155,255,.35)' }, g); });
      S('path', { d: 'M-156 100H60M-156 110H20', stroke: '#5B6773', 'stroke-width': 3 }, g);
    },
    p => { // hồ sơ, 3D
      paper(p, '#FFFFFF', '#C3CEDB'); const g = clipIn(p, 4);
      S('rect', { x: -160, y: -110, width: 320, height: 220, fill: '#DDEBD0', stroke: '#33465C', 'stroke-width': 1.4 }, g);
      S('path', { d: 'M-160 -40C-120 -30 -110 -80 -60 -110H-160Z', fill: '#8CC7E8' }, g);
      road(g, 40, '#EFE7D6'); road(g, 27, '#5D6874'); road(g, 1.6, '#FFFFFF', { 'stroke-dasharray': '9 7', class: 'h-lane' });
      [[-130, 20], [-96, 6], [-64, -14], [44, -78], [84, -98], [-110, 100], [-70, 80], [-30, 62], [80, 8], [118, -14], [146, -18]].forEach((c, i) => { S('circle', { cx: c[0], cy: c[1], r: 8, fill: i % 2 ? '#5F9E4F' : '#4B8A3E' }, g); S('circle', { cx: c[0] - 2, cy: c[1] - 3, r: 4, fill: '#8CC471' }, g); });
      [[20, 44], [52, 30]].forEach(c => { S('rect', { x: c[0], y: c[1], width: 24, height: 18, fill: '#C8553D' }, g); S('rect', { x: c[0], y: c[1], width: 24, height: 9, fill: '#E07A5F' }, g); });
      S('rect', { x: 62, y: 64, width: 98, height: 46, fill: '#fff', stroke: '#33465C', 'stroke-width': 1.2 }, g);
      S('path', { d: 'M62 80H160M62 94H160M118 80V110', stroke: '#33465C', 'stroke-width': 1 }, g);
      T(g, 111, 76, 'TkTool', { 'font-size': 10, 'font-weight': 800, fill: '#E53025', 'text-anchor': 'middle' });
      const car = S('g', { class: 'h-car' }, g); S('rect', { x: -9, y: -4.5, width: 18, height: 9, rx: 3, fill: '#F6C51B', stroke: '#33465C', 'stroke-width': .8 }, car);
      p._car = car; p._road = road(g, 0, 'none');
    }
  ];

  window.TKHero = function (go) {
    const box = document.getElementById('stage'); if (!box) return;
    const svg = document.getElementById('stageSvg'), lbl = document.getElementById('stageLbl');
    const tab = {}; TK.tabs.forEach(t => tab[t.id] = t);
    const under = S('g', {}, svg), sheets = LAYERS.map((l, i) => {
      const seg = i ? S('line', { stroke: '#E53025', 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round', class: 'h-seg' }, svg) : null;
      const g = S('g', { class: 'sheet', 'data-i': i }, svg);
      const edge = S('g', {}, g); S('rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: 8, fill: i === 4 ? '#AEBBCB' : '#0B1016' }, edge);
      const face = S('g', {}, g); DRAW[i](face);
      const lead = S('path', { class: 'h-lead', fill: 'none' }, svg);
      const dot = S('g', { class: 'h-dot' }, svg); S('ellipse', { rx: 11, ry: 5.6, class: 'rip' }, dot); S('ellipse', { rx: 5, ry: 2.7, fill: '#E53025', stroke: '#fff', 'stroke-width': 1.3 }, dot);
      return { g, edge, face, seg, dot, lead, z: 0 };
    });
    S('ellipse', { cx: CX, cy: BASE + 26, rx: 205, ry: 82, fill: '#0E1726', opacity: .1, class: 'h-shadow' }, under);
    const shaft = S('line', { stroke: '#E53025', 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round', class: 'h-seg' }, svg);
    // trái táo: cuống nằm ở 62.4% bề ngang ảnh
    const ap = S('g', { class: 'h-apple' }, svg), aw = 158, ah = aw * 436 / 386, ay = 62;
    S('path', { d: `M${CX} 0V${ay + 8}`, stroke: '#E53025', 'stroke-width': 2 }, ap);
    S('image', { href: 'assets/img/tao.png', x: CX - aw * .624, y: ay, width: aw, height: ah }, ap);

    lbl.innerHTML = LAYERS.map((l, i) => `<div class="hl" data-i="${i}"><b>${l.name}</b><span>${l.tabs.map(id => `<button type="button" data-id="${id}" style="--c:${tab[id].color}" title="${tab[id].name}">${tab[id].label}</button>`).join('')}</span></div>`).reverse().join('');
    const rows = {}; lbl.querySelectorAll('.hl').forEach(e => rows[e.dataset.i] = e);

    let act = 0, hold = false, tA = 0, th = -32, thT = -32, vis = true, last = 0;
    const set = i => { act = i; sheets.forEach((s, k) => s.g.classList.toggle('on', k === i)); Object.keys(rows).forEach(k => rows[k].classList.toggle('on', +k === i)); };
    const pick = e => { const x = e.target.closest('[data-i]'); if (x) { hold = true; set(+x.dataset.i); } };
    box.addEventListener('pointerover', pick); box.addEventListener('focusin', pick);
    box.addEventListener('pointerleave', () => { hold = false; tA = 0; thT = -32; });
    box.addEventListener('focusout', () => { hold = false; tA = 0; });
    box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); thT = -32 + ((e.clientX - r.left) / r.width - .5) * 14; });
    lbl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.id); });
    svg.addEventListener('click', e => { const g = e.target.closest('.sheet'); if (g) go(LAYERS[+g.dataset.i].tabs[g.dataset.i === '3' ? 1 : 0]); });
    document.getElementById('stageAi').addEventListener('click', () => go('ai'));
    new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting)).observe(box);

    function frame(ts) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
      if (!vis || document.hidden) return;
      if (!hold) { tA += dt; if (tA > 2.6) { tA = 0; set((act + 1) % 5); } }
      const k = 1 - Math.pow(.002, dt); th += (thT - th) * k;
      const a = th * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), q = .5, M = [c, s * q, -s, c * q].map(v => v.toFixed(4)).join(' ');
      // lớp đang xem được tách khỏi lớp trên, tổng chiều cao chồng giấy không đổi
      let z = 0;
      sheets.forEach((o, i) => {
        o.z += (z - o.z) * k; const wide = SPAN / 4 * 1.75;
        z += act === 4 ? SPAN / 4 : (i === act ? wide : (SPAN - wide) / 3);
      });
      sheets.forEach((o, i) => {
        const y = BASE - o.z;
        o.face.setAttribute('transform', `matrix(${M} ${CX} ${y.toFixed(1)})`); o.edge.setAttribute('transform', `matrix(${M} ${CX} ${(y + 6).toFixed(1)})`);
        o.dot.setAttribute('transform', `translate(${CX},${y.toFixed(1)})`);
        if (o.seg) { o.seg.setAttribute('x1', CX); o.seg.setAttribute('x2', CX); o.seg.setAttribute('y1', BASE - sheets[i - 1].z); o.seg.setAttribute('y2', y); }
        const rx = CX + c * W / 2 - s * H / 2 - 6, ry = y + (s * W / 2 + c * H / 2) * q;
        o.lead.setAttribute('d', `M${rx.toFixed(1)} ${ry.toFixed(1)}L${(rx + 12).toFixed(1)} ${(y + 4).toFixed(1)}H462`);
        rows[i].style.top = ((y + 4) / 620 * 100).toFixed(2) + '%';
      });
      shaft.setAttribute('x1', CX); shaft.setAttribute('x2', CX); shaft.setAttribute('y1', ay + ah - 4); shaft.setAttribute('y2', BASE - sheets[4].z);
      const f = sheets[4].face, len = f._len || (f._len = f._road.getTotalLength()), sp = (ts / 1000 * 42) % len, p0 = f._road.getPointAtLength(sp), p1 = f._road.getPointAtLength(sp + 1);
      f._car.setAttribute('transform', `translate(${p0.x.toFixed(1)},${(p0.y + 6).toFixed(1)}) rotate(${(Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI).toFixed(1)})`);
    }
    set(0); let z0 = 0; sheets.forEach(o => { o.z = z0; z0 += SPAN / 4; }); requestAnimationFrame(frame);
  };
})();
