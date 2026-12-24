// Arama ve kategori seçimi. Dizin sayfaya gömülüdür (#idx), sunucu yoktur.
(() => {
  const $ = s => document.querySelector(s), q = $('#q'), box = $('#find'), res = $('#res'), show = $('#show'), msg = $('#msg');
  const fold = s => s.toLocaleLowerCase(document.documentElement.lang).replace(/ı/g, 'i').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const idx = JSON.parse($('#idx').textContent).map(x => ({ ...x, a: fold(x.n), b: ' ' + fold(x.n + ' ' + x.d + ' ' + x.k).replace(/[^\p{L}\p{N}]+/gu, ' ') }));
  const cards = [...document.querySelectorAll('[data-cat]')].filter(c => c.tagName !== 'BUTTON'), btns = [...document.querySelectorAll('#cats button')];
  let cat = '';
  const run = () => {
    const words = fold(q.value).split(/[^\p{L}\p{N}]+/u).filter(Boolean), on = words.length > 0;
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    cards.forEach(c => { c.hidden = !!cat && c.dataset.cat !== cat; });
    $('.tools').classList.toggle('one', document.querySelectorAll('.tool:not([hidden])').length === 1);
    document.body.classList.toggle('flat', !on && !document.querySelector('.tool:not([hidden])'));  // yalnızca Excel seti olan kategori
    $('.kits').hidden = !document.querySelector('.kit:not([hidden])');
    res.hidden = !on; show.hidden = on; $('#clr').hidden = !q.value;
    msg.textContent = '';
    if (on) {
      const hits = idx.filter(x => (!cat || x.c === cat) && words.every(w => x.b.includes(' ' + w)))
        .map((x, i) => ({ x, s: words.filter(w => (' ' + x.a).includes(' ' + w)).length * 100 - i })).sort((m, n) => n.s - m.s);
      $('#hits').replaceChildren(...hits.map(({ x }) => {
        const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), d = document.createElement('span');
        a.href = x.u; b.textContent = x.n; d.textContent = x.d; a.append(b, d); li.append(a); return li;
      }));
      msg.textContent = hits.length ? `${res.dataset.t}: ${hits.length}` : res.dataset.none;
    }
    const u = new URL(location); u.searchParams.delete('q'); u.searchParams.delete('c');
    if (q.value.trim()) u.searchParams.set('q', q.value.trim()); if (cat) u.searchParams.set('c', cat);
    history.replaceState(null, '', u);
  };
  btns.forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; run(); }));
  q.addEventListener('input', run);
  q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; run(); } });
  $('#clr').addEventListener('click', () => { q.value = ''; run(); q.focus(); });
  box.addEventListener('submit', e => { e.preventDefault(); const f = $('#hits a'); if (q.value.trim() && f) f.focus(); });
  const p = new URLSearchParams(location.search); q.value = p.get('q') || ''; if (btns.some(b => b.dataset.cat === p.get('c'))) cat = p.get('c');
  box.hidden = false; run();
})();
