(function () {
  var header = document.getElementById('site-header');
  if (!header) return;

  fetch('partials/nav.html', { cache: 'no-store' })
    .then(function (response) { return response.text(); })
    .then(function (html) {
      header.innerHTML = html;
      setupNavToggle();
    })
    .catch(function (error) {
      console.error('Navigation konnte nicht geladen werden:', error);
    });

  function setupNavToggle() {
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      var isOpen = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggle.setAttribute('aria-label', isOpen ? 'Menü schließen' : 'Menü öffnen');
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Menü öffnen');
      });
    });
  }
})();
