(function () {
  var WOCHENTAGE_KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  var WOCHENTAGE_LANG = [
    'Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'
  ];
  var MONATSNAMEN = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];

  function zweistellig(zahl) {
    return String(zahl).padStart(2, '0');
  }

  function leseTermine(container) {
    var ergebnis = { termine: [], meldungen: [] };
    var roh = container.dataset.termine;

    if (roh === undefined) {
      ergebnis.meldungen.push('Die Zeile data-termine fehlt. Richtig wäre z. B.: data-termine="2026-10-18,2026-11-15"');
      console.warn('workshop-detail.js: data-termine fehlt am Element #workshop-kalender.');
      return ergebnis;
    }

    var bereitsGesehen = {};
    roh.split(',').forEach(function (eintrag) {
      eintrag = eintrag.trim();
      if (eintrag === '') return;

      var treffer = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eintrag);
      var jahr = treffer ? Number(treffer[1]) : 0;
      var monatIndex = treffer ? Number(treffer[2]) - 1 : 0;
      var tag = treffer ? Number(treffer[3]) : 0;

      var datum = new Date(jahr, monatIndex, tag);
      var existiert = treffer !== null &&
        datum.getFullYear() === jahr && datum.getMonth() === monatIndex && datum.getDate() === tag;

      if (!existiert) {
        ergebnis.meldungen.push('Termin-Angabe nicht lesbar: \'' + eintrag + '\'. Richtig wäre: 2026-10-18');
        console.warn('workshop-detail.js: Termin-Angabe nicht lesbar: \'' + eintrag + '\'');
        return;
      }
      if (bereitsGesehen[eintrag]) {
        console.warn('workshop-detail.js: Termin doppelt eingetragen und nur einmal übernommen: ' + eintrag);
        return;
      }
      bereitsGesehen[eintrag] = true;
      ergebnis.termine.push({ jahr: jahr, monatIndex: monatIndex, tag: tag });
    });

    ergebnis.termine.sort(function (a, b) {
      return new Date(a.jahr, a.monatIndex, a.tag) - new Date(b.jahr, b.monatIndex, b.tag);
    });
    return ergebnis;
  }

  function leseUhrzeit(text) {
    var treffer = /^(\d{2}):(\d{2})$/.exec((text || '').trim());
    if (!treffer) return null;
    var stunden = Number(treffer[1]);
    var minuten = Number(treffer[2]);
    if (stunden > 23 || minuten > 59) return null;
    return { text: treffer[1] + ':' + treffer[2], minutenSeitMitternacht: stunden * 60 + minuten };
  }

  function leseZeiten(container, meldungen) {
    var start = leseUhrzeit(container.dataset.start);
    var ende = leseUhrzeit(container.dataset.ende);

    if (!start) {
      meldungen.push('Uhrzeit nicht lesbar: data-start="' + (container.dataset.start || '') + '". Richtig wäre z. B.: 18:00');
      console.warn('workshop-detail.js: data-start fehlt oder ist nicht im Format HH:MM.');
    }
    if (!ende) {
      meldungen.push('Uhrzeit nicht lesbar: data-ende="' + (container.dataset.ende || '') + '". Richtig wäre z. B.: 21:00');
      console.warn('workshop-detail.js: data-ende fehlt oder ist nicht im Format HH:MM.');
    }
    if (!start || !ende) return null;

    var ueberMitternacht = ende.minutenSeitMitternacht <= start.minutenSeitMitternacht;
    var dauerMinuten = ende.minutenSeitMitternacht - start.minutenSeitMitternacht + (ueberMitternacht ? 24 * 60 : 0);
    return { start: start.text, ende: ende.text, ueberMitternacht: ueberMitternacht, dauerMinuten: dauerMinuten };
  }

  function dauerAlsText(diffMinuten) {
    var stunden = Math.floor(diffMinuten / 60);
    var minuten = diffMinuten % 60;

    var minutenText = minuten + (minuten === 1 ? ' Minute' : ' Minuten');
    if (stunden === 0) return minutenText;

    var text = stunden + (stunden === 1 ? ' Stunde' : ' Stunden');
    if (minuten > 0) {
      text += ' ' + minutenText;
    }
    return text;
  }

  function nurKommendeTermine(termine, startText, jetzt) {
    var start = leseUhrzeit(startText);
    return termine.filter(function (termin) {
      var grenze = start
        ? new Date(termin.jahr, termin.monatIndex, termin.tag, 0, start.minutenSeitMitternacht)
        : new Date(termin.jahr, termin.monatIndex, termin.tag + 1);
      return grenze > jetzt;
    });
  }

  var gewaehlterTermin = null;
  var gewaehlterText = '';
  var terminWaehlbar = false;

  function terminAlsText(termin, zeiten) {
    var wochentag = WOCHENTAGE_LANG[new Date(termin.jahr, termin.monatIndex, termin.tag).getDay()];
    var text = wochentag + ', ' + zweistellig(termin.tag) + '.' + zweistellig(termin.monatIndex + 1) + '.' + termin.jahr;
    if (zeiten) {
      text += ', ' + zeiten.start + ' – ' + zeiten.ende + ' Uhr (' + dauerAlsText(zeiten.dauerMinuten) + ')';
    }
    return text;
  }

  function baueTermineListe(termine, zeiten) {
    var liste = document.getElementById('workshop-termine-liste');
    if (!liste) return;
    liste.innerHTML = '';

    if (termine.length === 0) {
      var leer = document.createElement('li');
      leer.textContent = 'Zurzeit sind keine Termine eingetragen.';
      liste.appendChild(leer);
      return;
    }

    termine.forEach(function (termin) {
      var li = document.createElement('li');
      li.textContent = terminAlsText(termin, zeiten);
      liste.appendChild(li);
    });
  }

  function ermittleMonatsSeiten(termine) {
    var seiten = [];
    termine.forEach(function (termin) {
      var existiertSchon = seiten.some(function (seite) {
        return seite.jahr === termin.jahr && seite.monatIndex === termin.monatIndex;
      });
      if (!existiertSchon) {
        seiten.push({ jahr: termin.jahr, monatIndex: termin.monatIndex });
      }
    });
    return seiten;
  }

  function zeigeMeldungen(container, texte) {
    if (texte.length === 0) return;
    var bereich = document.createElement('div');
    bereich.className = 'calendar-errors';
    bereich.setAttribute('role', 'alert');
    texte.forEach(function (text) {
      var absatz = document.createElement('p');
      absatz.textContent = text;
      bereich.appendChild(absatz);
    });
    container.parentNode.insertBefore(bereich, container);
  }

  function baueKalender() {
    var container = document.getElementById('workshop-kalender');
    if (!container) return;

    var gelesen = leseTermine(container);
    var meldungen = gelesen.meldungen;
    var zeiten = leseZeiten(container, meldungen);
    var termine = nurKommendeTermine(gelesen.termine, container.dataset.start, new Date());

    baueTermineListe(termine, zeiten);

    if (termine.length === 0) {
      if (meldungen.length === 0) {
        meldungen.push('Zurzeit sind keine Termine eingetragen.');
        console.warn('workshop-detail.js: Kein kommender Termin in data-termine – es wird kein Kalender angezeigt.');
      }
      container.hidden = true;
      var buchungsButton = document.getElementById('workshop-zahlung-button');
      if (buchungsButton) buchungsButton.hidden = true;
      var hinweis = container.parentNode.querySelector('.calendar-hint');
      if (hinweis) hinweis.hidden = true;
      zeigeMeldungen(container, meldungen);
      return;
    }

    zeigeMeldungen(container, meldungen);

    var monatsSeiten = ermittleMonatsSeiten(termine);
    var aktuelleSeite = 0;

    function rendereMonatsSeite() {
      container.innerHTML = '';
      var seite = monatsSeiten[aktuelleSeite];

      var kopf = document.createElement('div');
      kopf.className = 'calendar-header';

      var zurueckButton = document.createElement('button');
      zurueckButton.type = 'button';
      zurueckButton.className = 'calendar-nav';
      zurueckButton.textContent = '<<';
      zurueckButton.setAttribute('aria-label', 'Vorheriger Monat');
      zurueckButton.disabled = aktuelleSeite === 0;
      zurueckButton.addEventListener('click', function () {
        if (aktuelleSeite > 0) {
          aktuelleSeite -= 1;
          rendereMonatsSeite();
        }
      });

      var monatLabel = document.createElement('p');
      monatLabel.className = 'calendar-month-label';
      monatLabel.textContent = MONATSNAMEN[seite.monatIndex] + ' ' + seite.jahr;

      var weiterButton = document.createElement('button');
      weiterButton.type = 'button';
      weiterButton.className = 'calendar-nav';
      weiterButton.textContent = '>>';
      weiterButton.setAttribute('aria-label', 'Nächster Monat');
      weiterButton.disabled = aktuelleSeite === monatsSeiten.length - 1;
      weiterButton.addEventListener('click', function () {
        if (aktuelleSeite < monatsSeiten.length - 1) {
          aktuelleSeite += 1;
          rendereMonatsSeite();
        }
      });

      kopf.appendChild(zurueckButton);
      kopf.appendChild(monatLabel);
      kopf.appendChild(weiterButton);
      container.appendChild(kopf);

      var wochentagsZeile = document.createElement('div');
      wochentagsZeile.className = 'calendar-weekdays';
      WOCHENTAGE_KURZ.forEach(function (kuerzel) {
        var span = document.createElement('span');
        span.textContent = kuerzel;
        wochentagsZeile.appendChild(span);
      });
      container.appendChild(wochentagsZeile);

      var ersterTagWochentag = new Date(seite.jahr, seite.monatIndex, 1).getDay();
      var fuehrendeLuecken = (ersterTagWochentag + 6) % 7;
      var tageImMonat = new Date(seite.jahr, seite.monatIndex + 1, 0).getDate();

      var tageGrid = document.createElement('div');
      tageGrid.className = 'calendar-days';

      for (var i = 0; i < fuehrendeLuecken; i++) {
        var luecke = document.createElement('span');
        luecke.className = 'calendar-day is-empty';
        tageGrid.appendChild(luecke);
      }

      for (let t = 1; t <= tageImMonat; t++) {
        let termin = termine.find(function (eintrag) {
          return eintrag.jahr === seite.jahr && eintrag.monatIndex === seite.monatIndex && eintrag.tag === t;
        });
        var zelle = document.createElement(termin ? 'button' : 'span');
        zelle.className = 'calendar-day' + (termin ? ' is-termin' : '');
        zelle.textContent = t;

        if (termin) {
          zelle.type = 'button';
          zelle.setAttribute('aria-label', 'Termin am ' + t + '. ' + MONATSNAMEN[seite.monatIndex] + ' auswählen');
          markiereZelle(zelle, termin === gewaehlterTermin);
          let knopf = zelle;
          zelle.addEventListener('click', function () {
            container.querySelectorAll('button.calendar-day').forEach(function (andere) {
              markiereZelle(andere, andere === knopf);
            });
            waehleTermin(termin, zeiten);
            zeigeIcsDownload(container, termin, zeiten);
          });
        }

        tageGrid.appendChild(zelle);
      }

      container.appendChild(tageGrid);
    }

    rendereMonatsSeite();
    terminWaehlbar = true;
  }

  function markiereZelle(zelle, istGewaehlt) {
    zelle.classList.toggle('is-gewaehlt', istGewaehlt);
    zelle.setAttribute('aria-pressed', istGewaehlt ? 'true' : 'false');
  }

  function waehleTermin(termin, zeiten) {
    gewaehlterTermin = termin;
    gewaehlterText = terminAlsText(termin, zeiten);

    var feld = document.getElementById('termin-auswahl');
    var feldText = document.getElementById('termin-auswahl-text');
    if (feld && feldText) {
      feldText.textContent = gewaehlterText;
      feld.hidden = false;
    }

    var fehlt = document.getElementById('workshop-termin-fehlt');
    var hinweis = document.getElementById('workshop-zahlung-hinweis');
    if (fehlt && !fehlt.hidden) fehlt.hidden = true;
    if (hinweis && !hinweis.hidden) zeigeBuchungsAuswahl();
  }

  function hebeAuswahlAuf() {
    gewaehlterTermin = null;
    gewaehlterText = '';
    document.querySelectorAll('#workshop-kalender button.calendar-day').forEach(function (zelle) {
      markiereZelle(zelle, false);
    });
    ['termin-auswahl', 'ics-download', 'workshop-termin-fehlt', 'workshop-zahlung-auswahl', 'workshop-zahlung-hinweis'].forEach(function (id) {
      var element = document.getElementById(id);
      if (element) element.hidden = true;
    });
  }

  var BEHAELT_AUSWAHL = 'a, button, input, select, textarea, label, #workshop-kalender, #anfrage-dialog, ' +
    '#termin-auswahl, #workshop-termin-fehlt, #workshop-zahlung-auswahl, #workshop-zahlung-hinweis';

  function verdrahteKlickDaneben() {
    function beimKlick(event) {
      var behalten = event.composedPath().some(function (element) {
        return element.matches && element.matches(BEHAELT_AUSWAHL);
      });
      if (!behalten) hebeAuswahlAuf();
    }
    Array.prototype.forEach.call(document.body.children, function (bereich) {
      if (bereich.tagName !== 'SCRIPT') bereich.addEventListener('click', beimKlick);
    });
  }

  function zeigeBuchungsAuswahl() {
    var absatz = document.getElementById('workshop-zahlung-auswahl');
    var text = document.getElementById('workshop-zahlung-termin');
    if (!absatz || !text || !gewaehlterTermin) return;
    text.textContent = gewaehlterText;
    absatz.hidden = false;
  }

  function zeigeIcsDownload(container, termin, zeiten) {
    var downloadBereich = document.getElementById('ics-download');
    var downloadLink = document.getElementById('ics-download-link');
    if (!downloadBereich || !downloadLink) return;

    if (!zeiten) {
      downloadBereich.hidden = true;
      return;
    }

    var datum = termin.jahr + zweistellig(termin.monatIndex + 1) + zweistellig(termin.tag);
    var endeDatumObjekt = new Date(termin.jahr, termin.monatIndex, termin.tag + (zeiten.ueberMitternacht ? 1 : 0));
    var endeDatum = endeDatumObjekt.getFullYear() + zweistellig(endeDatumObjekt.getMonth() + 1) + zweistellig(endeDatumObjekt.getDate());
    var start = zeiten.start.replace(':', '') + '00';
    var ende = zeiten.ende.replace(':', '') + '00';
    var titel = container.dataset.titel || 'Workshop';
    var ort = container.dataset.ort || '';

    var jetzt = new Date();
    var stempel = jetzt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    var icsInhalt = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Graziella Leanza Fotografie//Workshop-Prototyp//DE',
      'BEGIN:VEVENT',
      'UID:' + datum + '-' + Math.random().toString(36).slice(2) + '@fotografie-website-prototyp',
      'DTSTAMP:' + stempel,
      'DTSTART:' + datum + 'T' + start,
      'DTEND:' + endeDatum + 'T' + ende,
      'SUMMARY:' + titel,
      'LOCATION:' + ort,
      'DESCRIPTION:Unverbindlicher Beispieltermin – Prototyp, keine echte Buchung.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    var blob = new Blob([icsInhalt], { type: 'text/calendar;charset=utf-8' });
    downloadLink.href = URL.createObjectURL(blob);
    downloadBereich.hidden = false;
  }

  function verdrahteZahlungButton() {
    var button = document.getElementById('workshop-zahlung-button');
    var hinweis = document.getElementById('workshop-zahlung-hinweis');
    if (!button || !hinweis) return;

    button.addEventListener('click', function () {
      var fehlt = document.getElementById('workshop-termin-fehlt');
      if (terminWaehlbar && !gewaehlterTermin && fehlt) {
        fehlt.hidden = false;
        return;
      }
      zeigeBuchungsAuswahl();
      hinweis.hidden = false;
    });
  }

  function verdrahteAnfrageButton() {
    var dialog = document.getElementById('anfrage-dialog');
    if (!dialog) return;

    document.querySelectorAll('.workshop-anfragen').forEach(function (button) {
      button.addEventListener('click', function () {
        dialog.showModal();
      });
    });

    var schliessenButton = document.getElementById('anfrage-dialog-schliessen');
    if (schliessenButton) {
      schliessenButton.addEventListener('click', function () {
        dialog.close();
      });
    }
  }

  try {
    baueKalender();
  } catch (fehler) {
    console.error('workshop-detail.js: Der Kalender konnte nicht aufgebaut werden.', fehler);
    var kalenderElement = document.getElementById('workshop-kalender');
    if (kalenderElement && kalenderElement.parentNode) {
      zeigeMeldungen(kalenderElement, ['Der Kalender konnte nicht aufgebaut werden. Bitte prüfe die Angaben data-termine, data-start und data-ende.']);
    }
  }
  verdrahteZahlungButton();
  verdrahteAnfrageButton();
  verdrahteKlickDaneben();
})();
