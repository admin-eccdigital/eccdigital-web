// Mobilní chování homepage: automatické střídání témat v hero a posouvání nejnovějších článků.
(function () {
  var mq = window.matchMedia('(max-width:760px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.querySelector('.zj-root');
  if (!root) return;
  var HERO_MS = 6000, POSTS_MS = 3000, PAUSE_MS = 12000, POSTS_PAUSE_MS = 5000;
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
  // Posun po jednotlivých kartách. Vlastní animace (a dočasně vypnuté přichytávání),
  // protože plynulý scrollTo se scroll-snapem v Safari na iOS často neproběhne.
  var postIndex = 0, postsVisible = !('IntersectionObserver' in window), anim = 0;
  function cardLeft(i) {
    var c = latest.children[i];
    var x = c.getBoundingClientRect().left - latest.getBoundingClientRect().left + latest.scrollLeft;
    x -= (latest.clientWidth - c.offsetWidth) / 2;
    return Math.max(0, Math.min(x, latest.scrollWidth - latest.clientWidth));
  }
  function nearestCard() {
    var best = 0, dist = Infinity;
    for (var i = 0; i < latest.children.length; i++) {
      var d = Math.abs(cardLeft(i) - latest.scrollLeft);
      if (d < dist) { dist = d; best = i; }
    }
    return best;
  }
  function stopAnim() {
    if (!anim) return;
    cancelAnimationFrame(anim); anim = 0;
    latest.style.scrollSnapType = '';
  }
  function glide(to) {
    stopAnim();
    var from = latest.scrollLeft, t0 = null, DURATION = 550;
    latest.style.scrollSnapType = 'none';
    anim = requestAnimationFrame(function frame(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / DURATION);
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      latest.scrollLeft = from + (to - from) * e;
      if (k < 1) anim = requestAnimationFrame(frame);
      else { anim = 0; latest.style.scrollSnapType = ''; }
    });
  }
  function nextPost() {
    if (!latest || !postsVisible || document.hidden || Date.now() < postsPausedUntil) return;
    var n = latest.children.length;
    if (n < 2) return;
    postIndex = (nearestCard() + 1) % n;
    glide(cardLeft(postIndex));
  }
  // Posouvá se jen, když je sekce vidět. Po doscrollování začne interval znovu od nuly.
  if (latest && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      postsVisible = entries[0].isIntersecting;
      if (postsVisible && postsTimer) { clearInterval(postsTimer); postsTimer = setInterval(nextPost, POSTS_MS); }
    }, { threshold: 0.5 }).observe(latest);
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
      latest.addEventListener(ev, function () { stopAnim(); postsPausedUntil = Date.now() + POSTS_PAUSE_MS; }, { passive: true });
    });
  }
  mq.addEventListener('change', start);
  reduce.addEventListener('change', start);
  start();
})();
