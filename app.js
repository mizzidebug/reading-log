/* 독서등 — 나만의 독서 기록 */

const APP_VERSION = '0.1.1';
const S = { books: [], sessions: [], quotes: [] };

/* ───────── 작은 도구들 ───────── */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const fmtLong = (s) => { const d = parseYmd(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`; };
const fmtMD = (s) => { const d = parseYmd(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
const num = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : null; };
const hashStr = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const COVER_COLORS = ['#3D5A73', '#6B4E3D', '#4A5D3F', '#5B4A6E', '#7A6A3A', '#3F5F5B', '#6E3F4A'];
const STATUS = { reading: '읽는 중', done: '완독', want: '읽고 싶음', stopped: '중단' };
const parseTags = (s) => [...new Set(String(s || '').split(/[\s,]+/).map((t) => t.replace(/^#+/, '').trim()).filter(Boolean))];
const tagsText = (tags) => (tags || []).map((t) => '#' + t).join(' ');

const I = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  keyboard: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>',
  image: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
  edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v8h14v-8"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>'
};

/* ───────── 데이터 도우미 ───────── */
const getBook = (id) => S.books.find((b) => b.id === id);
// 삭제한 책에서 남긴 문구는 저장해 둔 제목·저자를 쓴다
const quoteBook = (q) => getBook(q.bookId) || (q.bookTitle ? { title: q.bookTitle, author: q.bookAuthor || '' } : null);
const bookSessions = (id) => S.sessions.filter((s) => s.bookId === id).sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
const bookQuotes = (id) => S.quotes.filter((q) => q.bookId === id).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
const sessionPages = (s) => (s.endPage != null && s.startPage != null ? Math.max(0, s.endPage - s.startPage) : 0);
function currentPage(book) {
  let p = 0;
  for (const s of S.sessions) if (s.bookId === book.id && s.endPage != null) p = Math.max(p, s.endPage);
  return p;
}
function progressOf(book) {
  const cur = currentPage(book);
  if (book.status === 'done') return { cur: book.totalPages || cur, pct: 100 };
  if (!book.totalPages) return { cur, pct: null };
  return { cur, pct: Math.min(100, Math.round((cur / book.totalPages) * 100)) };
}
function lastActivity(book) {
  let d = book.createdAt || '';
  for (const s of S.sessions) if (s.bookId === book.id && s.date > d) d = s.date;
  return d;
}
function activityByDay() {
  const m = {};
  const get = (d) => (m[d] = m[d] || { pages: 0, sessions: [], quotes: 0 });
  for (const s of S.sessions) { const a = get(s.date); a.pages += sessionPages(s); a.sessions.push(s); }
  for (const q of S.quotes) if (q.date) get(q.date).quotes++;
  return m;
}
function streak(act) {
  let d = today();
  if (!act[d]) d = addDays(d, -1);
  let n = 0;
  while (act[d]) { n++; d = addDays(d, -1); }
  return n;
}
function coverHtml(book, size) {
  const color = book.color || COVER_COLORS[hashStr(book.title || '') % COVER_COLORS.length];
  const img = book.cover ? `<img src="${esc(book.cover)}" alt="" loading="lazy" onerror="this.remove()">` : '';
  return `<div class="cover ${size}" style="background:${esc(color)}" aria-hidden="true"><span class="ct">${esc(book.title)}</span><span class="ca">${esc(book.author || '')}</span>${img}</div>`;
}
function bookOptions(selectedId) {
  const order = { reading: 0, want: 1, stopped: 2, done: 3 };
  return [...S.books]
    .sort((a, b) => (order[a.status] - order[b.status]) || lastActivity(b).localeCompare(lastActivity(a)))
    .map((b) => `<option value="${esc(b.id)}" ${b.id === selectedId ? 'selected' : ''}>${esc(b.title)}${b.status !== 'reading' ? ' (' + STATUS[b.status] + ')' : ''}</option>`)
    .join('');
}

/* ───────── 화면 공통 ───────── */
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}
function openSheet(html, onMount) {
  const root = $('#sheet-root');
  root.innerHTML = `<div class="sheet-backdrop" data-backdrop><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  if (onMount) onMount($('.sheet', root));
}
function closeSheet() {
  $('#sheet-root').innerHTML = '';
  document.body.style.overflow = '';
}
function go(hash, replace) {
  if (replace) { history.replaceState(null, '', hash); render(); } else location.hash = hash;
}
function quoteCardHtml(q, opts = {}) {
  const book = quoteBook(q);
  const src = [opts.showBook && book ? `『${esc(book.title)}』` : '', q.page ? `${esc(q.page)}쪽` : '', q.tags && q.tags.length ? q.tags.map((t) => `<span class="tag" style="white-space:nowrap">#${esc(t)}</span>`).join(' ') : '']
    .filter(Boolean).join(' · ');
  return `<li class="quote-card">
    <p class="q">“${esc(q.text)}”</p>
    ${q.thought ? `<p class="thought">${esc(q.thought)}</p>` : ''}
    <div class="meta">
      <p>${src || '&nbsp;'}</p>
      <button class="icon-btn plain ${q.fav ? 'fav-on' : ''}" data-act="fav" data-id="${esc(q.id)}" aria-pressed="${q.fav ? 'true' : 'false'}" aria-label="즐겨찾기">${I.star}</button>
      <a class="icon-btn plain" href="#/card/${esc(q.id)}" aria-label="이미지 카드로 만들기">${I.image}</a>
      <button class="icon-btn plain" data-act="editQuote" data-id="${esc(q.id)}" aria-label="문구 수정">${I.edit}</button>
    </div>
  </li>`;
}

/* ───────── 화면별 상태 ───────── */
const ui = {
  libFilter: 'all',
  bookTab: 'log',
  qf: { q: '', fav: false, book: '', tag: '' },
  cal: null,
  card: { theme: 'night', font: 'serif', ratio: 'square' },
  dailyOffset: 0,
  draft: null,
  draftKey: null
};

/* ───────── 홈 ───────── */
function viewHome() {
  const t = today();
  const act = activityByDay();
  const st = streak(act);
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(t, -i);
    week.push(`<div class="${i === 0 ? 'today' : ''}"><i class="${act[d] ? 'on' : ''}"></i>${i === 0 ? '오늘' : WD[parseYmd(d).getDay()]}</div>`);
  }
  const reading = S.books.filter((b) => b.status === 'reading').sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));

  let readingHtml;
  if (!S.books.length) {
    readingHtml = `<div class="empty">아직 서재가 비어 있어요.<br>읽고 있는 책부터 추가해 볼까요?<br><br><a class="btn primary small" href="#/book/new">${I.plus}책 추가하기</a></div>`;
  } else if (!reading.length) {
    readingHtml = `<div class="empty">지금 읽는 책이 없어요.<br><a href="#/library">서재</a>에서 다음 책을 골라 보세요.</div>`;
  } else {
    readingHtml = reading.map((b, i) => {
      const p = progressOf(b);
      if (i === 0) {
        return `<a class="card link" href="#/book/${esc(b.id)}">${coverHtml(b, 'md')}
          <div class="grow stack" style="gap:4px">
            <p class="serif" style="margin:0;font-size:16px;font-weight:700;color:var(--cream)">${esc(b.title)}</p>
            <p class="small muted" style="margin:0">${esc(b.author || '저자 미상')}${b.totalPages ? ' · ' + b.totalPages + '쪽' : ''}</p>
            ${p.pct != null ? `<div class="progress" style="margin-top:auto"><div style="width:${p.pct}%"></div></div><p class="small muted" style="margin:0">${p.cur} / ${b.totalPages}쪽 · ${p.pct}%</p>` : `<p class="small muted" style="margin:auto 0 0">${p.cur ? p.cur + '쪽까지' : '아직 기록 없음'}</p>`}
          </div></a>`;
      }
      return `<a class="card link" style="padding:12px 14px;align-items:center" href="#/book/${esc(b.id)}">${coverHtml(b, 'sm')}
        <div class="grow"><p style="margin:0;font-size:14px;font-weight:500" class="ellipsis">${esc(b.title)}</p><p class="small muted" style="margin:2px 0 0">${esc(b.author || '')}${p.cur ? ' · ' + p.cur + (b.totalPages ? ' / ' + b.totalPages : '') + '쪽' : ''}</p></div>
        ${p.pct != null ? `<span style="font-size:13px;color:var(--accent);font-weight:700">${p.pct}%</span>` : ''}</a>`;
    }).join('');
  }

  let dailyHtml = '';
  if (S.quotes.length) {
    const favs = S.quotes.filter((q) => q.fav);
    const pool = favs.length >= 3 ? favs : S.quotes;
    const q = pool[(hashStr(t) + ui.dailyOffset) % pool.length];
    const b = quoteBook(q);
    dailyHtml = `<section class="daily" aria-label="오늘의 문구">
      <div class="row between"><p class="lab">오늘의 문구</p>${pool.length > 1 ? '<button class="btn small" data-act="nextDaily" style="min-height:32px">다른 문구</button>' : ''}</div>
      <p class="q">“${esc(q.text)}”</p>
      <div class="row between"><p class="src">${b ? '『' + esc(b.title) + '』' : ''} ${q.page ? esc(q.page) + '쪽' : ''}</p>
      <a class="btn small" href="#/card/${esc(q.id)}">카드로 만들기</a></div></section>`;
  }

  const recent = [...S.sessions].sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt)).slice(0, 3);
  const recentHtml = recent.length ? `<section class="stack" aria-label="최근 기록"><h2 class="h2">최근 기록</h2>
    <ul class="timeline">${recent.map((s) => {
      const b = getBook(s.bookId);
      const qn = S.quotes.filter((q) => q.sessionId === s.id).length;
      const d = parseYmd(s.date);
      return `<li><div class="d"><strong>${pad(d.getMonth() + 1)}.${pad(d.getDate())}</strong>${WD[d.getDay()]}</div>
        <button data-act="openSession" data-id="${esc(s.id)}"><span style="font-size:13px;font-weight:700" class="ellipsis">${esc(b ? b.title : '삭제된 책')}</span>
        <span class="small muted">${s.endPage != null ? (s.startPage != null ? s.startPage + ' → ' : '') + s.endPage + '쪽' : '쪽수 기록 없음'}${qn ? ` · <span class="tag">문구 ${qn}개</span>` : ''}</span></button></li>`;
    }).join('')}</ul></section>` : '';

  const lastBackup = localStorage.getItem('lastBackup');
  const needBackup = (S.sessions.length + S.quotes.length) >= 5 && (!lastBackup || (Date.now() - Number(lastBackup)) > 7 * 864e5);
  const backupHtml = needBackup ? `<a class="card link" href="#/settings" style="padding:12px 14px;align-items:center;border-color:#4A4130"><span class="grow small">${lastBackup ? '마지막 백업이 일주일이 넘었어요.' : '아직 백업한 적이 없어요.'} 기록이 사라지지 않게 백업해 두세요.</span><span class="small" style="color:var(--accent);font-weight:700">백업</span></a>` : '';

  return `
  <header class="row between" style="align-items:flex-start">
    <div class="stack" style="gap:4px"><p class="small muted" style="margin:0;font-size:13px">${fmtLong(t)}</p><h1 class="title">오늘도 한 페이지</h1></div>
    <a class="icon-btn" href="#/settings" aria-label="설정과 백업">${I.gear}</a>
  </header>
  ${backupHtml}
  <section class="card stack" style="gap:14px;border-radius:18px" aria-label="연속 독서">
    <div class="row between" style="align-items:baseline"><p class="muted" style="margin:0;font-size:14px">연속 독서</p>
    <p class="muted" style="margin:0;font-size:14px"><strong class="streak-num">${st}</strong> 일째</p></div>
    <div class="week">${week.join('')}</div>
    <a class="btn primary block" href="#/record">${I.plus}${act[t] ? '오늘 기록 더하기' : '오늘 기록 남기기'}</a>
  </section>
  <section class="stack" aria-label="지금 읽는 책">
    <div class="row between" style="align-items:baseline"><h2 class="h2">지금 읽는 책</h2>${S.books.length ? '<a href="#/library" style="font-size:13px;text-decoration:none">전체 보기</a>' : ''}</div>
    ${readingHtml}
  </section>
  ${dailyHtml}
  ${recentHtml}`;
}

/* ───────── 서재 ───────── */
function viewLibrary() {
  const year = String(new Date().getFullYear());
  const doneThisYear = S.books.filter((b) => b.status === 'done' && (b.endDate || '').startsWith(year)).length;
  const filters = [['all', '전체'], ['reading', '읽는 중'], ['done', '완독'], ['want', '읽고 싶음'], ['stopped', '중단']];
  const list = S.books
    .filter((b) => ui.libFilter === 'all' || b.status === ui.libFilter)
    .sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));
  const meta = (b) => {
    if (b.status === 'reading') { const p = progressOf(b); return `<span class="bm on">${p.pct != null ? p.pct + '% ' : ''}읽는 중</span>`; }
    if (b.status === 'done') return `<span class="bm">${b.rating ? '★ ' + b.rating + ' · ' : ''}${b.endDate ? (parseYmd(b.endDate).getMonth() + 1) + '월 완독' : '완독'}</span>`;
    return `<span class="bm">${STATUS[b.status]}</span>`;
  };
  return `
  <header class="row between"><h1 class="title">서재</h1><p class="muted" style="margin:0;font-size:13px">올해 완독 <strong style="color:var(--accent)">${doneThisYear}</strong>권</p></header>
  <a class="search" href="#/book/new" style="text-decoration:none;color:var(--faint)">${I.search}<span style="font-size:15px">새 책 추가 — 제목으로 검색</span></a>
  <div class="chips" role="group" aria-label="읽기 상태">
    ${filters.map(([id, label]) => {
      const n = id === 'all' ? S.books.length : S.books.filter((b) => b.status === id).length;
      if (id === 'stopped' && !n && ui.libFilter !== 'stopped') return '';
      return `<button class="chip" data-act="libFilter" data-id="${id}" aria-pressed="${ui.libFilter === id}">${label} ${n}</button>`;
    }).join('')}
  </div>
  ${list.length ? `<div class="book-grid">${list.map((b) => `<a href="#/book/${esc(b.id)}">${coverHtml(b, '')}<span class="bt ellipsis">${esc(b.title)}</span>${meta(b)}</a>`).join('')}</div>`
    : `<div class="empty">${S.books.length ? '이 상태의 책이 없어요.' : '아직 책이 없어요.<br>위 검색창에서 첫 책을 추가해 보세요.'}</div>`}`;
}

/* ───────── 책 추가·수정 ───────── */
function viewBookForm(params, query) {
  const editId = query.get('edit');
  const b = editId ? getBook(editId) : null;
  if (editId && !b) return `<div class="empty">책을 찾을 수 없어요. <a href="#/library">서재로</a></div>`;
  const v = b || { title: '', author: '', totalPages: '', status: query.get('status') || 'reading', startDate: today(), endDate: '', rating: '', review: '', cover: '' };
  return {
    noTabbar: true,
    html: `
  <div class="top-nav"><button class="icon-btn plain" data-act="back" aria-label="뒤로">${I.back}</button><h1>${b ? '책 정보 수정' : '책 추가'}</h1><span style="width:44px"></span></div>
  ${b ? '' : `<form id="book-search" class="stack" style="gap:8px">
    <label class="label" for="bs-q">책 검색 (표지·저자·쪽수 자동 입력)</label>
    <div class="row"><div class="search grow">${I.search}<input id="bs-q" type="search" placeholder="책 제목" autocomplete="off" enterkeyhint="search"></div><button class="btn" type="submit">검색</button></div>
    <div id="bs-results" class="results"></div>
  </form>`}
  <form id="book-form" class="stack" style="gap:14px">
    <div class="row" style="align-items:flex-start;gap:14px">
      <div id="bf-cover">${coverHtml({ ...v, title: v.title || '제목' }, 'md')}</div>
      <div class="field grow"><label for="bf-title">제목 *</label><input class="input" id="bf-title" name="title" required value="${esc(v.title)}"></div>
    </div>
    <input type="hidden" name="cover" id="bf-coverurl" value="${esc(v.cover || '')}">
    <div class="grid2">
      <div class="field"><label for="bf-author">저자</label><input class="input" id="bf-author" name="author" value="${esc(v.author)}"></div>
      <div class="field"><label for="bf-pages">전체 쪽수</label><input class="input" id="bf-pages" name="totalPages" type="number" inputmode="numeric" min="1" value="${esc(v.totalPages || '')}"></div>
    </div>
    <div class="grid2">
      <div class="field"><label for="bf-status">상태</label><select class="select" id="bf-status" name="status">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${v.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label for="bf-start">시작한 날</label><input class="input" id="bf-start" name="startDate" type="date" value="${esc(v.startDate || '')}"></div>
    </div>
    <div class="stack done-only" ${v.status === 'done' ? '' : 'hidden'} style="gap:14px">
      <div class="grid2">
        <div class="field"><label for="bf-end">완독한 날</label><input class="input" id="bf-end" name="endDate" type="date" value="${esc(v.endDate || '')}"></div>
        <div class="field"><label for="bf-rating">별점</label><select class="select" id="bf-rating" name="rating"><option value="">선택 안 함</option>${[5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1].map((r) => `<option value="${r}" ${Number(v.rating) === r ? 'selected' : ''}>★ ${r}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label for="bf-review">한줄평</label><input class="input" id="bf-review" name="review" value="${esc(v.review || '')}" placeholder="이 책을 한 문장으로"></div>
    </div>
    <button class="btn primary block" type="submit">${b ? '저장하기' : '서재에 추가'}</button>
    ${b ? `<button class="btn danger block" type="button" data-act="deleteBook" data-id="${esc(b.id)}">${I.trash}이 책과 기록 모두 삭제</button>` : ''}
  </form>`,
    after() {
      const form = $('#book-form');
      const status = $('#bf-status');
      status.addEventListener('change', () => {
        $('.done-only').hidden = status.value !== 'done';
        if (status.value === 'done' && !$('#bf-end').value) $('#bf-end').value = today();
      });
      $('#bf-title').addEventListener('input', (e) => { const c = $('#bf-cover .ct'); if (c) c.textContent = e.target.value || '제목'; });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = new FormData(form);
        const title = String(f.get('title') || '').trim();
        if (!title) { toast('제목을 입력해 주세요'); return; }
        const book = b ? { ...b } : { id: uid(), createdAt: new Date().toISOString(), color: COVER_COLORS[S.books.length % COVER_COLORS.length] };
        Object.assign(book, {
          title,
          author: String(f.get('author') || '').trim(),
          totalPages: num(f.get('totalPages')),
          status: f.get('status'),
          startDate: f.get('startDate') || '',
          endDate: f.get('status') === 'done' ? (f.get('endDate') || today()) : '',
          rating: f.get('status') === 'done' && f.get('rating') ? Number(f.get('rating')) : null,
          review: f.get('status') === 'done' ? String(f.get('review') || '').trim() : (book.review || ''),
          cover: String(f.get('cover') || '')
        });
        await DB.put('books', book);
        upsert('books', book);
        toast(b ? '저장했어요' : '서재에 추가했어요');
        go('#/book/' + book.id, true);
      });
      const sf = $('#book-search');
      if (sf) {
        let results = [];
        sf.addEventListener('submit', async (e) => {
          e.preventDefault();
          const q = $('#bs-q').value.trim();
          if (!q) return;
          const box = $('#bs-results');
          box.innerHTML = '<div class="row muted small"><span class="spinner"></span>찾는 중…</div>';
          try {
            results = await BookSearch.search(q);
            box.innerHTML = results.length
              ? results.map((r, i) => `<button type="button" data-pick="${i}">${r.cover ? `<img src="${esc(r.cover)}" alt="">` : '<span class="noimg"></span>'}
                <span class="grow"><span style="display:block;font-weight:700;font-size:14px">${esc(r.title)}</span><span class="small muted">${esc([r.author, r.publisher, r.year].filter(Boolean).join(' · '))}${r.pages ? ' · ' + r.pages + '쪽' : ''}</span></span></button>`).join('')
              : '<p class="small muted" style="margin:0">검색 결과가 없어요. 아래에 직접 입력해 주세요.</p>';
          } catch (err) {
            box.innerHTML = '<p class="small muted" style="margin:0">검색이 안 돼요 (인터넷 연결 확인). 아래에 직접 입력해도 돼요.</p>';
          }
        });
        $('#bs-results').addEventListener('click', (e) => {
          const btn = e.target.closest('[data-pick]');
          if (!btn) return;
          const r = results[Number(btn.dataset.pick)];
          $('#bf-title').value = r.title;
          $('#bf-author').value = r.author;
          $('#bf-pages').value = r.pages || '';
          $('#bf-coverurl').value = r.cover;
          $('#bf-cover').innerHTML = coverHtml({ title: r.title, author: r.author, cover: r.cover }, 'md');
          $('#bs-results').innerHTML = '';
          toast('책 정보를 채웠어요. 확인 후 추가하세요');
          $('#bf-title').scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    }
  };
}

/* ───────── 책 상세 ───────── */
function viewBook([id]) {
  const b = getBook(id);
  if (!b) return `<div class="empty">책을 찾을 수 없어요. <a href="#/library">서재로</a></div>`;
  const sessions = bookSessions(id);
  const quotes = bookQuotes(id);
  const p = progressOf(b);
  const days = new Set(sessions.map((s) => s.date)).size;
  let pace = '';
  if (b.status === 'reading' && b.totalPages && p.cur && sessions.length >= 2) {
    const first = sessions[sessions.length - 1].date;
    const span = Math.max(1, Math.round((parseYmd(today()) - parseYmd(first)) / 864e5) + 1);
    const perDay = p.cur / span;
    if (perDay > 0) pace = ` · 이 속도면 ${fmtMD(addDays(today(), Math.ceil((b.totalPages - p.cur) / perDay)))} 완독`;
  }
  const logHtml = sessions.length ? `<ol class="timeline">${sessions.map((s) => {
    const d = parseYmd(s.date);
    const qn = S.quotes.filter((q) => q.sessionId === s.id).length;
    return `<li><div class="d"><strong>${pad(d.getMonth() + 1)}.${pad(d.getDate())}</strong>${WD[d.getDay()]}</div>
      <button data-act="openSession" data-id="${esc(s.id)}">
        <span style="font-size:13px;font-weight:700">${s.endPage != null ? (s.startPage != null ? s.startPage + ' → ' : '') + s.endPage + '쪽' : '쪽수 기록 없음'}${sessionPages(s) ? ` <span style="font-weight:400" class="muted">· ${sessionPages(s)}쪽</span>` : ''}</span>
        ${s.memo ? `<span class="small muted" style="line-height:1.5;white-space:pre-wrap">${esc(s.memo)}</span>` : ''}
        ${qn ? `<span class="small tag">문구 ${qn}개</span>` : ''}
      </button></li>`;
  }).join('')}</ol>` : '<div class="empty">아직 기록이 없어요.</div>';
  const quoteHtml = quotes.length ? `<ul class="stack" style="list-style:none;margin:0;padding:0">${quotes.map((q) => quoteCardHtml(q)).join('')}</ul>` : '<div class="empty">아직 저장한 문구가 없어요.</div>';

  return `
  <div class="top-nav"><a class="icon-btn plain" href="#/library" aria-label="서재로">${I.back}</a><div class="row" style="gap:0"><a class="icon-btn plain" href="#/book/new?edit=${esc(id)}" aria-label="책 정보 수정">${I.edit}</a><button class="icon-btn plain" data-act="bookMenu" data-id="${esc(id)}" aria-label="책 관리 메뉴 (중단·삭제)">${I.more}</button></div></div>
  <section class="row" style="align-items:flex-end;gap:16px">${coverHtml(b, 'lg')}
    <div class="stack" style="gap:6px;min-width:0"><span class="pill">${STATUS[b.status]}${b.status === 'done' && b.rating ? ' · ★ ' + b.rating : ''}</span>
    <h1 class="serif" style="font-size:22px;line-height:1.35;color:var(--cream)">${esc(b.title)}</h1>
    <p class="muted" style="margin:0;font-size:13px">${esc(b.author || '저자 미상')}${b.totalPages ? ' · ' + b.totalPages + '쪽' : ''}</p></div>
  </section>
  ${b.review ? `<p class="serif" style="margin:0;color:var(--cream);font-size:15px;line-height:1.6">“${esc(b.review)}”</p>` : ''}
  ${p.pct != null ? `<div class="stack" style="gap:8px"><div class="progress" style="height:8px"><div style="width:${p.pct}%"></div></div>
    <div class="row between small muted"><span>${p.cur} / ${b.totalPages}쪽</span><span>${p.pct}%${pace}</span></div></div>` : ''}
  <div class="grid3">
    <div class="stat"><span>시작한 날</span><strong>${b.startDate ? fmtMD(b.startDate) : '-'}</strong></div>
    <div class="stat"><span>${b.status === 'done' ? '완독한 날' : '읽은 날'}</span><strong>${b.status === 'done' && b.endDate ? fmtMD(b.endDate) : days + '일'}</strong></div>
    <div class="stat"><span>저장한 문구</span><strong>${quotes.length}개</strong></div>
  </div>
  <div class="btn-row" style="grid-template-columns:${b.status === 'reading' ? '1fr 2fr' : '1fr'}">
    ${b.status === 'reading' ? `<button class="btn" data-act="markDone" data-id="${esc(id)}">${I.check}완독</button>` : ''}
    <a class="btn primary" href="#/record?book=${esc(id)}">${I.plus}이 책 기록하기</a>
  </div>
  <div class="tabs" role="group" aria-label="보기 전환">
    <button data-act="bookTab" data-id="log" aria-pressed="${ui.bookTab === 'log'}">독서 기록 ${sessions.length}</button>
    <button data-act="bookTab" data-id="quotes" aria-pressed="${ui.bookTab === 'quotes'}">문구 ${quotes.length}</button>
  </div>
  ${ui.bookTab === 'log' ? logHtml : quoteHtml}
  <button class="btn block" data-act="bookMenu" data-id="${esc(id)}" style="margin-top:12px;color:var(--muted);border-style:dashed">${b.status === 'stopped' ? '다시 읽기 · 서재에서 삭제' : '그만 읽기 · 서재에서 삭제'}</button>`;
}

/* 책 관리 메뉴: 수정 / 중단·다시 읽기 / 삭제 */
function bookMenu(id) {
  const b = getBook(id);
  if (!b) return;
  const canStop = b.status === 'reading' || b.status === 'want';
  openSheet(`<h2 class="ellipsis">『${esc(b.title)}』</h2>
    <a class="btn block" href="#/book/new?edit=${esc(id)}">${I.edit}책 정보 수정</a>
    ${canStop ? `<button class="btn block" data-act="stopBook" data-id="${esc(id)}">읽기 중단 <span class="small muted">(기록은 남기고 '중단'에 보관)</span></button>` : ''}
    ${b.status === 'stopped' ? `<button class="btn block" data-act="resumeBook" data-id="${esc(id)}">다시 읽기</button>` : ''}
    <button class="btn danger block" data-act="deleteBook" data-id="${esc(id)}">${I.trash}서재에서 삭제</button>
    <button class="btn block" data-act="closeSheet" style="border:0">닫기</button>`);
}
function askDeleteBook(id) {
  const b = getBook(id);
  if (!b) return;
  const sn = S.sessions.filter((s) => s.bookId === id).length;
  const qn = S.quotes.filter((q) => q.bookId === id).length;
  openSheet(`<h2>이 책을 삭제할까요?</h2>
    <p class="small muted" style="margin:0;line-height:1.7">『${esc(b.title)}』을(를) 서재에서 지워요.${sn ? ` 독서 기록 ${sn}개` : ''}${qn ? `${sn ? '와' : ''} 문구 ${qn}개` : ''}${sn || qn ? '도 함께 지워지고, ' : ' '}되돌릴 수 없어요.</p>
    ${qn ? `<label class="card row" style="padding:12px 14px;cursor:pointer"><input type="checkbox" id="keep-quotes" style="width:20px;height:20px;accent-color:#F0A44B"><span class="grow small">좋았던 문구 ${qn}개는 문구 모음에 남기기</span></label>` : ''}
    ${b.status === 'reading' || b.status === 'want' ? `<p class="small muted" style="margin:0;line-height:1.6">기록을 남겨 두고 싶다면 삭제 대신 <button class="btn small" data-act="stopBook" data-id="${esc(id)}" style="min-height:30px">읽기 중단</button>을 쓸 수 있어요.</p>` : ''}
    <div class="grid2"><button class="btn" data-act="closeSheet">취소</button><button class="btn danger" data-act="deleteBookDo" data-id="${esc(id)}">${I.trash}삭제</button></div>`);
}

/* ───────── 기록하기 ───────── */
function newDraft(query) {
  const sid = query.get('session');
  if (sid) {
    const s = S.sessions.find((x) => x.id === sid);
    if (s) {
      return {
        sessionId: s.id, bookId: s.bookId, date: s.date,
        startPage: s.startPage ?? '', endPage: s.endPage ?? '', memo: s.memo || '',
        quotes: S.quotes.filter((q) => q.sessionId === s.id).map((q) => ({ ...q, tagsStr: tagsText(q.tags) })),
        removed: []
      };
    }
  }
  const reading = S.books.filter((b) => b.status === 'reading').sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));
  const bookId = query.get('book') || (reading[0] && reading[0].id) || (S.books[0] && S.books[0].id) || '';
  const book = getBook(bookId);
  return { sessionId: null, bookId, date: query.get('date') || today(), startPage: book ? (currentPage(book) || '') : '', endPage: '', memo: '', quotes: [], removed: [] };
}

function quoteEditorHtml(q, i) {
  const srcLabel = { voice: '음성으로 입력', ocr: '사진에서 인식', text: '직접 입력' }[q.source] || '';
  return `<div class="q-edit" data-qbox="${i}">
    <div class="row between"><span class="small muted">문구 ${i + 1}${srcLabel ? ' · ' + srcLabel : ''}</span>
      <button type="button" class="icon-btn plain" style="width:36px;height:36px" data-act="removeQuote" data-i="${i}" aria-label="문구 ${i + 1} 삭제">${I.close}</button></div>
    <div data-listen="${i}" hidden class="listen-bar"><span class="wave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></span>듣고 있어요… 문구를 읽어 주세요</div>
    <label class="sr-only" for="qt-${i}">문구 ${i + 1}</label>
    <textarea class="qt" id="qt-${i}" data-qi="${i}" data-qf="text" placeholder="인상 깊은 문구">${esc(q.text)}</textarea>
    <div class="grid-q">
      <input class="input" data-qi="${i}" data-qf="page" type="number" inputmode="numeric" placeholder="쪽수" aria-label="문구 ${i + 1} 쪽수" value="${esc(q.page ?? '')}">
      <input class="input" data-qi="${i}" data-qf="tagsStr" placeholder="#태그 #여러개" aria-label="문구 ${i + 1} 태그" value="${esc(q.tagsStr || '')}">
    </div>
    <textarea class="input" style="padding:10px;min-height:44px;line-height:1.5;resize:vertical" rows="1" data-qi="${i}" data-qf="thought" placeholder="내 생각 (왜 마음에 남았나요?)" aria-label="문구 ${i + 1}에 대한 내 생각">${esc(q.thought || '')}</textarea>
  </div>`;
}

function viewRecord(params, query) {
  const key = location.hash;
  if (!ui.draft || ui.draftKey !== key) { ui.draft = newDraft(query); ui.draftKey = key; }
  const d = ui.draft;
  if (!S.books.length) {
    return { noTabbar: true, html: `<div class="top-nav"><button class="icon-btn plain" data-act="back" aria-label="닫기">${I.close}</button><h1>기록하기</h1><span style="width:44px"></span></div>
      <div class="empty">먼저 읽고 있는 책을 추가해 주세요.<br><br><a class="btn primary small" href="#/book/new">${I.plus}책 추가하기</a></div>` };
  }
  const book = getBook(d.bookId);
  const speechOk = Speech.supported();
  return {
    noTabbar: true,
    html: `
  <div class="top-nav"><button class="icon-btn plain" data-act="back" aria-label="닫기">${I.close}</button><h1>${d.sessionId ? '기록 수정' : (d.date === today() ? '오늘의 기록' : fmtMD(d.date) + ' 기록')}</h1><span style="width:44px"></span></div>
  <div class="field"><label for="r-book">읽은 책</label>
    <div class="row">${book ? coverHtml(book, 'sm') : ''}<select class="select grow" id="r-book" data-d="bookId">${bookOptions(d.bookId)}</select></div></div>
  <div class="field"><label for="r-date">날짜</label><input class="input" id="r-date" type="date" data-d="date" value="${esc(d.date)}" max="${today()}"></div>
  <div class="grid2">
    <div class="field"><label for="r-start">어디부터 (쪽)</label><input class="input" id="r-start" type="number" inputmode="numeric" data-d="startPage" value="${esc(d.startPage)}" placeholder="예: 128"></div>
    <div class="field"><label for="r-end">어디까지 (쪽)</label><input class="input" id="r-end" type="number" inputmode="numeric" data-d="endPage" value="${esc(d.endPage)}" placeholder="${book && book.totalPages ? '/ ' + book.totalPages : '예: 152'}"></div>
  </div>
  <section class="stack" aria-label="인상 깊은 문구">
    <h2 class="h2" style="font-size:15px">인상 깊은 문구</h2>
    <div class="methods">
      <button type="button" id="mic-btn" data-act="mic" ${speechOk ? '' : 'data-unsupported="1"'}>${I.mic}<span>말하기</span></button>
      <button type="button" data-act="ocrOpen">${I.camera}<span>사진으로</span></button>
      <button type="button" data-act="addQuote">${I.keyboard}<span>직접 입력</span></button>
    </div>
    <div id="q-list" class="stack">${d.quotes.map(quoteEditorHtml).join('')}</div>
  </section>
  <div class="field"><label for="r-memo">짧은 메모</label><textarea class="textarea" id="r-memo" data-d="memo" rows="2" placeholder="오늘 읽으며 든 생각, 읽은 장소 등">${esc(d.memo)}</textarea></div>
  <button class="btn primary block" data-act="saveRecord" style="min-height:52px;font-size:16px">${I.check}저장하기</button>
  ${d.sessionId ? `<button class="btn danger block" data-act="deleteSession">${I.trash}이 기록 삭제</button>` : ''}`
  };
}

function syncDraftFromDom() {
  // 입력 이벤트로 이미 동기화되지만, 다시 그리기 전에 한 번 더 확인한다.
  $$('[data-d]').forEach((el) => { if (ui.draft) ui.draft[el.dataset.d] = el.value; });
  $$('[data-qi]').forEach((el) => { const q = ui.draft && ui.draft.quotes[el.dataset.qi]; if (q) q[el.dataset.qf] = el.value; });
}
function rerenderQuotes(focusIndex) {
  syncDraftFromDom();
  $('#q-list').innerHTML = ui.draft.quotes.map(quoteEditorHtml).join('');
  if (focusIndex != null) { const t = $(`#qt-${focusIndex}`); if (t) { t.focus(); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
}

async function saveRecord() {
  syncDraftFromDom();
  const d = ui.draft;
  const book = getBook(d.bookId);
  if (!book) { toast('책을 골라 주세요'); return; }
  const quotes = d.quotes.filter((q) => String(q.text || '').trim());
  const endPage = num(d.endPage), startPage = num(d.startPage);
  if (endPage == null && !quotes.length && !String(d.memo).trim()) { toast('읽은 쪽이나 문구, 메모 중 하나는 적어 주세요'); return; }
  if (Speech.active) Speech.stop();
  const now = new Date().toISOString();
  const old = d.sessionId ? S.sessions.find((s) => s.id === d.sessionId) : null;
  const session = { id: d.sessionId || uid(), bookId: book.id, date: d.date || today(), startPage, endPage, memo: String(d.memo || '').trim(), createdAt: old ? old.createdAt : now };
  await DB.put('sessions', session); upsert('sessions', session);
  for (const q of quotes) {
    const rec = {
      id: q.id || uid(), bookId: book.id, sessionId: session.id, date: session.date,
      text: String(q.text).trim(), page: num(q.page), tags: parseTags(q.tagsStr), thought: String(q.thought || '').trim(),
      source: q.source || 'text', fav: !!q.fav, createdAt: q.createdAt || now
    };
    await DB.put('quotes', rec); upsert('quotes', rec);
  }
  // 수정 중에 지운 문구, 빈 칸으로 비운 기존 문구 정리
  const removed = [...d.removed, ...d.quotes.filter((q) => q.id && !String(q.text || '').trim()).map((q) => q.id)];
  for (const id of removed) { await DB.del('quotes', id); S.quotes = S.quotes.filter((q) => q.id !== id); }

  let changed = false;
  if (book.status === 'want' || book.status === 'stopped') { book.status = 'reading'; changed = true; }
  if (!book.startDate) { book.startDate = session.date; changed = true; }
  if (book.status === 'reading' && book.totalPages && endPage != null && endPage >= book.totalPages) {
    if (confirm(`『${book.title}』을(를) 끝까지 읽었어요! 완독으로 표시할까요?`)) { book.status = 'done'; book.endDate = session.date; changed = true; }
  }
  if (changed) { await DB.put('books', book); upsert('books', book); }
  ui.draft = null; ui.draftKey = null;
  toast(book.status === 'done' && changed ? '완독을 축하해요!' : '기록했어요');
  ui.bookTab = 'log';
  go('#/book/' + book.id, true);
}

/* 음성 입력 */
function toggleMic() {
  const btn = $('#mic-btn');
  if (btn.dataset.unsupported) { toast('이 브라우저는 음성 인식을 지원하지 않아요. 크롬에서 열어 주세요'); return; }
  if (Speech.active) { Speech.stop(); return; }
  syncDraftFromDom();
  const d = ui.draft;
  let i = d.quotes.findIndex((q) => !String(q.text || '').trim());
  if (i < 0) { d.quotes.push({ text: '', source: 'voice' }); i = d.quotes.length - 1; rerenderQuotes(); }
  d.quotes[i].source = d.quotes[i].source || 'voice';
  const ta = $(`#qt-${i}`);
  const box = $(`[data-qbox="${i}"]`);
  const bar = $(`[data-listen="${i}"]`);
  const base = ta.value.trim();
  const setUi = (on) => {
    btn.classList.toggle('listening', on);
    btn.querySelector('span').textContent = on ? '멈추기' : '말하기';
    if (box) box.classList.toggle('live', on);
    if (bar) bar.hidden = !on;
  };
  setUi(true);
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  try {
    Speech.start({
      onText(finalText, interim) {
        const v = [base, (finalText + interim).trim()].filter(Boolean).join(' ');
        ta.value = v;
        d.quotes[i].text = v;
      },
      onEnd() { setUi(false); d.quotes[i].text = ta.value; },
      onError(err) {
        setUi(false);
        const msg = { 'not-allowed': '마이크 권한을 허용해 주세요', 'service-not-allowed': '마이크 권한을 허용해 주세요', 'no-speech': '말소리가 들리지 않았어요. 다시 눌러 주세요', network: '음성 인식은 인터넷 연결이 필요해요', 'audio-capture': '마이크를 찾을 수 없어요' }[err];
        if (msg) toast(msg);
      }
    });
  } catch (e) {
    setUi(false);
    toast('음성 인식을 시작하지 못했어요');
  }
}

/* 사진 → 문구 */
function openOcr() {
  openSheet(`<h2>사진으로 문구 담기</h2>
    <p class="small muted" style="margin:0;line-height:1.6">책 페이지를 평평하게 펴고 밝은 곳에서 찍으면 더 잘 읽혀요. 처음 한 번은 한국어 글자 데이터를 내려받느라 시간이 조금 걸려요.</p>
    <div class="grid2">
      <label class="btn primary">${I.camera}카메라로 찍기<input type="file" accept="image/*" capture="environment" hidden data-ocr-file></label>
      <label class="btn">${I.image}앨범에서 고르기<input type="file" accept="image/*" hidden data-ocr-file></label>
    </div>
    <button class="btn block" data-act="closeSheet">취소</button>`, (sheet) => {
    $$('[data-ocr-file]', sheet).forEach((inp) => inp.addEventListener('change', () => { if (inp.files[0]) runOcr(inp.files[0]); }));
  });
}
async function runOcr(file) {
  const sheet = $('.sheet');
  if (!sheet) return;
  const thumb = URL.createObjectURL(file);
  const STEP = { 'loading tesseract core': '인식 엔진 준비 중', 'initializing tesseract': '인식 엔진 준비 중', 'loading language traineddata': '한국어 데이터 내려받는 중', 'initializing api': '준비 중', 'recognizing text': '글자 읽는 중' };
  sheet.innerHTML = `<div class="grab"></div><h2>글자 읽는 중…</h2><img class="ocr-thumb" src="${thumb}" alt="찍은 사진">
    <div class="row"><span class="spinner"></span><span class="small muted" id="ocr-status">준비 중</span></div>
    <button class="btn block" data-act="closeSheet">취소</button>`;
  try {
    const lines = await OCR.recognize(file, (status, p) => {
      const el = $('#ocr-status');
      if (el) el.textContent = (STEP[status] || '처리 중') + (p ? ` ${Math.round(p * 100)}%` : '');
    });
    if (!$('.sheet')) return; // 취소됨
    showOcrPick(lines, thumb);
  } catch (e) {
    if (!$('.sheet')) return;
    $('.sheet').innerHTML = `<div class="grab"></div><h2>글자를 읽지 못했어요</h2><p class="small muted" style="margin:0;line-height:1.6">인터넷 연결을 확인하거나, 더 밝고 가깝게 다시 찍어 주세요.</p>
      <button class="btn primary block" data-act="ocrOpen">다시 찍기</button><button class="btn block" data-act="closeSheet">닫기</button>`;
  }
}
function showOcrPick(lines, thumb) {
  const picked = new Set();
  const sheet = $('.sheet');
  if (!lines.length) {
    sheet.innerHTML = `<div class="grab"></div><h2>읽힌 글자가 없어요</h2><img class="ocr-thumb" src="${thumb}" alt=""><p class="small muted" style="margin:0">문장이 잘 보이게 다시 찍어 주세요.</p>
      <button class="btn primary block" data-act="ocrOpen">다시 찍기</button><button class="btn block" data-act="closeSheet">닫기</button>`;
    return;
  }
  sheet.innerHTML = `<div class="grab"></div><h2>문장을 눌러 고르세요</h2>
    <p class="small muted" style="margin:0">여러 줄을 고를 수 있어요. 담은 뒤에 글자를 고칠 수 있어요.</p>
    <div class="ocr-page">${lines.map((l, i) => `<button type="button" data-line="${i}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>
    <div class="card stack" style="gap:6px;border-color:var(--accent);padding:12px"><span class="small muted">선택한 문구</span><p id="ocr-sel" class="serif" style="margin:0;font-size:15px;line-height:1.6">아직 고르지 않았어요</p></div>
    <div class="field"><label for="ocr-page">쪽수</label><input class="input" id="ocr-page" type="number" inputmode="numeric" placeholder="예: 141"></div>
    <div class="btn-row"><button class="btn" data-act="ocrOpen">다시 찍기</button><button class="btn primary" id="ocr-use" disabled>이 문구 담기</button></div>`;
  const joinSel = () => [...picked].sort((a, b) => a - b).map((i) => lines[i]).join(' ');
  $('.ocr-page', sheet).addEventListener('click', (e) => {
    const b = e.target.closest('[data-line]');
    if (!b) return;
    const i = Number(b.dataset.line);
    if (picked.has(i)) picked.delete(i); else picked.add(i);
    b.setAttribute('aria-pressed', picked.has(i));
    $('#ocr-sel').textContent = picked.size ? '“' + joinSel() + '”' : '아직 고르지 않았어요';
    $('#ocr-use').disabled = !picked.size;
  });
  $('#ocr-use').addEventListener('click', () => {
    syncDraftFromDom();
    const d = ui.draft;
    const q = { text: joinSel(), page: $('#ocr-page').value, source: 'ocr' };
    const empty = d.quotes.findIndex((x) => !String(x.text || '').trim());
    let idx;
    if (empty >= 0) { Object.assign(d.quotes[empty], q); idx = empty; } else { d.quotes.push(q); idx = d.quotes.length - 1; }
    closeSheet();
    URL.revokeObjectURL(thumb);
    rerenderQuotes(idx);
    toast('문구를 담았어요. 틀린 글자는 바로 고쳐 주세요');
  });
}

/* ───────── 문구 모음 ───────── */
function filteredQuotes() {
  const f = ui.qf;
  const q = f.q.trim().toLowerCase();
  return S.quotes
    .filter((x) => !f.fav || x.fav)
    .filter((x) => !f.book || x.bookId === f.book)
    .filter((x) => !f.tag || (x.tags || []).includes(f.tag))
    .filter((x) => {
      if (!q) return true;
      const b = quoteBook(x);
      return [x.text, x.thought, b && b.title, b && b.author, tagsText(x.tags)].join(' ').toLowerCase().includes(q.replace(/^#/, ''));
    })
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
function quoteListHtml() {
  const list = filteredQuotes();
  if (!S.quotes.length) return `<div class="empty">아직 저장한 문구가 없어요.<br>가운데 ＋ 버튼으로 첫 문구를 남겨 보세요.</div>`;
  if (!list.length) return `<div class="empty">조건에 맞는 문구가 없어요.</div>`;
  return `<ul class="stack" style="list-style:none;margin:0;padding:0">${list.map((q) => quoteCardHtml(q, { showBook: true })).join('')}</ul>`;
}
function viewQuotes() {
  const tagCount = {};
  for (const q of S.quotes) for (const t of q.tags || []) tagCount[t] = (tagCount[t] || 0) + 1;
  const tags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t);
  const booksWithQuotes = S.books.filter((b) => S.quotes.some((q) => q.bookId === b.id));
  return {
    html: `
  <header class="row between" style="align-items:baseline"><h1 class="title">문구 모음</h1><p class="muted" style="margin:0;font-size:13px">모두 ${S.quotes.length}개</p></header>
  <div class="search">${I.search}<input id="q-search" type="search" aria-label="문구 검색" placeholder="단어, 책 제목, #태그로 검색" value="${esc(ui.qf.q)}"></div>
  <div class="chips">
    <button class="chip" data-act="qfFav" aria-pressed="${ui.qf.fav}">★ 즐겨찾기</button>
    ${booksWithQuotes.length > 1 ? `<select class="chip" id="q-book" aria-label="책으로 거르기" style="background:${ui.qf.book ? 'var(--accent)' : 'transparent'};color:${ui.qf.book ? 'var(--accent-ink)' : 'var(--text)'}"><option value="">모든 책</option>${booksWithQuotes.map((b) => `<option value="${esc(b.id)}" ${ui.qf.book === b.id ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}</select>` : ''}
    ${tags.map((t) => `<button class="chip" data-act="qfTag" data-id="${esc(t)}" aria-pressed="${ui.qf.tag === t}">#${esc(t)}</button>`).join('')}
  </div>
  <div id="quote-list">${quoteListHtml()}</div>`,
    after() {
      $('#q-search').addEventListener('input', (e) => { ui.qf.q = e.target.value; $('#quote-list').innerHTML = quoteListHtml(); });
      const sel = $('#q-book');
      if (sel) sel.addEventListener('change', () => { ui.qf.book = sel.value; render(); });
    }
  };
}
function editQuote(id) {
  const q = S.quotes.find((x) => x.id === id);
  if (!q) return;
  openSheet(`<h2>문구 수정</h2>
    <div class="field"><label for="eq-text">문구</label><textarea class="textarea serif" id="eq-text" rows="4">${esc(q.text)}</textarea></div>
    <div class="grid2">
      <div class="field"><label for="eq-page">쪽수</label><input class="input" id="eq-page" type="number" inputmode="numeric" value="${esc(q.page ?? '')}"></div>
      <div class="field"><label for="eq-tags">태그</label><input class="input" id="eq-tags" value="${esc(tagsText(q.tags))}" placeholder="#태그"></div>
    </div>
    <div class="field"><label for="eq-book">책</label><select class="select" id="eq-book">${getBook(q.bookId) ? '' : `<option value="" selected>${q.bookTitle ? '삭제한 책: ' + esc(q.bookTitle) : '책 없음'}</option>`}${bookOptions(q.bookId)}</select></div>
    <div class="field"><label for="eq-thought">내 생각</label><textarea class="textarea" id="eq-thought" rows="2">${esc(q.thought || '')}</textarea></div>
    <div class="btn-row"><button class="btn danger" data-act="deleteQuote" data-id="${esc(id)}">삭제</button><button class="btn primary" id="eq-save">저장하기</button></div>`, (sheet) => {
    $('#eq-save', sheet).addEventListener('click', async () => {
      const text = $('#eq-text').value.trim();
      if (!text) { toast('문구가 비어 있어요'); return; }
      Object.assign(q, { text, page: num($('#eq-page').value), tags: parseTags($('#eq-tags').value), bookId: $('#eq-book').value || q.bookId || null, thought: $('#eq-thought').value.trim() });
      await DB.put('quotes', q);
      closeSheet(); toast('저장했어요'); render();
    });
  });
}

/* ───────── 이미지 카드 ───────── */
function viewCard([id]) {
  const q = S.quotes.find((x) => x.id === id);
  if (!q) return `<div class="empty">문구를 찾을 수 없어요. <a href="#/quotes">문구 모음으로</a></div>`;
  const c = ui.card;
  const canShare = !!(navigator.canShare && navigator.share);
  return {
    noTabbar: true,
    html: `
  <div class="top-nav"><button class="icon-btn plain" data-act="back" aria-label="뒤로">${I.back}</button><h1>이미지 카드 만들기</h1><span style="width:44px"></span></div>
  <canvas id="card-canvas" class="card-preview" role="img" aria-label="문구 카드 미리보기: ${esc(q.text)}"></canvas>
  <section class="stack" style="gap:8px" aria-label="배경"><h2 class="label">배경</h2>
    <div class="themes">${CardMaker.THEMES.map((t) => `<button data-act="cardOpt" data-k="theme" data-id="${t.id}" aria-pressed="${c.theme === t.id}" style="background:${t.bg};color:${t.fg}">${t.label}</button>`).join('')}</div></section>
  <section class="stack" style="gap:8px" aria-label="글꼴"><h2 class="label">글꼴</h2>
    <div class="segment" style="grid-template-columns:1fr 1fr">
      <button data-act="cardOpt" data-k="font" data-id="serif" aria-pressed="${c.font === 'serif'}" class="serif">명조</button>
      <button data-act="cardOpt" data-k="font" data-id="sans" aria-pressed="${c.font === 'sans'}">고딕</button></div></section>
  <section class="stack" style="gap:8px" aria-label="비율"><h2 class="label">비율</h2>
    <div class="segment" style="grid-template-columns:repeat(3,minmax(0,1fr))">${CardMaker.RATIOS.map((r) => `<button data-act="cardOpt" data-k="ratio" data-id="${r.id}" aria-pressed="${c.ratio === r.id}">${r.label}</button>`).join('')}</div></section>
  <div class="grid2">
    <button class="btn" data-act="cardSave" data-id="${esc(id)}">${I.download}이미지 저장</button>
    ${canShare ? `<button class="btn primary" data-act="cardShare" data-id="${esc(id)}">${I.share}공유하기</button>` : `<button class="btn primary" data-act="cardSave" data-id="${esc(id)}">${I.download}PNG 받기</button>`}
  </div>`,
    after() { drawCard(q); }
  };
}
function cardOptions(q) {
  const b = quoteBook(q);
  return { ...ui.card, text: q.text, book: b ? b.title : '', author: b ? b.author : '', page: q.page, date: q.date };
}
async function drawCard(q) {
  const cv = $('#card-canvas');
  if (!cv) return;
  const r = CardMaker.RATIOS.find((x) => x.id === ui.card.ratio);
  cv.style.aspectRatio = `${r.w} / ${r.h}`;
  if (ui.card.ratio === 'story') { cv.style.width = '62%'; cv.style.alignSelf = 'center'; } else { cv.style.width = '100%'; cv.style.alignSelf = ''; }
  await CardMaker.draw(cv, cardOptions(q));
}
async function cardFile(id) {
  const q = S.quotes.find((x) => x.id === id);
  const cv = document.createElement('canvas');
  await CardMaker.draw(cv, cardOptions(q));
  return CardMaker.toFile(cv, `문구카드-${(q.date || today()).replace(/-/g, '')}-${id.slice(-4)}.png`);
}

/* ───────── 캘린더 ───────── */
function viewCalendar() {
  if (!ui.cal) { const n = new Date(); ui.cal = { y: n.getFullYear(), m: n.getMonth(), sel: today() }; }
  const { y, m, sel } = ui.cal;
  const act = activityByDay();
  const t = today();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push('<span></span>');
  let monthPages = 0, monthDays = 0, monthQuotes = 0;
  for (let d = 1; d <= days; d++) {
    const key = `${y}-${pad(m + 1)}-${pad(d)}`;
    const a = act[key];
    const cls = [];
    if (a) {
      monthDays++; monthPages += a.pages; monthQuotes += a.quotes;
      cls.push(a.pages >= 40 ? 'l3' : a.pages >= 20 ? 'l2' : 'l1');
    } else if (key > t) cls.push('future');
    if (key === t) cls.push('today');
    if (key === sel) cls.push('sel');
    cells.push(`<button class="${cls.join(' ')}" data-act="calSel" data-id="${key}" aria-label="${m + 1}월 ${d}일${a ? `, ${a.pages}쪽 읽음` : ''}" aria-pressed="${key === sel}">${d}</button>`);
  }
  const monthDone = S.books.filter((b) => b.status === 'done' && (b.endDate || '').startsWith(`${y}-${pad(m + 1)}`)).length;

  const sa = act[sel];
  let selHtml;
  if (sa) {
    selHtml = sa.sessions.map((s) => {
      const b = getBook(s.bookId);
      const qn = S.quotes.filter((q) => q.sessionId === s.id).length;
      return `<button class="card link" style="flex-direction:column;gap:4px;padding:12px 14px" data-act="openSession" data-id="${esc(s.id)}">
        <span style="font-size:15px;font-weight:700">${esc(b ? b.title : '삭제된 책')}</span>
        <span class="small muted">${s.endPage != null ? (s.startPage != null ? s.startPage + ' → ' : '') + s.endPage + '쪽' : '쪽수 기록 없음'}${sessionPages(s) ? ' · ' + sessionPages(s) + '쪽' : ''}${qn ? ` · <span class="tag">문구 ${qn}개</span>` : ''}</span>
        ${s.memo ? `<span class="small muted" style="white-space:pre-wrap">${esc(s.memo)}</span>` : ''}</button>`;
    }).join('');
  } else {
    selHtml = `<div class="card small muted">${sel === t ? '오늘은 아직 기록이 없어요.' : sel > t ? '아직 오지 않은 날이에요.' : '이 날은 기록이 없어요.'}</div>`;
  }

  const bars = [];
  for (let i = 5; i >= 0; i--) {
    const dt = new Date(y, m - i, 1);
    const pre = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
    const n = S.books.filter((b) => b.status === 'done' && (b.endDate || '').startsWith(pre)).length;
    bars.push({ n, label: dt.getMonth() + 1 + '월', cur: i === 0 });
  }
  const maxBar = Math.max(1, ...bars.map((b) => b.n));

  return `
  <header class="row between"><h1 class="title">${y}년 ${m + 1}월</h1>
    <div class="row" style="gap:4px"><button class="icon-btn" data-act="calMove" data-id="-1" aria-label="이전 달">${I.left}</button><button class="icon-btn" data-act="calMove" data-id="1" aria-label="다음 달">${I.right}</button></div></header>
  <div class="stack" style="gap:6px">
    <div class="cal-head">${WD.map((w) => `<span>${w}</span>`).join('')}</div>
    <div class="cal">${cells.join('')}</div>
    <div class="legend"><span>적게</span><i style="background:#5A4A33"></i><i style="background:#A8763B"></i><i style="background:var(--accent)"></i><span>많이</span></div>
  </div>
  <section class="stack" aria-label="선택한 날의 기록">
    <div class="row between"><h2 class="h2" style="font-size:14px">${fmtLong(sel)}</h2>${sel <= t ? `<a class="btn small" href="#/record?date=${sel}">${I.plus}기록</a>` : ''}</div>
    ${selHtml}
  </section>
  <div class="grid3">
    <div class="stat"><span>읽은 날</span><strong style="color:var(--accent)">${monthDays}일</strong></div>
    <div class="stat"><span>읽은 쪽수</span><strong>${monthPages}쪽</strong></div>
    <div class="stat"><span>저장한 문구</span><strong>${monthQuotes}개</strong></div>
  </div>
  <section class="stack" aria-label="월별 완독 권수"><h2 class="h2" style="font-size:14px">월별 완독 <span class="muted" style="font-weight:400">· 이번 달 ${monthDone}권</span></h2>
    <div class="bars">${bars.map((b) => `<div class="${b.cur ? 'cur' : ''}"><b>${b.n}</b><i style="height:${Math.round((b.n / maxBar) * 70)}px"></i>${b.label}</div>`).join('')}</div>
  </section>`;
}

/* ───────── 설정·백업 ───────── */
function viewSettings() {
  const lastBackup = localStorage.getItem('lastBackup');
  const days = new Set(S.sessions.map((s) => s.date)).size;
  return {
    noTabbar: true,
    html: `
  <div class="top-nav"><button class="icon-btn plain" data-act="back" aria-label="뒤로">${I.back}</button><h1>설정 · 백업</h1><span style="width:44px"></span></div>
  <div class="grid2">
    <div class="stat"><span>서재의 책</span><strong>${S.books.length}권 <span class="small muted">(완독 ${S.books.filter((b) => b.status === 'done').length})</span></strong></div>
    <div class="stat"><span>저장한 문구</span><strong>${S.quotes.length}개</strong></div>
    <div class="stat"><span>읽은 날</span><strong>${days}일</strong></div>
    <div class="stat"><span>읽은 쪽수</span><strong>${S.sessions.reduce((n, s) => n + sessionPages(s), 0)}쪽</strong></div>
  </div>
  <section class="card stack" aria-label="백업">
    <h2 class="h2">백업</h2>
    <p class="small muted" style="margin:0;line-height:1.6">기록은 이 폰의 브라우저 안에만 저장돼요. 브라우저 데이터를 지우면 함께 사라지니 가끔 백업 파일을 받아 두세요. 나중에 안드로이드 앱으로 옮길 때도 이 파일을 써요.<br>마지막 백업: <strong style="color:var(--text)">${lastBackup ? new Date(Number(lastBackup)).toLocaleString('ko-KR') : '없음'}</strong></p>
    <button class="btn primary block" data-act="exportData">${I.download}백업 파일 받기</button>
    <label class="btn block">${I.share}백업 파일에서 복원<input type="file" accept="application/json,.json" hidden id="import-file"></label>
  </section>
  <section class="card stack" aria-label="저장 공간">
    <h2 class="h2">저장 공간 보호</h2>
    <p class="small muted" style="margin:0;line-height:1.6" id="persist-status">확인 중…</p>
    <button class="btn block" data-act="persist">브라우저가 기록을 지우지 않게 요청</button>
  </section>
  <section class="card stack" aria-label="책 검색">
    <h2 class="h2">책 검색 키 (선택)</h2>
    <p class="small muted" style="margin:0;line-height:1.6">키가 없어도 검색되지만, 한국 책은 카카오 검색이 가장 정확해요. developers.kakao.com에서 앱을 만들고 <strong style="color:var(--text)">REST API 키</strong>를 붙여 넣으면 카카오로 검색해요. 키는 이 폰에만 저장돼요.</p>
    <div class="row"><input class="input grow" id="kakao-key" autocomplete="off" placeholder="카카오 REST API 키" aria-label="카카오 REST API 키" value="${esc(localStorage.getItem('kakaoKey') || '')}"><button class="btn" data-act="saveKey">저장</button></div>
  </section>
  <section class="card stack" aria-label="기능 지원">
    <h2 class="h2">이 기기에서 쓸 수 있는 기능</h2>
    <p class="small muted" style="margin:0;line-height:1.8">음성 입력: ${Speech.supported() ? '사용 가능' : '지원 안 됨 (크롬 권장)'}<br>이미지 공유: ${navigator.canShare ? '사용 가능' : '저장만 가능'}<br>앱 버전: ${APP_VERSION}</p>
  </section>
  <button class="btn danger block" data-act="wipe">${I.trash}모든 기록 지우기</button>`,
    async after() {
      $('#import-file').addEventListener('change', (e) => { if (e.target.files[0]) importData(e.target.files[0]); });
      const el = $('#persist-status');
      if (navigator.storage && navigator.storage.persisted) {
        const p = await navigator.storage.persisted();
        el.textContent = p ? '보호되고 있어요. 저장 공간이 부족해도 브라우저가 기록을 지우지 않아요.' : '아직 보호되지 않았어요. 홈 화면에 앱을 추가한 뒤 아래 버튼을 누르면 잘 허용돼요.';
      } else el.textContent = '이 브라우저는 지원하지 않아요.';
    }
  };
}
async function exportData() {
  const data = { app: 'reading-log', version: 1, exportedAt: new Date().toISOString(), books: S.books, sessions: S.sessions, quotes: S.quotes };
  const name = `독서기록-백업-${today().replace(/-/g, '')}.json`;
  const file = new File([JSON.stringify(data, null, 2)], name, { type: 'application/json' });
  downloadFile(file);
  localStorage.setItem('lastBackup', String(Date.now()));
  toast('백업 파일을 받았어요');
  setTimeout(render, 300);
}
async function importData(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'reading-log' || !Array.isArray(data.books)) throw new Error('형식');
    if (!confirm(`백업 파일: 책 ${data.books.length}권, 기록 ${(data.sessions || []).length}개, 문구 ${(data.quotes || []).length}개\n지금 기록을 이 백업으로 바꿀까요? (지금 기록은 사라져요)`)) return;
    for (const s of DB.STORES) { await DB.clear(s); await DB.bulkPut(s, data[s] || []); }
    await loadAll();
    toast('복원했어요');
    go('#/', true);
  } catch (e) {
    toast('백업 파일을 읽지 못했어요');
  }
}

/* ───────── 상태 반영 ───────── */
function upsert(store, obj) {
  const list = S[store];
  const i = list.findIndex((x) => x.id === obj.id);
  if (i >= 0) list[i] = obj; else list.push(obj);
}
async function loadAll() {
  const [books, sessions, quotes] = await Promise.all(DB.STORES.map((s) => DB.all(s)));
  Object.assign(S, { books, sessions, quotes });
}

/* ───────── 동작 ───────── */
const ACT = {
  back() { if (history.length > 1) history.back(); else go('#/'); },
  closeSheet,
  libFilter(el) { ui.libFilter = el.dataset.id; render(); },
  bookTab(el) { ui.bookTab = el.dataset.id; render(); },
  nextDaily() { ui.dailyOffset++; render(); },
  openSession(el) { go('#/record?session=' + el.dataset.id); },
  async markDone(el) {
    const b = getBook(el.dataset.id);
    b.status = 'done'; b.endDate = today();
    await DB.put('books', b);
    toast('완독을 축하해요! 별점과 한줄평을 남겨 보세요');
    go('#/book/new?edit=' + b.id);
  },
  bookMenu(el) { bookMenu(el.dataset.id); },
  deleteBook(el) { askDeleteBook(el.dataset.id); },
  async stopBook(el) {
    const b = getBook(el.dataset.id);
    b.status = 'stopped';
    await DB.put('books', b);
    closeSheet();
    toast("읽기를 중단했어요. 서재의 '중단'에 보관돼요");
    render();
  },
  async resumeBook(el) {
    const b = getBook(el.dataset.id);
    b.status = 'reading'; b.endDate = '';
    await DB.put('books', b);
    closeSheet();
    toast('다시 읽는 중으로 옮겼어요');
    render();
  },
  async deleteBookDo(el) {
    const id = el.dataset.id;
    const b = getBook(id);
    const keep = !!($('#keep-quotes') && $('#keep-quotes').checked);
    for (const s of S.sessions.filter((x) => x.bookId === id)) await DB.del('sessions', s.id);
    for (const q of S.quotes.filter((x) => x.bookId === id)) {
      if (keep) {
        // 책은 지워도 문구는 남긴다: 책 제목·저자를 문구에 적어 둔다
        Object.assign(q, { bookId: null, sessionId: null, bookTitle: b.title, bookAuthor: b.author || '' });
        await DB.put('quotes', q);
      } else {
        await DB.del('quotes', q.id);
      }
    }
    await DB.del('books', id);
    S.sessions = S.sessions.filter((x) => x.bookId !== id);
    if (!keep) S.quotes = S.quotes.filter((x) => x.bookId !== id);
    S.books = S.books.filter((x) => x.id !== id);
    closeSheet();
    toast(keep ? '책을 지웠어요. 문구는 문구 모음에 남겨 뒀어요' : '서재에서 지웠어요');
    go('#/library', true);
  },
  async fav(el) {
    const q = S.quotes.find((x) => x.id === el.dataset.id);
    q.fav = !q.fav;
    await DB.put('quotes', q);
    el.classList.toggle('fav-on', q.fav);
    el.setAttribute('aria-pressed', q.fav);
  },
  editQuote(el) { editQuote(el.dataset.id); },
  async deleteQuote(el) {
    if (!confirm('이 문구를 지울까요?')) return;
    await DB.del('quotes', el.dataset.id);
    S.quotes = S.quotes.filter((x) => x.id !== el.dataset.id);
    closeSheet(); toast('삭제했어요'); render();
  },
  qfFav() { ui.qf.fav = !ui.qf.fav; render(); },
  qfTag(el) { ui.qf.tag = ui.qf.tag === el.dataset.id ? '' : el.dataset.id; render(); },
  mic: toggleMic,
  ocrOpen() { if (!$('#q-list')) return; openOcr(); },
  addQuote() { syncDraftFromDom(); ui.draft.quotes.push({ text: '', source: 'text' }); rerenderQuotes(ui.draft.quotes.length - 1); },
  removeQuote(el) {
    syncDraftFromDom();
    const i = Number(el.dataset.i);
    const q = ui.draft.quotes[i];
    if (String(q.text || '').trim() && !confirm('이 문구를 기록에서 뺄까요?')) return;
    if (q.id) ui.draft.removed.push(q.id);
    ui.draft.quotes.splice(i, 1);
    rerenderQuotes();
  },
  saveRecord,
  async deleteSession() {
    const d = ui.draft;
    if (!confirm('이 날의 기록과 함께 저장한 문구도 지울까요?')) return;
    for (const q of S.quotes.filter((x) => x.sessionId === d.sessionId)) await DB.del('quotes', q.id);
    await DB.del('sessions', d.sessionId);
    S.quotes = S.quotes.filter((x) => x.sessionId !== d.sessionId);
    S.sessions = S.sessions.filter((x) => x.id !== d.sessionId);
    const bookId = d.bookId;
    ui.draft = null; ui.draftKey = null;
    toast('삭제했어요');
    go('#/book/' + bookId, true);
  },
  cardOpt(el) {
    ui.card[el.dataset.k] = el.dataset.id;
    $$(`[data-act="cardOpt"][data-k="${el.dataset.k}"]`).forEach((b) => b.setAttribute('aria-pressed', b === el));
    const id = location.hash.split('/').pop();
    const q = S.quotes.find((x) => x.id === id);
    if (q) drawCard(q);
  },
  async cardSave(el) { downloadFile(await cardFile(el.dataset.id)); toast('이미지를 저장했어요'); },
  async cardShare(el) {
    const file = await cardFile(el.dataset.id);
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); } catch (e) { /* 취소 */ }
    } else { downloadFile(file); toast('공유가 안 돼서 이미지로 저장했어요'); }
  },
  calSel(el) { ui.cal.sel = el.dataset.id; render(); },
  calMove(el) {
    const d = new Date(ui.cal.y, ui.cal.m + Number(el.dataset.id), 1);
    ui.cal.y = d.getFullYear(); ui.cal.m = d.getMonth();
    render();
  },
  exportData,
  saveKey() {
    const v = $('#kakao-key').value.trim();
    if (v) localStorage.setItem('kakaoKey', v); else localStorage.removeItem('kakaoKey');
    toast(v ? '카카오 검색을 켰어요' : '키를 지웠어요');
  },
  async persist() {
    if (!navigator.storage || !navigator.storage.persist) { toast('이 브라우저는 지원하지 않아요'); return; }
    const ok = await navigator.storage.persist();
    toast(ok ? '보호를 켰어요' : '브라우저가 허용하지 않았어요. 홈 화면에 추가 후 다시 눌러 주세요');
    render();
  },
  async wipe() {
    if (!confirm('모든 책, 기록, 문구를 지울까요? 백업 파일이 없으면 되돌릴 수 없어요.')) return;
    if (!confirm('정말 모두 지울까요?')) return;
    for (const s of DB.STORES) await DB.clear(s);
    await loadAll();
    toast('모두 지웠어요');
    go('#/', true);
  }
};

document.addEventListener('click', (e) => {
  const bd = e.target.closest('[data-backdrop]');
  if (bd && e.target === bd) { closeSheet(); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACT[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!ui.draft) return;
  if (el.dataset.d) ui.draft[el.dataset.d] = el.value;
  else if (el.dataset.qi != null) { const q = ui.draft.quotes[el.dataset.qi]; if (q) q[el.dataset.qf] = el.value; }
});
document.addEventListener('change', (e) => {
  // 기록하기에서 책을 바꾸면 '어디부터'를 그 책의 마지막 쪽으로 채운다
  if (e.target.id === 'r-book' && ui.draft) {
    syncDraftFromDom();
    const b = getBook(e.target.value);
    if (!ui.draft.sessionId && b) ui.draft.startPage = currentPage(b) || '';
    renderKeepScroll();
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#sheet-root').firstChild) closeSheet(); });

/* ───────── 라우터 ───────── */
const ROUTES = [
  [/^\/$/, viewHome, 'home'],
  [/^\/library$/, viewLibrary, 'library'],
  [/^\/book\/new$/, viewBookForm, 'library'],
  [/^\/book\/([\w-]+)$/, viewBook, 'library'],
  [/^\/record$/, viewRecord, null],
  [/^\/quotes$/, viewQuotes, 'quotes'],
  [/^\/card\/([\w-]+)$/, viewCard, null],
  [/^\/calendar$/, viewCalendar, 'calendar'],
  [/^\/settings$/, viewSettings, null]
];
let lastPath = null;
function render(keepScroll) {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const query = new URLSearchParams(qs || '');
  let route = ROUTES.find(([re]) => re.test(path));
  if (!route) route = ROUTES[0];
  const params = path.match(route[0]) ? path.match(route[0]).slice(1) : [];
  if (Speech.active && !path.startsWith('/record')) Speech.stop();
  if (!path.startsWith('/record')) { ui.draft = null; ui.draftKey = null; }
  let out = route[1](params, query);
  if (typeof out === 'string') out = { html: out };
  const view = $('#view');
  const scroll = window.scrollY;
  view.innerHTML = out.html;
  view.classList.toggle('no-tabbar', !!out.noTabbar);
  document.body.classList.toggle('hide-tabbar', !!out.noTabbar);
  $$('#tabbar [data-tab]').forEach((a) => a.classList.toggle('active', a.dataset.tab === route[2]));
  if (path !== lastPath) { window.scrollTo(0, 0); lastPath = path; closeSheet(); } else if (keepScroll !== false) window.scrollTo(0, scroll);
  if (out.after) out.after();
}
function renderKeepScroll() { render(true); }
window.addEventListener('hashchange', () => render());

(async function start() {
  try {
    await loadAll();
  } catch (e) {
    $('#view').innerHTML = '<div class="empty">저장소를 열 수 없어요. 시크릿 모드라면 일반 창에서 열어 주세요.</div>';
    return;
  }
  render();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
