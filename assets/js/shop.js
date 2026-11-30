(function () {
  var STORAGE_KEY = 'fotografie-website-warenkorb';

  function istGueltigerEintrag(eintrag) {
    return eintrag !== null && typeof eintrag === 'object' && !Array.isArray(eintrag) &&
      typeof eintrag.titel === 'string' &&
      typeof eintrag.papier === 'string' &&
      typeof eintrag.groesse === 'string';
  }

  function ladeWarenkorb() {
    try {
      var gespeichert = localStorage.getItem(STORAGE_KEY);
      if (!gespeichert) return [];

      var daten = JSON.parse(gespeichert);
      if (Array.isArray(daten) && daten.every(istGueltigerEintrag)) {
        return daten;
      }
      console.warn('shop.js: Gespeicherter Warenkorb hat ein ungültiges Format und wurde zurückgesetzt.');
      localStorage.removeItem(STORAGE_KEY);
      return [];
    } catch (e) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e2) {
      }
      return [];
    }
  }

  function speichereWarenkorb(warenkorb) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(warenkorb));
    } catch (e) {
    }
  }

  fetch('partials/bestellung.html', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.text();
    })
    .then(function (html) {
      var behaelter = document.createElement('div');
      behaelter.innerHTML = html;
      document.body.appendChild(behaelter);
      starte();
    })
    .catch(function (error) {
      console.error('Bestellmaske konnte nicht geladen werden:', error);
    });

  function starte() {
    var warenkorb = ladeWarenkorb();

    var vorlage = document.getElementById('vorlage-bestellmaske');
    var toggleButton = document.getElementById('warenkorb-toggle');
    var anzahlEl = document.getElementById('warenkorb-anzahl');
    var panel = document.getElementById('warenkorb-panel');
    var closeButton = document.getElementById('warenkorb-schliessen');
    var artikelListe = document.getElementById('warenkorb-artikel');
    var leerHinweis = document.getElementById('warenkorb-leer');
    var kasseButton = document.getElementById('warenkorb-kasse');
    var kasseHinweis = document.getElementById('warenkorb-kasse-hinweis');

    if (!vorlage || !toggleButton || !panel) {
      console.error('shop.js: partials/bestellung.html ist unvollständig.');
      return;
    }

    document.body.classList.add('hat-warenkorb');

    function renderWarenkorb() {
      anzahlEl.textContent = warenkorb.length;
      artikelListe.innerHTML = '';

      if (warenkorb.length === 0) {
        leerHinweis.hidden = false;
        return;
      }
      leerHinweis.hidden = true;

      warenkorb.forEach(function (artikel, index) {
        var eintrag = document.createElement('li');
        eintrag.className = 'cart-item';

        var titel = document.createElement('span');
        titel.className = 'cart-item-title';
        titel.textContent = artikel.titel;

        var details = document.createElement('span');
        details.className = 'cart-item-details';
        details.textContent = artikel.papier + ', ' + artikel.groesse;

        var entfernenButton = document.createElement('button');
        entfernenButton.type = 'button';
        entfernenButton.className = 'cart-item-remove';
        entfernenButton.setAttribute('aria-label', 'Artikel entfernen');
        entfernenButton.textContent = '×';
        entfernenButton.addEventListener('click', function () {
          warenkorb.splice(index, 1);
          speichereWarenkorb(warenkorb);
          renderWarenkorb();
        });

        eintrag.appendChild(titel);
        eintrag.appendChild(details);
        eintrag.appendChild(entfernenButton);
        artikelListe.appendChild(eintrag);
      });
    }

    function leseTitel(karte) {
      var ueberschrift = karte.querySelector('h2');
      var text = ueberschrift ? ueberschrift.textContent.replace(/\s+/g, ' ').trim() : '';
      if (text) return text;
      var bild = karte.querySelector('img');
      return (bild && bild.alt) || 'Motiv ohne Titel';
    }

    document.querySelectorAll('.print-karte').forEach(function (karte) {
      var ziel = karte.querySelector('.print-angaben') || karte;
      ziel.appendChild(vorlage.content.cloneNode(true));

      var papierSelect = karte.querySelector('.product-papier');
      var groesseSelect = karte.querySelector('.product-groesse');

      karte.querySelector('.add-to-cart').addEventListener('click', function () {
        warenkorb.push({
          titel: leseTitel(karte),
          papier: papierSelect.value,
          groesse: groesseSelect.value
        });

        speichereWarenkorb(warenkorb);
        renderWarenkorb();
        panel.classList.add('is-open');
        if (kasseHinweis) kasseHinweis.hidden = true;
      });
    });

    toggleButton.addEventListener('click', function () {
      panel.classList.toggle('is-open');
    });

    if (closeButton) {
      closeButton.addEventListener('click', function () {
        panel.classList.remove('is-open');
      });
    }

    if (kasseButton && kasseHinweis) {
      kasseButton.addEventListener('click', function () {
        kasseHinweis.hidden = false;
      });
    }

    function neuEinlesen() {
      warenkorb = ladeWarenkorb();
      renderWarenkorb();
    }
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) neuEinlesen();
    });
    window.addEventListener('storage', function (event) {
      if (event.key === STORAGE_KEY) neuEinlesen();
    });

    renderWarenkorb();
  }
})();
