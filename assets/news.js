/* Mục Có gì mới (ô minh họa chạy lặp) và mục Clip (bấm mới tải trình phát của YouTube) */
(function () {
  const { S, T, P, L, lerp } = TK.svgUtil;
  const op = (e, v) => { e.style.opacity = v; };
  const MONO = { 'font-family': '"JetBrains Mono", Consolas, monospace' };
  const pathOf = a => 'M' + a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const yAt = (a, x) => { for (let i = 0; i < a.length - 1; i++) if (x <= a[i + 1][0]) return lerp(a[i][1], a[i + 1][1], (x - a[i][0]) / (a[i + 1][0] - a[i][0])); return a[a.length - 1][1]; };
  const cursor = g => S('path', { d: 'M0 0l13 8.5-5.6 1.3L4.6 15z', fill: '#fff', stroke: '#111', 'stroke-width': 1 }, g);

  const ART = {
    /* Bản vẽ ADS, TDT: nét xám, quét qua thành dữ liệu sống rồi kéo đường đỏ sửa tiếp */
    ads: { vb: [520, 220], dur: 9, build(g) {
      const X0 = 150, X1 = 505, gr = [[X0, 84], [200, 66], [250, 80], [300, 98], [350, 78], [410, 60], [460, 76], [X1, 70]];
      ['ADS', 'TDT'].forEach((n, i) => {
        const e = S('g', { transform: `translate(${20 + i * 14},${44 + i * 62})` }, g);
        S('path', { d: 'M0 0H52L68 16V72H0Z', fill: '#3A4552', stroke: '#8C98A5' }, e); S('path', { d: 'M52 0V16H68', fill: 'none', stroke: '#8C98A5' }, e);
        T(e, 34, 44, n, { 'font-size': 15, 'font-weight': 800, fill: '#DCE3EA', 'text-anchor': 'middle' }); T(e, 34, 58, '.dwg', { 'font-size': 9, fill: '#9AA7B5', 'text-anchor': 'middle' });
      });
      const layer = (col) => {
        const h = S('g', {}, g), live = col;
        let d = ''; for (let x = X0; x <= X1; x += 35.5) d += `M${x} 116V146`; d += `M${X0} 116H${X1}M${X0} 131H${X1}M${X0} 146H${X1}`;
        S('path', { d, stroke: live ? '#3E8E4C' : '#46515D', fill: 'none' }, h);
        S('path', { d: pathOf(gr), stroke: live ? '#62D26F' : '#66727F', 'stroke-width': live ? 1.8 : 1.2, fill: 'none' }, h);
        const red = S('path', { stroke: live ? '#FF5A52' : '#66727F', 'stroke-width': live ? 2.6 : 1.2, fill: 'none', 'stroke-linejoin': 'round' }, h);
        const secs = [210, 330, 450].map(x => { S('path', { d: `M${x - 48} 202L${x + 48} 196`, stroke: live ? '#62D26F' : '#66727F', 'stroke-width': 1.4 }, h); return S('path', { stroke: live ? '#FF5A52' : '#66727F', 'stroke-width': live ? 2.2 : 1.2, fill: live ? 'rgba(91,155,255,.32)' : 'none' }, h); });
        return { h, red, secs };
      };
      const dead = layer(false), live = layer(true);
      const id = 'cAds', cp = S('clipPath', { id }, g), cr = S('rect', { x: X0 - 4, y: 0, width: 0, height: 220 }, cp); live.h.setAttribute('clip-path', `url(#${id})`);
      const bar = S('path', { d: 'M0 30V212', stroke: '#FFD83A', 'stroke-width': 2 }, g);
      const flow = S('path', { d: 'M108 110H140', stroke: '#FFD83A', 'stroke-width': 2.4, 'stroke-dasharray': '4 5', class: 'n-flow' }, g);
      const grip = S('rect', { x: -5, y: -5, width: 10, height: 10, fill: '#212830', stroke: '#FF5A52', 'stroke-width': 2 }, g), cur = cursor(g);
      return t => {
        const k = P(t, .8, 3.2); cr.setAttribute('width', ((X1 - X0 + 10) * k).toFixed(1)); bar.setAttribute('transform', `translate(${lerp(X0, X1, k).toFixed(1)},0)`); op(bar, k > 0 && k < 1 ? 1 : 0); op(flow, t < 3.4 ? 1 : .25);
        const dy = -26 * P(t, 4.4, 5.6) + 16 * P(t, 6, 7), v = [330, 76 + dy];
        [[dead, 0], [live, dy]].forEach(([o, q]) => {
          const r = [[X0, 78], [232, 82], [330, 76 + q], [430, 74], [X1, 66]]; o.red.setAttribute('d', pathOf(r));
          [210, 330, 450].forEach((x, i) => { const hh = 20 + (i === 1 ? -q * .62 : -q * .2), y = 199 - hh; o.secs[i].setAttribute('d', `M${x - 20 - hh * 1.05} 201L${x - 20} ${y}H${x + 20}L${x + 20 + hh * 1.05} 197`); });
        });
        const kg = L(t, 3.3, 3.7); op(grip, kg); grip.setAttribute('transform', `translate(${v[0]},${v[1].toFixed(1)})`);
        const kc = P(t, 3.4, 4.3); op(cur, Math.min(kg, 1 - L(t, 8, 8.4))); cur.setAttribute('transform', `translate(${lerp(480, v[0] + 1, kc).toFixed(1)},${lerp(170, v[1] + 1, kc).toFixed(1)})`);
      };
    } },
    /* Cống, rãnh tự do: nhiều độ dốc, nước chảy hai phía từ một đỉnh */
    cong: { vb: [420, 170], dur: 8, build(g) {
      const gr = [[14, 74], [90, 50], [180, 34], [250, 44], [330, 62], [406, 82]], in1 = [[18, 118], [104, 104], [176, 78], [262, 88], [336, 116], [402, 122]];
      S('path', { d: pathOf(gr), stroke: '#62D26F', 'stroke-width': 1.8, fill: 'none' }, g);
      const w = 17; S('path', { d: pathOf(in1.map(p => [p[0], p[1] - w])) + pathOf(in1.slice().reverse()).replace('M', 'L') + 'Z', fill: 'rgba(63,200,232,.14)', stroke: '#9BE4F5', 'stroke-width': 1.6 }, g);
      const wat = S('path', { d: pathOf(in1.map(p => [p[0], p[1] - 3])), stroke: '#3FC8E8', 'stroke-width': 4, fill: 'none', opacity: .55 }, g);
      const lb = [['1,0%', 0], ['2,2%', 1], ['0,7%', 2], ['2,4%', 3], ['0,6%', 4]].map(r => {
        const a = in1[r[1]], b = in1[r[1] + 1], e = S('g', { transform: `translate(${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 24})` }, g);
        const left = b[1] < a[1]; T(e, 0, 0, (left ? '< ' : '') + r[0] + (left ? '' : ' >'), Object.assign({ 'font-size': 11, fill: '#F2D04B', 'text-anchor': 'middle' }, MONO)); return e;
      });
      const drops = []; for (let i = 0; i < 16; i++) drops.push(S('circle', { r: 2.6, fill: '#C9F3FF' }, g));
      S('path', { d: 'M176 24V120', stroke: '#FF5A52', 'stroke-width': 1, 'stroke-dasharray': '4 4' }, g);
      return t => {
        lb.forEach((e, i) => op(e, L(t, .2 + i * .25, .5 + i * .25)));
        drops.forEach((d, i) => { const k = ((t / 4 + (i >> 1) / 8) % 1), x = i % 2 ? lerp(178, 402, k) : lerp(174, 18, k); d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', (yAt(in1, x) - 6).toFixed(1)); op(d, Math.min(1, k * 6, (1 - k) * 6)); });
        op(wat, .45 + .12 * Math.sin(t * Math.PI / 2));
      };
    } },
    /* Bấm điểm, biết cao độ thiết kế, tự nhiên, đào đắp */
    tra: { vb: [420, 190], dur: 9, build(g) {
      const m = S('g', { opacity: .75 }, g); for (let lv = 6; lv <= 32; lv += 1.5) S('path', { d: TK.svgUtil.contourD((x, y) => TK.svgUtil.H(x * 1.9 + 200, y * 1.8), 420, 190, 10, lv), stroke: '#7A6140', fill: 'none' }, m);
      S('path', { d: 'M-10 150C120 150 180 70 430 46', stroke: '#39444F', 'stroke-width': 44, fill: 'none' }, g); S('path', { d: 'M-10 150C120 150 180 70 430 46', stroke: '#FF5A52', 'stroke-width': 1.8, 'stroke-dasharray': '10 5 2 5', fill: 'none' }, g);
      const pts = [[92, 136, '12.45', '11.80', 'Đắp 0.65', '#8FB8FF'], [214, 98, '13.02', '13.91', 'Đào 0.89', '#FF9A93'], [330, 60, '13.60', '12.78', 'Đắp 0.82', '#8FB8FF']].map((p, i) => {
        const e = S('g', {}, g), bx = [18, 226, 296][i], by = [18, 118, 84][i];
        S('circle', { cx: p[0], cy: p[1], r: 5, fill: 'none', stroke: '#FFD83A', 'stroke-width': 2 }, e); S('path', { d: `M${p[0]} ${p[1]}L${bx + 54} ${by + (i ? 0 : 58)}`, stroke: '#FFD83A', 'stroke-width': 1.1 }, e);
        S('rect', { x: bx, y: by, width: 108, height: 58, rx: 7, fill: '#10171F', stroke: '#FFD83A' }, e);
        T(e, bx + 10, by + 18, 'TK  ' + p[2], Object.assign({ 'font-size': 12, fill: '#FF8A80' }, MONO)); T(e, bx + 10, by + 34, 'TN  ' + p[3], Object.assign({ 'font-size': 12, fill: '#7BDD87' }, MONO)); T(e, bx + 10, by + 50, p[4], { 'font-size': 11.5, fill: p[5], 'font-weight': 700 });
        return { e, p };
      });
      const x = S('path', { d: 'M-22 0H-4M4 0H22M0 -22V-4M0 4V22M-4 -4H4V4H-4Z', stroke: '#fff', fill: 'none' }, g);
      return t => {
        const at = [1.1, 3.4, 5.7], from = [[380, 170], pts[0].p, pts[1].p]; let q = [380, 170];
        at.forEach((a, i) => { if (t > a - .9) { const k = P(t, a - .9, a); q = [lerp(from[i][0], pts[i].p[0], k), lerp(from[i][1], pts[i].p[1], k)]; } op(pts[i].e, Math.min(L(t, a, a + .2), 1 - L(t, 8.5, 8.9))); });
        x.setAttribute('transform', `translate(${q[0].toFixed(1)},${q[1].toFixed(1)})`);
      };
    } },
    /* Mái đào đổi độ dốc theo từng lớp đất */
    dchat: { vb: [420, 190], dur: 7, build(g) {
      const ly = [['M0 40C120 20 260 26 420 8V190H0Z', '#5A4630'], ['M0 82C120 66 260 70 420 54V190H0Z', '#7B5A34'], ['M0 128C120 116 260 116 420 104V190H0Z', '#47515C']];
      ly.forEach(l => S('path', { d: l[0], fill: l[1] }, g));
      let h = ''; for (let i = 0; i < 60; i++) { const x = (i * 61) % 420, y = 138 + (i * 29) % 50; h += `M${x} ${y}l7 -4l6 4`; } S('path', { d: h, stroke: '#697581', fill: 'none' }, g);
      let s = ''; for (let i = 0; i < 40; i++) { const x = (i * 53) % 410, y = 92 + (i * 7) % 24; s += `M${x} ${y}h6`; } S('path', { d: s, stroke: '#A67C4A' }, g);
      const prof = [[0, 176], [150, 176], [178, 119], [196, 119], [246, 71], [262, 71], [330, 21]];
      const cut = S('path', { d: pathOf(prof) + 'L330 0H0Z', fill: '#1A2027' }, g);
      S('path', { d: 'M0 40C120 20 260 26 330 21', stroke: '#62D26F', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', fill: 'none' }, g);
      const ln = S('path', { d: pathOf(prof), stroke: '#FFD83A', 'stroke-width': 2.8, fill: 'none', pathLength: 100, 'stroke-linejoin': 'round' }, g);
      const tx = [['Đá  1:0,5', 82, 150], ['Sét  1:1', 142, 98], ['Đất phủ  1:1,5', 178, 52]].map(r => T(g, r[1], r[2], r[0], { 'font-size': 12, 'font-weight': 700, fill: '#fff' }));
      return t => { const k = P(t, .4, 3.4); ln.style.strokeDasharray = `${k * 100} 200`; op(cut, .35 + .65 * k); tx.forEach((e, i) => op(e, L(t, 1.5 + i * .6, 1.8 + i * .6))); };
    } },
    /* Dò đỉnh đổi dốc đến khi đào bằng đắp */
    duongdo: { vb: [420, 190], dur: 8, build(g) {
      const gr = [[14, 74], [70, 44], [130, 64], [190, 106], [240, 96], [300, 44], [350, 58], [406, 88]];
      const id = 'cDd', cu = S('path', { fill: 'rgba(255,90,82,.4)' }, g), fi = S('path', { fill: 'rgba(91,155,255,.42)' }, g);
      S('path', { d: pathOf(gr), stroke: '#62D26F', 'stroke-width': 1.8, fill: 'none' }, g);
      const red = S('path', { stroke: '#FF5A52', 'stroke-width': 2.8, fill: 'none', 'stroke-linejoin': 'round' }, g), gp = [0, 1].map(() => S('rect', { x: -4.5, y: -4.5, width: 9, height: 9, fill: '#212830', stroke: '#FF5A52', 'stroke-width': 2 }, g));
      const bar = (y, n, c) => { T(g, 14, y + 10, n, { 'font-size': 11.5, fill: '#DCE3EA', 'font-weight': 600 }); S('rect', { x: 48, y, width: 300, height: 11, rx: 5.5, fill: '#2E3742' }, g); return S('rect', { x: 48, y, height: 11, rx: 5.5, fill: c }, g); };
      const b1 = bar(140, 'Đào', '#FF5A52'), b2 = bar(161, 'Đắp', '#5B9BFF'), ok = T(g, 406, 160, 'Cân bằng', { 'font-size': 12, 'font-weight': 700, fill: '#7BDD87', 'text-anchor': 'end' });
      const area = (r, sg) => { let a = 0; for (let x = 14; x <= 406; x += 4) { const d = (yAt(gr, x) - yAt(r, x)) * sg; if (d > 0) a += d * 4; } return a; };
      // tìm độ hạ làm đào bằng đắp để thanh đo cuối cùng là số tính thật
      const mk = q => [[14, 74], [140, 58 + q], [300, 62 + q], [406, 88]]; let lo = -40, hi = 60; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (area(mk(m), -1) > area(mk(m), 1)) hi = m; else lo = m; } const best = (lo + hi) / 2;
      return t => {
        const k = P(t, .6, 4.4), q = best + (1 - k) * 34 * Math.cos(k * 9), r = mk(q);
        red.setAttribute('d', pathOf(r)); gp.forEach((e, i) => e.setAttribute('transform', `translate(${r[i + 1][0]},${r[i + 1][1].toFixed(1)})`));
        let up = '', dn = '', bu = '', bd = ''; for (let x = 14; x <= 406; x += 4) { const a = yAt(gr, x), b = yAt(r, x); up += (up ? 'L' : 'M') + x + ' ' + a.toFixed(1); bu = 'L' + x + ' ' + Math.max(a, b).toFixed(1) + bu; dn += (dn ? 'L' : 'M') + x + ' ' + b.toFixed(1); bd = 'L' + x + ' ' + Math.max(a, b).toFixed(1) + bd; }
        cu.setAttribute('d', up + bu + 'Z'); fi.setAttribute('d', dn + bd + 'Z');
        const s = 300 / 9000; b1.setAttribute('width', Math.min(300, Math.max(11, area(r, -1) * s)).toFixed(1)); b2.setAttribute('width', Math.min(300, Math.max(11, area(r, 1) * s)).toFixed(1)); op(ok, L(t, 4.4, 4.8));
      };
    } }
  };

  function runNews(go) {
    const live = [];
    document.querySelectorAll('.nw [data-art]').forEach(h => {
      const a = ART[h.dataset.art], svg = S('svg', { viewBox: `0 0 ${a.vb[0]} ${a.vb[1]}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, h);
      live.push({ el: h, dur: a.dur, up: a.build(S('g', {}, svg)), t: a.dur * .35 });
    });
    const ai = document.getElementById('nwAi');
    if (ai) {
      const c = TK.aiChat(ai.querySelector('.nw-chat')), svg = S('svg', { viewBox: '56 18 790 420', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }, ai.querySelector('.nw-cad')), s = TK.aiSection(S('g', {}, svg));
      live.push({ el: ai, dur: TK.aiDur, up: t => { c(t); s(t); }, t: 7.6 });
    }
    live.forEach(o => { o.up(o.t); new IntersectionObserver(es => es.forEach(e => o.vis = e.isIntersecting), { threshold: .2 }).observe(o.el); });
    let last = 0; (function loop(ts) { requestAnimationFrame(loop); const dt = Math.min(.1, (ts - last) / 1000 || 0); last = ts; if (document.hidden) return; live.forEach(o => { if (o.vis) { o.t = (o.t + dt) % o.dur; o.up(o.t); } }); })(0);
    document.getElementById('moi').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  }

  /* ---------- Clip ---------- */
  function initClips() {
    const host = document.getElementById('player'); if (!host) return;
    const list = document.getElementById('clipList'), chap = document.getElementById('clipChap'), bar = document.getElementById('clipBar'), ttl = document.getElementById('clipTitle'), yt = document.getElementById('clipYt');
    const mm = s => (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); let cur = null, dung = false;
    const h = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const sanCo = new Set(TK.clips.map(c => c.id));   // clip có ảnh bìa lưu sẵn trên trang, clip mới lấy ảnh của YouTube
    const anh = (c, nho) => sanCo.has(c.id) ? `assets/img/clip-${c.id}${nho ? '-s' : ''}.jpg` : `https://i.ytimg.com/vi/${c.id}/${nho ? 'mqdefault' : 'maxresdefault'}.jpg`;
    const veList = () => {
      list.innerHTML = TK.clips.map((c, i) => `<button type="button" class="clip${c === cur ? ' on' : ''}" data-i="${i}"><img src="${anh(c, true)}" alt="" width="400" height="225" loading="lazy">${c.len ? `<span class="len">${mm(c.len)}</span>` : ''}<b>${h(c.short)}</b></button>`).join('');
    };
    const mark = k => [chap, bar].forEach(p => p.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', +b.dataset.k === k)));
    // Khung chờ: che khung YouTube cho tới khi clip thật sự chạy, mạng chậm hoặc mất thì báo rõ
    const CHAM = 8000, HONG = 22000; let wait = null;
    const stop = () => { if (wait) { wait.t.forEach(clearTimeout); clearInterval(wait.hoi); wait = null; } };
    function play(sec, k) {
      dung = true; stop(); mark(k); yt.href = `https://www.youtube.com/watch?v=${cur.id}&t=${sec}s`;
      host.innerHTML = `<div class="cho" role="status"><img src="${anh(cur)}" alt=""><div class="cho-box"><i class="quay"></i><b></b><p></p><div class="cho-nut"><button type="button">Thử lại</button><a href="${yt.href}" target="_blank" rel="noopener">Mở trên YouTube</a></div></div></div>`;
      const cho = host.firstChild;
      const bao = (kieu, b, p) => { cho.dataset.kieu = kieu; cho.querySelector('b').textContent = b; cho.querySelector('p').textContent = p; };
      cho.querySelector('button').addEventListener('click', () => play(sec, k));
      const mat = () => bao('hong', 'Máy đang mất mạng', 'Có mạng lại, clip tự tải tiếp.');
      if (navigator.onLine === false) { mat(); wait = { t: [], lai: () => play(sec, k) }; return; }
      bao('tai', 'Đang tải clip', 'Clip phát từ YouTube, chờ vài giây.');
      const f = document.createElement('iframe'), w = wait = { f, t: [], lai: () => play(sec, k) };
      f.title = cur.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = `https://www.youtube-nocookie.com/embed/${cur.id}?autoplay=1&rel=0&start=${sec}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
      host.insertBefore(f, cho);
      w.xong = () => { cho.remove(); stop(); };
      // Hỏi khung YouTube đã sẵn sàng chưa; trang báo lỗi của trình duyệt thì không trả lời
      w.hoi = setInterval(() => { try { f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', 'https://www.youtube-nocookie.com'); } catch (e) { /* khung chưa mở */ } }, 400);
      w.t.push(setTimeout(() => bao('cham', 'Mạng đang chậm', 'Clip vẫn đang tải, chờ thêm chút.'), CHAM));
      w.t.push(setTimeout(() => bao('hong', 'Chưa vào được YouTube', 'Kiểm tra lại mạng rồi bấm Thử lại.'), HONG));
    }
    window.addEventListener('message', e => {
      if (!wait || !wait.f || e.source !== wait.f.contentWindow) return;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
      if (!d || !d.event) return;
      const st = d.event === 'onStateChange' ? d.info : d.info && d.info.playerState;
      if (st === 1 || st === 2 || d.event === 'onError') { wait.xong(); return; }
      // YouTube đã trả lời mà chưa tự phát (trình duyệt chặn tự phát): mở khung để người xem tự bấm
      if (!wait.san) { wait.san = true; wait.t.push(setTimeout(wait.xong, 4000)); }
    });
    window.addEventListener('online', () => { if (wait && host.querySelector('.cho')) wait.lai(); });
    window.addEventListener('offline', () => {
      const c = host.querySelector('.cho'); if (!wait || !c) return;
      const lai = wait.lai; stop(); wait = { t: [], lai };
      c.dataset.kieu = 'hong'; c.querySelector('b').textContent = 'Máy đang mất mạng'; c.querySelector('p').textContent = 'Có mạng lại, clip tự tải tiếp.';
    });
    function show(i) {
      stop(); cur = TK.clips[i]; ttl.textContent = cur.title; yt.href = 'https://www.youtube.com/watch?v=' + cur.id;
      list.querySelectorAll('.clip').forEach((b, k) => b.classList.toggle('on', k === i));
      host.innerHTML = `<button type="button" class="poster" aria-label="Phát clip ${h(cur.title)}"><img src="${anh(cur)}" alt="" width="1280" height="720" loading="lazy"><span class="pl"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>${cur.len ? mm(cur.len) : 'Phát'}</span></button>`;
      // Video không có ảnh cỡ lớn thì YouTube trả ảnh xám 120 px
      const bia = host.querySelector('img'), nhoHon = () => { bia.onload = bia.onerror = null; bia.src = `https://i.ytimg.com/vi/${cur.id}/hqdefault.jpg`; };
      if (!sanCo.has(cur.id)) { bia.onerror = nhoHon; bia.onload = () => { if (bia.naturalWidth <= 120) nhoHon(); }; }
      host.firstChild.addEventListener('click', () => play(0, 0));
      chap.innerHTML = cur.chap.map((c, k) => `<button type="button" data-k="${k}"><time>${mm(c[0])}</time><span>${h(c[1])}</span></button>`).join(''); chap.scrollTop = 0;
      bar.innerHTML = cur.chap.map((c, k) => `<button type="button" data-k="${k}" style="flex-grow:${(k + 1 < cur.chap.length ? cur.chap[k + 1][0] : cur.len || c[0] * (k + 1) / (k || 1)) - c[0]}" title="${mm(c[0])} ${h(c[1])}" aria-label="${h(c[1])}" tabindex="-1"></button>`).join('');
    }
    const jump = e => { const b = e.target.closest('[data-k]'); if (b) play(cur.chap[+b.dataset.k][0], +b.dataset.k); };
    chap.addEventListener('click', jump); bar.addEventListener('click', jump);
    list.addEventListener('click', e => { const b = e.target.closest('.clip'); if (b) { dung = true; show(+b.dataset.i); } });
    document.querySelectorAll('[data-clip]').forEach(a => a.addEventListener('click', () => { const i = TK.clips.findIndex(c => c.id === a.dataset.clip); if (i >= 0) { dung = true; show(i); } }));
    veList(); show(0);

    // Lấy clip mới của kênh; không đọc được thì giữ danh sách ghi sẵn
    fetch((/\.github\.io$/.test(location.hostname) ? 'https://tktool.vercel.app' : '') + '/api/clips').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => {
      const cu = new Map(TK.clips.map(c => [c.id, c])), moi = d.clips.map(c => cu.get(c.id) || c), co = new Set(d.co), daCo = new Set(moi.map(c => c.id));
      // Clip ghi sẵn mà kênh không còn liệt kê: quá cũ so với danh sách thì giữ, còn trong khoảng ngày thì đã bị gỡ
      TK.clips.forEach(c => { if (!daCo.has(c.id) && (co.has(c.id) || c.pub < d.tu.slice(0, 10))) moi.push(c); });
      if (!moi.length) return;
      TK.clips = moi; veList();
      if (!dung && cur !== moi[0]) show(0);
    }).catch(() => { /* giữ danh sách ghi sẵn */ });
  }
  window.TKNews = go => { runNews(go); initClips(); };
})();
