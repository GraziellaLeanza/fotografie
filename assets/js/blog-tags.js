(function () {
  var articles = Array.prototype.slice.call(document.querySelectorAll('.article-feed-item'));
  var notice = document.getElementById('tag-filter-notice');
  var noticeLabel = document.getElementById('tag-filter-label');
  var emptyMsg = document.getElementById('tag-filter-empty');

  function markFirstVisible() {
    var foundFirst = false;
    articles.forEach(function (article) {
      var isVisible = article.style.display !== 'none';
      if (isVisible && !foundFirst) {
        article.classList.add('is-first-visible');
        foundFirst = true;
      } else {
        article.classList.remove('is-first-visible');
      }
    });
  }

  function applyFilter() {
    var hash = window.location.hash;

    if (hash.indexOf('#tag-') !== 0) {
      articles.forEach(function (article) {
        article.style.display = '';
      });
      if (notice) notice.classList.remove('is-active');
      if (emptyMsg) emptyMsg.style.display = 'none';
      markFirstVisible();
      return;
    }

    var tag = decodeURIComponent(hash.slice('#tag-'.length));
    var anyVisible = false;

    articles.forEach(function (article) {
      var tagLinks = Array.prototype.slice.call(article.querySelectorAll('.tag'));
      var hasTag = tagLinks.some(function (link) {
        return link.getAttribute('data-tag') === tag;
      });
      article.style.display = hasTag ? '' : 'none';
      if (hasTag) anyVisible = true;
    });

    if (notice) {
      notice.classList.add('is-active');
      if (noticeLabel) noticeLabel.textContent = '#' + tag;
    }
    if (emptyMsg) emptyMsg.style.display = anyVisible ? 'none' : 'block';
    markFirstVisible();
  }

  window.addEventListener('hashchange', applyFilter);
  applyFilter();
})();
