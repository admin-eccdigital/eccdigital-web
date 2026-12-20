// Tlačítko zpět na přehled návrhu. Zobrazí se jen při otevření na celé okno, ne v náhledu (iframe).
(function () {
  if (window.self !== window.top) return;
  var style = document.createElement('style');
  style.textContent =
    '.ecc-back{position:fixed;z-index:1000;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 22px;border-radius:999px;background:linear-gradient(90deg,#e2624a,#f08a3c);color:#fff!important;font:700 15px/1.2 system-ui,-apple-system,sans-serif;text-decoration:none!important;box-shadow:0 10px 30px rgba(0,0,0,.3)}' +
    '.ecc-back:focus-visible{outline:3px solid #1d1d1b;outline-offset:2px}' +
    '@media(min-width:761px){.ecc-back{left:auto;right:20px;bottom:20px;min-height:46px}}' +
    '.zj-fsw{bottom:calc(74px + env(safe-area-inset-bottom))!important;max-width:calc(100% - 24px)}' +
    'body{padding-bottom:80px}';
  document.head.appendChild(style);
  var a = document.createElement('a');
  a.className = 'ecc-back';
  a.href = '../';
  a.textContent = '← Zpět na přehled návrhu';
  document.body.appendChild(a);
})();
