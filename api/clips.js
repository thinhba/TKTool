/* Chạy trên Vercel: đọc danh sách video công khai của kênh YouTube, trả clip hướng dẫn TkTool.
   Clip được lấy khi tên có chữ "TkTool" và phần mô tả có từ 3 mốc thời gian trở lên (0:00 Tên chương). */
const KENH = 'UCvxuMHAS0SX82DJUsMaIvXw';
const NGUON = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + KENH;

const giaiMa = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
const lay = (e, re) => { const m = e.match(re); return m ? giaiMa(m[1]).trim() : ''; };

function chuong(moTa) {
  const ds = [];
  for (const d of moTa.split(/\r?\n/)) {
    const m = d.match(/^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s*[-–—:.|]*\s*(\S.*)$/);
    if (!m) continue;
    const s = (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3];
    if (ds.length && s <= ds[ds.length - 1][0]) continue;
    ds.push([s, m[4].replace(/^(?:phần|chương|bước)\s*\d+\s*[.:–-]\s*/i, '').trim().slice(0, 90)]);
  }
  return ds;
}

function tenGon(t) {
  const g = t.replace(/\s*(?:bằng|trong|trên|với|cho)?\s*(?:phần mềm)?\s*tktool\s*/ig, ' ')
    .replace(/^\s*hướng dẫn(?:\s+chi tiết)?\s+/i, '').replace(/\s+/g, ' ').replace(/^[\s:|–-]+|[\s:|–-]+$/g, '');
  return g ? g[0].toUpperCase() + g.slice(1) : t;
}

function doc(xml) {
  const muc = (xml.match(/<entry>[\s\S]*?<\/entry>/g) || []).map(e => ({
    id: lay(e, /<yt:videoId>([\w-]{6,20})<\/yt:videoId>/), title: lay(e, /<title>([\s\S]*?)<\/title>/),
    pub: lay(e, /<published>([\s\S]*?)<\/published>/), chap: chuong(lay(e, /<media:description>([\s\S]*?)<\/media:description>/)),
  })).filter(v => v.id && v.pub);
  if (!muc.length) throw new Error('Danh sách trống');
  muc.sort((a, b) => a.pub < b.pub ? 1 : -1);
  return {
    co: muc.map(v => v.id), tu: muc[muc.length - 1].pub,   // mọi video YouTube còn liệt kê, để bỏ clip đã xóa khỏi kênh
    clips: muc.filter(v => /tktool/i.test(v.title) && v.chap.length >= 3).map(v => ({ ...v, short: tenGon(v.title) })),
  };
}

async function tai() {
  let loi;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(NGUON, { signal: AbortSignal.timeout(4000) });
      if (r.ok) return doc(await r.text());
      loi = new Error('YouTube trả mã ' + r.status);
    } catch (e) { loi = e; }
    await new Promise(x => setTimeout(x, 300));
  }
  throw loi;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');   // trang GitHub Pages cũng đọc từ đây
  try {
    const kq = await tai();
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=1800, stale-while-revalidate=1800, stale-if-error=604800');
    res.status(200).json(kq);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ loi: String(e && e.message || e) });
  }
};
module.exports.doc = doc;
