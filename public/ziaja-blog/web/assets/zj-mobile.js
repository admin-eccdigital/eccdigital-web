// Mobilní chování homepage: automatické střídání témat v hero a posouvání nejnovějších článků.
(function () {
  var mq = window.matchMedia('(max-width:760px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.querySelector('.zj-root');
  if (!root) return;
  var HERO_MS = 6000, POSTS_MS = 3500, PAUSE_MS = 12000;
  var thumbs = root.querySelector('.zj-thumbs');
  var latest = root.querySelector('.zj-latest');
  var heroPausedUntil = 0, postsPausedUntil = 0, heroTimer = null, postsTimer = null;

  function radios() { return Array.prototype.slice.call(root.querySelectorAll('input[name="zjH"]')); }
  function current() { var r = radios(); for (var i = 0; i < r.length; i++) if (r[i].checked) return i; return 0; }
  function showThumb(i) {
    var label = radios()[i].closest('label');
    if (thumbs && label) thumbs.scrollTo({ left: label.offsetLeft - thumbs.offsetLeft - 20, behavior: 'smooth' });
  }
  function nextHero() {
    if (Date.now() < heroPausedUntil) return;
    var r = radios(), n = (current() + 1) % r.length;
    r[n].checked = true;
    root.classList.remove('zj-auto'); void root.offsetWidth; root.classList.add('zj-auto');
    showThumb(n);
  }
  function nextPost() {
    if (!latest || Date.now() < postsPausedUntil) return;
    var cards = latest.children;
    if (!cards.length) return;
    var step = cards[0].getBoundingClientRect().width + 16;
    var max = latest.scrollWidth - latest.clientWidth;
    var target = latest.scrollLeft + step;
    latest.scrollTo({ left: target > max + 4 ? 0 : Math.min(target, max), behavior: 'smooth' });
  }
  function start() {
    stop();
    if (!mq.matches || reduce.matches) return;
    root.classList.add('zj-auto');
    heroTimer = setInterval(nextHero, HERO_MS);
    postsTimer = setInterval(nextPost, POSTS_MS);
  }
  function stop() {
    clearInterval(heroTimer); clearInterval(postsTimer);
    heroTimer = postsTimer = null;
    root.classList.remove('zj-auto');
  }
  // Když na témata nebo články sáhne člověk, automatika na chvíli počká.
  if (thumbs) {
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) {
      thumbs.addEventListener(ev, function () { heroPausedUntil = Date.now() + PAUSE_MS; }, { passive: true });
    });
    thumbs.addEventListener('change', function () {
      heroPausedUntil = Date.now() + PAUSE_MS;
      root.classList.remove('zj-auto'); void root.offsetWidth; if (heroTimer) root.classList.add('zj-auto');
    });
  }
  if (latest) {
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) {
      latest.addEventListener(ev, function () { postsPausedUntil = Date.now() + PAUSE_MS; }, { passive: true });
    });
  }
  mq.addEventListener('change', start);
  reduce.addEventListener('change', start);
  start();
})();
