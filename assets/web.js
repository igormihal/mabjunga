/* Jednostránkový web mabjunga.sk: mobilné menu, zvýraznenie časti v menu, dlhé referencie, náhľad kariet. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var vsetky = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  var tlacidlo = $('.menu-tlacidlo'), menu = $('#menu');
  function otvorMenu(ano) { document.body.classList.toggle('menu-otvorene', ano); tlacidlo.setAttribute('aria-expanded', ano); }
  tlacidlo.addEventListener('click', function () { otvorMenu(tlacidlo.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) otvorMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') otvorMenu(false); });

  /* Časť, ktorú návštevník práve číta */
  var odkazy = vsetky('#menu li a'), casti = odkazy.map(function (a) { return $(a.getAttribute('href')); });
  function oznac() {
    var y = innerHeight * 0.35, teraz = 0;
    casti.forEach(function (c, i) { if (c.offsetParent !== null && c.getBoundingClientRect().top <= y) teraz = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) teraz = casti.length - 1;
    odkazy.forEach(function (a, i) { if (i === teraz) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', oznac, { passive: true }); addEventListener('resize', oznac); oznac();

  /* Dlhé referencie sú skrátené, celé sa otvoria tlačidlom */
  vsetky('.referencia blockquote').forEach(function (b) {
    b.classList.add('kratka');
    if (b.scrollHeight <= b.clientHeight + 8) { b.classList.remove('kratka'); return; }
    var t = document.createElement('button'); t.type = 'button'; t.className = 'citat'; t.textContent = 'Čítať viac'; t.setAttribute('aria-expanded', 'false');
    t.addEventListener('click', function () {
      var kratka = b.classList.toggle('kratka'); t.textContent = kratka ? 'Čítať viac' : 'Zbaliť'; t.setAttribute('aria-expanded', !kratka);
      if (kratka) b.parentNode.scrollIntoView({ block: 'nearest' });
    });
    b.after(t);
  });

  /* Tri najnovšie videá, zoznam raz za hodinu obnovuje .github/workflows/videa.yml */
  fetch('assets/videa.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (videa) {
    vsetky('.yt-video').forEach(function (a, i) {
      var v = videa[i]; if (!v) return;
      a.href = 'https://www.youtube.com/watch?v=' + v.id;
      a.querySelector('img').src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg';
      a.querySelector('b').textContent = v.nazov;
      a.querySelector('small').textContent = v.datum.split('-').reverse().map(Number).join('. ');
    });
  }).catch(function () {});

  /* Okienka Instagramu a Facebooku; z Mety sa nič nenačíta, kým návštevník nestlačí tlačidlo.
     Facebook potrebuje presnú šírku v adrese. */
  function okienka() {
    if (!$('.okienka.nacitane')) return;
    vsetky('.okienko iframe').forEach(function (f) {
      var src = f.dataset.src, sirka = f.parentNode.clientWidth;
      if (f.closest('.okienko-fb')) src += '&width=' + sirka + '&height=600';
      if (f.getAttribute('src') !== src) f.src = src;
    });
  }
  var cakaj; addEventListener('resize', function () { clearTimeout(cakaj); cakaj = setTimeout(okienka, 400); });
  vsetky('.suhlas button').forEach(function (b) {
    b.addEventListener('click', function () {
      $('.okienka').classList.add('nacitane'); okienka();
      b.closest('.okienko').querySelector('iframe').focus({ preventScroll: true });
    });
  });

  /* Zväčšenie ukážky karty */
  var nahlad = $('.nahlad'), obr = nahlad.querySelector('img');
  vsetky('.ukazka').forEach(function (u) {
    u.addEventListener('click', function () { var i = u.querySelector('img'); obr.src = i.src; obr.alt = i.alt; nahlad.showModal(); });
  });
  nahlad.addEventListener('click', function () { nahlad.close(); });
})();
