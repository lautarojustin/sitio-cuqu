/* Compartido por todas las páginas: idioma ES/EN y botón de copiar mail */
(function () {
  var root = document.documentElement;
  var MSG = {
    es: { copied: 'Mail copiado.', selected: 'Mail seleccionado. Copialo con Ctrl+C.', title: root.dataset.titleEs || document.title },
    en: { copied: 'Email copied.', selected: 'Email selected. Copy it with Ctrl+C.', title: root.dataset.titleEn || document.title }
  };
  var lang = 'es';
  var copiado = document.getElementById('copiado');

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'es';
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.textContent;
      el.textContent = lang === 'en' ? el.dataset.en : el.dataset.es;
    });
    document.querySelectorAll('[data-href-en]').forEach(function (el) {
      if (el.dataset.hrefEs === undefined) el.dataset.hrefEs = el.getAttribute('href');
      el.setAttribute('href', lang === 'en' ? el.dataset.hrefEn : el.dataset.hrefEs);
    });
    document.querySelectorAll('[data-aria-en]').forEach(function (el) {
      if (el.dataset.ariaEs === undefined) el.dataset.ariaEs = el.getAttribute('aria-label');
      el.setAttribute('aria-label', lang === 'en' ? el.dataset.ariaEn : el.dataset.ariaEs);
    });
    document.querySelectorAll('[data-alt-en]').forEach(function (el) {
      if (el.dataset.altEs === undefined) el.dataset.altEs = el.getAttribute('alt');
      el.setAttribute('alt', lang === 'en' ? el.dataset.altEn : el.dataset.altEs);
    });
    root.lang = lang;
    document.title = MSG[lang].title;
    document.getElementById('lang-es').setAttribute('aria-pressed', String(lang === 'es'));
    document.getElementById('lang-en').setAttribute('aria-pressed', String(lang === 'en'));
    if (copiado) copiado.textContent = '';
    try { localStorage.setItem('cuqu-lang', lang); } catch (e) {}
  }

  /* Galería: flechas, puntitos y avance automático cada 5 s (se pausa con el mouse encima o con el foco adentro) */
  var track = document.getElementById('gal-track');
  if (track) {
    var slides = Array.prototype.slice.call(track.children);
    var dotsBox = document.getElementById('gal-dots');
    var colores = ['var(--verde)', 'var(--azul)', 'var(--naranja)', 'var(--amarillo)', 'var(--rojo)', 'var(--azul)'];
    var actual = 0, timer = null, pausa = false;
    var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dots = slides.map(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir a la foto ' + (i + 1));
      b.dataset.ariaEn = 'Go to photo ' + (i + 1);
      b.style.setProperty('--c', colores[i % colores.length]);
      b.appendChild(document.createElement('span'));
      b.addEventListener('click', function () { ir(i); reiniciar(); });
      dotsBox.appendChild(b);
      return b;
    });
    function marcar(i) {
      actual = i;
      slides.forEach(function (s, j) { s.classList.toggle('is-active', j === i); });
      dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === i)); });
    }
    /* Distancia desde el borde del carrusel hasta donde arranca el texto (el padding izquierdo del track) */
    function inicio() { return parseFloat(getComputedStyle(track).paddingLeft) || 0; }
    function ir(i) {
      i = (i + slides.length) % slides.length;
      var t = track.getBoundingClientRect(), r = slides[i].getBoundingClientRect();
      track.scrollTo({ left: track.scrollLeft + (r.left - t.left) - inicio(), behavior: quieto ? 'auto' : 'smooth' });
      marcar(i);
    }
    var raf = null;
    track.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var linea = track.getBoundingClientRect().left + inicio(), mejor = 0, dist = Infinity;
        slides.forEach(function (s, j) {
          var r = s.getBoundingClientRect(), d = Math.abs(r.left - linea);
          if (d < dist) { dist = d; mejor = j; }
        });
        if (mejor !== actual) marcar(mejor);
      });
    }, { passive: true });
    function reiniciar() {
      clearInterval(timer);
      if (quieto) return;
      timer = setInterval(function () { if (!pausa && !document.hidden) ir(actual + 1); }, 5000);
    }
    var gal = document.getElementById('galeria');
    gal.addEventListener('mouseenter', function () { pausa = true; });
    gal.addEventListener('mouseleave', function () { pausa = false; });
    gal.addEventListener('focusin', function () { pausa = true; });
    gal.addEventListener('focusout', function () { pausa = false; });
    track.addEventListener('touchstart', reiniciar, { passive: true });
    document.getElementById('gal-prev').addEventListener('click', function () { ir(actual - 1); reiniciar(); });
    document.getElementById('gal-next').addEventListener('click', function () { ir(actual + 1); reiniciar(); });
    marcar(0);
    reiniciar();

    /* Visor a pantalla completa: se abre al tocar una foto */
    var visor = document.getElementById('visor');
    if (visor && visor.showModal) {
      var vImg = document.getElementById('visor-img');
      var vEpi = document.getElementById('visor-epigrafe');
      var vCont = document.getElementById('visor-contador');
      var vMinis = document.getElementById('visor-miniaturas');
      var imgs = slides.map(function (s) { return s.querySelector('img'); });
      var enVisor = 0, origen = null;
      var tam = function (src, w) { return src.replace(/([?&])w=\d+/, '$1w=' + w); };

      imgs.forEach(function (img, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'gal-abrir';
        b.setAttribute('aria-label', 'Ver la foto ' + (i + 1) + ' en pantalla completa');
        b.dataset.ariaEn = 'View photo ' + (i + 1) + ' full screen';
        img.parentNode.insertBefore(b, img);
        b.appendChild(img);
        b.addEventListener('click', function () { abrir(i, b); });
      });
      var minis = imgs.map(function (img, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Foto ' + (i + 1));
        b.dataset.ariaEn = 'Photo ' + (i + 1);
        var m = document.createElement('img');
        m.src = tam(img.getAttribute('src'), 200);
        m.alt = '';
        m.loading = 'lazy';
        b.appendChild(m);
        b.addEventListener('click', function () { mostrar(i); });
        vMinis.appendChild(b);
        return b;
      });

      function mostrar(i) {
        enVisor = (i + imgs.length) % imgs.length;
        var img = imgs[enVisor];
        vImg.classList.add('cargando');
        vImg.onload = function () { vImg.classList.remove('cargando'); };
        vImg.src = tam(img.getAttribute('src'), 2400);
        vImg.alt = img.getAttribute('alt');
        vEpi.textContent = img.getAttribute('alt');
        vCont.textContent = (enVisor + 1) + ' / ' + imgs.length;
        minis.forEach(function (m, j) { m.setAttribute('aria-current', String(j === enVisor)); });
        minis[enVisor].scrollIntoView({ block: 'nearest', inline: 'center' });
        var sig = imgs[(enVisor + 1) % imgs.length];
        (new Image()).src = tam(sig.getAttribute('src'), 2400);
      }
      function abrir(i, desde) {
        origen = desde;
        pausa = true;
        root.style.overflow = 'hidden';
        visor.showModal();
        mostrar(i);
      }
      visor.addEventListener('close', function () {
        root.style.overflow = '';
        pausa = false;
        ir(enVisor);
        reiniciar();
        if (origen) origen.focus({ preventScroll: true });
      });
      document.getElementById('visor-cerrar').addEventListener('click', function () { visor.close(); });
      document.getElementById('visor-prev').addEventListener('click', function () { mostrar(enVisor - 1); });
      document.getElementById('visor-next').addEventListener('click', function () { mostrar(enVisor + 1); });
      visor.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(enVisor - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(enVisor + 1); }
      });
      /* Tocar el fondo (fuera de la foto) cierra */
      visor.addEventListener('click', function (e) {
        if (e.target.classList.contains('visor-escena') || e.target.classList.contains('visor-figura')) visor.close();
      });
      /* Deslizar con el dedo para pasar de foto */
      var x0 = null;
      visor.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      visor.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 50) mostrar(enVisor + (dx < 0 ? 1 : -1));
      });
    }
  }

  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang); });
  });

  var saved = null;
  try { saved = localStorage.getItem('cuqu-lang'); } catch (e) {}
  if (location.hash === '#en') saved = 'en';
  if (saved === 'en') setLang('en');

  /* Menú hamburguesa */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu-movil');
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1040) setMenu(false); });
  }

  var copiar = document.getElementById('copiar');
  if (copiar) copiar.addEventListener('click', function () {
    var addr = document.getElementById('mail-addr').textContent.trim();
    function fallback() {
      var r = document.createRange(); r.selectNodeContents(document.getElementById('mail-addr'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      copiado.textContent = MSG[lang].selected;
    }
    try {
      navigator.clipboard.writeText(addr).then(function () { copiado.textContent = MSG[lang].copied; }, fallback);
    } catch (e) { fallback(); }
  });
})();
