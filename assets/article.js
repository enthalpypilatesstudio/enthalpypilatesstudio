// Blog article: reading progress, active table-of-contents link, copy-link button.
(function () {
  var bar = document.querySelector('.prog i');
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc > ol > li > a'));
  var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  var article = document.querySelector('article.body');

  function onScroll() {
    if (bar && article) {
      var r = article.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var done = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
      bar.style.width = (done * 100).toFixed(1) + '%';
    }
    var current = 0;
    heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 140) current = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === current); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  document.addEventListener('click', function (e) {
    var copy = e.target.closest('[data-copy-link]');
    if (!copy) return;
    e.preventDefault();
    var done = function () { copy.textContent = 'Link copied'; setTimeout(function () { copy.textContent = 'Copy link'; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href.split('#')[0]).then(done, done); else done();
  });
})();
