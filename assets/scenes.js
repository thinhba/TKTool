/* Cảnh hoạt ảnh cho từng tab: mô phỏng thao tác thật (bấm nút trên bảng, pick trên vùng vẽ, kết quả hiện ra).
   Mỗi cảnh: dur (giây), sub (tab con đang chọn), steps (điểm con trỏ), cmd (dòng lệnh), stepAt (mốc 3 bước),
   build(g) dựng hình và trả về hàm update(t). Vùng vẽ dùng hệ tọa độ 900 x 450. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  function S(tag, a, p) { const e = document.createElementNS(NS, tag); if (a) for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function T(p, x, y, txt, a) { const e = S('text', Object.assign({ x, y }, a || {}), p); e.textContent = txt; return e; }
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const P = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
  const L = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const lerp = (a, b, k) => a + (b - a) * k;
  const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
  function line(p, d, a) { return S('path', Object.assign({ d, fill: 'none', pathLength: 1 }, a || {}), p); }
  function reveal(e, k) { e.style.strokeDasharray = '1 2'; e.style.strokeDashoffset = String(1 - k); e.style.opacity = k > 0 ? 1 : 0; }
  function op(e, v) { e.style.opacity = v; }
  function pts(arr) { return arr.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '); }
  function polyD(arr) { return 'M' + arr.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'); }

  const C = { w: '#E6EBF0', g: '#8C98A5', dim: '#4E5965', grid: '#28303A', y: '#F2D04B', r: '#FF5A52', gr: '#62D26F', cy: '#4CCFE0', b: '#5B9BFF', m: '#E067D6', o: '#FFA94D', br: '#C49A62' };
  const FONT = { 'font-size': 10, fill: C.y };

  /* Địa hình dùng chung cho các cảnh bình đồ */
  const H = (x, y) => 18 + 6 * Math.sin(x / 150 + .5) + 4 * Math.cos(y / 95) + 2.5 * Math.sin((x + y) / 80) + 1.5 * Math.cos((x - 2 * y) / 60);

  /* Đường đồng mức bằng marching squares */
  function contourD(fn, W, Ht, cs, lv) {
    const nx = Math.ceil(W / cs), ny = Math.ceil(Ht / cs), v = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v[j * (nx + 1) + i] = fn(i * cs, j * cs);
    let d = '';
    const seg = (p, q) => { d += 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = v[j * (nx + 1) + i], b = v[j * (nx + 1) + i + 1], c = v[(j + 1) * (nx + 1) + i + 1], e = v[(j + 1) * (nx + 1) + i];
      const idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (e > lv ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const x = i * cs, y = j * cs, f = (p, q) => (lv - p) / (q - p);
      const tp = [x + cs * f(a, b), y], rt = [x + cs, y + cs * f(b, c)], bt = [x + cs * f(e, c), y + cs], lf = [x, y + cs * f(a, e)];
      switch (idx) {
        case 1: case 14: seg(lf, bt); break;
        case 2: case 13: seg(bt, rt); break;
        case 3: case 12: seg(lf, rt); break;
        case 4: case 11: seg(tp, rt); break;
        case 6: case 9: seg(tp, bt); break;
        case 7: case 8: seg(lf, tp); break;
        case 5: seg(tp, rt); seg(lf, bt); break;
        case 10: seg(lf, tp); seg(bt, rt); break;
      }
    }
    return d;
  }
  function drawContours(g, opacity) {
    const out = [];
    for (let lv = 6; lv <= 32; lv += 1) {
      const idx = lv % 5 === 0;
      const p = S('path', { d: contourD(H, 900, 450, 15, lv), fill: 'none', stroke: idx ? '#B38A55' : '#6D5A42', 'stroke-width': idx ? 1.3 : .8, opacity: opacity, pathLength: 1 }, g);
      out.push({ p, lv, idx });
    }
    return out;
  }

  /* Tim tuyến: đường thẳng nối các đỉnh, cong tròn tại đỉnh */
  const V = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1]], add: (a, b) => [a[0] + b[0], a[1] + b[1]], mul: (a, k) => [a[0] * k, a[1] * k],
    len: a => Math.hypot(a[0], a[1]), norm: a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }
  };
  function fillet(pis, Rs) {
    let d = 'M' + pis[0][0].toFixed(1) + ' ' + pis[0][1].toFixed(1);
    const curves = [];
    for (let i = 1; i < pis.length - 1; i++) {
      const A = pis[i - 1], B = pis[i], Cc = pis[i + 1], R = Rs[i - 1];
      const u1 = V.norm(V.sub(A, B)), u2 = V.norm(V.sub(Cc, B));
      const th = Math.acos(clamp(u1[0] * u2[0] + u1[1] * u2[1], -1, 1)), D = Math.PI - th;
      const Tl = R * Math.tan(D / 2);
      const TD = V.add(B, V.mul(u1, Tl)), TC = V.add(B, V.mul(u2, Tl));
      const d1 = V.sub(B, A), d2 = V.sub(Cc, B), cr = d1[0] * d2[1] - d1[1] * d2[0];
      const sw = cr > 0 ? 1 : 0;
      d += ' L' + TD[0].toFixed(1) + ' ' + TD[1].toFixed(1) + ' A' + R + ' ' + R + ' 0 0 ' + sw + ' ' + TC[0].toFixed(1) + ' ' + TC[1].toFixed(1);
      const bis = V.norm(V.add(u1, u2));
      const mid = V.add(B, V.mul(bis, R / Math.cos(D / 2) - R));
      curves.push({ B, TD, TC, R, T: Tl, mid, D, K: R * D });
    }
    const z = pis[pis.length - 1];
    d += ' L' + z[0].toFixed(1) + ' ' + z[1].toFixed(1);
    return { d, curves };
  }
  const ROUTE_PI = [[60, 380], [290, 250], [560, 318], [840, 110]];
  const ROUTE_R = [150, 170];
  function sampler(pathEl) {
    const len = pathEl.getTotalLength();
    return {
      len,
      at(s) { const p = pathEl.getPointAtLength(clamp(s, 0, len)); return [p.x, p.y]; },
      dir(s) { const a = pathEl.getPointAtLength(clamp(s - 1, 0, len)), b = pathEl.getPointAtLength(clamp(s + 1, 0, len)); return V.norm([b.x - a.x, b.y - a.y]); }
    };
  }
  function bgGrid(g) {
    let d = '';
    for (let x = 0; x <= 900; x += 50) d += 'M' + x + ' 0V450';
    for (let y = 0; y <= 450; y += 50) d += 'M0 ' + y + 'H900';
    S('path', { d, stroke: C.grid, 'stroke-width': 1, fill: 'none' }, g);
  }
  function table(g, x, y, cols, rowH, rows, opt) {
    opt = opt || {};
    const w = cols.reduce((s, c) => s + c[1], 0);
    const grp = S('g', {}, g);
    const head = S('g', {}, grp);
    S('rect', { x, y, width: w, height: rowH, fill: opt.head || '#2E3843', stroke: C.g, 'stroke-width': .7 }, head);
    let cx = x;
    cols.forEach(c => { T(head, cx + c[1] / 2, y + rowH - 6, c[0], { 'font-size': 9.5, fill: C.w, 'text-anchor': 'middle', 'font-weight': 600 }); cx += c[1]; });
    const rowEls = rows.map((r, i) => {
      const re = S('g', {}, grp), yy = y + rowH * (i + 1);
      S('rect', { x, y: yy, width: w, height: rowH, fill: r.total ? '#24313D' : 'none', stroke: '#4A5562', 'stroke-width': .6 }, re);
      let xx = x;
      r.cells.forEach((v, k) => {
        T(re, xx + cols[k][1] / 2, yy + rowH - 6, v, { 'font-size': 9.5, fill: r.total ? C.y : (r.color && r.color[k]) || C.w, 'text-anchor': 'middle', 'font-weight': r.total ? 700 : 400 });
        xx += cols[k][1];
      });
      op(re, 0);
      return re;
    });
    return { grp, head, rowEls, w, h: rowH * (rows.length + 1) };
  }
  function pickMark(g) { // ô chọn kiểu AutoCAD
    const e = S('g', { opacity: 0 }, g);
    S('rect', { x: -4, y: -4, width: 8, height: 8, fill: 'none', stroke: C.y, 'stroke-width': 1.2 }, e);
    return e;
  }
  function grip(g, c) { return S('rect', { width: 8, height: 8, x: -4, y: -4, fill: c || '#2F7BFF', stroke: '#fff', 'stroke-width': .6, opacity: 0 }, g); }
  function at(e, p) { e.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')'); }
  function rebuildRoute(pis) { return fillet(pis, ROUTE_R); }

  const SC = {};

  /* ============ DLBĐ ============ */
  SC.dlbd = {
    dur: 11.5, sub: 0, stepAt: [0, 3.6, 6.6],
    steps: [{ t: .6, btn: 'Chọn dữ liệu cao độ' }, { t: 1.1, at: [40, 32] }, { t: 2.0, at: [870, 425], click: true, drag: true },
      { t: 3.6, btn: 'Tạo lưới tam giác' }, { t: 6.6, btn: 'Vẽ đồng mức', sub: 1 }, { t: 9.2, btn: 'Đường bao', sub: 0 }, { t: 10.2, at: [700, 330] }],
    cmd: [[0, 'TKTOOL: Dữ liệu bình đồ'], [.7, 'Chọn text / block / point cao độ:'], [2.1, 'Đã nhận 91 điểm cao độ. Khoảng cao độ 8.62 - 31.40'], [3.7, 'Đang dựng lưới tam giác...'],
      [5.9, 'Lưới tam giác: 156 tam giác, Lmin = 3000'], [6.7, 'Vẽ đường đồng mức: chênh cao 1.0 m, đường cái 5.0 m'], [9.3, 'Tạo đường bao địa hình'], [10.3, 'Hoàn tất. Mô hình lưu trong bản vẽ.']],
    build(g) {
      bgGrid(g);
      const ptsA = [];
      let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) {
        const x = 70 + i * 63 + (rnd() - .5) * 34, y = 52 + j * 57 + (rnd() - .5) * 30;
        ptsA.push([x, y, H(x, y)]);
      }
      const tin = S('g', {}, g), cont = S('g', {}, g), ptsG = S('g', {}, g);
      // lưới tam giác theo ô lưới đã xáo trộn
      const edges = [];
      const id = (i, j) => j * 13 + i;
      for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) {
        if (i < 12) edges.push([id(i, j), id(i + 1, j)]);
        if (j < 6) edges.push([id(i, j), id(i, j + 1)]);
        if (i < 12 && j < 6) edges.push((i + j) % 2 ? [id(i, j), id(i + 1, j + 1)] : [id(i + 1, j), id(i, j + 1)]);
      }
      const eEls = edges.map(e => {
        const a = ptsA[e[0]], b = ptsA[e[1]];
        return { el: S('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#3BA3B3', 'stroke-width': .8, opacity: 0 }, tin), x: Math.min(a[0], b[0]) };
      });
      const cs = drawContours(cont, 1);
      const labels = [];
      cs.filter(c => c.idx).forEach((c, k) => {
        const l = T(cont, 120 + k * 170, 0, f1(c.lv), { 'font-size': 9, fill: '#D9B27A', opacity: 0 });
        labels.push({ l, lv: c.lv });
      });
      // đặt nhãn đồng mức cái gần đường
      labels.forEach((o, k) => {
        const x = 120 + k * 190; let best = null;
        for (let y = 20; y < 440; y += 2) { const v = Math.abs(H(x, y) - o.lv); if (v < .12 && (!best || v < best.v)) best = { y, v }; }
        if (best) o.l.setAttribute('y', best.y + 3); else o.l.remove();
      });
      const pEls = ptsA.map(p => {
        const e = S('g', { opacity: 0 }, ptsG);
        S('path', { d: 'M' + (p[0] - 3) + ' ' + p[1] + 'h6M' + p[0] + ' ' + (p[1] - 3) + 'v6', stroke: C.w, 'stroke-width': 1 }, e);
        T(e, p[0] + 4, p[1] - 3, f2(p[2]), { 'font-size': 8.5, fill: C.y });
        return { e, x: p[0] };
      });
      const win = S('rect', { x: 40, y: 32, width: 0, height: 0, fill: 'rgba(80,200,120,.10)', stroke: '#5FD38A', 'stroke-dasharray': '6 4', 'stroke-width': 1, opacity: 0 }, g);
      // đường bao (bao lồi)
      const hull = (() => {
        const p = ptsA.map(a => [a[0], a[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], up = [];
        p.forEach(q => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
        p.slice().reverse().forEach(q => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
        return lo.slice(0, -1).concat(up.slice(0, -1));
      })();
      const hullEl = line(g, polyD(hull) + 'Z', { stroke: C.m, 'stroke-width': 1.8 });
      return t => {
        const wk = P(t, 1.1, 2.0);
        op(win, t > 1.05 && t < 2.5 ? 1 - L(t, 2.1, 2.5) : 0);
        win.setAttribute('width', 830 * wk); win.setAttribute('height', 393 * wk);
        pEls.forEach(p => op(p.e, t < 2.0 ? (t > .2 ? .0 : 0) : clamp((t - 2.0 - p.x / 900 * .9) * 3, 0, 1)));
        if (t < 2) pEls.forEach(p => op(p.e, 0));
        const sw = lerp(-50, 950, L(t, 3.9, 5.8));
        eEls.forEach(e => e.el.setAttribute('opacity', e.x < sw ? (t > 7.2 ? lerp(.75, .22, L(t, 7.2, 8.0)) : .75) : 0));
        cs.forEach((c, k) => reveal(c.p, P(t, 6.9 + k * .03, 8.6 + k * .03)));
        labels.forEach(o => op(o.l, L(t, 8.6, 9.0)));
        reveal(hullEl, P(t, 9.4, 10.3));
      };
    }
  };

  /* ============ TUYẾN ============ */
  SC.tuyen = {
    dur: 12, sub: -1, stepAt: [0, 3.9, 6.4],
    steps: [{ t: .6, btn: 'Tạo tuyến mới' }, { t: 1.2, at: ROUTE_PI[0], click: true }, { t: 1.9, at: ROUTE_PI[1], click: true }, { t: 2.6, at: ROUTE_PI[2], click: true }, { t: 3.3, at: ROUTE_PI[3], click: true },
      { t: 6.4, btn: 'Sửa tim tuyến' }, { t: 7.1, at: ROUTE_PI[2], click: true }, { t: 8.6, at: [585, 380], drag: true }, { t: 10.2, btn: 'Thiết kế siêu cao' }, { t: 11.2, at: [560, 330] }],
    cmd: [[0, 'TKTOOL: Tuyến'], [.7, 'Tạo tuyến mới. Chọn điểm đầu tuyến:'], [1.3, 'Chọn đỉnh tiếp theo [Hoàn tác]:'], [3.4, 'Enter để kết thúc. Tên tuyến <Tuyến 1>:'],
      [3.9, 'Bố trí đường cong: Đ1 R = 150 m, Đ2 R = 170 m'], [6.5, 'Sửa tim tuyến: kéo grip đỉnh, bán kính, cong chuyển tiếp'], [8.7, 'Cập nhật bảng thông số, cọc trượt theo tuyến'], [10.3, 'Thiết kế siêu cao: chọn đường cong Đ2']],
    build(g) {
      bgGrid(g);
      const cg = S('g', {}, g); drawContours(cg, .32).forEach(c => reveal(c.p, 1));
      const tang = S('g', {}, g);
      const segEls = [0, 1, 2].map(() => S('line', { stroke: C.w, 'stroke-width': 1, 'stroke-dasharray': '7 4', opacity: 0 }, tang));
      const rubber = S('line', { stroke: C.w, 'stroke-width': 1, opacity: 0 }, tang);
      const routeEl = S('path', { fill: 'none', stroke: C.r, 'stroke-width': 2.2, pathLength: 1 }, g);
      const labG = S('g', {}, g);
      const piLab = ROUTE_PI.slice(1, 3).map((p, i) => ({ name: T(labG, 0, 0, 'Đ' + (i + 1), { 'font-size': 11, fill: C.y, 'font-weight': 700 }), r: T(labG, 0, 0, '', { 'font-size': 9.5, fill: C.w }) }));
      const tdMarks = [0, 1, 2, 3].map(() => S('circle', { r: 3, fill: 'none', stroke: C.cy, 'stroke-width': 1.2, opacity: 0 }, labG));
      const grips = ROUTE_PI.map(() => grip(g));
      // bảng thông số
      const tb = table(g, 660, 372, [['Đỉnh', 44], ['R (m)', 50], ['T (m)', 54], ['K (m)', 54]], 18, [{ cells: ['Đ1', '', '', ''] }, { cells: ['Đ2', '', '', ''] }]);
      op(tb.grp, 0);
      // biểu đồ siêu cao
      const se = S('g', { opacity: 0 }, g);
      S('rect', { x: 26, y: 26, width: 300, height: 120, rx: 4, fill: '#1B2128', stroke: '#3E4955' }, se);
      T(se, 38, 44, 'SIÊU CAO Đ2  isc = 4%   Lct = 50 m', { 'font-size': 10, fill: C.w, 'font-weight': 600 });
      S('line', { x1: 40, y1: 98, x2: 312, y2: 98, stroke: C.g, 'stroke-dasharray': '3 3' }, se);
      const seL = S('path', { fill: 'none', stroke: C.cy, 'stroke-width': 1.6 }, se), seR = S('path', { fill: 'none', stroke: C.o, 'stroke-width': 1.6 }, se);
      T(se, 160, 68, 'mép ngoài +4%', { 'font-size': 8.5, fill: C.cy, 'text-anchor': 'middle' }); T(se, 160, 134, 'mép trong -4%', { 'font-size': 8.5, fill: C.o, 'text-anchor': 'middle' });
      T(se, 44, 92, 'tim', { 'font-size': 8.5, fill: C.g });
      return t => {
        const pis = ROUTE_PI.map(p => p.slice());
        const drag = P(t, 7.2, 8.6);
        pis[2] = [lerp(ROUTE_PI[2][0], 585, drag), lerp(ROUTE_PI[2][1], 380, drag)];
        const picks = [1.2, 1.9, 2.6, 3.3];
        segEls.forEach((s, i) => {
          s.setAttribute('x1', pis[i][0]); s.setAttribute('y1', pis[i][1]); s.setAttribute('x2', pis[i + 1][0]); s.setAttribute('y2', pis[i + 1][1]);
          op(s, t >= picks[i + 1] ? (t > 3.9 ? lerp(1, .45, L(t, 3.9, 4.6)) : 1) : 0);
        });
        const k = picks.findIndex(x => t < x);
        if (k > 0 && k < 4) {
          const a = pis[k - 1], b = pis[k], m = L(t, picks[k - 1], picks[k]);
          rubber.setAttribute('x1', a[0]); rubber.setAttribute('y1', a[1]);
          rubber.setAttribute('x2', lerp(a[0], b[0], m)); rubber.setAttribute('y2', lerp(a[1], b[1], m)); op(rubber, 1);
        } else op(rubber, 0);
        const geo = fillet(pis, ROUTE_R);
        routeEl.setAttribute('d', geo.d); reveal(routeEl, P(t, 3.9, 5.0));
        geo.curves.forEach((c, i) => {
          const lp = V.add(c.B, V.mul(V.norm(V.sub(c.B, c.mid)), 16));
          at(piLab[i].name, lp); at(piLab[i].r, [lp[0] - 14, lp[1] + 13]);
          piLab[i].r.textContent = 'R=' + c.R;
          op(piLab[i].name, L(t, 4.6, 5.0)); op(piLab[i].r, L(t, 4.8, 5.2));
          at(tdMarks[i * 2], c.TD); at(tdMarks[i * 2 + 1], c.TC);
          op(tdMarks[i * 2], L(t, 5.0, 5.3)); op(tdMarks[i * 2 + 1], L(t, 5.0, 5.3));
          const cells = tb.rowEls[i].querySelectorAll('text');
          cells[1].textContent = c.R; cells[2].textContent = f2(c.T * 2); cells[3].textContent = f2(c.K * 2);
          op(tb.rowEls[i], L(t, 5.4 + i * .3, 5.7 + i * .3));
        });
        op(tb.grp, L(t, 5.2, 5.5));
        grips.forEach((gp, i) => { at(gp, pis[i]); op(gp, t > 6.5 && t < 9.9 ? 1 : 0); });
        const sk = L(t, 10.4, 11.6);
        op(se, L(t, 10.3, 10.6));
        let dl = '', dr = '';
        for (let i = 0; i <= 40; i++) {
          const s = i / 40 * sk, x = 40 + s * 272, rise = clamp((s - .1) / .3, 0, 1) - clamp((s - .6) / .3, 0, 1);
          dl += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (106 - 32 * rise).toFixed(1);
          dr += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (106 + 12 * rise).toFixed(1);
        }
        seL.setAttribute('d', dl); seR.setAttribute('d', dr);
      };
    }
  };

  /* Tuyến cố định dùng cho các cảnh sau */
  function staticRoute(g, color, w) {
    const geo = fillet(ROUTE_PI, ROUTE_R);
    const el = S('path', { d: geo.d, fill: 'none', stroke: color || C.r, 'stroke-width': w || 2, pathLength: 1 }, g);
    return { el, geo, sm: sampler(el) };
  }

  /* ============ CỌC ============ */
  SC.coc = {
    dur: 11.5, sub: 0, stepAt: [0, 3.8, 5.6],
    steps: [{ t: .6, btn: 'Phát sinh cọc' }, { t: 3.8, btn: 'Cọc đặc biệt' }, { t: 5.6, btn: 'Nội suy cao độ', sub: 2 }, { t: 8.0, btn: 'Xuất bảng tọa độ', sub: 3 }, { t: 9.0, at: [690, 330], click: true }],
    cmd: [[0, 'TKTOOL: Cọc - Tuyến 1'], [.7, 'Phát sinh cọc: khoảng cách 20 m, cọc H, cọc Km'], [3.3, 'Đã tạo 54 cọc.'], [3.9, 'Chèn cọc đặc biệt TĐ, P, TC theo đường cong'],
      [5.7, 'Nội suy cao độ cọc từ lưới tam giác'], [7.6, 'Đã nội suy 60 cọc, 0 cọc nằm ngoài lưới'], [8.1, 'Xuất bảng tọa độ: chọn điểm đặt bảng:'], [9.1, 'Đã chèn bảng tọa độ VN-2000 (60 dòng)']],
    build(g) {
      bgGrid(g);
      const cg = S('g', {}, g); const cs = drawContours(cg, .28); cs.forEach(c => reveal(c.p, 1));
      const R = staticRoute(g); reveal(R.el, 1);
      const sk = S('g', {}, g);
      const stakes = [];
      for (let s = 0, i = 0; s <= R.sm.len; s += 20, i++) {
        const p = R.sm.at(s), d = R.sm.dir(s), n = [-d[1], d[0]];
        const km = i % 50 === 0, h = i % 5 === 0;
        const e = S('g', { opacity: 0 }, sk);
        const len = km ? 16 : h ? 10 : 6;
        S('line', { x1: p[0] - n[0] * len, y1: p[1] - n[1] * len, x2: p[0] + n[0] * len, y2: p[1] + n[1] * len, stroke: km ? C.y : C.w, 'stroke-width': km ? 1.6 : 1 }, e);
        let lab = null;
        if (h) {
          const ang = Math.atan2(n[1], n[0]) * 180 / Math.PI;
          const q = V.add(p, V.mul(n, -len - 3));
          lab = T(e, q[0], q[1], km ? 'Km' + (i / 50) : 'H' + ((i / 5) % 10), { 'font-size': km ? 10 : 8.5, fill: km ? C.y : C.w, transform: 'rotate(' + (ang + 180) + ' ' + q[0] + ' ' + q[1] + ')', 'font-weight': km ? 700 : 400, 'dominant-baseline': 'middle', 'text-anchor': 'start' });
        }
        const zt = T(e, 0, 0, f2(H(p[0], p[1])), { 'font-size': 8, fill: C.cy, opacity: 0 });
        const q2 = V.add(p, V.mul(n, len + 4)); const ang2 = Math.atan2(n[1], n[0]) * 180 / Math.PI;
        zt.setAttribute('x', q2[0]); zt.setAttribute('y', q2[1]); zt.setAttribute('transform', 'rotate(' + ang2 + ' ' + q2[0] + ' ' + q2[1] + ')'); zt.setAttribute('dominant-baseline', 'middle');
        stakes.push({ e, s, zt, h });
      }
      // cọc đặc biệt
      const spec = S('g', {}, g), specEls = [];
      R.geo.curves.forEach((c, i) => {
        [['TĐ', c.TD], ['P', c.mid], ['TC', c.TC]].forEach((o, k) => {
          const e = S('g', { opacity: 0 }, spec);
          S('circle', { cx: o[1][0], cy: o[1][1], r: 4.5, fill: 'none', stroke: C.m, 'stroke-width': 1.5 }, e);
          T(e, o[1][0] + 7, o[1][1] - 7, o[0] + (i + 1), { 'font-size': 10, fill: C.m, 'font-weight': 700 });
          specEls.push({ e, k: i * 3 + k });
        });
      });
      const rows = [];
      for (let i = 0; i < 8; i++) {
        const p = R.sm.at(i * 100);
        rows.push({ cells: [String(i + 1), i === 0 ? 'Km0' : 'H' + i, (1205320 + (450 - p[1]) * 2).toFixed(2), (586140 + p[0] * 2).toFixed(2)] });
      }
      const tb = table(g, 640, 322, [['STT', 30], ['Tên cọc', 50], ['X (VN2000)', 82], ['Y (VN2000)', 82]], 17, rows.slice(0, 6));
      op(tb.grp, 0);
      return t => {
        stakes.forEach(o => {
          const k = clamp((t - 1.0 - o.s / R.sm.len * 2.2) * 4, 0, 1); op(o.e, k);
          op(o.zt, clamp((t - 5.9 - o.s / R.sm.len * 1.6) * 4, 0, 1));
        });
        specEls.forEach(o => op(o.e, clamp((t - 4.0 - o.k * .2) * 4, 0, 1)));
        cs.forEach(c => c.p.setAttribute('opacity', t > 5.6 && t < 7.8 ? .55 : .28));
        op(tb.grp, t >= 9.0 ? 1 : 0);
        tb.rowEls.forEach((r, i) => op(r, clamp((t - 9.1 - i * .15) * 5, 0, 1)));
      };
    }
  };

  /* ============ TRẮC DỌC ============ */
  const TD = {
    x0: 150, x1: 860, Y: z => 300 - (z - 2) * 10.5,
    zg: x => 12 + 5 * Math.sin((x - 150) / 95) + 2.2 * Math.sin((x - 150) / 37 + 1) + (x - 150) / 140,
  };
  function tdDesign(pvx, pvz, Tv) {
    const lin = x => { for (let i = 0; i < pvx.length - 1; i++) if (x <= pvx[i + 1]) return lerp(pvz[i], pvz[i + 1], (x - pvx[i]) / (pvx[i + 1] - pvx[i])); return pvz[pvz.length - 1]; };
    return x => {
      for (let i = 1; i < pvx.length - 1; i++) {
        const a = pvx[i] - Tv, b = pvx[i] + Tv;
        if (x >= a && x <= b) { const u = (x - a) / (b - a), z1 = lin(a), z2 = lin(b); return (1 - u) * (1 - u) * z1 + 2 * u * (1 - u) * pvz[i] + u * u * z2; }
      }
      return lin(x);
    };
  }
  SC.tracdoc = {
    dur: 12.5, sub: 1, stepAt: [0, 3.9, 8.9],
    steps: [{ t: .5, btn: 'Vẽ trắc dọc', sub: 0 }, { t: 1.0, at: [60, 40], click: true }, { t: 3.9, btn: 'Kẻ đường đỏ', sub: 1 },
      { t: 4.4, at: [150, 205], click: true }, { t: 5.0, at: [360, 170], click: true }, { t: 5.6, at: [600, 214], click: true }, { t: 6.2, at: [860, 150], click: true },
      { t: 6.9, btn: 'Cong đứng' }, { t: 8.9, btn: 'Điền thiết kế' }, { t: 10.4, btn: 'Địa chất tuyến', sub: 0 }, { t: 11.5, at: [500, 280] }],
    cmd: [[0, 'TKTOOL: Trắc dọc - Tuyến 1'], [.6, 'Vẽ trắc dọc: tỉ lệ 1/1000 - 1/100, MSS 2.00. Chọn điểm đặt:'], [1.1, 'Đang vẽ trắc dọc tự nhiên 11 cọc...'],
      [4.0, 'Kẻ đường đỏ: chọn điểm đầu:'], [4.5, 'Chọn đỉnh tiếp theo [Cao độ/Độ dốc]:'], [7.0, 'Bố trí cong đứng: R lồi = 3000, R lõm = 2500'],
      [9.0, 'Điền cao độ thiết kế, độ dốc, đào đắp'], [10.5, 'Khai báo địa chất: 2 lớp theo lỗ khoan']],
    build(g) {
      const { x0, x1, Y, zg } = TD;
      const fr = S('g', {}, g);
      line(fr, 'M' + x0 + ' 40V310H' + x1, { stroke: C.w, 'stroke-width': 1 });
      const axis = S('g', {}, fr);
      for (let z = 5; z <= 25; z += 5) { const y = Y(z); S('line', { x1: x0 - 5, y1: y, x2: x0, y2: y, stroke: C.w }, axis); T(axis, x0 - 8, y + 3, f2(z), { 'font-size': 8.5, fill: C.w, 'text-anchor': 'end' }); }
      const rowsY = [318, 340, 362, 384, 406, 428], rowsN = ['Tên cọc', 'Cao độ thiết kế', 'Cao độ tự nhiên', 'Khoảng cách lẻ', 'Lý trình'];
      const band = S('g', {}, g);
      rowsY.forEach(y => S('line', { x1: 20, y1: y, x2: x1, y2: y, stroke: C.g, 'stroke-width': .8 }, band));
      S('line', { x1: 20, y1: 318, x2: 20, y2: 428, stroke: C.g }, band); S('line', { x1: x0, y1: 318, x2: x0, y2: 428, stroke: C.g }, band);
      rowsN.forEach((n, i) => T(band, 26, rowsY[i] + 15, n, { 'font-size': 9.5, fill: C.w }));
      T(band, 26, 304, 'MSS: 2.00', { 'font-size': 9.5, fill: C.y });
      const xs = []; for (let x = x0; x <= x1 + .1; x += 71) xs.push(x);
      const cols = xs.map((x, i) => {
        const e = S('g', { opacity: 0 }, g);
        S('line', { x1: x, y1: Y(zg(x)), x2: x, y2: 428, stroke: '#55606C', 'stroke-dasharray': '3 3' }, e);
        T(e, x, rowsY[0] + 15, i === 0 ? 'Km0' : 'H' + i, { 'font-size': 9, fill: C.w, 'text-anchor': 'middle' });
        T(e, x, rowsY[2] + 15, f2(zg(x)), { 'font-size': 9, fill: C.w, 'text-anchor': 'middle' });
        T(e, x, rowsY[3] + 15, i ? '100.00' : '', { 'font-size': 9, fill: C.g, 'text-anchor': 'middle' });
        T(e, x, rowsY[4] + 15, 'Km0+' + String(i * 100).padStart(3, '0'), { 'font-size': 8.5, fill: C.g, 'text-anchor': 'middle' });
        const dz = T(g, x, rowsY[1] + 15, '', { 'font-size': 9, fill: C.r, 'text-anchor': 'middle', opacity: 0 });
        return { e, dz, x };
      });
      let gd = ''; for (let x = x0; x <= x1; x += 3) gd += (x === x0 ? 'M' : 'L') + x + ' ' + Y(zg(x)).toFixed(1);
      // địa chất
      const geo = S('g', { opacity: 0 }, g);
      const defs = S('defs', {}, g);
      const pid = 'hat' + Math.random().toString(36).slice(2, 7);
      const pat = S('pattern', { id: pid, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      S('line', { x1: 0, y1: 0, x2: 0, y2: 7, stroke: '#8C6A3F', 'stroke-width': 1 }, pat);
      const pid2 = pid + 'b'; const pat2 = S('pattern', { id: pid2, width: 6, height: 6, patternUnits: 'userSpaceOnUse' }, defs);
      S('circle', { cx: 3, cy: 3, r: .9, fill: '#9C8A5A' }, pat2);
      let l1 = '', l2 = '', back1 = '', back2 = '';
      const z1 = x => zg(x) - 3 - .8 * Math.sin(x / 70), z2 = x => zg(x) - 7.5 + 1.2 * Math.sin(x / 110);
      const yc = v => Math.min(v, 310);
      for (let x = x0; x <= x1; x += 5) { l1 += (x === x0 ? 'M' : 'L') + x + ' ' + Y(zg(x)).toFixed(1); }
      for (let x = x1; x >= x0; x -= 5) back1 += 'L' + x + ' ' + yc(Y(z1(x))).toFixed(1);
      for (let x = x0; x <= x1; x += 5) l2 += (x === x0 ? 'M' : 'L') + x + ' ' + yc(Y(z1(x))).toFixed(1);
      for (let x = x1; x >= x0; x -= 5) back2 += 'L' + x + ' ' + yc(Y(z2(x))).toFixed(1);
      S('path', { d: l1 + back1 + 'Z', fill: 'url(#' + pid + ')', stroke: 'none' }, geo);
      S('path', { d: l2 + back2 + 'Z', fill: 'url(#' + pid2 + ')', stroke: '#8C6A3F', 'stroke-width': .6 }, geo);
      const lb1 = S('g', {}, geo); S('rect', { x: 250, y: 262, width: 118, height: 16, rx: 3, fill: '#2B323B' }, lb1); T(lb1, 256, 274, 'Lớp 1: Sét pha, dẻo cứng', { 'font-size': 8.5, fill: '#E2C48F' });
      const lb2 = S('g', {}, geo); S('rect', { x: 600, y: 282, width: 104, height: 16, rx: 3, fill: '#2B323B' }, lb2); T(lb2, 606, 294, 'Lớp 2: Cát hạt trung', { 'font-size': 8.5, fill: '#E2C48F' });
      const ground = line(g, gd, { stroke: C.gr, 'stroke-width': 1.6 });
      const cutF = S('path', { fill: 'rgba(255,90,82,.22)', stroke: 'none', opacity: 0 }, g);
      const fillF = S('path', { fill: 'rgba(91,155,255,.25)', stroke: 'none', opacity: 0 }, g);
      const red = S('path', { fill: 'none', stroke: C.r, 'stroke-width': 2 }, g);
      const pvx = [150, 360, 600, 860], pvz = [(300 - 205) / 10.5 + 2, (300 - 170) / 10.5 + 2, (300 - 214) / 10.5 + 2, (300 - 150) / 10.5 + 2];
      const picks = [4.4, 5.0, 5.6, 6.2];
      const gLab = S('g', {}, g), gl = [0, 1, 2].map(i => T(gLab, 0, 0, '', { 'font-size': 9.5, fill: C.r, 'text-anchor': 'middle', opacity: 0 }));
      const vc = [1, 2].map(i => { const e = S('g', { opacity: 0 }, g); const tx = T(e, pvx[i], Y(pvz[i]) - 14, '', { 'font-size': 9, fill: C.o, 'text-anchor': 'middle' }); S('circle', { cx: pvx[i], cy: Y(pvz[i]), r: 3, fill: 'none', stroke: C.o }, e); return { e, tx }; });
      vc[0].tx.textContent = 'R = 3000  T = 52.1'; vc[1].tx.textContent = 'R = 2500  T = 48.6';
      const pvG = pvx.map((x, i) => { const m = S('rect', { x: x - 3.5, y: Y(pvz[i]) - 3.5, width: 7, height: 7, fill: 'none', stroke: C.r, 'stroke-width': 1.2, opacity: 0 }, g); return m; });
      return t => {
        op(fr, P(t, .9, 1.3)); op(band, P(t, 1.0, 1.5));
        reveal(ground, P(t, 1.4, 2.9));
        cols.forEach((c, i) => op(c.e, clamp((t - 1.6 - i * .12) * 5, 0, 1)));
        const Tv = 52 * P(t, 7.0, 7.8);
        const dfun = tdDesign(pvx, pvz, Math.max(Tv, .01));
        // đường đỏ đang kẻ
        const k = picks.findIndex(x => t < x);
        let n = k === -1 ? 4 : k;
        let d = '';
        if (n >= 1) {
          if (t >= 7.0) { for (let x = x0; x <= x1; x += 4) d += (x === x0 ? 'M' : 'L') + x + ' ' + Y(dfun(x)).toFixed(1); }
          else {
            for (let i = 0; i < n; i++) d += (i ? 'L' : 'M') + pvx[i] + ' ' + Y(pvz[i]).toFixed(1);
            if (n < 4 && n >= 1) { const m = L(t, picks[n - 1], picks[n]); d += 'L' + lerp(pvx[n - 1], pvx[n], m) + ' ' + Y(lerp(pvz[n - 1], pvz[n], m)).toFixed(1); }
          }
        }
        red.setAttribute('d', d);
        pvG.forEach((m, i) => op(m, t >= picks[i] && t < 7.4 ? 1 : 0));
        gl.forEach((e, i) => {
          const xm = (pvx[i] + pvx[i + 1]) / 2, zm = (pvz[i] + pvz[i + 1]) / 2;
          const ig = (pvz[i + 1] - pvz[i]) / ((pvx[i + 1] - pvx[i]) * 100 / 71) * 100;
          e.setAttribute('x', xm); e.setAttribute('y', Y(zm) - 8); e.textContent = 'i = ' + (ig >= 0 ? '+' : '') + f2(ig) + '%';
          op(e, L(t, 6.3, 6.7));
        });
        vc.forEach(v => op(v.e, L(t, 7.6, 8.0)));
        let fd = '', fb = '', cd = '', cb = '';
        for (let x = x0; x <= x1; x += 4) {
          const a = dfun(x), b = zg(x);
          fd += (x === x0 ? 'M' : 'L') + x + ' ' + Y(a).toFixed(1); fb = 'L' + x + ' ' + Y(Math.min(a, b)).toFixed(1) + fb;
          cd += (x === x0 ? 'M' : 'L') + x + ' ' + Y(Math.max(a, b)).toFixed(1); cb = 'L' + x + ' ' + Y(a).toFixed(1) + cb;
        }
        fillF.setAttribute('d', fd + fb + 'Z'); cutF.setAttribute('d', cd + cb + 'Z');
        op(fillF, L(t, 8.0, 8.6)); op(cutF, L(t, 8.0, 8.6));
        cols.forEach((c, i) => { c.dz.textContent = t > 6.2 ? f2(dfun(c.x)) : ''; op(c.dz, clamp((t - 9.1 - i * .1) * 5, 0, 1)); });
        op(geo, P(t, 10.6, 11.4));
      };
    }
  };

  /* ============ MẶT CẮT NGANG ============ */
  function mcGeom(cx, cy, k, W, kv) {
    W = W || 30; kv = kv || 1;
    const zc = 12.0, zg = o => 11.0 + .12 * o + .28 * Math.sin(o / 2.7) + .14 * Math.sin(o / 1.1 + 1);
    const X = o => cx + o * k, Yz = z => cy - (z - zc) * k * kv;
    const eL = zc - .02 * 7 - .04, eR = eL; // mép lề
    const des = [[0, zc], [7, zc - .14], [8, eL]];
    const desL = [[0, zc], [-7, zc - .14], [-8, eL]];
    // trái: đắp 1:1.5
    let o = -8, z = eL; while (z > zg(o) && o > -40) { o -= .02; z = eL - (-8 - o) / 1.5; }
    desL.push([o, z]);
    // phải: rãnh + đào 1:1
    const r1 = [8.6, eR - .6], r2 = [9.0, eR - .6];
    des.push(r1, r2);
    let o2 = 9.0, z2 = eR - .6; while (z2 < zg(o2) && o2 < 40) { o2 += .02; z2 = eR - .6 + (o2 - 9); }
    des.push([o2, z2]);
    const design = desL.slice().reverse().concat(des.slice(1));
    const dz = oo => { for (let i = 0; i < design.length - 1; i++) { const a = design[i], b = design[i + 1]; if (oo >= a[0] && oo <= b[0]) return lerp(a[1], b[1], (oo - a[0]) / ((b[0] - a[0]) || 1)); } return null; };
    let fd = '', fb = '', cd = '', cb = '', fA = 0, cA = 0;
    const oL = design[0][0], oR = design[design.length - 1][0];
    for (let q = oL; q <= oR + 1e-6; q += .1) {
      const a = dz(q), b = zg(q);
      fd += (fd ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Yz(a).toFixed(1); fb = 'L' + X(q).toFixed(1) + ' ' + Yz(Math.min(a, b)).toFixed(1) + fb;
      cd += (cd ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Yz(Math.max(a, b)).toFixed(1); cb = 'L' + X(q).toFixed(1) + ' ' + Yz(a).toFixed(1) + cb;
      fA += Math.max(0, a - b) * .1; cA += Math.max(0, b - a) * .1;
    }
    let gd = ''; for (let q = -W; q <= W + 1e-6; q += .25) gd += (q === -W ? 'M' : 'L') + X(q).toFixed(1) + ' ' + Yz(zg(q)).toFixed(1);
    return { zc, zg, X, Yz, design, desL, des, toeL: desL[desL.length - 1], topR: des[des.length - 1], fill: fd + fb + 'Z', cut: cd + cb + 'Z', fA, cA, ground: gd, k };
  }
  function drawSection(g, m, opt) {
    opt = opt || {};
    const o = {};
    o.ground = line(g, m.ground, { stroke: C.gr, 'stroke-width': 1.5 });
    o.fillH = S('path', { d: m.fill, fill: 'rgba(91,155,255,.28)', opacity: 0 }, g);
    o.cutH = S('path', { d: m.cut, fill: 'rgba(255,90,82,.28)', opacity: 0 }, g);
    // kết cấu áo đường
    const lay = S('g', { opacity: 0 }, g);
    const depths = [.22, .5, .85], cols = ['#5A5A5A', '#7A6A52', '#8E7B5B'];
    const surf = [[-8, m.desL[2][1]], [-7, m.desL[1][1]], [0, m.zc], [7, m.des[1][1]], [8, m.des[2][1]]];
    let prev = surf.map(p => [p[0], p[1]]);
    depths.forEach((dd, i) => {
      const low = surf.map(p => [p[0] + (p[0] < 0 ? .3 * (i + 1) : -.3 * (i + 1)) * 0, p[1] - dd]);
      const poly = prev.concat(low.slice().reverse());
      S('polygon', { points: pts(poly.map(p => [m.X(p[0]), m.Yz(p[1])])), fill: cols[i], opacity: .75, stroke: '#AFA48E', 'stroke-width': .5 }, lay);
      prev = low;
    });
    o.lay = lay;
    o.surfL = line(g, polyD([[-8, m.desL[2][1]], [-7, m.desL[1][1]], [0, m.zc]].map(p => [m.X(p[0]), m.Yz(p[1])])), { stroke: C.r, 'stroke-width': 1.8 });
    o.surfR = line(g, polyD([[0, m.zc], [7, m.des[1][1]], [8, m.des[2][1]]].map(p => [m.X(p[0]), m.Yz(p[1])])), { stroke: C.r, 'stroke-width': 1.8 });
    o.slL = line(g, polyD([m.desL[2], m.desL[3]].map(p => [m.X(p[0]), m.Yz(p[1])])), { stroke: C.r, 'stroke-width': 1.5 });
    o.slR = line(g, polyD(m.des.slice(2).map(p => [m.X(p[0]), m.Yz(p[1])])), { stroke: C.r, 'stroke-width': 1.5 });
    // vét hữu cơ
    let vd = ''; for (let q = m.toeL[0]; q <= -3; q += .2) vd += (vd ? 'L' : 'M') + m.X(q).toFixed(1) + ' ' + m.Yz(m.zg(q) - .3).toFixed(1);
    o.vhc = S('path', { d: vd, fill: 'none', stroke: C.br, 'stroke-width': 1.3, 'stroke-dasharray': '5 3', opacity: 0 }, g);
    S('line', { x1: m.X(0), y1: m.Yz(m.zc) - 40, x2: m.X(0), y2: m.Yz(m.zg(0)) + 30, stroke: '#6C7783', 'stroke-dasharray': '10 3 2 3', 'stroke-width': .8 }, g);
    return o;
  }
  SC.matcat = {
    dur: 12.5, sub: 1, stepAt: [0, 2.4, 4.8],
    steps: [{ t: .5, btn: 'Vẽ mặt cắt', sub: 0 }, { t: 2.4, btn: 'Tạo mặt cắt điển hình', sub: 1 }, { t: 4.8, btn: 'Taluy, rãnh' }, { t: 7.4, btn: 'Vét hữu cơ' }, { t: 8.2, at: [260, 268], click: true }, { t: 10.2, btn: 'Sắp xếp', sub: 0 }, { t: 11.6, at: [600, 300] }],
    cmd: [[0, 'TKTOOL: Mặt cắt ngang - Tuyến 1'], [.6, 'Vẽ mặt cắt tự nhiên 60 cọc, bề rộng 30 m mỗi bên'], [2.5, 'Áp mặt cắt điển hình MCĐH-1: 2 làn x 3.5 m, lề 1.0 m'],
      [4.0, 'Khuôn áo đường: BTNC 12.5 7 cm / CPĐD loại I 18 cm / CPĐD loại II 30 cm'], [4.9, 'Taluy đắp 1:1.5, rãnh dọc + taluy đào 1:1, tự tìm giao tự nhiên'],
      [7.5, 'Vét hữu cơ 30 cm dưới phạm vi đắp. Chọn phạm vi:'], [8.9, 'Diện tích: đắp 21.84 m2, đào 1.92 m2'], [10.3, 'Sắp xếp mặt cắt: tự xuống hàng, dời cột khi đè nhau']],
    build(g) {
      bgGrid(g);
      const uid = 'mc' + Math.random().toString(36).slice(2, 7);
      const all = S('g', {}, g);
      const inner = S('g', { id: uid }, all);
      const m = mcGeom(470, 205, 22, 19);
      const o = drawSection(inner, m);
      // bảng dưới mặt cắt
      const band = S('g', { opacity: 0 }, inner);
      [360, 382, 404].forEach(y => S('line', { x1: 40, y1: y, x2: 900, y2: y, stroke: C.g, 'stroke-width': .7 }, band));
      T(band, 46, 376, 'Cao độ tự nhiên', { 'font-size': 9, fill: C.w }); T(band, 46, 398, 'Khoảng cách', { 'font-size': 9, fill: C.w });
      const miaG = S('g', { opacity: 0 }, inner);
      for (let q = -15; q <= 15; q += 5) {
        const x = m.X(q), y = m.Yz(m.zg(q));
        S('circle', { cx: x, cy: y, r: 2.2, fill: 'none', stroke: C.cy }, miaG);
        S('line', { x1: x, y1: y, x2: x, y2: 360, stroke: '#4E5965', 'stroke-dasharray': '2 3' }, miaG);
        T(miaG, x, 376, f2(m.zg(q)), { 'font-size': 8.5, fill: C.w, 'text-anchor': 'middle' });
        T(miaG, x, 398, Math.abs(q).toFixed(2), { 'font-size': 8.5, fill: C.g, 'text-anchor': 'middle' });
      }
      const title = T(inner, 470, 34, 'MẶT CẮT NGANG CỌC H5  -  Km0+500', { 'font-size': 12, fill: C.w, 'text-anchor': 'middle', 'font-weight': 700 });
      const sl1 = T(inner, m.X(-12), m.Yz(m.zc - 1.6), '1:1.5', { 'font-size': 10, fill: C.y, opacity: 0 });
      const sl2 = T(inner, m.X(9.6), m.Yz(m.zc + .3), '1:1', { 'font-size': 10, fill: C.y, opacity: 0 });
      const lays = S('g', { opacity: 0 }, inner);
      ['BTNC 12.5 dày 7 cm', 'CPĐD loại I dày 18 cm', 'CPĐD loại II dày 30 cm'].forEach((s, i) => {
        const y0 = m.Yz(m.zc - [.1, .36, .68][i]);
        S('path', { d: 'M' + m.X(2 + i * 1.3) + ' ' + y0 + 'L' + (m.X(2 + i * 1.3) + 40) + ' ' + (106 + i * 16) + 'H' + 790, stroke: C.g, 'stroke-width': .7, fill: 'none' }, lays);
        T(lays, 790, 103 + i * 16, s, { 'font-size': 9, fill: C.w, 'text-anchor': 'end' });
      });
      const info = S('g', { opacity: 0 }, inner);
      S('rect', { x: 56, y: 60, width: 150, height: 58, rx: 4, fill: '#1B2128', stroke: '#3E4955' }, info);
      T(info, 66, 78, 'CĐTK tim  ' + f2(m.zc), { 'font-size': 9.5, fill: C.r });
      T(info, 66, 94, 'CĐTN tim  ' + f2(m.zg(0)), { 'font-size': 9.5, fill: C.gr });
      T(info, 66, 110, 'Fđắp ' + f2(m.fA) + '  Fđào ' + f2(m.cA), { 'font-size': 9.5, fill: C.w });
      const thumbs = S('g', {}, g), th = [];
      const cells = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
      cells.forEach((c, i) => {
        if (i === 0) return;
        const e = S('g', { opacity: 0 }, thumbs);
        const u = S('use', { href: '#' + uid }, e);
        u.setAttribute('transform', 'translate(' + (30 + c[0] * 290) + ',' + (20 + c[1] * 215) + ') scale(.3,' + (.3 * (1 + (i % 3 - 1) * .08)) + ')');
        th.push({ e, c });
      });
      const names = S('g', {}, g);
      cells.forEach((c, i) => { const n = T(names, 30 + c[0] * 290 + 140, 20 + c[1] * 215 + 140, 'H' + (5 + i), { 'font-size': 10, fill: C.y, 'text-anchor': 'middle', opacity: 0 }); th[i - 1] ? th[i - 1].n = n : (th.first = n); });
      return t => {
        reveal(o.ground, P(t, .8, 1.9)); op(miaG, L(t, 1.2, 1.8)); op(band, L(t, 1.0, 1.4));
        reveal(o.surfL, P(t, 2.6, 3.2)); reveal(o.surfR, P(t, 2.6, 3.2));
        op(o.lay, L(t, 3.4, 4.0)); op(lays, L(t, 3.8, 4.3));
        reveal(o.slL, P(t, 5.0, 6.0)); reveal(o.slR, P(t, 5.0, 6.0));
        op(sl1, L(t, 6.0, 6.3)); op(sl2, L(t, 6.0, 6.3));
        op(o.vhc, L(t, 7.6, 8.2));
        op(o.fillH, L(t, 8.6, 9.2)); op(o.cutH, L(t, 8.6, 9.2)); op(info, L(t, 8.8, 9.3));
        const s = P(t, 10.4, 11.2);
        all.setAttribute('transform', 'translate(' + (30 * s) + ',' + (20 * s) + ') scale(' + (1 - .7 * s) + ')');
        op(title, 1 - s * .9);
        th.forEach((o2, i) => { op(o2.e, clamp((t - 11.0 - i * .12) * 5, 0, 1)); if (o2.n) op(o2.n, clamp((t - 11.0 - i * .12) * 5, 0, 1)); });
        if (th.first) op(th.first, L(t, 11.0, 11.2));
      };
    }
  };

  /* ============ KHỐI LƯỢNG ============ */
  SC.kluong = {
    dur: 11.5, sub: 0, stepAt: [0, 2.3, 5.0],
    steps: [{ t: .5, btn: 'Lập mã diện tích' }, { t: 2.3, btn: 'Hatch preview' }, { t: 5.0, btn: 'Tính khối lượng', sub: 1 }, { t: 9.6, btn: 'Xuất Excel', sub: 2 }, { t: 10.8, at: [800, 400] }],
    cmd: [[0, 'TKTOOL: Khối lượng - Tuyến 1'], [.6, 'Lập mã diện tích: DAP_K95 = KHUON - TN - VHC'], [2.4, 'Xem trước vùng tính (Hatch preview)'],
      [5.1, 'Tính khối lượng 60 mặt cắt theo phương pháp trung bình mặt cắt'], [8.9, 'Tổng: đào 482.6 m3, đắp 3 105.4 m3'], [9.7, 'Đã xuất Bang_KL_Tuyen1.xlsx']],
    build(g) {
      bgGrid(g);
      const m = mcGeom(255, 240, 14, 17, 1.8);
      const o = drawSection(g, m);
      reveal(o.ground, 1); reveal(o.surfL, 1); reveal(o.surfR, 1); reveal(o.slL, 1); reveal(o.slR, 1); op(o.lay, 1); op(o.vhc, 1);
      const box = S('g', { opacity: 0 }, g);
      S('rect', { x: 24, y: 24, width: 452, height: 66, rx: 6, fill: '#F5F7FA' }, box);
      T(box, 36, 44, 'Mã diện tích', { 'font-size': 10, fill: '#475569', 'font-weight': 700 });
      const formula = T(box, 36, 70, '', { 'font-size': 13, fill: '#0E1726', 'font-family': 'Consolas, monospace' });
      const full = 'DAP_K95 = KHUON - TN - VHC';
      const tags = [
        { p: o.fillH, x: m.X(-9), y: m.Yz(m.zc - 1.2), s: 'DAP_K95  F = ' + f2(m.fA), c: C.b },
        { p: o.cutH, x: m.X(10), y: m.Yz(m.zc + .9), s: 'DAO_C3  F = ' + f2(m.cA), c: C.r },
        { p: o.vhc, x: m.X(-15), y: m.Yz(m.zg(-15) - 1.0), s: 'VHC  F = 4.36', c: C.br },
        { p: o.lay, x: m.X(1), y: m.Yz(m.zc - 1.5), s: 'KC_AD  F = 9.53', c: C.g }
      ].map(o2 => { const e = S('g', { opacity: 0 }, g); S('rect', { x: o2.x - 4, y: o2.y - 11, width: o2.s.length * 5.6 + 8, height: 15, rx: 3, fill: '#11161C', stroke: o2.c }, e); T(e, o2.x, o2.y, o2.s, { 'font-size': 9, fill: o2.c }); return { e, o: o2 }; });
      const rows = [], vals = [];
      let sd = 0, sf = 0;
      for (let i = 0; i < 8; i++) {
        const fc = Math.max(0, 1.9 + 1.5 * Math.sin(i * .9)), ff = 21.8 + 6 * Math.cos(i * .7);
        const vd = i ? (fc + vals[i - 1][0]) / 2 * 20 : 0, vf = i ? (ff + vals[i - 1][1]) / 2 * 20 : 0;
        vals.push([fc, ff]); sd += vd; sf += vf;
        rows.push({ cells: [i ? 'H' + i : 'Km0', i ? '20.00' : '0.00', f2(fc), f2(ff), f1(vd), f1(vf)], color: [0, 0, C.r, C.b, C.r, C.b] });
      }
      rows.push({ cells: ['Tổng', '140.00', '', '', f1(sd), f1(sf)], total: true });
      const tb = table(g, 500, 70, [['Cọc', 46], ['K.cách', 52], ['F đào', 56], ['F đắp', 56], ['V đào', 74], ['V đắp', 80]], 19, rows);
      op(tb.grp, 0);
      T(g, 500, 58, 'BẢNG KHỐI LƯỢNG ĐÀO ĐẮP', { 'font-size': 11, fill: C.w, 'font-weight': 700 });
      const xl = S('g', { opacity: 0 }, g);
      S('rect', { x: 0, y: 0, width: 46, height: 54, rx: 5, fill: '#1E7B45' }, xl);
      S('path', { d: 'M10 14h26M10 24h26M10 34h26M10 44h26M22 10v38', stroke: '#CFEBDA', 'stroke-width': 1.2 }, xl);
      const xlt = T(g, 0, 0, 'Bang_KL_Tuyen1.xlsx', { 'font-size': 10, fill: '#8FE0AE', opacity: 0, 'text-anchor': 'end' });
      return t => {
        op(box, L(t, .6, .9));
        formula.textContent = full.slice(0, Math.round(full.length * L(t, .8, 2.0)));
        tags.forEach((o2, i) => { const k = L(t, 2.6 + i * .5, 3.0 + i * .5); if (o2.o.p.tagName === 'path' && o2.o.p !== o.vhc) op(o2.o.p, Math.max(k, t > 5 ? 1 : 0)); op(o2.e, k); });
        op(tb.grp, L(t, 5.1, 5.3));
        tb.rowEls.forEach((r, i) => op(r, clamp((t - 5.4 - i * .38) * 4, 0, 1)));
        const k = P(t, 9.8, 10.6);
        xl.setAttribute('transform', 'translate(' + lerp(680, 830, k) + ',' + lerp(170, 370, k) + ') scale(' + lerp(.6, 1, k) + ')');
        op(xl, t > 9.7 ? 1 : 0);
        xlt.setAttribute('x', 820); xlt.setAttribute('y', 440); op(xlt, L(t, 10.6, 10.9));
      };
    }
  };

  /* ============ 3D VIEW ============ */
  SC.matbang = {
    dur: 13, sub: 1, stepAt: [0, 5.6, 7.2],
    steps: [{ t: .5, btn: 'Dựng 3D tuyến', sub: 1 }, { t: 5.6, btn: 'Xuất mô phỏng', sub: 0 }, { t: 7.2, btn: 'Ao hồ, sông suối' }, { t: 8.0, at: [700, 330], click: true }, { t: 9.0, at: [500, 200] }],
    cmd: [[0, 'TKTOOL: 3D View - Tuyến 1'], [.6, 'Dựng mặt đường, lề, taluy 3D từ mặt cắt thiết kế'], [4.8, 'Đã dựng 3D tuyến: 60 mặt cắt'],
      [5.7, 'Mô phỏng 3D: địa hình, ảnh vệ tinh, cây, nhà, xe chạy'], [7.3, 'Thêm mặt nước: chọn ranh ao hồ'], [8.6, 'Đã xuất Tuyen1_MoPhong3D.html']],
    build(g) {
      const N = 26, M = 18;
      const h3 = (x, y) => 4.2 * Math.sin(x * 5.2 + .4) * Math.cos(y * 3.4) + 3 * Math.sin((x + y) * 3.1) + 2.2 * Math.cos(x * 9 - y * 4);
      const road = []; for (let i = 0; i <= 80; i++) { const x = .04 + i / 80 * .92; road.push([x, .5 + .17 * Math.sin(x * 5.5 - .5)]); }
      const zr = road.map((p, i) => { let s = 0, n = 0; for (let k = -10; k <= 10; k++) { const q = road[clamp(i + k, 0, 80)]; s += h3(q[0], q[1]); n++; } return s / n + .6; });
      const nrm = road.map((p, i) => { const a = road[clamp(i - 1, 0, 80)], b = road[clamp(i + 1, 0, 80)]; const d = V.norm([b[0] - a[0], b[1] - a[1]]); return [-d[1], d[0]]; });
      const rows = [], cols = [];
      const tg = S('g', {}, g);
      for (let j = 0; j <= M; j++) rows.push(S('path', { fill: 'none', stroke: '#3F6B4B', 'stroke-width': .8 }, tg));
      for (let i = 0; i <= N; i++) cols.push(S('path', { fill: 'none', stroke: '#3F6B4B', 'stroke-width': .8 }, tg));
      const water = S('path', { fill: 'rgba(64,150,230,.45)', stroke: '#6FB6FF', 'stroke-width': 1, opacity: 0 }, g);
      const talL = S('path', { fill: 'rgba(160,120,70,.55)', stroke: 'none' }, g), talR = S('path', { fill: 'rgba(160,120,70,.55)', stroke: 'none' }, g);
      const rd = S('path', { fill: '#4A4F57', stroke: '#C9CED6', 'stroke-width': .8 }, g);
      const cl = S('path', { fill: 'none', stroke: '#F2F2F2', 'stroke-width': 1, 'stroke-dasharray': '6 6' }, g);
      let seed = 3; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const trees = []; while (trees.length < 34) { const x = rnd(), y = rnd(); const ry = .5 + .17 * Math.sin(x * 5.5 - .5); if (Math.abs(y - ry) > .09 && !(x > .62 && y > .7)) trees.push({ x, y, e: S('g', { opacity: 0 }, g), r: 3 + rnd() * 3 }); }
      trees.forEach(tr => { tr.trunk = S('line', { stroke: '#7A5A3A', 'stroke-width': 1.3 }, tr.e); tr.crown = S('circle', { r: tr.r, fill: '#2E8B57', stroke: '#5BC489', 'stroke-width': .6 }, tr.e); });
      const cars = [0, .45].map((u, i) => ({ u, e: S('path', { fill: i ? '#FFB020' : '#E53935', stroke: '#fff', 'stroke-width': .5, opacity: 0 }, g) }));
      const lab = T(g, 24, 32, 'Mô phỏng 3D - Tuyen1_MoPhong3D.html', { 'font-size': 11, fill: C.w, opacity: 0 });
      return t => {
        const a = -.55 + t * .045;
        const cs = Math.cos(a), sn = Math.sin(a);
        const pr = (x, y, z) => { const cx = x - .5, cy = y - .5, xr = cx * cs - cy * sn, yr = cx * sn + cy * cs; return [450 + xr * 640, 235 + yr * 290 - z * 7.5]; };
        const tv = P(t, .6, 2.0);
        for (let j = 0; j <= M; j++) { let d = ''; for (let i = 0; i <= N; i++) { const x = i / N, y = j / M, p = pr(x, y, h3(x, y) * tv); d += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); } rows[j].setAttribute('d', d); }
        for (let i = 0; i <= N; i++) { let d = ''; for (let j = 0; j <= M; j++) { const x = i / N, y = j / M, p = pr(x, y, h3(x, y) * tv); d += (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); } cols[i].setAttribute('d', d); }
        tg.setAttribute('opacity', .35 + .65 * tv);
        const n = Math.round(80 * P(t, 2.2, 4.4));
        const W = .028, TW = .07;
        let dl = '', dr = '', tl = '', tlb = '', tr2 = '', trb = '', dc = '';
        for (let i = 0; i <= n; i++) {
          const p = road[i], q = nrm[i], z = zr[i];
          const L1 = pr(p[0] + q[0] * W, p[1] + q[1] * W, z), R1 = pr(p[0] - q[0] * W, p[1] - q[1] * W, z);
          const xL = p[0] + q[0] * TW, yL = p[1] + q[1] * TW, xR = p[0] - q[0] * TW, yR = p[1] - q[1] * TW;
          const L2 = pr(xL, yL, h3(xL, yL)), R2 = pr(xR, yR, h3(xR, yR)), Cc = pr(p[0], p[1], z + .02);
          dl += (i ? 'L' : 'M') + L1[0].toFixed(1) + ' ' + L1[1].toFixed(1); dr = 'L' + R1[0].toFixed(1) + ' ' + R1[1].toFixed(1) + dr;
          tl += (i ? 'L' : 'M') + L1[0].toFixed(1) + ' ' + L1[1].toFixed(1); tlb = 'L' + L2[0].toFixed(1) + ' ' + L2[1].toFixed(1) + tlb;
          tr2 += (i ? 'L' : 'M') + R1[0].toFixed(1) + ' ' + R1[1].toFixed(1); trb = 'L' + R2[0].toFixed(1) + ' ' + R2[1].toFixed(1) + trb;
          dc += (i ? 'L' : 'M') + Cc[0].toFixed(1) + ' ' + Cc[1].toFixed(1);
        }
        rd.setAttribute('d', n ? dl + dr + 'Z' : ''); cl.setAttribute('d', n ? dc : '');
        const tk = L(t, 3.4, 4.8);
        talL.setAttribute('d', n ? tl + tlb + 'Z' : ''); talR.setAttribute('d', n ? tr2 + trb + 'Z' : '');
        op(talL, tk); op(talR, tk);
        trees.forEach((tr, i) => {
          const z = h3(tr.x, tr.y), b = pr(tr.x, tr.y, z), c = pr(tr.x, tr.y, z + 1.6);
          tr.trunk.setAttribute('x1', b[0]); tr.trunk.setAttribute('y1', b[1]); tr.trunk.setAttribute('x2', c[0]); tr.trunk.setAttribute('y2', c[1]);
          tr.crown.setAttribute('cx', c[0]); tr.crown.setAttribute('cy', c[1] - tr.r * .6);
          op(tr.e, clamp((t - 5.9 - i * .03) * 4, 0, 1));
        });
        let wd = ''; for (let k = 0; k <= 24; k++) { const an = k / 24 * Math.PI * 2, x = .8 + .1 * Math.cos(an), y = .84 + .07 * Math.sin(an); const p = pr(x, y, -2.6); wd += (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
        water.setAttribute('d', wd + 'Z'); op(water, L(t, 8.0, 8.6));
        cars.forEach((c, k) => {
          const u = ((t - 6.2) * .09 + c.u) % 1; if (t < 6.2) { op(c.e, 0); return; }
          const fi = u * 80, i = Math.floor(fi), p = road[i], q = nrm[i], z = zr[i] + .25, dir = [q[1], -q[0]];
          const off = k ? -.012 : .012, ln = .016, wd2 = .008;
          const cx = p[0] + q[0] * off, cy = p[1] + q[1] * off;
          const cn = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(s => pr(cx + dir[0] * ln * s[0] + q[0] * wd2 * s[1], cy + dir[1] * ln * s[0] + q[1] * wd2 * s[1], z));
          c.e.setAttribute('d', 'M' + cn.map(p2 => p2[0].toFixed(1) + ' ' + p2[1].toFixed(1)).join('L') + 'Z'); op(c.e, 1);
        });
        op(lab, L(t, 5.8, 6.2));
      };
    }
  };

  /* ============ ATGT ============ */
  SC.atgt = {
    dur: 11.5, sub: 0, stepAt: [0, 6.2, 8.6],
    steps: [{ t: .5, btn: 'Vẽ vạch theo tuyến' }, { t: 1.0, at: [40, 250], click: true }, { t: 6.2, btn: 'Vẽ trụ biển báo', sub: 1 }, { t: 6.8, at: [250, 145], click: true }, { t: 7.4, at: [650, 365], click: true }, { t: 8.6, btn: 'Thống kê vạch sơn', sub: 0 }, { t: 10.4, at: [720, 220] }],
    cmd: [[0, 'TKTOOL: An toàn giao thông'], [.6, 'Vạch 1.1 (phân chia hai chiều). Chọn tuyến:'], [2.8, 'Vạch 1.2 (mép phần xe chạy), offset 3.50 m'], [4.3, 'Vạch 7.3 (người đi bộ qua đường), vạch 9.3 (mũi tên)'],
      [6.3, 'Vẽ trụ biển báo. Chọn vị trí trụ:'], [7.5, 'Chèn biển P.127, W.224 vào trụ'], [8.7, 'Thống kê vạch sơn, biển báo theo tuyến']],
    build(g) {
      g.appendChild(S('rect', { width: 900, height: 450, fill: '#22292F' }));
      const cen = x => 250 + 40 * Math.sin(x / 210);
      const pathAt = off => { let d = ''; for (let x = 0; x <= 900; x += 6) { const y = cen(x), s = 40 / 210 * Math.cos(x / 210), n = V.norm([-s, 1]); d += (x ? 'L' : 'M') + (x + n[0] * off).toFixed(1) + ' ' + (y + n[1] * off).toFixed(1); } return d; };
      S('path', { d: pathAt(-62) + 'L900 0L0 0Z', fill: '#2A3238' }, g);
      S('path', { d: pathAt(62) + 'L900 450L0 450Z', fill: '#2A3238' }, g);
      // đường nhánh
      S('rect', { x: 560, y: 0, width: 84, height: 200, fill: '#3A4047' }, g);
      S('path', { d: pathAt(-58) + 'L900 450L0 450Z', fill: 'none' }, g);
      const asph = S('path', { d: pathAt(-58), fill: 'none', stroke: '#3A4047', 'stroke-width': 0 }, g);
      S('path', { d: (() => { let d = ''; for (let x = 0; x <= 900; x += 6) { const y = cen(x), s = 40 / 210 * Math.cos(x / 210), n = V.norm([-s, 1]); d += (x ? 'L' : 'M') + (x - n[0] * 58).toFixed(1) + ' ' + (y - n[1] * 58).toFixed(1); } for (let x = 900; x >= 0; x -= 6) { const y = cen(x), s = 40 / 210 * Math.cos(x / 210), n = V.norm([-s, 1]); d += 'L' + (x + n[0] * 58).toFixed(1) + ' ' + (y + n[1] * 58).toFixed(1); } return d + 'Z'; })(), fill: '#3A4047' }, g);
      S('path', { d: pathAt(-58), fill: 'none', stroke: '#AEB6BF', 'stroke-width': 1 }, g);
      S('path', { d: pathAt(58), fill: 'none', stroke: '#AEB6BF', 'stroke-width': 1 }, g);
      const c11 = S('path', { d: pathAt(0), fill: 'none', stroke: '#F4F4F4', 'stroke-width': 2.4, 'stroke-dasharray': '22 18' }, g);
      const e1 = line(g, pathAt(-50), { stroke: '#F4F4F4', 'stroke-width': 2.2 }), e2 = line(g, pathAt(50), { stroke: '#F4F4F4', 'stroke-width': 2.2 });
      const mask = S('rect', { x: 0, y: 0, width: 0, height: 450, fill: '#000' }, null);
      const clipId = 'clp' + Math.random().toString(36).slice(2, 7);
      const cp = S('clipPath', { id: clipId }, g); const cpr = S('rect', { x: 0, y: 0, width: 0, height: 450 }, cp);
      c11.setAttribute('clip-path', 'url(#' + clipId + ')');
      const head = S('g', {}, g); S('rect', { x: -9, y: -6, width: 18, height: 12, rx: 3, fill: '#FFB020' }, head);
      const zebra = S('g', {}, g), zs = [];
      for (let i = 0; i < 8; i++) zs.push(S('rect', { x: 572 + i * 9.5, y: cen(602) - 74, width: 5, height: 26, fill: '#F4F4F4', opacity: 0 }, zebra));
      const arrows = [[200, 1], [420, 1], [330, -1], [760, -1]].map(a => {
        const x = a[0], y = cen(x) + a[1] * 25;
        return S('path', { d: a[1] > 0 ? `M${x - 22} ${y}h30v-5l10 8l-10 8v-5h-30z` : `M${x + 22} ${y}h-30v-5l-10 8l10 8v-5h30z`, fill: '#F4F4F4', opacity: 0, transform: `translate(0,${-8 * 0})` }, g);
      });
      const signs = [[250, 145, 'P.127'], [650, 365, 'W.224']].map((s, i) => {
        const e = S('g', { opacity: 0 }, g);
        S('line', { x1: s[0], y1: s[1], x2: s[0], y2: s[1] - 34, stroke: '#C9CED6', 'stroke-width': 2 }, e);
        S('circle', { cx: s[0], cy: s[1], r: 3, fill: '#C9CED6' }, e);
        const sg = S('g', { opacity: 0 }, e);
        if (i === 0) { S('circle', { cx: s[0], cy: s[1] - 48, r: 15, fill: '#fff', stroke: '#E53935', 'stroke-width': 4 }, sg); T(sg, s[0], s[1] - 43.5, '50', { 'font-size': 13, 'font-weight': 800, fill: '#111', 'text-anchor': 'middle' }); }
        else { S('path', { d: `M${s[0]} ${s[1] - 66}L${s[0] + 17} ${s[1] - 36}H${s[0] - 17}Z`, fill: '#FFD34D', stroke: '#E53935', 'stroke-width': 3, 'stroke-linejoin': 'round' }, sg); S('path', { d: `M${s[0]} ${s[1] - 55}v9M${s[0] - 4} ${s[1] - 44}l4 -4l4 4`, stroke: '#111', 'stroke-width': 1.6, fill: 'none' }, sg); }
        T(e, s[0] + 22, s[1] - 44, s[2], { 'font-size': 10, fill: C.y, 'font-weight': 700 });
        return { e, sg };
      });
      const tb = table(g, 610, 300 - 210, [['Mã', 46], ['Tên', 130], ['Khối lượng', 80]], 18, [
        { cells: ['1.1', 'Phân chia hai chiều', '186 m'] }, { cells: ['1.2', 'Mép phần xe chạy', '412 m'] }, { cells: ['7.3', 'Người đi bộ qua đường', '24.6 m2'] }, { cells: ['9.3', 'Mũi tên chỉ hướng', '4 cái'] }, { cells: ['P.127', 'Tốc độ tối đa cho phép', '1 cái'] }, { cells: ['W.224', 'Đường người đi bộ cắt ngang', '1 cái'] }]);
      op(tb.grp, 0);
      return t => {
        const k = L(t, 1.0, 2.8);
        cpr.setAttribute('width', 900 * k);
        const hx = 900 * k; at(head, [hx, cen(hx)]); op(head, t > 1 && t < 2.9 ? 1 : 0);
        reveal(e1, P(t, 2.9, 4.0)); reveal(e2, P(t, 2.9, 4.0));
        zs.forEach((z, i) => op(z, clamp((t - 4.4 - i * .08) * 6, 0, 1)));
        arrows.forEach((a, i) => op(a, clamp((t - 5.1 - i * .15) * 5, 0, 1)));
        signs.forEach((s, i) => { op(s.e, clamp((t - 6.8 - i * .6) * 5, 0, 1)); op(s.sg, clamp((t - 7.6 - i * .3) * 5, 0, 1)); });
        op(tb.grp, L(t, 8.8, 9.0)); tb.rowEls.forEach((r, i) => op(r, clamp((t - 9.0 - i * .22) * 5, 0, 1)));
      };
    }
  };

  /* ============ SAN NỀN ============ */
  SC.sannen = {
    dur: 12.5, sub: 0, stepAt: [0, 1.9, 4.2],
    steps: [{ t: .5, btn: 'Tạo lô' }, { t: 1.0, at: [120, 90], click: true }, { t: 1.9, btn: 'Mặt phẳng dốc' }, { t: 2.4, at: [140, 380], click: true }, { t: 3.0, at: [620, 120], click: true }, { t: 4.2, btn: 'Tính và vẽ san nền' }, { t: 8.8, btn: 'Cân bằng đào đắp' }, { t: 11.2, at: [560, 260] }],
    cmd: [[0, 'TKTOOL: San nền'], [.6, 'Tạo lô: chọn Pline ranh giới lô'], [1.1, 'Lô SN-01: diện tích 1.86 ha'], [2.0, 'Mặt phẳng dốc: chọn điểm gốc, hướng dốc'], [3.1, 'Độ dốc i = 0.40%, cao độ gốc 15.20'],
      [4.3, 'Lưới ô 20 x 20 m. Cách tính: trung bình đỉnh ô'], [8.9, 'Cân bằng đào đắp: dịch mặt thiết kế'], [10.2, 'Cao độ gốc mới 16.08. Chênh đào đắp < 1%']],
    build(g) {
      bgGrid(g);
      const poly = [[100, 80], [520, 52], [700, 120], [760, 330], [560, 410], [160, 390], [80, 250]];
      const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      const clipId = 'sn' + Math.random().toString(36).slice(2, 7);
      const cp = S('clipPath', { id: clipId }, g); S('polygon', { points: pts(poly) }, cp);
      const cellsG = S('g', { 'clip-path': 'url(#' + clipId + ')' }, g);
      const gridG = S('g', { 'clip-path': 'url(#' + clipId + ')' }, g);
      const cs = 52, ox = 70, oy = 40;
      const tn = (x, y) => H(x, y) * .55 + 6;
      const dir = V.norm([620 - 140, 120 - 380]);
      const des = (x, y, z0) => z0 + .004 * 2 * ((x - 140) * dir[0] + (y - 380) * dir[1]) * .5;
      const cells = [];
      for (let y = oy; y < 420; y += cs) for (let x = ox; x < 780; x += cs) {
        const cx = x + cs / 2, cy = y + cs / 2;
        const anyIn = inside(cx, cy) || inside(x + 4, y + 4) || inside(x + cs - 4, y + cs - 4) || inside(x + 4, y + cs - 4) || inside(x + cs - 4, y + 4);
        if (!anyIn) continue;
        cells.push({ x, y, r: S('rect', { x, y, width: cs, height: cs, fill: '#000', opacity: 0 }, cellsG), v: T(cellsG, cx, cy + 3, '', { 'font-size': 8.5, 'text-anchor': 'middle', opacity: 0 }) });
      }
      let gd = ''; for (let x = ox; x <= 780; x += cs) gd += 'M' + x + ' ' + oy + 'V430'; for (let y = oy; y <= 430; y += cs) gd += 'M' + ox + ' ' + y + 'H790';
      const gridP = S('path', { d: gd, stroke: '#8E9BA8', 'stroke-width': .7, fill: 'none', opacity: 0 }, gridG);
      const nodes = [];
      for (let y = oy; y <= 430; y += cs) for (let x = ox; x <= 790; x += cs) if (inside(x, y)) nodes.push({ x, y, t: T(g, x + 2, y - 3, '', { 'font-size': 8, opacity: 0 }), d: S('circle', { cx: x, cy: y, r: 1.8, fill: C.w, opacity: 0 }, g) });
      const bound = line(g, polyD(poly) + 'Z', { stroke: C.gr, 'stroke-width': 2 });
      const arrow = S('g', { opacity: 0 }, g);
      S('line', { x1: 140, y1: 380, x2: 620, y2: 120, stroke: C.y, 'stroke-width': 1.4, 'stroke-dasharray': '8 4' }, arrow);
      S('path', { d: 'M0 0L-12 -5L-12 5Z', fill: C.y, transform: 'translate(620,120) rotate(' + (Math.atan2(-260, 480) * 180 / Math.PI) + ')' }, arrow);
      T(arrow, 380, 236, 'i = 0.40%', { 'font-size': 11, fill: C.y, 'font-weight': 700, transform: 'rotate(' + (Math.atan2(-260, 480) * 180 / Math.PI) + ' 380 236)' });
      const zero = S('path', { fill: 'none', stroke: C.y, 'stroke-width': 1.8, 'stroke-dasharray': '10 4', opacity: 0 }, g);
      const sum = S('g', { opacity: 0 }, g);
      S('rect', { x: 600, y: 18, width: 282, height: 52, rx: 5, fill: '#11161C', stroke: '#3E4955' }, sum);
      const sDao = T(sum, 612, 38, '', { 'font-size': 11, fill: C.r, 'font-weight': 700 }), sDap = T(sum, 746, 38, '', { 'font-size': 11, fill: C.b, 'font-weight': 700 });
      const sCh = T(sum, 612, 58, '', { 'font-size': 10, fill: C.w });
      return t => {
        reveal(bound, P(t, 1.0, 1.8));
        op(arrow, L(t, 3.0, 3.4) * (t > 7 ? .5 : 1));
        op(gridP, L(t, 4.4, 5.0));
        const z0 = lerp(15.2, 16.08, P(t, 9.0, 10.2));
        let vd = 0, vf = 0;
        const cc = (x, y) => des(x, y, z0) - tn(x, y);
        nodes.forEach((n, i) => {
          const v = cc(n.x, n.y); n.t.textContent = (v >= 0 ? '+' : '') + f2(v); n.t.setAttribute('fill', v >= 0 ? C.b : C.r);
          const k = clamp((t - 5.0 - i * .025) * 5, 0, 1); op(n.t, k); op(n.d, k);
        });
        cells.forEach((c, i) => {
          const v = (cc(c.x, c.y) + cc(c.x + cs, c.y) + cc(c.x, c.y + cs) + cc(c.x + cs, c.y + cs)) / 4;
          const area = 26 * 26 * (inside(c.x + cs / 2, c.y + cs / 2) ? 1 : .45);
          if (v > 0) vf += v * area; else vd += -v * area;
          c.r.setAttribute('fill', v >= 0 ? '#3F7FE0' : '#E0483F');
          op(c.r, L(t, 6.4, 7.2) * clamp(Math.abs(v) / 2.5, .12, .5));
          c.v.textContent = (v >= 0 ? '' : '-') + Math.round(Math.abs(v) * area).toLocaleString('vi-VN');
          c.v.setAttribute('fill', v >= 0 ? '#BFD6FF' : '#FFC6C2'); op(c.v, L(t, 7.0, 7.5));
        });
        zero.setAttribute('d', contourD((x, y) => cc(x, y), 900, 450, 13, 0)); op(zero, L(t, 7.4, 8.0));
        zero.setAttribute('clip-path', 'url(#' + clipId + ')');
        op(sum, L(t, 7.4, 7.8));
        sDao.textContent = 'Đào ' + Math.round(vd).toLocaleString('vi-VN') + ' m3'; sDap.textContent = 'Đắp ' + Math.round(vf).toLocaleString('vi-VN') + ' m3';
        sCh.textContent = 'Cao độ gốc ' + f2(z0) + '   Chênh ' + f1(Math.abs(vf - vd) / Math.max(vf, vd, 1) * 100) + '%';
      };
    }
  };

  /* ============ THOÁT NƯỚC ============ */
  SC.thoatnuoc = {
    dur: 13, sub: 0, stepAt: [0, 4.0, 6.0],
    steps: [{ t: .5, btn: 'Vẽ tuyến chính' }, { t: 1.0, at: [80, 190], click: true }, { t: 2.0, at: [840, 190], click: true }, { t: 2.4, btn: 'Thêm nhánh' }, { t: 3.0, at: [520, 40], click: true },
      { t: 4.0, btn: 'Chia lưu vực' }, { t: 6.0, btn: 'Tính thủy lực' }, { t: 9.2, btn: 'Xuất Excel' }, { t: 12, at: [400, 300] }],
    cmd: [[0, 'TKTOOL: Thoát nước mưa - TCVN 7957:2023'], [.6, 'Bước 3. Vẽ mạng cống: tuyến chính trước, rồi tuyến nhánh'], [2.5, 'Thêm nhánh N1 - N3 nối vào H4'],
      [4.1, 'Bước 5. Lưu vực: bề rộng hai bên tim cống, tự chia cho từng hố'], [6.1, 'Bước 6. Tính thủy lực: tự chọn D, i'], [7.2, '2 đoạn chưa đạt (đỏ): tăng D theo ghi chú, tính lại'],
      [8.4, 'Tất cả đoạn đạt. Lưu lượng cuối tuyến Q = 412 l/s'], [9.3, 'Bước 8. Trắc dọc cống, xuất thuyết minh Excel']],
    build(g) {
      g.appendChild(S('rect', { width: 900, height: 450, fill: '#20272E' }));
      const blk = S('g', {}, g);
      [[40, 30, 440, 120], [560, 30, 320, 120], [40, 240, 820, 70]].forEach(r => S('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: '#2A323A', stroke: '#3A444F' }, blk));
      S('rect', { x: 40, y: 160, width: 840, height: 64, fill: '#353D45' }, blk); S('rect', { x: 490, y: 30, width: 60, height: 140, fill: '#353D45' }, blk);
      const mh = [80, 230, 380, 520, 680, 840].map((x, i) => ({ x, y: 192, n: 'H' + (i + 1) }));
      const br = [[520, 50], [520, 100], [520, 150]].map((p, i) => ({ x: p[0], y: p[1], n: 'N' + (i + 1) }));
      const zones = S('g', {}, g);
      const zoneEls = [];
      const zc = ['rgba(91,155,255,.20)', 'rgba(98,210,111,.18)', 'rgba(255,169,77,.18)', 'rgba(224,103,214,.18)', 'rgba(76,207,224,.18)'];
      for (let i = 0; i < 5; i++) {
        const a = mh[i].x, b = mh[i + 1].x;
        const e = S('g', { opacity: 0 }, zones);
        S('rect', { x: a + 4, y: 60, width: b - a - 8, height: 260, fill: zc[i], stroke: zc[i].replace('.2', '.6').replace('.18', '.55'), 'stroke-dasharray': '4 3' }, e);
        T(e, (a + b) / 2, 290, 'F=' + (0.32 + i * .07).toFixed(2) + ' ha  C=0.' + (80 - i * 5), { 'font-size': 9, fill: C.w, 'text-anchor': 'middle' });
        zoneEls.push(e);
      }
      const pipes = [];
      for (let i = 0; i < 5; i++) pipes.push({ a: mh[i], b: mh[i + 1], d: ['D400', 'D400', 'D500', 'D600', 'D800'][i], fix: i === 2 || i === 3 ? ['D600', 'D800'][i - 2] : null });
      pipes.push({ a: br[0], b: br[1], d: 'D300' }, { a: br[1], b: br[2], d: 'D300' }, { a: br[2], b: mh[3], d: 'D400' });
      const pg = S('g', {}, g);
      pipes.forEach((p, i) => {
        p.el = line(pg, `M${p.a.x} ${p.a.y}L${p.b.x} ${p.b.y}`, { stroke: '#4FA8FF', 'stroke-width': 3 });
        p.flow = S('path', { d: `M${p.a.x} ${p.a.y}L${p.b.x} ${p.b.y}`, stroke: '#CFE8FF', 'stroke-width': 1.4, fill: 'none', 'stroke-dasharray': '5 11', opacity: 0 }, pg);
        const vert = p.a.x === p.b.x;
        p.lab = T(pg, vert ? p.a.x + 10 : (p.a.x + p.b.x) / 2, vert ? (p.a.y + p.b.y) / 2 + 3 : p.a.y - 9, p.d + ' i=0.25%', { 'font-size': 9, fill: C.w, 'text-anchor': vert ? 'start' : 'middle', opacity: 0 });
      });
      const mhEls = mh.concat(br).map(m => { const e = S('g', { opacity: 0 }, g); S('rect', { x: m.x - 6, y: m.y - 6, width: 12, height: 12, fill: '#20272E', stroke: C.cy, 'stroke-width': 1.6 }, e); T(e, m.x + (m.n[0] === 'N' ? -10 : 0), m.y + (m.n[0] === 'N' ? 4 : 22), m.n, { 'font-size': 9.5, fill: C.cy, 'text-anchor': m.n[0] === 'N' ? 'end' : 'middle', 'font-weight': 700 }); return { e, m }; });
      // trắc dọc cống
      const pr = S('g', { opacity: 0 }, g);
      S('rect', { x: 30, y: 330, width: 840, height: 110, rx: 4, fill: '#161B21', stroke: '#3E4955' }, pr);
      T(pr, 42, 348, 'TRẮC DỌC CỐNG H1 - H6', { 'font-size': 10, fill: C.w, 'font-weight': 700 });
      let gd = ''; for (let x = 60; x <= 850; x += 10) gd += (x === 60 ? 'M' : 'L') + x + ' ' + (360 + 6 * Math.sin(x / 90)).toFixed(1);
      const gl = line(pr, gd, { stroke: C.gr, 'stroke-width': 1.3 });
      const pp = line(pr, 'M60 392L850 420', { stroke: '#4FA8FF', 'stroke-width': 3 });
      [60, 218, 376, 534, 692, 850].forEach((x, i) => { const yb = 392 + (x - 60) / 790 * 28; S('rect', { x: x - 5, y: 360 + 6 * Math.sin(x / 90), width: 10, height: yb - 356 - 6 * Math.sin(x / 90) + 6, fill: 'none', stroke: C.cy, 'stroke-width': 1.2 }, pr); });
      T(pr, 450, 432, 'i = 0.25%   L = 760 m', { 'font-size': 9, fill: C.w, 'text-anchor': 'middle' });
      return t => {
        mhEls.forEach((o, i) => op(o.e, i < 6 ? clamp((t - 1.0 - i * .18) * 5, 0, 1) : clamp((t - 3.0 - (i - 6) * .2) * 5, 0, 1)));
        pipes.forEach((p, i) => {
          reveal(p.el, i < 5 ? P(t, 1.2 + i * .18, 1.5 + i * .18) : P(t, 3.1 + (i - 5) * .2, 3.4 + (i - 5) * .2));
          const fail = p.fix && t > 6.4 && t < 7.9;
          p.el.setAttribute('stroke', fail ? C.r : (t > 7.9 && p.fix ? '#5FD38A' : '#4FA8FF'));
          p.lab.textContent = (p.fix && t > 7.9 ? p.fix : p.d) + ' i=' + (p.fix && t > 7.9 ? '0.20' : '0.25') + '%';
          p.lab.setAttribute('fill', fail ? C.r : C.w);
          op(p.lab, L(t, 6.3 + i * .05, 6.6 + i * .05));
          op(p.flow, t > 6.3 ? .9 : 0); p.flow.style.strokeDashoffset = String(-t * 26);
        });
        zoneEls.forEach((z, i) => op(z, clamp((t - 4.2 - i * .3) * 3, 0, 1) * (t > 9.0 ? .35 : 1)));
        op(pr, L(t, 9.4, 9.8)); reveal(gl, P(t, 9.6, 10.6)); reveal(pp, P(t, 10.2, 11.2));
      };
    }
  };

  /* ============ NÚT GIAO ============ */
  SC.nutgiao = {
    dur: 11.5, sub: -1, stepAt: [0, 2.1, 7.8],
    steps: [{ t: .5, btn: 'Thêm nút' }, { t: 1.1, at: [418, 70], click: true }, { t: 1.7, at: [352, 120], click: true }, { t: 3.9, btn: 'Khai báo khuôn' }, { t: 7.8, btn: 'Tính và vẽ lại tất cả' }, { t: 9.2, btn: 'Chèn bảng khối lượng' }, { t: 10.6, at: [600, 120] }],
    cmd: [[0, 'TKTOOL: Nút giao - vuốt nối'], [.6, 'Thêm nút: chọn tim hẻm / đường hiện hữu:'], [1.2, 'Chọn mép đường hiện hữu:'], [2.1, 'Bó vỉa cong R = 6.0 m, vỉa hè 3.0 m'],
      [4.0, 'Khuôn vuốt nối: BTNC 7 cm, CPĐD 18 cm. Cao độ theo cao độ trung bình'], [7.9, 'Tính lại 3 nút trên tuyến'], [9.3, 'Chèn bảng khối lượng nút giao']],
    build(g) {
      bgGrid(g);
      const yT = 250, yB = 330;
      S('rect', { x: 0, y: yT, width: 900, height: yB - yT, fill: '#2E353D' }, g);
      line(g, `M0 ${yT}H900`, { stroke: C.w, 'stroke-width': 1.4 }).style.strokeDasharray = 'none';
      S('line', { x1: 0, y1: (yT + yB) / 2, x2: 900, y2: (yT + yB) / 2, stroke: C.r, 'stroke-width': 1, 'stroke-dasharray': '18 4 3 4' }, g);
      S('line', { x1: 0, y1: yB, x2: 900, y2: yB, stroke: C.w, 'stroke-width': 1.4 }, g);
      const sw = S('g', {}, g);
      S('rect', { x: 0, y: yT - 34, width: 900, height: 34, fill: 'rgba(160,160,160,.08)' }, sw);
      // hẻm hiện hữu
      const hx = 400, hw = 70;
      const alley = S('g', {}, g);
      S('path', { d: `M${hx - hw / 2 - 30} 0L${hx - hw / 2} ${yT - 34}H${hx + hw / 2}L${hx + hw / 2 + 30} 0Z`, fill: '#3A3F45' }, alley);
      const ae1 = S('path', { d: `M${hx - hw / 2 - 30} 0L${hx - hw / 2} ${yT - 34}`, stroke: '#9AA4AE', 'stroke-dasharray': '6 4', fill: 'none' }, alley);
      const ae2 = S('path', { d: `M${hx + hw / 2 + 30} 0L${hx + hw / 2} ${yT - 34}`, stroke: '#9AA4AE', 'stroke-dasharray': '6 4', fill: 'none' }, alley);
      const aC = S('path', { d: `M${hx + 15} 0L${hx} ${yT}`, stroke: C.y, 'stroke-width': 1, 'stroke-dasharray': '12 4 3 4', fill: 'none' }, g);
      const hl1 = S('path', { d: `M${hx + 15} 0L${hx} ${yT}`, stroke: '#5FD3FF', 'stroke-width': 3, fill: 'none', opacity: 0 }, g);
      const hl2 = S('path', { d: `M${hx - hw / 2 - 30} 0L${hx - hw / 2} ${yT - 34}`, stroke: '#5FD3FF', 'stroke-width': 3, fill: 'none', opacity: 0 }, g);
      const R = 46;
      const curbL = line(g, `M${hx - hw / 2 - R - 60} ${yT}H${hx - hw / 2 - R}A${R} ${R} 0 0 0 ${hx - hw / 2} ${yT - R}V${yT - 60}`, { stroke: C.m, 'stroke-width': 2 });
      const curbR = line(g, `M${hx + hw / 2 + R + 60} ${yT}H${hx + hw / 2 + R}A${R} ${R} 0 0 1 ${hx + hw / 2} ${yT - R}V${yT - 60}`, { stroke: C.m, 'stroke-width': 2 });
      const rl = S('g', { opacity: 0 }, g); T(rl, hx - hw / 2 - R - 46, yT - 30, 'R = 6.0', { 'font-size': 10.5, fill: C.m }); T(rl, hx + hw / 2 + R + 6, yT - 30, 'R = 6.0', { 'font-size': 10.5, fill: C.m });
      const vn = S('path', { d: `M${hx - hw / 2 - R} ${yT}A${R} ${R} 0 0 0 ${hx - hw / 2} ${yT - R}V${yT - 150}H${hx + hw / 2}V${yT - R}A${R} ${R} 0 0 0 ${hx + hw / 2 + R} ${yT}Z`, fill: 'rgba(124,58,237,.35)', stroke: '#B08CFF', 'stroke-width': .8, opacity: 0 }, g);
      const els = [[hx + 6, yT - 158, '+5.12 hiện hữu', C.g], [hx + 6, yT - 92, '+5.48', C.w], [hx + 6, yT - 22, '+5.86 thiết kế', C.r]].map(o => { const e = S('g', { opacity: 0 }, g); S('circle', { cx: o[0], cy: o[1], r: 2.5, fill: o[3] }, e); T(e, o[0] + 8, o[1] + 3, o[2], { 'font-size': 9.5, fill: o[3] }); return e; });
      const ar = S('g', { opacity: 0 }, g); S('path', { d: `M${hx - 22} ${yT - 150}V${yT - 26}M${hx - 26} ${yT - 32}l4 6l4 -6`, stroke: C.y, fill: 'none', 'stroke-width': 1.4 }, ar); T(ar, hx - 28, yT - 86, 'i = 4.8%', { 'font-size': 10.5, fill: C.y, 'text-anchor': 'end', 'font-weight': 700 });
      // trắc dọc vuốt nối
      const pf = S('g', { opacity: 0 }, g);
      S('rect', { x: 520, y: 20, width: 360, height: 150, rx: 4, fill: '#161B21', stroke: '#3E4955' }, pf);
      T(pf, 532, 38, 'TRẮC DỌC VUỐT NỐI NÚT 1', { 'font-size': 10, fill: C.w, 'font-weight': 700 });
      const ex = line(pf, 'M540 120L640 116L720 113', { stroke: C.g, 'stroke-width': 1.4 });
      const dsg = line(pf, 'M720 113L860 82', { stroke: C.r, 'stroke-width': 2 });
      const fl = S('path', { d: 'M720 113L860 82L860 112Z', fill: 'rgba(91,155,255,.3)', opacity: 0 }, pf);
      T(pf, 790, 138, 'L vuốt = 14.0 m', { 'font-size': 9, fill: C.w, 'text-anchor': 'middle' });
      T(pf, 548, 108, 'hiện hữu', { 'font-size': 9, fill: C.g }); T(pf, 836, 74, 'thiết kế', { 'font-size': 9, fill: C.r, 'text-anchor': 'end' });
      const tb = table(g, 540, 360, [['Nút', 40], ['Hạng mục', 150], ['Khối lượng', 90]], 17, [{ cells: ['1', 'Mặt đường BTNC', '46.2 m2'] }, { cells: ['1', 'Bó vỉa cong', '18.5 m'] }, { cells: ['1', 'Đắp K95', '6.8 m3'] }]);
      tb.grp.setAttribute('transform', 'translate(0,-' + 0 + ')'); op(tb.grp, 0);
      return t => {
        op(hl1, t > 1.1 && t < 2.2 ? 1 : 0); op(hl2, t > 1.7 && t < 2.2 ? 1 : 0);
        reveal(curbL, P(t, 2.2, 3.2)); reveal(curbR, P(t, 2.2, 3.2)); op(rl, L(t, 3.0, 3.3));
        op(vn, L(t, 4.1, 4.8) * .9);
        els.forEach((e, i) => op(e, clamp((t - 4.8 - i * .3) * 4, 0, 1)));
        op(ar, L(t, 5.8, 6.1));
        op(pf, L(t, 6.0, 6.3)); reveal(ex, P(t, 6.2, 6.8)); reveal(dsg, P(t, 6.8, 7.4)); op(fl, L(t, 7.3, 7.7));
        op(tb.grp, L(t, 9.4, 9.6)); tb.rowEls.forEach((r, i) => op(r, clamp((t - 9.5 - i * .25) * 5, 0, 1)));
      };
    }
  };

  /* ============ IN ẤN ============ */
  SC.inan = {
    dur: 12, sub: 1, stepAt: [0, .6, 7.6],
    steps: [{ t: .5, btn: 'Ghép khung' }, { t: 1.0, at: ROUTE_PI[0], click: true }, { t: 7.6, btn: 'Xuất PDF' }, { t: 8.4, at: [780, 100], click: true }, { t: 11, at: [600, 300] }],
    cmd: [[0, 'TKTOOL: In ấn - Ghép khung bình đồ'], [.6, 'Mẫu khung tên: A3 - Công ty (đã thêm). Tỉ lệ 1/1000'], [1.1, 'Khung tự rải dọc tuyến, xoay theo hướng tuyến'],
      [4.4, 'Tạo Layout BĐ-01 ... BĐ-05, điền số tờ, tên bản vẽ'], [7.7, 'Xuất danh mục PDF tự động'], [10.6, 'Đã xuất Tuyen1_BinhDo.pdf (5 tờ)']],
    build(g) {
      bgGrid(g);
      const world = S('g', {}, g);
      const cg = S('g', {}, world); drawContours(cg, .25).forEach(c => reveal(c.p, 1));
      const R = staticRoute(world); reveal(R.el, 1);
      const fw = 190, fh = 118;
      const frames = [];
      for (let i = 0; i < 5; i++) {
        const s = R.sm.len * (i + .5) / 5, p = R.sm.at(s), d = R.sm.dir(s), ang = Math.atan2(d[1], d[0]) * 180 / Math.PI;
        const e = S('g', { transform: `translate(${p[0]},${p[1]}) rotate(${ang})`, opacity: 0 }, g);
        S('rect', { x: -fw / 2, y: -fh / 2, width: fw, height: fh, fill: 'rgba(79,179,246,.06)', stroke: C.cy, 'stroke-width': 1.3, 'stroke-dasharray': '8 4' }, e);
        T(e, -fw / 2 + 6, -fh / 2 + 14, 'BĐ-0' + (i + 1), { 'font-size': 11, fill: C.cy, 'font-weight': 700 });
        // đoạn tuyến trong khung (tọa độ cục bộ)
        const loc = [];
        for (let q = s - 140; q <= s + 140; q += 6) { const w = R.sm.at(q), dx = w[0] - p[0], dy = w[1] - p[1], a = -ang * Math.PI / 180; const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(lx) < fw / 2 - 3 && Math.abs(ly) < fh / 2 - 3) loc.push([lx, ly]); }
        frames.push({ e, p, ang, loc });
      }
      const sheets = frames.map((f, i) => {
        const e = S('g', { opacity: 0 }, g);
        S('rect', { x: -95, y: -62, width: 190, height: 124, fill: '#F7F8FA', stroke: '#9AA4AE' }, e);
        S('rect', { x: -89, y: -56, width: 178, height: 112, fill: 'none', stroke: '#333', 'stroke-width': .8 }, e);
        if (f.loc.length > 1) S('path', { d: polyD(f.loc.map(q => [q[0] * .85, q[1] * .8 - 8])), fill: 'none', stroke: '#D32F2F', 'stroke-width': 1.4 }, e);
        S('rect', { x: 29, y: 34, width: 60, height: 22, fill: '#fff', stroke: '#333', 'stroke-width': .6 }, e);
        S('path', { d: 'M29 41H89M29 48H89M50 34V56', stroke: '#333', 'stroke-width': .4 }, e);
        T(e, 31, 40, 'CÔNG TY', { 'font-size': 4.5, fill: '#333' }); T(e, 52, 54, 'BĐ-0' + (i + 1), { 'font-size': 6, fill: '#111', 'font-weight': 700 });
        return e;
      });
      const list = S('g', { opacity: 0 }, g);
      S('rect', { x: 600, y: 230, width: 280, height: 196, rx: 5, fill: '#F5F7FA' }, list);
      T(list, 614, 252, 'DANH MỤC BẢN VẼ', { 'font-size': 11, fill: '#0E1726', 'font-weight': 700 });
      const li = [0, 1, 2, 3, 4].map(i => { const e = S('g', { opacity: 0 }, list); S('rect', { x: 614, y: 264 + i * 30, width: 14, height: 14, rx: 3, fill: '#1E7B45' }, e); S('path', { d: `M617 ${271 + i * 30}l3 3l5 -6`, stroke: '#fff', 'stroke-width': 1.6, fill: 'none' }, e); T(e, 636, 275 + i * 30, 'BĐ-0' + (i + 1) + '  Bình đồ Km0+' + String(i * 400).padStart(3, '0').slice(-3), { 'font-size': 10, fill: '#334155' }); return e; });
      const pdf = T(list, 614, 418, 'Tuyen1_BinhDo.pdf', { 'font-size': 10, fill: '#B3261E', 'font-weight': 700, opacity: 0 });
      return t => {
        frames.forEach((f, i) => op(f.e, clamp((t - 1.2 - i * .55) * 4, 0, 1) * (1 - L(t, 4.6, 5.2) * .7)));
        op(world, 1 - L(t, 4.4, 5.2) * .75);
        sheets.forEach((s, i) => {
          const k = P(t, 4.6 + i * .25, 5.6 + i * .25);
          const tx = 120 + (i % 3) * 200, ty = 90 + Math.floor(i / 3) * 150;
          const x = lerp(frames[i].p[0], tx, k), y = lerp(frames[i].p[1], ty, k), a = lerp(frames[i].ang, 0, k);
          s.setAttribute('transform', `translate(${x},${y}) rotate(${a}) scale(${lerp(.9, .92, k)})`);
          op(s, L(t, 4.6 + i * .25, 4.9 + i * .25));
        });
        op(list, L(t, 7.8, 8.1));
        li.forEach((e, i) => op(e, clamp((t - 8.6 - i * .35) * 4, 0, 1)));
        op(pdf, L(t, 10.5, 10.8));
      };
    }
  };

  /* ============ GGMAP ============ */
  SC.ggmap = {
    dur: 12, sub: 0, stepAt: [0, 1.0, 5.6],
    steps: [{ t: .5, btn: 'Chọn tỉnh' }, { t: 1.2, btn: 'Chọn vùng tải' }, { t: 1.8, at: [60, 40], click: true }, { t: 2.6, at: [860, 420], click: true, drag: true },
      { t: 5.7, btn: 'Chọn điểm đứng', sub: 3 }, { t: 6.3, at: [338, 270], click: true }, { t: 7.0, at: [420, 200], click: true, drag: true }, { t: 11.2, at: [700, 380] }],
    cmd: [[0, 'TKTOOL: Google Maps / Google Earth'], [.6, 'Hệ tọa độ VN-2000: Đồng Nai, kinh tuyến trục 107°45\', múi 3°'], [1.3, 'Tải ảnh vệ tinh: chọn góc thứ nhất:'], [2.0, 'Chọn góc đối diện:'],
      [2.7, 'Đang tải 12 ô ảnh, mức zoom 18...'], [5.0, 'Đã chèn ảnh vệ tinh đúng tọa độ VN-2000'], [5.8, 'Street View: chọn điểm đứng, hướng nhìn:'], [7.2, 'Đường thiết kế hiển thị trên Street View. Ctrl + bấm để vẽ vào CAD']],
    build(g) {
      bgGrid(g);
      const sat = S('g', {}, g);
      const cid = 'gg' + Math.random().toString(36).slice(2, 7);
      const cp = S('clipPath', { id: cid }, g);
      const tiles = [];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) tiles.push(S('rect', { x: 60 + i * 200, y: 40 + j * 127, width: 200, height: 127, opacity: 0 }, cp));
      const img = S('g', { 'clip-path': 'url(#' + cid + ')' }, sat);
      S('rect', { x: 60, y: 40, width: 800, height: 380, fill: '#4F6B3A' }, img);
      let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let k = 0; k < 46; k++) { const x = 60 + rnd() * 760, y = 40 + rnd() * 350, w = 40 + rnd() * 80, h = 30 + rnd() * 60; S('rect', { x, y, width: w, height: h, fill: ['#6B7F45', '#7F8C52', '#5B743F', '#8C8A5A', '#486338'][k % 5], transform: `rotate(${(rnd() - .5) * 30} ${x} ${y})`, opacity: .9 }, img); }
      S('path', { d: 'M60 300C200 260 260 360 420 330S700 250 860 290', stroke: '#3D6E8C', 'stroke-width': 16, fill: 'none', opacity: .9 }, img);
      S('path', { d: 'M60 120L860 160M300 40L340 420', stroke: '#C9B994', 'stroke-width': 5, fill: 'none' }, img);
      for (let k = 0; k < 30; k++) { const x = 270 + rnd() * 140, y = 80 + rnd() * 130; S('rect', { x, y, width: 8 + rnd() * 8, height: 8 + rnd() * 8, fill: ['#B0B6BC', '#C46B4F', '#9AA2AA'][k % 3] }, img); }
      const tileB = S('g', {}, g); tiles.forEach(r => S('rect', { x: r.getAttribute('x'), y: r.getAttribute('y'), width: 200, height: 127, fill: 'none', stroke: 'rgba(255,255,255,.25)', 'stroke-dasharray': '4 4', opacity: 0 }, tileB));
      const R = staticRoute(g, C.r, 2.4);
      const win = S('rect', { x: 60, y: 40, width: 0, height: 0, fill: 'rgba(80,200,120,.1)', stroke: '#5FD38A', 'stroke-dasharray': '6 4', opacity: 0 }, g);
      const sv = S('g', { opacity: 0 }, g);
      const pos = [338, 270];
      const fan = S('path', { fill: 'rgba(255,82,82,.28)', stroke: '#FF5252', 'stroke-width': 1 }, sv);
      S('circle', { cx: pos[0], cy: pos[1], r: 6, fill: '#FF5252', stroke: '#fff', 'stroke-width': 1.5 }, sv);
      // khung Street View
      const box = S('g', { opacity: 0 }, g);
      const bx = 520, by = 28, bw = 350, bh = 210;
      const bc = 'sv' + Math.random().toString(36).slice(2, 7);
      const cpp = S('clipPath', { id: bc }, g); S('rect', { x: bx, y: by + 22, width: bw, height: bh - 22 }, cpp);
      S('rect', { x: bx - 1, y: by - 1, width: bw + 2, height: bh + 2, rx: 6, fill: '#11161C', stroke: '#56616D' }, box);
      S('rect', { x: bx, y: by, width: bw, height: 22, fill: '#2B323B' }, box);
      T(box, bx + 10, by + 15, 'Street View - TkTool', { 'font-size': 10, fill: C.w, 'font-weight': 600 });
      const btnV = S('g', {}, box); S('rect', { x: bx + bw - 78, y: by + 4, width: 70, height: 15, rx: 3, fill: '#1565C0' }, btnV); T(btnV, bx + bw - 43, by + 15, 'Vẽ vào CAD', { 'font-size': 8.5, fill: '#fff', 'text-anchor': 'middle' });
      const scn = S('g', { 'clip-path': 'url(#' + bc + ')' }, box);
      const sky = S('rect', { x: bx, y: by + 22, width: bw, height: 100, fill: '#8EC5EA' }, scn);
      S('rect', { x: bx, y: by + 122, width: bw, height: 100, fill: '#6E8B4E' }, scn);
      const pan = S('g', {}, scn);
      for (let k = -3; k < 10; k++) { const x = bx + k * 70; S('rect', { x, y: by + 70 + (k % 3) * 8, width: 44, height: 52 - (k % 3) * 8, fill: ['#D8C7A6', '#B9A487', '#E2D6BE'][(k + 9) % 3] }, pan); S('rect', { x: x + 8, y: by + 84 + (k % 3) * 8, width: 8, height: 8, fill: '#6A7A8A' }, pan); S('circle', { cx: x + 58, cy: by + 104, r: 12, fill: '#3E7D45' }, pan); }
      S('path', { d: `M${bx + bw / 2 - 18} ${by + 122}L${bx + 10} ${by + bh}H${bx + bw - 10}L${bx + bw / 2 + 18} ${by + 122}Z`, fill: '#5A5F66' }, scn);
      S('path', { d: `M${bx + bw / 2} ${by + 124}V${by + bh}`, stroke: '#EEE', 'stroke-width': 2, 'stroke-dasharray': '8 8' }, scn);
      const dl = line(scn, `M${bx + bw / 2 + 4} ${by + 124}C${bx + bw / 2 + 10} ${by + 150} ${bx + bw / 2 + 60} ${by + 180} ${bx + bw / 2 + 120} ${by + bh}`, { stroke: '#2EE66B', 'stroke-width': 3 });
      const dlt = T(box, bx + bw / 2 + 64, by + 160, 'Tuyến 1', { 'font-size': 9.5, fill: '#2EE66B', 'font-weight': 700, opacity: 0 });
      return t => {
        const wk = P(t, 1.8, 2.6);
        win.setAttribute('width', 800 * wk); win.setAttribute('height', 380 * wk); op(win, t > 1.75 && t < 3.2 ? 1 - L(t, 2.8, 3.2) : 0);
        tiles.forEach((r, i) => { const k = clamp((t - 2.7 - i * .18) * 4, 0, 1); r.setAttribute('opacity', k); });
        Array.from(tileB.children).forEach((r, i) => op(r, clamp((t - 2.7 - i * .18) * 4, 0, 1) * (1 - L(t, 5, 5.4))));
        reveal(R.el, 1);
        op(sv, L(t, 6.3, 6.5));
        const hd = lerp(-60, -25, P(t, 6.5, 7.0)) + (t > 8 ? Math.sin((t - 8) * .9) * 18 : 0);
        const a0 = (hd - 30) * Math.PI / 180, a1 = (hd + 30) * Math.PI / 180, rr = 95;
        fan.setAttribute('d', `M${pos[0]} ${pos[1]}L${pos[0] + rr * Math.cos(a0)} ${pos[1] + rr * Math.sin(a0)}A${rr} ${rr} 0 0 1 ${pos[0] + rr * Math.cos(a1)} ${pos[1] + rr * Math.sin(a1)}Z`);
        op(box, L(t, 7.1, 7.5));
        pan.setAttribute('transform', 'translate(' + (-(hd + 25) * 3).toFixed(1) + ',0)');
        reveal(dl, P(t, 7.6, 8.6)); op(dlt, L(t, 8.4, 8.7));
      };
    }
  };

  /* ============ CÀI ĐẶT (Menu dạng cây) ============ */
  SC.caidat = {
    dur: 11, sub: 1, stepAt: [0, 2.6, 3.8],
    steps: [{ t: .5, btn: 'Tìm chức năng' }, { t: 1.0, at: [300, 70], click: true }, { t: 3.8, at: [330, 168], click: true }, { t: 4.6, tab: 'tuyen' }, { t: 6.0, at: [300, 70], click: true }, { t: 8.8, btn: 'Bật phím tắt', sub: 2 }, { t: 10.2, at: [640, 330] }],
    flash: [[4.1, 'tuyen'], [8.0, 'kluong']],
    cmd: [[0, 'TKTOOL: Cài đặt - Menu chức năng'], [1.1, 'Tìm: sieu cao'], [3.9, 'Mở Tuyến > Công cụ tuyến > Thiết kế siêu cao'], [6.1, 'Tìm: xuat excel'], [8.9, 'Phím tắt mở tab: bật, lưu trong Registry']],
    build(g) {
      g.appendChild(S('rect', { width: 900, height: 450, fill: '#212830' }));
      bgGrid(g);
      const w = S('g', {}, g);
      S('rect', { x: 180, y: 28, width: 330, height: 400, rx: 8, fill: '#F4F6F9', stroke: '#9AA4AE' }, w);
      S('rect', { x: 180, y: 28, width: 330, height: 26, rx: 8, fill: '#E3E8EE' }, w);
      T(w, 194, 46, 'Menu chức năng', { 'font-size': 11, fill: '#111827', 'font-weight': 700 });
      S('rect', { x: 194, y: 60, width: 302, height: 26, rx: 6, fill: '#fff', stroke: '#1565C0' }, w);
      const q = T(w, 206, 77, '', { 'font-size': 11.5, fill: '#0E1726' });
      const ph = T(w, 206, 77, 'Gõ không dấu...', { 'font-size': 11, fill: '#94A3B8' });
      const tree = S('g', {}, w);
      const tabs = TK.tabs;
      const rowsAll = tabs.map((tb, i) => { const e = S('g', {}, tree); S('rect', { x: 196, y: 0, width: 298, height: 21, rx: 4, fill: 'transparent' }, e); S('circle', { cx: 208, cy: 10.5, r: 4, fill: tb.color }, e); T(e, 218, 14.5, tb.label + '  -  ' + tb.name, { 'font-size': 10.5, fill: '#334155' }); return e; });
      const res1 = [['Tuyến', 'Công cụ tuyến', 'Thiết kế siêu cao', '#2E7D32'], ['M.Cắt', 'Mặt cắt điển hình', 'Áp siêu cao, mở rộng', '#C62828']];
      const res2 = [['KLượng', 'Bảng KL', 'Xuất bảng ra Excel', '#00838F'], ['ATGT', 'Thống kê', 'Xuất bảng ra Excel', '#B7791F'], ['Cọc', 'Tọa độ', 'Xuất bảng tọa độ (Excel)', '#7B46C6'], ['Th.Nước', 'Tính thủy lực', 'Xuất Excel thuyết minh', '#0277BD']];
      const mk = (arr) => arr.map((r, i) => {
        const e = S('g', { opacity: 0 }, w);
        const y = 100 + i * 50;
        const bg = S('rect', { x: 196, y, width: 298, height: 44, rx: 6, fill: '#fff', stroke: '#DCE3EA' }, e);
        S('rect', { x: 196, y, width: 4, height: 44, fill: r[3] }, e);
        T(e, 208, y + 16, r[0] + '  >  ' + r[1], { 'font-size': 9.5, fill: '#64748B' });
        T(e, 208, y + 34, r[2], { 'font-size': 12, fill: '#0E1726', 'font-weight': 700 });
        return { e, bg };
      });
      const r1 = mk(res1), r2 = mk(res2);
      // phím tắt
      const pk = S('g', { opacity: 0 }, g);
      S('rect', { x: 540, y: 200, width: 330, height: 228, rx: 8, fill: '#F4F6F9', stroke: '#9AA4AE' }, pk);
      T(pk, 556, 222, 'Phím tắt mở tab', { 'font-size': 11, fill: '#111827', 'font-weight': 700 });
      const sk = [['DLBĐ', 'BD'], ['Tuyến', 'TU'], ['Cọc', 'CC'], ['Tr.Dọc', 'TD'], ['M.Cắt', 'MC'], ['KLượng', 'KL']].map((r, i) => {
        const y = 236 + i * 30, e = S('g', {}, pk);
        T(e, 560, y + 15, r[0], { 'font-size': 10.5, fill: '#334155' });
        S('rect', { x: 660, y: y + 2, width: 60, height: 20, rx: 4, fill: '#fff', stroke: '#CBD5E1' }, e);
        T(e, 690, y + 16, r[1], { 'font-size': 10.5, fill: '#0E1726', 'text-anchor': 'middle', 'font-family': 'Consolas, monospace' });
        const tr = S('rect', { x: 800, y: y + 4, width: 34, height: 16, rx: 8, fill: '#CBD5E1' }, e);
        const kn = S('circle', { cx: 808, cy: y + 12, r: 6, fill: '#fff' }, e);
        return { tr, kn, y };
      });
      return t => {
        const s1 = 'sieu cao', s2 = 'xuat excel';
        let txt = '';
        if (t > 1.1 && t < 5.8) txt = s1.slice(0, Math.round(s1.length * L(t, 1.2, 2.4)));
        if (t >= 5.8) txt = s2.slice(0, Math.round(s2.length * L(t, 6.2, 7.4)));
        q.textContent = txt; op(ph, txt ? 0 : 1);
        const showTree = !txt;
        rowsAll.forEach((e, i) => { e.setAttribute('transform', 'translate(0,' + (94 + i * 21.8) + ')'); op(e, showTree ? 1 : 0); });
        r1.forEach((r, i) => { op(r.e, t > 2.4 && t < 5.8 ? clamp((t - 2.5 - i * .15) * 5, 0, 1) : 0); r.bg.setAttribute('fill', i === 0 && t > 3.8 && t < 5.8 ? '#E8F1FC' : '#fff'); });
        r2.forEach((r, i) => op(r.e, t > 7.4 ? clamp((t - 7.5 - i * .15) * 5, 0, 1) : 0));
        op(pk, L(t, 8.9, 9.2));
        sk.forEach((s, i) => { const on = t > 9.4 + i * .15; s.tr.setAttribute('fill', on ? '#1565C0' : '#CBD5E1'); s.kn.setAttribute('cx', on ? 826 : 808); });
      };
    }
  };

  TK.scenes = SC;
  TK.svgUtil = { S, T, clamp, P, L, lerp, H, contourD };
})();
