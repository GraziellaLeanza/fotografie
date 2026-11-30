(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var STAERKE = 0.4;

  var heroes = [];

  document.querySelectorAll('.hero, .workshop-hero, .galerie-hero, .news-band').forEach(function (element) {
    var hintergrund = window.getComputedStyle(element).backgroundImage;
    var bildBeginn = hintergrund.indexOf('url(');
    if (bildBeginn === -1) return;

    var verlauf = hintergrund.slice(0, bildBeginn).replace(/,\s*$/, '');
    var foto = hintergrund.slice(bildBeginn);

    var fotoEbene = document.createElement('div');
    fotoEbene.className = 'parallax-bild';
    fotoEbene.setAttribute('aria-hidden', 'true');
    fotoEbene.style.backgroundImage = foto;

    if (verlauf) {
      var verlaufEbene = document.createElement('div');
      verlaufEbene.className = 'parallax-verlauf';
      verlaufEbene.setAttribute('aria-hidden', 'true');
      verlaufEbene.style.backgroundImage = verlauf;
      element.insertBefore(verlaufEbene, element.firstChild);
    }
    element.insertBefore(fotoEbene, element.firstChild);

    element.classList.add('parallax-aktiv');
    element.style.backgroundImage = 'none';

    heroes.push({ element: element, foto: fotoEbene });
  });

  if (heroes.length === 0) return;

  var angefordert = false;

  function aktualisieren() {
    angefordert = false;
    heroes.forEach(function (hero) {
      var rect = hero.element.getBoundingClientRect();
      var reserve = Math.round(rect.height * STAERKE);
      hero.foto.style.top = -reserve + 'px';

      var abstandVomSeitenanfang = rect.top + window.pageYOffset;
      var beginn = Math.max(0, abstandVomSeitenanfang - window.innerHeight);
      var ende = abstandVomSeitenanfang + rect.height;
      var fortschritt = (window.pageYOffset - beginn) / (ende - beginn);
      fortschritt = Math.max(0, Math.min(1, fortschritt));

      hero.foto.style.transform = 'translate3d(0, ' + (fortschritt * reserve) + 'px, 0)';
    });
  }

  function anfordern() {
    if (!angefordert) {
      angefordert = true;
      window.requestAnimationFrame(aktualisieren);
    }
  }

  window.addEventListener('scroll', anfordern, { passive: true });
  window.addEventListener('resize', anfordern);
  window.addEventListener('load', anfordern);
  aktualisieren();
})();
