(function () {
  var MINDESTENS = 7;
  var WISCH_STRECKE = 40;

  document.querySelectorAll('.karussell').forEach(function (karussell) {
    var buehne = karussell.querySelector('.karussell-buehne');
    var originale = Array.prototype.slice.call(buehne.querySelectorAll('.karussell-karte'));
    if (originale.length < 2) return;

    var karten = originale.slice();
    while (karten.length < MINDESTENS) {
      originale.forEach(function (original) {
        var kopie = original.cloneNode(true);
        buehne.appendChild(kopie);
        karten.push(kopie);
      });
    }

    var anzahl = karten.length;
    var aktiv = 0;
    var positionen = [];

    function abstand(index) {
      var d = ((index - aktiv) % anzahl + anzahl) % anzahl;
      return d >= Math.ceil(anzahl / 2) ? d - anzahl : d;
    }

    function zeichne(schritt) {
      karten.forEach(function (karte, index) {
        var d = abstand(index);
        var springt = schritt !== 0 && positionen[index] !== undefined &&
          d !== positionen[index] - schritt;
        positionen[index] = d;

        if (springt) karte.style.transition = 'none';
        karte.dataset.position = d < -2 ? 'links-weg' : d > 2 ? 'rechts-weg' : String(d);
        if (springt) {
          void karte.offsetWidth;
          karte.style.transition = '';
        }

        karte.tabIndex = d === 0 ? 0 : -1;
        if (d === 0) {
          karte.removeAttribute('aria-hidden');
        } else {
          karte.setAttribute('aria-hidden', 'true');
        }
      });
    }

    function drehe(schritt) {
      var hatteFokus = karten.indexOf(document.activeElement) !== -1;
      aktiv = ((aktiv + schritt) % anzahl + anzahl) % anzahl;
      zeichne(schritt);
      if (hatteFokus) karten[aktiv].focus({ preventScroll: true });
    }

    karussell.querySelectorAll('.karussell-pfeil').forEach(function (pfeil) {
      pfeil.addEventListener('click', function () {
        drehe(Number(pfeil.dataset.richtung));
      });
    });

    karussell.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); drehe(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); drehe(1); }
    });

    var startX = null;
    var startY = null;
    var gewischt = false;

    buehne.addEventListener('pointerdown', function (event) {
      startX = event.clientX;
      startY = event.clientY;
      gewischt = false;
    });

    window.addEventListener('pointerup', function (event) {
      if (startX === null) return;
      var dx = event.clientX - startX;
      var dy = event.clientY - startY;
      startX = null;
      if (Math.abs(dx) > WISCH_STRECKE && Math.abs(dx) > Math.abs(dy)) {
        gewischt = true;
        drehe(dx < 0 ? 1 : -1);
      }
    });

    window.addEventListener('pointercancel', function () { startX = null; });

    karten.forEach(function (karte, index) {
      karte.draggable = false;
      karte.querySelectorAll('img').forEach(function (bild) { bild.draggable = false; });

      karte.addEventListener('click', function (event) {
        if (gewischt && event.detail !== 0) {
          event.preventDefault();
          gewischt = false;
          return;
        }
        var d = abstand(index);
        if (d !== 0) {
          event.preventDefault();
          drehe(d);
        }
      });
    });

    function gemerkteKarte() {
      var ziel = null;
      try {
        ziel = sessionStorage.getItem('fotografie-website-rubrik');
      } catch (e) {
      }
      for (var i = 0; i < originale.length; i += 1) {
        if (originale[i].getAttribute('href') === ziel) return i;
      }
      return 0;
    }

    function stelleSofortEin() {
      aktiv = gemerkteKarte();
      karussell.classList.add('karussell-start');
      zeichne(0);
      karussell.classList.add('karussell-aktiv');
      void karussell.offsetWidth;
      karussell.classList.remove('karussell-start');
    }

    stelleSofortEin();
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) stelleSofortEin();
    });
  });
})();
