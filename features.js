/* 음성 인식 · OCR · 책 검색 · 이미지 카드 · 백업 */

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('스크립트를 불러오지 못했어요: ' + src));
    document.head.appendChild(s);
  });
}

/* ───────── 음성 → 텍스트 (브라우저 내장 Web Speech API) ───────── */
const Speech = {
  rec: null,
  supported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
  get active() { return !!this.rec; },
  start({ onText, onEnd, onError }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'ko-KR';
    rec.interimResults = true;
    // 안드로이드 크롬은 continuous 모드에서 결과가 중복되는 문제가 있어 한 문장씩 받는다.
    rec.continuous = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      let finalText = '', interim = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
      }
      onText(finalText, interim);
    };
    rec.onerror = (e) => { if (onError) onError(e.error); };
    rec.onend = () => { this.rec = null; if (onEnd) onEnd(); };
    this.rec = rec;
    rec.start();
  },
  stop() { if (this.rec) this.rec.stop(); }
};

/* ───────── 사진 → 글자 (Tesseract.js, 한국어) ───────── */
const OCR = {
  loading: null,
  load() {
    if (!this.loading) {
      this.loading = loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js')
        .catch((e) => { this.loading = null; throw e; });
    }
    return this.loading;
  },
  // 큰 사진을 줄이고 흑백·대비를 올려 인식률을 높인다.
  async prepare(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const max = 2000;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const d = ctx.getImageData(0, 0, c.width, c.height);
      const p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        let g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
        g = Math.max(0, Math.min(255, (g - 128) * 1.35 + 128));
        p[i] = p[i + 1] = p[i + 2] = g;
      }
      ctx.putImageData(d, 0, 0);
      return c;
    } finally {
      URL.revokeObjectURL(url);
    }
  },
  async recognize(file, onProgress) {
    await this.load();
    const worker = await Tesseract.createWorker('kor', 1, {
      logger: (m) => { if (onProgress && m.status) onProgress(m.status, m.progress || 0); }
    });
    try {
      const canvas = await this.prepare(file);
      const { data } = await worker.recognize(canvas);
      return this.cleanLines(data.text || '');
    } finally {
      await worker.terminate();
    }
  },
  cleanLines(text) {
    return text.split(/\n+/)
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter((l) => l.replace(/[^\p{L}\p{N}]/gu, '').length >= 2)
      .map((l) => {
        // 글자마다 띄어진 줄("서 두 르 지")이면 붙여 준다.
        const tokens = l.split(' ');
        const singles = tokens.filter((t) => /^[가-힣]$/.test(t)).length;
        return tokens.length > 3 && singles / tokens.length > 0.6 ? tokens.join('') : l;
      });
  }
};

/* ───────── 책 검색 ─────────
   1) 설정에 카카오 REST API 키가 있으면 카카오 책 검색 (한국 책이 가장 잘 나옴)
   2) 없으면 Google Books → 안 되면 Open Library (둘 다 키 없이 사용) */
const BookSearch = {
  async search(q) {
    const key = localStorage.getItem('kakaoKey');
    if (key) return this.kakao(q, key);
    try {
      const r = await this.google(q);
      if (r.length) return r;
    } catch (e) { /* 하루 사용량 초과 등 — 다음 검색처로 */ }
    return this.openLibrary(q);
  },
  async kakao(q, key) {
    const r = await fetch('https://dapi.kakao.com/v3/search/book?size=15&query=' + encodeURIComponent(q), { headers: { Authorization: 'KakaoAK ' + key } });
    if (!r.ok) throw new Error('카카오 검색 응답 ' + r.status);
    const j = await r.json();
    return (j.documents || []).map((d) => ({
      title: d.title || '',
      author: (d.authors || []).join(', '),
      pages: '',
      cover: (d.thumbnail || '').replace(/^http:/, 'https:'),
      publisher: d.publisher || '',
      year: (d.datetime || '').slice(0, 4)
    })).filter((b) => b.title);
  },
  async openLibrary(q) {
    const r = await fetch('https://openlibrary.org/search.json?limit=15&fields=title,author_name,number_of_pages_median,cover_i,first_publish_year,publisher&q=' + encodeURIComponent(q));
    if (!r.ok) throw new Error('검색 서버 응답 ' + r.status);
    const j = await r.json();
    return (j.docs || []).map((d) => ({
      title: d.title || '',
      author: (d.author_name || []).join(', '),
      pages: d.number_of_pages_median || '',
      cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : '',
      publisher: (d.publisher || [])[0] || '',
      year: d.first_publish_year ? String(d.first_publish_year) : ''
    })).filter((b) => b.title);
  },
  async google(q) {
    const url = 'https://www.googleapis.com/books/v1/volumes?maxResults=15&printType=books&q=' + encodeURIComponent(q);
    const r = await fetch(url);
    if (!r.ok) throw new Error('검색 서버 응답 ' + r.status);
    const j = await r.json();
    return (j.items || []).map((it) => {
      const v = it.volumeInfo || {};
      const img = (v.imageLinks && (v.imageLinks.thumbnail || v.imageLinks.smallThumbnail)) || '';
      return {
        title: v.title || '',
        author: (v.authors || []).join(', '),
        pages: v.pageCount || '',
        cover: img.replace(/^http:/, 'https:'),
        publisher: v.publisher || '',
        year: (v.publishedDate || '').slice(0, 4)
      };
    }).filter((b) => b.title);
  }
};

/* ───────── 문구 이미지 카드 ───────── */
const CardMaker = {
  THEMES: [
    { id: 'night', label: '밤', bg: '#1B1F2A', fg: '#F4F1EA', accent: '#F0A44B', sub: '#A7ABB8' },
    { id: 'paper', label: '종이', bg: '#E9DFC8', fg: '#2B2620', accent: '#A8632A', sub: '#6E6658' },
    { id: 'forest', label: '숲', bg: '#2F4A3E', fg: '#EEF1E8', accent: '#E3C27A', sub: '#B9C7BE' },
    { id: 'dusk', label: '노을', bg: '#B5603D', fg: '#FFF6EC', accent: '#FFD9A8', sub: '#F6DCC8' }
  ],
  RATIOS: [
    { id: 'square', label: '정사각 1:1', w: 1080, h: 1080 },
    { id: 'portrait', label: '세로 4:5', w: 1080, h: 1350 },
    { id: 'story', label: '스토리 9:16', w: 1080, h: 1920 }
  ],
  QUOTE_PATH: 'M0 26V15C0 6 5 1 13 0v5c-4 1-6 4-6 9h6v12zM20 26V15c0-9 5-14 13-15v5c-4 1-6 4-6 9h6v12z',

  wrap(ctx, text, maxW) {
    const lines = [];
    for (const para of text.split(/\n/)) {
      let line = '';
      for (const word of para.split(' ')) {
        const tryLine = line ? line + ' ' + word : word;
        if (ctx.measureText(tryLine).width <= maxW) { line = tryLine; continue; }
        if (line) lines.push(line);
        // 한 단어가 너무 길면 글자 단위로 자른다.
        line = '';
        for (const ch of word) {
          if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; } else line += ch;
        }
      }
      lines.push(line);
    }
    return lines;
  },

  async draw(canvas, opt) {
    const theme = this.THEMES.find((t) => t.id === opt.theme) || this.THEMES[0];
    const ratio = this.RATIOS.find((r) => r.id === opt.ratio) || this.RATIOS[0];
    const family = opt.font === 'sans' ? '"Noto Sans KR", sans-serif' : '"Noto Serif KR", serif';
    try {
      await Promise.all([
        document.fonts.load('500 60px "Noto Serif KR"', '가'),
        document.fonts.load('700 34px "Noto Sans KR"', '가'),
        document.fonts.load('500 60px "Noto Sans KR"', '가')
      ]);
    } catch (e) { /* 글꼴이 없어도 기본 글꼴로 그린다 */ }

    const W = ratio.w, H = ratio.h;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    const padX = 96, top = ratio.id === 'story' ? 340 : 120;
    const footerH = 150;
    const bottom = H - (ratio.id === 'story' ? 300 : 96);

    // 따옴표
    ctx.save();
    ctx.translate(padX, top);
    ctx.scale(3, 3);
    ctx.fillStyle = theme.accent;
    ctx.fill(new Path2D(this.QUOTE_PATH));
    ctx.restore();

    // 본문: 영역에 맞을 때까지 글자 크기를 줄인다
    const textTop = top + 78 + 56;
    const maxW = W - padX * 2;
    const maxH = bottom - footerH - textTop;
    let size = 64, lines, lh;
    for (; size >= 28; size -= 2) {
      ctx.font = `500 ${size}px ${family}`;
      lines = this.wrap(ctx, opt.text.trim(), maxW);
      lh = size * 1.7;
      if (lines.length * lh <= maxH) break;
    }
    ctx.fillStyle = theme.fg;
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, padX, textTop + i * lh));

    // 출처
    ctx.fillStyle = theme.fg;
    ctx.font = `700 36px "Noto Sans KR", sans-serif`;
    const bookLine = opt.book ? `『${opt.book}』` : '';
    ctx.fillText(bookLine, padX - 8, bottom - 92);
    ctx.fillStyle = theme.sub;
    ctx.font = `400 30px "Noto Sans KR", sans-serif`;
    const sub = [opt.author, opt.page ? opt.page + '쪽' : ''].filter(Boolean).join(' · ');
    ctx.fillText(sub, padX, bottom - 40);
    if (opt.date) {
      ctx.textAlign = 'right';
      ctx.fillText(opt.date.replace(/-/g, '.'), W - padX, bottom - 40);
      ctx.textAlign = 'left';
    }
  },

  toFile(canvas, name) {
    return new Promise((res) => canvas.toBlob((b) => res(new File([b], name, { type: 'image/png' })), 'image/png'));
  }
};

/* ───────── 파일 저장 ───────── */
function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
