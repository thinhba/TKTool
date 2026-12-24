/* Tab AI: khung trò chuyện và mặt cắt cọc C17, dùng chung cho cửa sổ mô phỏng và ô AI ở mục Có gì mới.
   Mọi hàm cập nhật chỉ phụ thuộc thời gian t (giây) nên phát lại, chạy lặp đều được. */
(function () {
  const { S, T, P, L, lerp } = TK.svgUtil;
  const DUR = 15;
  const Q1 = 'Vì sao cọc C17 không có taluy bên phải?', Q2 = 'Thêm giúp mái 1:1,5';
  const op = (e, v) => { e.style.opacity = v; };

  /* ---------- Khung trò chuyện ---------- */
  TK.aiChat = function (el) {
    el.innerHTML = '<div class="chat"><div class="chat-st"><b></b><span>Mở rộng</span><span>Xóa</span></div>'
      + '<div class="chat-log">'
      + `<p class="u">${Q1}</p><p class="a">Mép vỉa hè phải cao hơn tự nhiên <b>3,45 m</b>, nhưng cọc này <b>chưa áp taluy phải</b>.</p>`
      + `<p class="u">${Q2}</p><p class="a">Đã đề xuất cho 1 cọc, mời bạn duyệt.</p><p class="a ok">Đã áp dụng. Ctrl + Z một lần là về như cũ.</p>`
      + '<p class="dots"><i></i><i></i><i></i></p></div>'
      + '<div class="chat-in"><span></span></div><div class="chat-ft"><em>Kèm tuyến</em><em>Kèm vùng chọn</em><button class="chat-send" type="button" tabindex="-1">Gửi</button></div></div>';
    const m = Array.from(el.querySelectorAll('.chat-log p')), inp = el.querySelector('.chat-in span'), st = el.querySelector('.chat-st b');
    const at = [2.8, 4.3, 7.4, 8.4, 10.9], dots = m[5];
    let prev = '';
    return t => {
      at.forEach((a, i) => m[i].classList.toggle('in', t >= a));
      const busy = (t >= 2.8 && t < 4.3) || (t >= 7.4 && t < 8.4);
      dots.classList.toggle('in', busy);
      const s = busy ? 'Gemini đang làm' : 'Gemini đang chờ lệnh';
      if (s !== prev) { prev = s; st.textContent = s; }
      let q = '';
      if (t < 2.8) q = Q1.slice(0, Math.round(Q1.length * L(t, .7, 2.4)));
      else if (t >= 5.8 && t < 7.4) q = Q2.slice(0, Math.round(Q2.length * L(t, 6, 7.1)));
      if (inp.textContent !== q) inp.textContent = q;
    };
  };

  /* ---------- Mặt cắt cọc C17 (hệ 900 x 450) ---------- */
  TK.aiSection = function (g) {
    const mono = { 'font-family': '"JetBrains Mono", Consolas, monospace' };
    // bảng dưới mặt cắt
    let d = ''; [338, 370, 402, 434].forEach(y => d += 'M60 ' + y + 'H840'); d += 'M60 338V434M840 338V434M140 338V434';
    S('path', { d, stroke: '#2F9E44', 'stroke-width': 1, fill: 'none' }, g);
    ['Cao độ TK', 'Cao độ TN', 'Khoảng cách'].forEach((s, i) => T(g, 66, 358 + i * 32, s, { 'font-size': 10, fill: '#E6EBF0' }));
    const col = [[300, '7.72', '4.80'], [360, '7.57', '4.72'], [450, '7.64', '4.53'], [540, '7.57', '4.41'], [600, '7.72', '4.27']];
    col.forEach(c => {
      S('path', { d: `M${c[0]} 168V434`, stroke: '#B9A93A', 'stroke-width': .9, 'stroke-dasharray': '5 4' }, g);
      T(g, c[0] + 4, 358, c[1], Object.assign({ 'font-size': 10, fill: '#F2D04B' }, mono)); T(g, c[0] + 4, 390, c[2], Object.assign({ 'font-size': 10, fill: '#F2D04B' }, mono));
    });
    const fillR = S('path', { d: 'M600 162L802 297L760 296L640 290L520 280L540 172L540 162Z', fill: '#5B9BFF' }, g);
    S('path', { d: 'M300 162L148 264L195 262L300 266L420 272L520 280L540 172L450 168L360 172L360 162Z', fill: 'rgba(91,155,255,.13)' }, g);
    // đường tự nhiên, đường thiết kế, khuôn
    S('path', { d: 'M70 270L195 262L300 266L420 272L520 280L640 290L760 296L835 298', stroke: '#62D26F', 'stroke-width': 2, fill: 'none' }, g);
    S('path', { d: 'M360 172L450 168L540 172V190L450 186L360 190Z', fill: 'rgba(76,207,224,.35)', stroke: '#4CCFE0', 'stroke-width': 1 }, g);
    S('path', { d: 'M360 180L450 176L540 180', stroke: '#4CCFE0', 'stroke-width': .8, fill: 'none' }, g);
    S('path', { d: 'M300 162H360V172L450 168L540 172V162H600', stroke: '#FF5A52', 'stroke-width': 2.4, fill: 'none' }, g);
    S('path', { d: 'M300 162L148 264', stroke: '#5B9BFF', 'stroke-width': 2.4, fill: 'none' }, g);
    T(g, 0, 0, '1:1,5', { 'font-size': 12, fill: '#F2D04B', transform: 'translate(200,220) rotate(-34)' });
    S('path', { d: 'M450 168V96M450 96l-14 10M450 96l14 10', stroke: '#62D26F', 'stroke-width': 1.4, fill: 'none' }, g);
    T(g, 450, 62, 'CỌC: C17', { 'font-size': 14, fill: '#62D26F', 'text-anchor': 'middle', 'font-weight': 700 });
    T(g, 450, 82, 'Km0+360.00', Object.assign({ 'font-size': 11.5, fill: '#62D26F', 'text-anchor': 'middle' }, mono));
    // quét của AI
    const gid = 'aiScan' + Math.random().toString(36).slice(2, 7), df = S('defs', {}, g), lg = S('linearGradient', { id: gid }, df);
    S('stop', { offset: 0, 'stop-color': '#A78BFA', 'stop-opacity': 0 }, lg); S('stop', { offset: 1, 'stop-color': '#A78BFA', 'stop-opacity': .5 }, lg);
    const scan = S('g', {}, g); S('rect', { x: -110, y: 100, width: 110, height: 336, fill: `url(#${gid})` }, scan); S('path', { d: 'M0 100V436', stroke: '#C4B5FD', 'stroke-width': 2 }, scan);
    // chỗ thiếu taluy
    const miss = S('g', {}, g), ring = S('circle', { cx: 600, cy: 162, r: 14, fill: 'none', stroke: '#C4B5FD', 'stroke-width': 2 }, miss);
    S('path', { d: 'M612 172L640 214', stroke: '#C4B5FD', 'stroke-width': 1.2 }, miss);
    S('rect', { x: 616, y: 214, width: 128, height: 26, rx: 6, fill: '#4C1D95' }, miss);
    T(miss, 680, 231, 'Thiếu taluy phải', { 'font-size': 12, fill: '#fff', 'text-anchor': 'middle', 'font-weight': 600 });
    // taluy đề xuất
    const tl = S('path', { d: 'M600 162L802 297', 'stroke-width': 2.6, fill: 'none', pathLength: 100 }, g);
    const lb = T(g, 0, 0, '1:1,5', { 'font-size': 12, fill: '#F2D04B', transform: 'translate(706,222) rotate(34)' });
    const c2 = S('path', { d: 'M802 297V434', stroke: '#B9A93A', 'stroke-width': .9, 'stroke-dasharray': '5 4' }, g);
    // cửa sổ duyệt
    const w = S('g', {}, g);
    S('rect', { x: 600, y: 22, width: 236, height: 112, rx: 9, fill: '#fff' }, w);
    T(w, 614, 43, 'Duyệt thiết kế của AI', { 'font-size': 12.5, fill: '#0E1726', 'font-weight': 700 });
    S('rect', { x: 614, y: 55, width: 14, height: 14, rx: 3, fill: '#7C3AED' }, w); S('path', { d: 'M617 62l3 3 5-6', stroke: '#fff', 'stroke-width': 1.8, fill: 'none' }, w);
    T(w, 635, 66.5, 'C17   Taluy phải   1:1,5', { 'font-size': 11.5, fill: '#334155' });
    const bt = S('g', {}, w); S('rect', { x: 614, y: 86, width: 114, height: 34, rx: 7, fill: '#7C3AED' }, bt);
    T(bt, 671, 107.5, 'Áp dụng 1 cọc', { 'font-size': 12, fill: '#fff', 'text-anchor': 'middle', 'font-weight': 700 });
    S('rect', { x: 736, y: 86, width: 88, height: 34, rx: 7, fill: '#F1F5F9' }, w); T(w, 780, 107.5, 'Bỏ đề xuất', { 'font-size': 11.5, fill: '#475569', 'text-anchor': 'middle' });
    return t => {
      const ks = L(t, 2.9, 4.2); scan.setAttribute('transform', `translate(${lerp(70, 840, ks).toFixed(1)},0)`); op(scan, ks > 0 && ks < 1 ? 1 : 0);
      op(miss, Math.min(L(t, 4.2, 4.5), 1 - L(t, 8.1, 8.4))); ring.setAttribute('r', (13 + 4 * Math.sin(t * 5)).toFixed(1));
      const done = t >= 10.6, k = P(t, 8.4, 9.4);
      tl.setAttribute('stroke', done ? '#5B9BFF' : '#C4B5FD');
      tl.style.strokeDasharray = done ? 'none' : (k < 1 ? `${k * 100} 200` : '4 3'); op(tl, k > 0 ? 1 : 0);
      op(fillR, done ? .13 + .3 * (1 - L(t, 10.6, 11.6)) : k * .1);
      op(lb, L(t, 9.2, 9.5)); op(c2, done ? 1 : 0);
      const kw = Math.min(P(t, 8.6, 9), 1 - P(t, 10.7, 11)); op(w, kw); w.setAttribute('transform', `translate(0,${((1 - kw) * -10).toFixed(1)})`);
      bt.setAttribute('opacity', t > 10.4 && t < 10.6 ? .6 : 1);
    };
  };
  TK.aiDur = DUR;

  TK.scenes.ai = {
    dur: DUR, sub: 0, stepAt: [0, 5.8, 10.4], chat: true,
    steps: [{ t: .5, sel: '.chat-in', click: true }, { t: 2.75, sel: '.chat-send', click: true }, { t: 4.4, at: [600, 180] }, { t: 5.8, sel: '.chat-in', click: true },
      { t: 7.35, sel: '.chat-send', click: true }, { t: 10.4, at: [671, 105], click: true }, { t: 12.4, at: [720, 330] }],
    cmd: [[0, 'TKTOOL: AI - Trò chuyện với AI'], [2.8, 'Hỏi: ' + Q1], [4.3, 'AI: mép vỉa hè phải cao hơn tự nhiên 3,45 m, cọc này chưa áp taluy phải'], [7.4, 'Hỏi: ' + Q2],
      [8.4, 'AI đề xuất taluy phải cho 1 cọc. Chưa ghi bản vẽ, chờ duyệt'], [10.6, 'Đã áp dụng 1 cọc. Undo một lần là về như cũ']],
    build(g) {
      let d = ''; for (let x = 0; x <= 900; x += 50) d += 'M' + x + ' 0V450'; for (let y = 0; y <= 450; y += 50) d += 'M0 ' + y + 'H900';
      S('path', { d, stroke: '#28303A', fill: 'none' }, g);
      return TK.aiSection(g);
    }
  };
})();
