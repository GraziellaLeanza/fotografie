(function () {
  var form = document.getElementById('kontakt-formular');
  if (!form) return;

  var KONTAKT_EMAIL = 'graziellaleanza.foto@icloud.com';

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var name = document.getElementById('kontakt-name').value.trim();
    var email = document.getElementById('kontakt-email').value.trim();
    var nachricht = document.getElementById('kontakt-nachricht').value.trim();

    var betreff = 'Kontaktanfrage von ' + name;
    var text = 'Name: ' + name + '\nE-Mail: ' + email + '\n\n' + nachricht;

    var mailtoLink = 'mailto:' + KONTAKT_EMAIL +
      '?subject=' + encodeURIComponent(betreff) +
      '&body=' + encodeURIComponent(text);

    window.location.href = mailtoLink;
  });
})();
