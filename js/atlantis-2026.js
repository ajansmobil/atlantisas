/* Atlantis A.Ş. — 2026 sayfalarının davranışı (özgün jQuery eklentileri hiçbir arşivde yok; bağımlılıksız yeniden yazım).
   Menü · üst çubuk · ana sayfa kaydırıcısı · görseli kayıp kartlar · iletişim formu (e-posta istemcisi) · harita. */
(function () {
  'use strict';
  var d = document;
  var b = d.body;
  var dil = (d.documentElement.lang || 'tr').slice(0, 2);

  // ---- İç sayfa mı (kaydırıcısız sayfalarda üst çubuk baştan koyu)
  if (!d.querySelector('.rev_slider') && !d.querySelector('.page-header-3')) b.classList.add('ic-sayfa');

  // ---- Menü
  function kapat() { b.classList.remove('menu-acik'); }
  d.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('.navbar-toggle')) { e.preventDefault(); b.classList.toggle('menu-acik'); return; }
    if (t.closest('.close-menu') || t.closest('.click-capture')) { kapat(); return; }
    var a = t.closest('.menu-list li > a');
    if (a && a.getAttribute('href') === '#' && a.nextElementSibling && a.nextElementSibling.tagName === 'UL') {
      e.preventDefault();
      a.parentNode.classList.toggle('acik');
    }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
  // Adı boş kalmış menü bağlantısı (ör. atlantis-radyoloji): dosya adından
  d.querySelectorAll('.menu-list a, .footer ul a').forEach(function (a) {
    if (a.textContent.trim()) return;
    var ad = (a.getAttribute('href') || '').split('/').pop().replace(/\.php\.html$|\.html$/, '').replace(/-/g, ' ');
    if (ad) a.textContent = ad.toLocaleUpperCase(dil === 'tr' ? 'tr-TR' : 'en-US');
  });

  // ---- Boş bağlantılı «Diğer projeler» düğmesi → proje listesi
  d.querySelectorAll('.content a.btn[href="#"]').forEach(function (a) { a.setAttribute('href', '/projeler.php.html'); });

  // ---- Üst çubuk kaydırınca koyulaşır
  var nav = d.querySelector('.js-navbar');
  function kay() { if (nav) nav.classList.toggle('kaydi', window.scrollY > 40); }
  window.addEventListener('scroll', kay, { passive: true });
  kay();

  // ---- Görseli hiçbir arşivde olmayan öğeler
  function kayip(i) {
    i.classList.add('kayip');
    var p = i.closest('.project-item, .news-item, .card, .client-box, .partner-carousel-item');
    if (p) p.classList.add('gorselsiz');
    var g = i.closest('.grid-item');
    if (g && g.querySelector('.project-item') && !g.querySelector('.project-title')) g.classList.add('gorselsiz-gizle'); // proje ayrıntı galerisi
    duzenle();
  }
  function duzenle() {
    d.querySelectorAll('.project-item.gorselsiz').forEach(function (p) {
      var t = p.querySelector('.project-title');
      if (t && !p.dataset.bas) p.dataset.bas = t.textContent.trim().charAt(0);
    });
    // Hiç görünür öğesi kalmayan kaplar gizlenir
    d.querySelectorAll('.projects').forEach(function (k) {
      if (!k.querySelector('.grid-item:not(.gorselsiz-gizle)')) k.classList.add('bos'), (k.style.display = 'none');
    });
    d.querySelectorAll('.partner-carousel').forEach(function (k) {
      var s = k.closest('section');
      if (s && !k.querySelector('.partner-carousel-item:not(.gorselsiz)')) s.classList.add('bos');
    });
    d.querySelectorAll('.post-video').forEach(function (k) {
      if (!k.querySelector('img:not(.kayip), iframe, video')) k.classList.add('bos');
    });
  }
  d.querySelectorAll('img').forEach(function (i) {
    if (i.classList.contains('kayip') || !i.getAttribute('src')) return kayip(i);
    if (i.complete && i.naturalWidth === 0) return kayip(i);
    i.addEventListener('error', function () { kayip(i); });
  });
  duzenle();

  // ---- Ana sayfa kaydırıcısı
  var ul = d.querySelector('.rev_slider > ul');
  if (ul) {
    var slaytlar = Array.prototype.slice.call(ul.children);
    var sira = 0, zaman = null;
    var noktalar = d.createElement('div');
    noktalar.className = 'slider-noktalar';
    var sayac = d.createElement('div');
    sayac.className = 'slider-sayac';
    slaytlar.forEach(function (_, n) {
      var bt = d.createElement('button');
      bt.type = 'button';
      bt.setAttribute('aria-label', (n + 1) + '. slayt');
      bt.addEventListener('click', function () { git(n); bas(); });
      noktalar.appendChild(bt);
    });
    ul.parentNode.appendChild(noktalar);
    ul.parentNode.appendChild(sayac);
    var git = function (n) {
      sira = (n + slaytlar.length) % slaytlar.length;
      slaytlar.forEach(function (s, k) { s.classList.toggle('aktif', k === sira); noktalar.children[k].classList.toggle('aktif', k === sira); });
      sayac.innerHTML = '<b>' + String(sira + 1).padStart(2, '0') + '</b> / ' + String(slaytlar.length).padStart(2, '0');
    };
    var bas = function () {
      clearInterval(zaman);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) zaman = setInterval(function () { git(sira + 1); }, 6500);
    };
    git(0);
    bas();
  }

  // ---- İletişim formu: sunucu yok → e-posta istemcisini doldurarak açar
  d.querySelectorAll('form.js-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (ad) { var x = f.elements[ad]; return x ? x.value.trim() : ''; };
      var konu = v('subject') || ('Web sitesi mesajı — ' + v('name'));
      var govde = v('message') + '\n\n' + v('name') + (v('email') ? ' <' + v('email') + '>' : '');
      window.location.href = 'mailto:info@atlantisas.com?subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent(govde);
      f.classList.add('gonderildi');
    });
  });

  // ---- Harita (özgün Google Maps anahtarlı betik arşivde yok)
  var harita = d.getElementById('map');
  if (harita && !harita.children.length) {
    var adres = harita.getAttribute('data-adres') || 'Yasem İş Merkezi, Gazimuhtarpaşa Bulvarı, Şehitkamil, Gaziantep';
    var fr = d.createElement('iframe');
    fr.title = 'Harita';
    fr.loading = 'lazy';
    fr.referrerPolicy = 'no-referrer-when-downgrade';
    fr.src = 'https://www.google.com/maps?q=' + encodeURIComponent(adres) + '&output=embed';
    harita.appendChild(fr);
  }
})();
