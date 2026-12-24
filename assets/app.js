/* TkTool website: cửa sổ mô phỏng, phần thử ngay, tìm chức năng, nhật ký phiên bản */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const tabsById = {}; TK.tabs.forEach(t => tabsById[t.id] = t);
  const icon = (d, cls) => `<svg viewBox="0 0 16 16" class="${cls || ''}"><path d="${d}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= Cửa sổ AutoCAD mô phỏng ================= */
  const ORDER = ['dlbd', 'tuyen', 'coc', 'tracdoc', 'matcat', 'kluong', 'matbang', 'inan', 'ggmap', 'sannen', 'thoatnuoc', 'nutgiao', 'atgt', 'ai', 'caidat'];
  const Studio = {
    init() {
      this.win = $('#cadwin'); if (!this.win) return;
      window.TKStudio = this;
      this.tabbar = $('#tabbar'); this.panel = $('#panel'); this.svg = $('#scene'); this.host = $('#host');
      this.cursor = $('#cursor'); this.ring = $('.ring', this.cursor); this.arrow = $('.arrow', this.cursor); this.xh = $('.xh', this.cursor);
      this.cmdOld = $('#cmdOld'); this.cmdCur = $('#cmdCur'); this.coords = $('#coords');
      this.tabbar.innerHTML = TK.tabs.map(t => `<button class="vtab" data-id="${t.id}" style="--c:${t.color}" title="${esc(t.name)}">${icon(t.icon)}<span>${esc(t.label)}</span></button>`).join('');
      this.tabbar.addEventListener('click', e => { const b = e.target.closest('.vtab'); if (b) this.select(b.dataset.id, true); });
      this.playing = true; this.auto = true; this.visible = true; this.t = 0; this.last = null; this.cur = [450, 225];
      $('#btnPlay').addEventListener('click', () => { this.playing = !this.playing; this.syncBtns(); });
      $('#btnReplay').addEventListener('click', () => { this.t = 0; this.playing = true; this.syncBtns(); });
      $('#btnAuto').addEventListener('click', () => { this.auto = !this.auto; this.syncBtns(); });
      new IntersectionObserver(es => es.forEach(e => this.visible = e.isIntersecting), { threshold: .15 }).observe(this.win);
      this.select('ai', false);
      requestAnimationFrame(ts => this.frame(ts));
    },
    syncBtns() {
      $('#btnPlay').innerHTML = this.playing ? '<svg viewBox="0 0 12 12"><path d="M3 2v8M9 2v8" stroke="currentColor" stroke-width="2"/></svg>Tạm dừng' : '<svg viewBox="0 0 12 12"><path d="M3 2l7 4-7 4z" fill="currentColor"/></svg>Chạy';
      $('#btnAuto').innerHTML = (this.auto ? 'Tự chuyển tab: Bật' : 'Tự chuyển tab: Tắt');
    },
    select(id, user) {
      if (user) this.auto = false;
      this.syncBtns();
      const tab = tabsById[id], sc = TK.scenes[id];
      this.tab = tab; this.sc = sc; this.t = 0; this.subNow = null; this.flashDone = {};
      this.win.style.setProperty('--c', tab.color);
      $$('.vtab', this.tabbar).forEach(b => b.classList.toggle('on', b.dataset.id === id));
      const vb = $('.vtab.on', this.tabbar); if (vb && window.innerWidth <= 760) this.tabbar.scrollLeft = vb.offsetLeft - this.tabbar.offsetLeft - (this.tabbar.clientWidth - vb.offsetWidth) / 2;
      // bảng của tab
      this.panel.style.setProperty('--c', tab.color);
      this.panel.innerHTML = `<div class="p-head"><span class="back">Trở lại</span><b>${esc(tab.label)}</b><span class="route">Tuyến <em>Tuyen_D1</em></span></div>`
        + (tab.subs.length ? `<div class="p-seg">${tab.subs.map((s, i) => `<span data-i="${i}">${esc(s)}</span>`).join('')}</div>` : '')
        + `<div class="p-body">${tab.groups.map(g => `<div class="grp"><h5><i></i>${esc(g[0])}</h5><div class="row">${g[1].map(b => `<span class="pbtn" data-b="${esc(b)}">${esc(b)}</span>`).join('')}</div></div>`).join('')}</div>`;
      this.setSub(sc.sub);
      this.chat = sc.chat ? TK.aiChat($('.p-body', this.panel)) : null;
      markSeen(id);
      // vùng vẽ
      while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); this.svg.appendChild(g);
      this.update = sc.build(g);
      // thẻ thông tin
      const info = $('#studioInfo'); info.style.setProperty('--c', tab.color);
      $('#siIcon').innerHTML = icon(tab.icon);
      $('#siName').textContent = tab.name; $('#siTab').textContent = 'Tab ' + tab.label;
      $('#siDesc').textContent = tab.desc;
      $('#siSteps').innerHTML = tab.steps.map(s => `<li>${esc(s)}</li>`).join('');
      $('#siChips').innerHTML = tab.chips.map(c => `<span class="chip c">${esc(c)}</span>`).join('');
      $('#siTip').innerHTML = '<b>Mẹo cho người mới:</b> ' + esc(tab.tip);
      this.prevCmd = -1; this.pressed = {};
      this.render();
    },
    setSub(i) {
      if (i === this.subNow) return; this.subNow = i;
      $$('.p-seg span', this.panel).forEach(s => s.classList.toggle('on', +s.dataset.i === i));
    },
    next() { const i = ORDER.indexOf(this.tab.id); this.select(ORDER[(i + 1) % ORDER.length], false); },
    frame(ts) {
      requestAnimationFrame(t2 => this.frame(t2));
      if (this.last == null) this.last = ts;
      let dt = (ts - this.last) / 1000; this.last = ts; if (dt > .1) dt = .1;
      if (!this.playing || !this.visible || document.hidden) return;
      this.t += dt;
      if (this.t > this.sc.dur + 1.4) { if (this.auto) this.next(); else { this.t = 0; this.select(this.tab.id, false); } return; }
      this.render();
    },
    rel(el) { const a = el.getBoundingClientRect(), b = this.win.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width > 0]; },
    svgPt(p) {
      const m = this.svg.getScreenCTM(); if (!m) return [0, 0];
      const b = this.win.getBoundingClientRect();
      return [m.a * p[0] + m.c * p[1] + m.e - b.left, m.b * p[0] + m.d * p[1] + m.f - b.top];
    },
    target(w) {
      if (w.at) return { p: this.svgPt(w.at), draw: true };
      if (w.tab) { const b = $(`.vtab[data-id="${w.tab}"]`, this.tabbar); return { p: this.rel(b) }; }
      if (w.btn) {
        const b = $$('.pbtn', this.panel).find(x => x.dataset.b === w.btn);
        if (b) { const r = this.rel(b); if (r[2]) return { p: r, el: b }; }
        return { p: this.rel($('.vtab.on', this.tabbar)) };
      }
      if (w.sel) { const b = $(w.sel, this.panel); if (b) { const r = this.rel(b); if (r[2]) return { p: r }; } return { p: this.rel($('.vtab.on', this.tabbar)) }; }
      return { p: this.svgPt([450, 225]), draw: true };
    },
    render() {
      const t = this.t, sc = this.sc, tt = Math.min(t, sc.dur);
      try { this.update(tt); if (this.chat) this.chat(tt); } catch (e) { console.error(e); }
      // con trỏ
      const W = sc.steps; let pos, draw = true;
      let i = W.findIndex(w => w.t > t);
      if (i === -1) { const tg = this.target(W[W.length - 1]); pos = tg.p; draw = !!tg.draw; }
      else {
        const b = this.target(W[i]);
        const a = i ? this.target(W[i - 1]) : { p: this.svgPt([450, 225]), draw: true };
        const t0 = i ? W[i - 1].t : 0, t1 = W[i].t, travel = W[i].drag ? (t1 - t0) : Math.min(.7, t1 - t0);
        const k = TK.svgUtil.P(t, t1 - travel, t1);
        pos = [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k];
        draw = k < .5 ? !!a.draw : !!b.draw;
      }
      this.cursor.style.transform = `translate(${pos[0].toFixed(1)}px,${pos[1].toFixed(1)}px)`;
      this.arrow.style.display = draw ? 'none' : 'block'; this.xh.style.display = draw ? 'block' : 'none';
      // bấm nút, đổi tab con
      W.forEach((w, k) => {
        if (w.sub != null && t >= w.t - .55) this.setSub(w.sub);
        const key = k + ':' + (this.tab.id);
        const isClick = w.btn || w.tab || w.click;
        if (isClick && t >= w.t && !this.pressed[key]) {
          this.pressed[key] = true;
          this.ring.classList.remove('go'); void this.ring.offsetWidth; this.ring.classList.add('go');
          if (w.btn) { const b = $$('.pbtn', this.panel).find(x => x.dataset.b === w.btn); if (b) { $$('.pbtn', this.panel).forEach(x => x.classList.remove('hot')); b.classList.add('press', 'hot'); setTimeout(() => b.classList.remove('press'), 220); } }
          if (w.tab) { const b = $(`.vtab[data-id="${w.tab}"]`, this.tabbar); if (b) { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); } }
        }
      });
      if (W.every(w => w.sub == null) || t < .1) { if (t < .1) this.setSub(sc.sub); }
      (sc.flash || []).forEach(f => { if (t >= f[0] && !this.flashDone[f[0]]) { this.flashDone[f[0]] = 1; const b = $(`.vtab[data-id="${f[1]}"]`, this.tabbar); if (b) { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); } } });
      // tọa độ
      if (draw) {
        const m = this.svg.getScreenCTM(), b = this.win.getBoundingClientRect();
        if (m) { const x = (pos[0] + b.left - m.e) / m.a, y = (pos[1] + b.top - m.f) / m.d; this.coords.textContent = (586140 + x * 2).toFixed(4) + ', ' + (1205320 + (450 - y) * 2).toFixed(4) + ', 0.0000'; }
      }
      // dòng lệnh
      let ci = -1; sc.cmd.forEach((c, k) => { if (t >= c[0]) ci = k; });
      if (ci !== this.prevCmd) {
        this.prevCmd = ci;
        this.cmdCur.textContent = ci >= 0 ? sc.cmd[ci][1] : '';
        this.cmdOld.textContent = ci >= 1 ? sc.cmd[ci - 1][1] : 'Lệnh: TKTOOL';
      }
      // các bước
      let si = 0; sc.stepAt.forEach((s, k) => { if (t >= s) si = k; });
      $$('#siSteps li').forEach((li, k) => { li.classList.toggle('on', k === si); li.classList.toggle('done', k < si); });
      $('#siBar').style.width = (Math.min(1, t / sc.dur) * 100).toFixed(1) + '%';
    }
  };

  function goStudio(id) {
    Studio.select(id, true); Studio.playing = true; Studio.syncBtns();
    $('#studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ================= Đếm tab đã xem ================= */
  const seen = new Set();
  function markSeen(id) {
    seen.add(id);
    $$('#mods .mod').forEach(m => m.classList.toggle('seen', seen.has(m.dataset.id)));
    const n = $('#seenN'); if (n) { n.textContent = seen.size; $('#seenBar').innerHTML = TK.tabs.map(t => `<i style="--c:${t.color}"${seen.has(t.id) ? ' class="on"' : ''}></i>`).join(''); }
  }

  /* ================= Quy trình và 15 phân hệ ================= */
  function buildFlow() {
    const f = $('#flow'); if (!f) return;
    f.innerHTML = TK.flow.map((s, i) => { const t = tabsById[s[0]]; return `<button class="flow-step rv" style="--c:${t.color}" data-id="${t.id}"><span class="n">BƯỚC ${String(i + 1).padStart(2, '0')}</span><span class="tabname">${esc(t.label)}</span><div class="ic">${icon(t.icon)}</div><b>${esc(s[1])}</b><span>${esc(s[2])}</span></button>`; }).join('');
    $('#flowMore').innerHTML = '<span>Song song với tuyến:</span>' + TK.flowMore.map(id => { const t = tabsById[id]; return `<button style="--c:${t.color}" data-id="${id}"><i></i>${esc(t.name)}</button>`; }).join('');
    [f, $('#flowMore')].forEach(el => el.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) goStudio(b.dataset.id); }));
  }
  function buildMods() {
    const m = $('#mods'); if (!m) return;
    m.innerHTML = TK.tabs.map(t => `<button class="mod rv" style="--c:${t.color}" data-id="${t.id}"><span class="go">Xem hoạt ảnh</span><div class="mt"><i>${icon(t.icon)}</i><div><small>${esc(t.label)}</small><b>${esc(t.name)}</b></div></div><div class="subs">${t.chips.map(s => `<span>${esc(s)}</span>`).join('')}</div></button>`).join('');
    m.addEventListener('click', e => { const b = e.target.closest('.mod'); if (b) goStudio(b.dataset.id); });
  }

  /* ================= Thử ngay: kéo đường đỏ ================= */
  const Lab = {
    init() {
      const svg = $('#labSvg'); if (!svg) return;
      this.svg = svg;
      const NS = 'http://www.w3.org/2000/svg';
      const S = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };
      this.S = S;
      this.X = s => 50 + s * .69; this.Sx = x => (x - 50) / .69;
      this.Y = z => 205 - z * 6; this.Zy = y => (205 - y) / 6;
      this.gS = s => 13 + 4.5 * Math.sin(s / 150) + 2.2 * Math.sin(s / 55 + 1.3) + s / 400;
      this.pv = [[0, this.gS(0) + 1.2], [300, 17.2], [650, 11.2], [1000, this.gS(1000) + .8]];
      this.st = 420;
      // nền
      S('rect', { x: 0, y: 0, width: 760, height: 410, fill: '#212830' });
      let gd = ''; for (let x = 50; x <= 740; x += 50) gd += 'M' + x + ' 20V205'; for (let y = 25; y <= 205; y += 30) gd += 'M50 ' + y + 'H740';
      S('path', { d: gd, stroke: '#28303A', fill: 'none' });
      S('text', { x: 50, y: 14, 'font-size': 10.5, fill: '#E6EBF0', 'font-weight': 700 }).textContent = 'TRẮC DỌC - kéo ô vuông đỏ';
      for (let z = 5; z <= 30; z += 5) { const tx = S('text', { x: 44, y: this.Y(z) + 3, 'font-size': 8.5, fill: '#8C98A5', 'text-anchor': 'end' }); tx.textContent = z.toFixed(0); }
      this.cutP = S('path', { fill: 'rgba(255,90,82,.22)' }); this.fillP = S('path', { fill: 'rgba(91,155,255,.26)' });
      let g2 = ''; for (let s = 0; s <= 1000; s += 5) g2 += (s ? 'L' : 'M') + this.X(s).toFixed(1) + ' ' + this.Y(this.gS(s)).toFixed(1);
      S('path', { d: g2, stroke: '#62D26F', 'stroke-width': 1.6, fill: 'none' });
      this.red = S('path', { stroke: '#FF5A52', 'stroke-width': 2.2, fill: 'none' });
      this.grades = [0, 1, 2].map(() => S('text', { 'font-size': 9.5, fill: '#FF8A80', 'text-anchor': 'middle' }));
      // cọc đang xem
      this.stG = S('g', { cursor: 'ew-resize' });
      this.stLine = S('line', { y1: 20, y2: 205, stroke: '#FFA94D', 'stroke-width': 1.4, 'stroke-dasharray': '5 3' }, this.stG);
      this.stHit = S('rect', { y: 16, width: 22, height: 192, fill: 'transparent' }, this.stG);
      this.stTri = S('path', { fill: '#FFA94D' }, this.stG);
      this.stTxt = S('text', { y: 32, 'font-size': 9.5, fill: '#FFA94D', 'font-weight': 700 }, this.stG);
      // đỉnh
      this.handles = this.pv.map((p, i) => {
        const g = S('g', { cursor: 'ns-resize' });
        S('circle', { r: 14, fill: 'transparent' }, g);
        S('rect', { x: -5, y: -5, width: 10, height: 10, fill: '#212830', stroke: '#FF5A52', 'stroke-width': 2 }, g);
        this.drag(g, (x, y) => { this.pv[i][1] = Math.max(4, Math.min(28, this.Zy(y))); this.draw(); });
        return g;
      });
      this.drag(this.stG, x => { this.st = Math.max(10, Math.min(990, Math.round(this.Sx(x) / 10) * 10)); $('#labRange').value = this.st; this.draw(); });
      // mặt cắt
      S('rect', { x: 10, y: 222, width: 376, height: 180, rx: 6, fill: '#1A2027', stroke: '#2E3742' });
      this.mcTitle = S('text', { x: 22, y: 240, 'font-size': 10.5, fill: '#E6EBF0', 'font-weight': 700 });
      const defs = S('defs', {}), cp = S('clipPath', { id: 'labClip' }, defs); S('rect', { x: 12, y: 246, width: 372, height: 132 }, cp);
      const mg = S('g', { 'clip-path': 'url(#labClip)' });
      this.mcFill = S('path', { fill: 'rgba(91,155,255,.3)' }, mg); this.mcCut = S('path', { fill: 'rgba(255,90,82,.3)' }, mg);
      this.mcG = S('path', { stroke: '#62D26F', 'stroke-width': 1.5, fill: 'none' }, mg);
      this.mcD = S('path', { stroke: '#FF5A52', 'stroke-width': 2, fill: 'none' }, mg);
      S('text', { x: 374, y: 240, 'font-size': 9, fill: '#8C98A5', 'text-anchor': 'end' }).textContent = 'tỉ lệ đứng x3';
      this.mcFtxt = S('text', { x: 22, y: 392, 'font-size': 10, fill: '#8FB8FF' }); this.mcCtxt = S('text', { x: 374, y: 392, 'font-size': 10, fill: '#FF9A93', 'text-anchor': 'end' });
      // biểu đồ diện tích
      S('rect', { x: 396, y: 222, width: 354, height: 180, rx: 6, fill: '#1A2027', stroke: '#2E3742' });
      S('text', { x: 408, y: 240, 'font-size': 10.5, fill: '#E6EBF0', 'font-weight': 700 }).textContent = 'DIỆN TÍCH THEO CỌC (mỗi 20 m)';
      S('line', { x1: 408, x2: 740, y1: 318, y2: 318, stroke: '#55606C' });
      const tf = S('text', { x: 744, y: 256, 'font-size': 9, fill: '#8FB8FF', 'text-anchor': 'end' }); tf.textContent = 'đắp';
      const tc = S('text', { x: 744, y: 392, 'font-size': 9, fill: '#FF9A93', 'text-anchor': 'end' }); tc.textContent = 'đào';
      this.bars = []; for (let i = 0; i <= 50; i++) this.bars.push(S('rect', { x: 410 + i * 6.4, width: 4.6, fill: '#5B9BFF' }));
      this.barSel = S('rect', { width: 8, y: 246, height: 148, fill: 'none', stroke: '#FFA94D', 'stroke-width': 1.2, rx: 2 });
      $('#labRange').addEventListener('input', e => { this.st = +e.target.value; this.draw(); });
      $('#labReset').addEventListener('click', () => { this.pv = [[0, this.gS(0) + 1.2], [300, 17.2], [650, 11.2], [1000, this.gS(1000) + .8]]; this.draw(); });
      this.draw();
    },
    drag(el, fn) {
      const pt = this.svg.createSVGPoint();
      const loc = e => { pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(this.svg.getScreenCTM().inverse()); return [p.x, p.y]; };
      el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); el._d = true; fn(...loc(e)); });
      el.addEventListener('pointermove', e => { if (el._d) fn(...loc(e)); });
      el.addEventListener('pointerup', () => el._d = false); el.addEventListener('pointercancel', () => el._d = false);
    },
    zd(s) {
      const pv = this.pv, Tv = 60;
      const lin = x => { for (let i = 0; i < pv.length - 1; i++) if (x <= pv[i + 1][0]) return pv[i][1] + (pv[i + 1][1] - pv[i][1]) * (x - pv[i][0]) / (pv[i + 1][0] - pv[i][0]); return pv[pv.length - 1][1]; };
      for (let i = 1; i < pv.length - 1; i++) { const a = pv[i][0] - Tv, b = pv[i][0] + Tv; if (s >= a && s <= b) { const u = (s - a) / (b - a); return (1 - u) * (1 - u) * lin(a) + 2 * u * (1 - u) * pv[i][1] + u * u * lin(b); } }
      return lin(s);
    },
    section(s) {
      const zc = this.zd(s), gc = this.gS(s), cs = .1 * Math.sin(s / 170);
      const zg = o => gc + cs * o + .3 * Math.sin(o / 2.3 + s / 50);
      const e = zc - .14, pts = [[-7, e], [0, zc], [7, e]];
      const side = sg => {
        const eg = zg(7 * sg); let o = 7, z = e, out = [];
        if (e >= eg) { while (z > zg(o * sg) && o < 40) { o += .05; z = e - (o - 7) / 1.5; } }
        else { while (z < zg(o * sg) && o < 40) { o += .05; z = e + (o - 7); } }
        return [o * sg, z];
      };
      const L = side(-1), R = side(1);
      const des = [L].concat(pts, [R]);
      const dz = o => { for (let i = 0; i < des.length - 1; i++) { const a = des[i], b = des[i + 1]; if (o >= a[0] && o <= b[0]) return a[1] + (b[1] - a[1]) * (o - a[0]) / ((b[0] - a[0]) || 1); } return null; };
      let fA = 0, cA = 0; for (let o = L[0]; o <= R[0]; o += .05) { const d = dz(o) - zg(o); if (d > 0) fA += d * .05; else cA -= d * .05; }
      return { zc, zg, des, dz, fA, cA, L, R };
    },
    draw() {
      const X = this.X, Y = this.Y;
      let rd = '', fd = '', fb = '', cd = '', cb = '';
      for (let s = 0; s <= 1000; s += 5) {
        const a = this.zd(s), b = this.gS(s), x = X(s).toFixed(1);
        rd += (s ? 'L' : 'M') + x + ' ' + Y(a).toFixed(1);
        fd += (s ? 'L' : 'M') + x + ' ' + Y(a).toFixed(1); fb = 'L' + x + ' ' + Y(Math.min(a, b)).toFixed(1) + fb;
        cd += (s ? 'L' : 'M') + x + ' ' + Y(Math.max(a, b)).toFixed(1); cb = 'L' + x + ' ' + Y(a).toFixed(1) + cb;
      }
      this.red.setAttribute('d', rd); this.fillP.setAttribute('d', fd + fb + 'Z'); this.cutP.setAttribute('d', cd + cb + 'Z');
      this.grades.forEach((g, i) => {
        const a = this.pv[i], b = this.pv[i + 1], ig = (b[1] - a[1]) / (b[0] - a[0]) * 100;
        g.setAttribute('x', X((a[0] + b[0]) / 2)); g.setAttribute('y', Y((a[1] + b[1]) / 2) - 9);
        g.textContent = 'i = ' + (ig >= 0 ? '+' : '') + ig.toFixed(2) + '%';
      });
      this.handles.forEach((h, i) => h.setAttribute('transform', `translate(${X(this.pv[i][0])},${Y(this.pv[i][1])})`));
      const sx = X(this.st);
      this.stLine.setAttribute('x1', sx); this.stLine.setAttribute('x2', sx); this.stHit.setAttribute('x', sx - 11);
      this.stTri.setAttribute('d', `M${sx - 6} 16h12l-6 8z`);
      this.stTxt.setAttribute('x', sx + (this.st > 850 ? -8 : 8)); this.stTxt.setAttribute('text-anchor', this.st > 850 ? 'end' : 'start');
      const name = 'Km0+' + String(this.st).padStart(3, '0');
      this.stTxt.textContent = name;
      // mặt cắt tại cọc
      const m = this.section(this.st), k = 7.4, kv = 3, cx = 198, cy = 316;
      const MX = o => cx + o * k, zr = (m.zc + m.zg(0)) / 2, MY = z => cy - (z - zr) * k * kv;
      let g = ''; for (let o = -24; o <= 24; o += .5) g += (o === -24 ? 'M' : 'L') + MX(o).toFixed(1) + ' ' + Math.max(246, Math.min(398, MY(m.zg(o)))).toFixed(1);
      this.mcG.setAttribute('d', g);
      this.mcD.setAttribute('d', 'M' + m.des.map(p => MX(p[0]).toFixed(1) + ' ' + MY(p[1]).toFixed(1)).join('L'));
      let a1 = '', b1 = '', a2 = '', b2 = '';
      for (let o = m.L[0]; o <= m.R[0] + 1e-6; o += .2) {
        const d = m.dz(o), gz = m.zg(o), x = MX(o).toFixed(1);
        a1 += (a1 ? 'L' : 'M') + x + ' ' + MY(d).toFixed(1); b1 = 'L' + x + ' ' + MY(Math.min(d, gz)).toFixed(1) + b1;
        a2 += (a2 ? 'L' : 'M') + x + ' ' + MY(Math.max(d, gz)).toFixed(1); b2 = 'L' + x + ' ' + MY(d).toFixed(1) + b2;
      }
      this.mcFill.setAttribute('d', a1 + b1 + 'Z'); this.mcCut.setAttribute('d', a2 + b2 + 'Z');
      this.mcTitle.textContent = 'MẶT CẮT ' + name;
      this.mcFtxt.textContent = 'F đắp ' + m.fA.toFixed(2) + ' m2'; this.mcCtxt.textContent = 'F đào ' + m.cA.toFixed(2) + ' m2';
      // khối lượng toàn tuyến
      let vf = 0, vc = 0, prev = null;
      for (let i = 0; i <= 50; i++) {
        const s = i * 20, q = this.section(s);
        const hf = Math.min(70, q.fA * 1.4), hc = Math.min(74, q.cA * 1.4);
        const b = this.bars[i];
        if (q.fA >= q.cA) { b.setAttribute('y', 318 - hf); b.setAttribute('height', Math.max(1, hf)); b.setAttribute('fill', '#5B9BFF'); }
        else { b.setAttribute('y', 318); b.setAttribute('height', Math.max(1, hc)); b.setAttribute('fill', '#FF5A52'); }
        if (prev) { vf += (prev.fA + q.fA) / 2 * 20; vc += (prev.cA + q.cA) / 2 * 20; }
        prev = q;
      }
      this.barSel.setAttribute('x', 410 + Math.round(this.st / 20) * 6.4 - 1.7);
      const fmt = v => Math.round(v).toLocaleString('vi-VN');
      $('#labZ').textContent = m.zc.toFixed(2) + ' m';
      $('#labF').textContent = m.fA.toFixed(1) + ' / ' + m.cA.toFixed(1);
      $('#labVf').textContent = fmt(vf) + ' m3'; $('#labVc').textContent = fmt(vc) + ' m3';
    }
  };

  /* ================= Tìm chức năng ================= */
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  function initFinder() {
    const inp = $('#finder'); if (!inp) return;
    const out = $('#results');
    const F = TK.features.map((f, i) => {
      const t = tabsById[f[0]];
      return { i, f, t, name: norm(f[2]).split(/\s+/), ctx: norm([t.label, t.name, f[1]].join(' ')).split(/[\s/.,()-]+/), desc: norm(f[3]).split(/[\s/.,()-]+/) };
    });
    const has = (words, q) => words.some(w => w.startsWith(q));
    const run = () => {
      const qs = norm(inp.value.trim()).split(/\s+/).filter(Boolean);
      if (!qs.length) { out.innerHTML = '<div class="empty">Gõ thử: <b>sieu cao</b>, <b>ho ga</b>, <b>xuat excel</b>... Không cần gõ dấu.</div>'; return; }
      const res = [];
      F.forEach(o => {
        let sc = 0;
        if (qs.every(q => has(o.name, q))) sc = 3;
        else if (qs.every(q => has(o.name, q) || has(o.ctx, q))) sc = 2;
        else if (qs.every(q => has(o.name, q) || has(o.ctx, q) || has(o.desc, q))) sc = 1;
        if (sc) res.push({ o, sc });
      });
      res.sort((a, b) => b.sc - a.sc || a.o.i - b.o.i);
      if (!res.length) { out.innerHTML = '<div class="empty">Không tìm thấy. Thử từ khác ngắn hơn, ví dụ <b>coc</b>, <b>mat cat</b>.</div>'; return; }
      out.innerHTML = res.slice(0, 8).map(r => {
        const f = r.o.f, t = r.o.t;
        const nameHtml = f[2].split(/(\s+)/).map(tok => { const n = norm(tok); const q = qs.find(q => n.startsWith(q)); return q ? '<mark>' + esc(tok.slice(0, q.length)) + '</mark>' + esc(tok.slice(q.length)) : esc(tok); }).join('');
        return `<button class="res" style="--c:${t.color}" data-id="${t.id}"><div class="path"><b>${esc(t.label)}</b>${f[1] ? '<i></i>' + esc(f[1]) : ''}</div><h4>${nameHtml}</h4><p>${esc(f[3])}</p></button>`;
      }).join('');
    };
    inp.addEventListener('input', run);
    out.addEventListener('click', e => { const b = e.target.closest('.res'); if (b) goStudio(b.dataset.id); });
    $('#suggest').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { inp.value = b.textContent; run(); inp.focus(); } });
    run();
  }

  /* ================= Phiên bản và nhật ký cập nhật ================= */
  function parseVersion(txt) {
    const tag = n => { const m = txt.match(new RegExp('\\[' + n + '\\]([\\s\\S]*?)\\[\\/' + n + '\\]', 'i')); return m ? m[1].trim() : ''; };
    const info = tag('info'), entries = [];
    let cur = null;
    info.split(/\r?\n/).forEach(raw => {
      const ln = raw.trim(); if (!ln) return;
      const m = ln.match(/^(\d{2}\.\d{2}\.\d{4}):\s*(v?[\d.]+)?\s*(.*)$/i);
      if (m) {
        cur = { date: m[1], ver: m[2] ? m[2].replace(/^v/i, '') : '', items: [] }; entries.push(cur);
        if (m[3]) cur.items.push({ text: m[3], sub: false });
        return;
      }
      if (!cur) return;
      if (ln.startsWith('+')) cur.items.push({ text: ln.replace(/^\+\s*/, ''), sub: true });
      else cur.items.push({ text: ln.replace(/^-\s*/, ''), sub: false });
    });
    return { ver: tag('ver'), date: tag('date'), url: tag('url'), entries };
  }
  function classify(text) {
    const n = norm(text);
    let tag = 'Cải tiến', cls = 't-cap', body = text;
    const cut = (re) => { body = text.replace(re, '').trim(); };
    if (/^tinh nang moi/.test(n)) { tag = 'Mới'; cls = 't-moi'; cut(/^Tính năng mới:?/i); }
    else if (/^sua loi/.test(n)) { tag = 'Sửa lỗi'; cls = 't-sua'; cut(/^Sửa lỗi:?/i); }
    else if (/^giao dien/.test(n)) { tag = 'Giao diện'; cls = 't-gd'; cut(/^Giao diện:?/i); }
    else if (/^huong dan/.test(n)) { tag = 'Hướng dẫn'; cls = 't-gd'; cut(/^Hướng dẫn:?/i); }
    else if (/^(cap nhat|cai tien)/.test(n)) { tag = 'Cải tiến'; cls = 't-cap'; cut(/^(Cập nhật tính năng|Cập nhật|Cải tiến):?/i); }
    else if (/^(them|bo sung|phat hanh)/.test(n)) { tag = 'Mới'; cls = 't-moi'; }
    if (!body) body = text;
    body = body.charAt(0).toUpperCase() + body.slice(1);
    return { tag, cls, body };
  }
  const cap = x => x ? x.charAt(0).toUpperCase() + x.slice(1) : x;
  function renderNews(v) {
    const list = $('#verList'), det = $('#verDetail'); if (!list) return;
    const es = v.entries;
    list.innerHTML = es.map((e, i) => `<button class="ver-btn" data-i="${i}"><span><b>${e.ver ? esc(e.ver) : 'Cập nhật'}</b>${i ? '' : '<span class="new">Mới nhất</span>'}</span><span>${esc(e.date)}</span></button>`).join('');
    const show = i => {
      const e = es[i];
      $$('.ver-btn', list).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
      let hd = null; // dòng chỉ có tên nhóm: chuyển nhãn xuống mục đầu tiên của nhóm
      det.innerHTML = `<h3>${e.ver ? 'TkTool ' + esc(e.ver) : 'Cập nhật'} <small>${esc(e.date)}</small></h3><ul class="ver-items">${e.items.map(it => {
        if (!it.sub && /^[^:]{2,24}:$/.test(it.text)) { hd = classify(it.text); return ''; }
        if (it.sub && hd) { const c = hd; hd = null; return `<li><span class="tag ${c.cls}">${c.tag}</span><span>${esc(cap(it.text))}</span></li>`; }
        if (it.sub) { const m = it.text.match(/^([^:]{2,14}):\s*(.*)$/); return `<li class="sub"><span class="tag">${esc(m ? m[1] : '')}</span><span>${esc(cap(m ? m[2] : it.text))}</span></li>`; }
        const c = classify(it.text); return `<li><span class="tag ${c.cls}">${c.tag}</span><span>${esc(c.body)}</span></li>`;
      }).join('')}</ul>`;
    };
    det.hidden = true; $$('.ver-btn', list).forEach(b => b.classList.remove('on'));
    list.onclick = e => {
      const b = e.target.closest('.ver-btn'); if (!b) return;
      if (b.classList.contains('on')) { b.classList.remove('on'); det.hidden = true; return; }
      show(+b.dataset.i); det.hidden = false;
    };
  }
  function applyVersion(v) {
    if (v.ver) $$('.ver-text').forEach(e => e.textContent = v.ver);
    if (v.url && /^https:\/\/raw\.githubusercontent\.com\/thinhba\/TKTool\//.test(v.url)) {
      const fn = v.url.split('/').pop();
      $$('.dl-link').forEach(a => { a.href = v.url; a.setAttribute('download', fn); });
      $$('.dl-name').forEach(e => e.textContent = fn);
    }
    if (v.date) $$('.ver-date').forEach(e => e.textContent = v.date);
    if (v.ver) document.title = document.title.replace(/TkTool( \d+\.\d+\.\d+)?/, 'TkTool ' + v.ver);
  }
  function loadVersion() {
    const fb = parseVersion(TK.versionFallback);
    applyVersion(fb); renderNews(fb);
    fetch('https://raw.githubusercontent.com/thinhba/TKTool/main/Version', { cache: 'no-store' })
      .then(r => r.ok ? r.text() : Promise.reject())
      .then(txt => { const v = parseVersion(txt); if (v.ver && v.entries.length) { applyVersion(v); renderNews(v); } })
      .catch(() => { });
  }

  /* ================= Chung ================= */
  function initReveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('.rv').forEach(e => io.observe(e));
  }
  function initNav() {
    const nav = $('.nav');
    $('.nav-burger').addEventListener('click', () => nav.classList.toggle('open'));
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
    const links = $$('.nav-links a');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(a => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildFlow(); buildMods(); TKHero(goStudio); TKNews(goStudio);
    Studio.init(); Lab.init(); initFinder(); loadVersion(); initNav(); initReveal();
    $('#year').textContent = new Date().getFullYear();
  });
})();
