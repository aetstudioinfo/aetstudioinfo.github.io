/* sayfa-uret.py üretir: şerit + görüntüleyici index.html'den */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('themeBtn').addEventListener('click', function () {
    var t = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; root.setAttribute('data-theme', t);
    try { localStorage.setItem('aet-theme', t); } catch (e) {}
  });

  /* ---------- ekran görüntüsü şeridi: oklarla kaydırma ---------- */
  var chev = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; };
  var strips = [];
  Array.prototype.forEach.call(document.querySelectorAll('.shots'), function (strip) {
    var wrap = document.createElement('div'); wrap.className = 'shots-wrap';
    strip.parentNode.insertBefore(wrap, strip); wrap.appendChild(strip);
    function mk(cls, label, path) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'shots-arrow ' + cls;
      b.setAttribute('aria-label', label); b.innerHTML = chev(path); wrap.appendChild(b); return b;
    }
    var prev = mk('prev', 'Previous', 'M15 5l-7 7 7 7'), next = mk('next', 'Next', 'M9 5l7 7-7 7');
    function upd() {
      prev.hidden = strip.scrollLeft < 8;
      next.hidden = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 8;
    }
    prev.addEventListener('click', function () { strip.scrollBy({ left: -strip.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { strip.scrollBy({ left: strip.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); });
    strip.addEventListener('scroll', upd, { passive: true });
    Array.prototype.forEach.call(strip.querySelectorAll('img'), function (im) { im.addEventListener('load', upd); });
    window.addEventListener('resize', upd);
    strips.push(upd);
  });

  /* ---------- TAM EKRAN GÖRÜNTÜLEYİCİ: ekran görüntüsüne dokununca açılır; kaydırma, ok tuşları, Esc ---------- */
  if (window.HTMLDialogElement) (function () {
    var dlg = document.createElement('dialog'); dlg.className = 'viewer'; dlg.setAttribute('data-html2canvas-ignore', '');
    dlg.innerHTML = '<div class="viewer-track"></div><span class="viewer-count" aria-live="polite"></span>' +
      '<button type="button" class="viewer-prev">' + chev('M15 5l-7 7 7 7') + '</button>' +
      '<button type="button" class="viewer-next">' + chev('M9 5l7 7-7 7') + '</button>' +
      '<button type="button" class="viewer-close">' + chev('M6 6l12 12M18 6L6 18') + '</button>';
    document.body.appendChild(dlg);
    var track = dlg.firstChild, count = dlg.querySelector('.viewer-count');
    var prev = dlg.querySelector('.viewer-prev'), next = dlg.querySelector('.viewer-next'), close = dlg.querySelector('.viewer-close');
    var shots = [], at = 0;
    function show() {
      count.textContent = (at + 1) + ' / ' + shots.length;
      prev.hidden = at === 0; next.hidden = at === shots.length - 1;
    }
    function go(i, instant) {
      at = Math.max(0, Math.min(shots.length - 1, i)); show();
      track.scrollTo({ left: at * track.clientWidth, behavior: instant || reduce ? 'instant' : 'smooth' });
    }
    function open(btn) {
      var tr = root.getAttribute('data-lang') === 'tr';
      shots = Array.prototype.slice.call(btn.parentNode.querySelectorAll('.shot'));
      dlg.setAttribute('aria-label', tr ? 'Ekran görüntüleri' : 'Screenshots');
      prev.setAttribute('aria-label', tr ? 'Önceki' : 'Previous'); next.setAttribute('aria-label', tr ? 'Sonraki' : 'Next');
      close.setAttribute('aria-label', tr ? 'Kapat' : 'Close');
      track.textContent = '';
      shots.forEach(function (b) {
        var s = document.createElement('div'), im = b.querySelector('img').cloneNode(); s.className = 'viewer-slide';
        im.loading = 'eager'; s.appendChild(im); track.appendChild(s);
      });
      dlg.showModal(); close.focus({ preventScroll: true }); go(shots.indexOf(btn), true);
    }
    var settle = 0;
    track.addEventListener('scroll', function () {
      clearTimeout(settle);
      settle = setTimeout(function () { if (dlg.open) { at = Math.round(track.scrollLeft / track.clientWidth); show(); } }, 90);
    }, { passive: true });
    window.addEventListener('resize', function () { if (dlg.open) go(at, true); });
    prev.addEventListener('click', function () { go(at - 1); });
    next.addEventListener('click', function () { go(at + 1); });
    close.addEventListener('click', function () { dlg.close(); });
    track.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') dlg.close(); });
    /* arkadaki sayfa kaymasın */
    dlg.addEventListener('wheel', function (e) { if (!e.ctrlKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.preventDefault(); }, { passive: false });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1);
      else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].indexOf(e.key) < 0) return;
      e.preventDefault();
    });
    dlg.addEventListener('close', function () { track.textContent = ''; if (shots[at]) shots[at].focus(); });
    document.addEventListener('click', function (e) { var b = e.target.closest('.shot'); if (b) open(b); });
  })();

  strips.forEach(function (u) { u(); });
})();
