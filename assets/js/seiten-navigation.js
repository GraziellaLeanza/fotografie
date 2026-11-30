(function () {
  var RUBRIK_SPEICHER = 'fotografie-website-rubrik';

  function seitenName(adresse) {
    return adresse.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  }

  var rubrik = /^portfolio-[^-]+/.exec(seitenName(window.location));
  if (rubrik) {
    try {
      sessionStorage.setItem(RUBRIK_SPEICHER, rubrik[0] + '.html');
    } catch (e) {
    }
  }

  var tiefe = history.state && typeof history.state.tiefe === 'number' ? history.state.tiefe : 0;

  function merkeTiefe() {
    history.replaceState({ tiefe: tiefe }, '');
  }

  merkeTiefe();
  window.addEventListener('hashchange', function () {
    if (history.state && typeof history.state.tiefe === 'number') {
      tiefe = history.state.tiefe;
    } else {
      tiefe += 1;
      merkeTiefe();
    }
  });

  function kommtVon(ziel) {
    if (!document.referrer || history.length < tiefe + 2) return false;
    var herkunft = new URL(document.referrer);
    return herkunft.origin === ziel.origin && seitenName(herkunft) === seitenName(ziel);
  }

  document.querySelectorAll('.zurueck-knopf').forEach(function (knopf) {
    knopf.addEventListener('click', function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (kommtVon(new URL(knopf.href))) {
        event.preventDefault();
        history.go(-(tiefe + 1));
      }
    });
  });

  var eintrag = window.performance && performance.getEntriesByType('navigation')[0];
  var art = eintrag ? eintrag.type : 'navigate';
  if (!window.location.hash || art === 'back_forward' || art === 'reload') return;

  var selbstBewegt = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (art) {
    window.addEventListener(art, function () { selbstBewegt = true; }, { passive: true, once: true });
  });

  window.addEventListener('load', function () {
    var schriftenBereit = document.fonts ? document.fonts.ready : Promise.resolve();
    schriftenBereit.then(function () {
      if (selbstBewegt) return;
      var ziel = document.getElementById(window.location.hash.slice(1));
      if (ziel) ziel.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  });
})();
