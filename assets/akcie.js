/* Akcie na úvodnej stránke. Zoznam akcií je v assets/akcie.json, pozvánky v assets/akcie/.
   Nové akcie tam pridáva formulár (pozri README.md). Po poslednom dni (koniec) sa akcia prestane zobrazovať.

   PRIHLÁŠKA: vo FORMULAR je odkaz na Google formulár, v POLE_AKCIA kód otázky s názvom akcie,
   aby sa názov vyplnil sám.

   Nepovinné údaje akcie v akcie.json:
   adresa      miesto bude odkazom na Google Maps (pri online akcii chýba)
   uzavrete    prihláška sa nezobrazí, ostanú len podrobnosti
   lenEmail    prihláška ide vždy na e-mail akcie, nie do Google formulára
   viac        odkaz na stránku s podrobnosťami */
(function () {
  var FORMULAR = 'https://docs.google.com/forms/d/e/1FAIpQLSdICG-gqIumzhhYTA_PUQylpT9MLEcUhnfytniJOweW_inFkA/viewform';
  var POLE_AKCIA = 'entry.496903239';

  var sekcia = document.getElementById('akcie');
  if (!sekcia) return;
  var ZAKLAD = document.currentScript.src.replace(/akcie\.js.*$/, '');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function obrazok(a) {
    var i = el('img'); i.src = ZAKLAD + 'akcie/' + a.obrazok; i.width = a.sirka; i.height = a.vyska;
    i.alt = 'Pozvánka: ' + a.nazov; i.loading = 'lazy'; return i;
  }

  function dnes() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  fetch(ZAKLAD + 'akcie.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (vsetky) {
    var d = dnes();
    zobraz(vsetky.filter(function (a) { return a.koniec >= d; })
      .sort(function (a, b) { return a.koniec < b.koniec ? -1 : a.koniec > b.koniec ? 1 : 0; }));
  }).catch(function () { zobraz([]); });

  /* Pozvánky po dve vedľa seba, v riadku rovnako vysoké */
  function zobraz(AKCIE) {
    if (!AKCIE.length) { sekcia.hidden = true; return; }
    var zoznam = el('div', 'akcie-zoznam');
    for (var i = 0; i < AKCIE.length; i += 2) {
      var riadok = el('div', 'akcie-riadok');
      AKCIE.slice(i, i + 2).forEach(function (a) {
        var b = el('button', 'akcia'); b.type = 'button'; b.style.setProperty('--pomer', a.sirka / a.vyska);
        b.setAttribute('aria-haspopup', 'dialog');
        b.appendChild(obrazok(a)); b.appendChild(el('span', 'akcia-tlacidlo', a.uzavrete ? 'Podrobnosti' : 'Podrobnosti a prihláška'));
        b.addEventListener('click', function () { otvor(a); });
        riadok.appendChild(b);
      });
      zoznam.appendChild(riadok);
    }
    sekcia.appendChild(zoznam);
  }

  /* Okno s podrobnosťami a prihláškou */
  var okno = el('dialog', 'akcia-okno');
  document.body.appendChild(okno);
  okno.addEventListener('click', function (e) { if (e.target === okno) okno.close(); });
  okno.addEventListener('close', function () { document.body.style.overflow = ''; okno.textContent = ''; });

  function udaj(dl, nazov, hodnoty) {
    dl.appendChild(el('dt', '', nazov));
    [].concat(hodnoty).forEach(function (h) { dl.appendChild(el('dd', '', h)); });
  }

  function naMapu(dd, a) {
    var o = el('a', '', a.miesto); o.target = '_blank'; o.rel = 'noopener'; o.title = 'Otvoriť v Google Maps';
    o.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a.adresa);
    dd.textContent = ''; dd.appendChild(o);
  }

  function otvor(a) {
    okno.textContent = '';
    var obsah = el('div', 'akcia-obsah');
    var zavri = el('button', 'akcia-zavri', '×'); zavri.type = 'button'; zavri.setAttribute('aria-label', 'Zavrieť');
    zavri.addEventListener('click', function () { okno.close(); });
    obsah.appendChild(zavri);

    var info = el('div', 'akcia-info');
    var h = el('h2', '', a.nazov); h.id = 'akcia-nadpis'; okno.setAttribute('aria-labelledby', h.id);
    info.appendChild(h); if (a.podnadpis) info.appendChild(el('p', 'akcia-podnadpis', a.podnadpis));
    var dl = el('dl'); udaj(dl, a.termin.length > 1 ? 'Termíny' : 'Termín', a.termin); udaj(dl, 'Miesto', a.miesto); if (a.adresa) naMapu(dl.lastChild, a); if (a.cena) udaj(dl, 'Cena', a.cena);
    info.appendChild(dl);
    a.popis.forEach(function (t) { info.appendChild(el('p', '', t)); });
    if (a.viac) { var v = el('a', 'akcia-viac', 'Viac o tejto akcii'); v.href = a.viac; info.appendChild(v); }
    obsah.appendChild(info);

    var prihlaska = el('div', 'akcia-prihlaska');
    prihlaska.appendChild(el('h3', '', 'Prihláška'));
    if (a.uzavrete) prihlaska.appendChild(el('p', '', 'Prihlasovanie na túto akciu je uzavreté.'));
    else prihlaska.appendChild(FORMULAR && !a.lenEmail ? googleFormular(a) : emailFormular(a));
    obsah.appendChild(prihlaska);
    okno.appendChild(obsah);
    document.body.style.overflow = 'hidden';
    okno.showModal(); okno.scrollTop = 0;
  }

  function googleFormular(a) {
    var u = new URL(FORMULAR.replace(/\/(edit|viewform).*$/, '/viewform'));
    u.searchParams.set('embedded', 'true');
    if (POLE_AKCIA) u.searchParams.set(POLE_AKCIA, a.nazov);
    var f = el('iframe', 'akcia-google'); f.src = u.href; f.title = 'Prihláška: ' + a.nazov;
    return f;
  }

  function emailFormular(a) {
    var f = el('form');
    [['Meno', 'text', 'given-name'], ['Priezvisko', 'text', 'family-name'], ['Telefón', 'tel', 'tel'], ['E-mail', 'email', 'email']].forEach(function (p) {
      var l = el('label', '', p[0]), n = el('input');
      n.type = p[1]; n.name = p[0]; n.autocomplete = p[2]; n.required = true;
      l.appendChild(n); f.appendChild(l);
    });
    var b = el('button', 'akcia-odoslat', 'Prihlásiť sa'); b.type = 'submit'; f.appendChild(b);
    f.appendChild(el('p', 'akcia-pozn', 'Otvorí sa váš e-mail s vyplnenou prihláškou, stačí ho odoslať.'));
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = ['Akcia: ' + a.nazov].concat([].map.call(f.querySelectorAll('input'), function (n) { return n.name + ': ' + n.value.trim(); }));
      location.href = 'mailto:' + a.email + '?subject=' + encodeURIComponent('Prihláška: ' + a.nazov) + '&body=' + encodeURIComponent(t.join('\r\n'));
    });
    return f;
  }
})();
