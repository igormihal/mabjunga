/* Akcie na úvodnej stránke. Tento súbor stačí upraviť, keď pribudne alebo skončí akcia.

   NOVÁ AKCIA: obrázok pozvánky nahrajte do assets/akcie/ a skopírujte jeden blok { ... } nižšie.
   PRIHLÁŠKA:  do FORMULAR vložte odkaz na Google formulár. Kým je prázdny, prihláška otvorí e-mail.
   Ak má formulár otázku s názvom akcie, do POLE_AKCIA patrí jej kód (napr. 'entry.123456789'),
   názov akcie sa potom vyplní sám.

   Pri jednotlivej akcii:
   adresa: '...'      miesto bude odkazom na Google Maps (pri online akcii vynechajte)
   uzavrete: true    prihláška sa nezobrazí, ostanú len podrobnosti
   lenEmail: true    prihláška ide vždy na e-mail akcie, aj keď je nastavený Google formulár */
(function () {
  var FORMULAR = 'https://docs.google.com/forms/d/e/1FAIpQLSdICG-gqIumzhhYTA_PUQylpT9MLEcUhnfytniJOweW_inFkA/viewform';
  var POLE_AKCIA = 'entry.496903239';

  var AKCIE = [
    {
      nazov: 'V priestore bytia',
      podnadpis: 'Celodenné stretnutie',
      termin: ['16. 1. 2027, 9:30 – 17:00'],
      miesto: 'Ivanka pri Dunaji',
      adresa: 'Ivanka pri Dunaji, Slovensko',
      cena: '130 € (v cene je celodenné pohostenie, obed, káva a nápoje)',
      popis: ['Pokoj je tvoj prirodzený stav… Navnímaj si, čo si… rozpoznaj, kým nie si…'],
      obrazok: 'v-priestore-bytia.jpg', sirka: 1069, vyska: 1350,
      email: 'mab.junga@gmail.com'
    },
    {
      nazov: 'Bytie, si ty…',
      podnadpis: 'Online sprevádzanie, žitie v priestore toho, kým si…',
      termin: ['10 mesiacov, september – jún', '2× za mesiac, utorky 19:00 – 21:00'],
      miesto: 'Online cez Zoom',
      cena: '65 € mesačne',
      popis: [
        'Rozkrývanie ilúzie mysle, zvedomenie a opustenie jej vzorcov, programov a presvedčení, uvoľňovanie traumy z tela, vnímanie svojej skutočnej podstaty, ktorá je celistvá, bez ohľadu na to, čo sa deje…',
        'Platiť je možné po mesiaci alebo za celý kurz naraz.'
      ],
      viac: 'sova/',
      uzavrete: true,
      obrazok: 'bytie-si-ty.jpg', sirka: 1074, vyska: 900,
      email: 'mab.junga@gmail.com'
    },
    {
      nazov: 'Život v slobode a jednoduchosti – Praha',
      podnadpis: 'Seminár, 3 víkendy od piatku do nedele, vhodné aj pre terapeutov',
      termin: ['12. – 14. 2. 2027', '19. – 21. 3. 2027', '23. – 25. 4. 2027'],
      miesto: 'Centrum Lotos, Staroměstské náměstí, Praha',
      adresa: 'Centrum Lotos, Staroměstské náměstí, Praha',
      cena: '8400 Kč za 1 víkend',
      popis: [
        'Rozkrývanie ilúzie mysle, rozpoznanie stotožnenia s naprogramovaným ja, zvedomenie a opustenie jeho programov a presvedčení, uvoľnenie traumy z tela, zvedomovacie konštalácie, žitie v priestore našej skutočnej podstaty…',
        'Viac informácií dá organizátorka Veronika: prochazkova-v@email.cz. Otázky na Mab: +421 918 231 982.'
      ],
      obrazok: 'zivot-v-slobode-praha.jpg', sirka: 1804, vyska: 1238,
      lenEmail: true,
      email: 'prochazkova-v@email.cz'
    },
    {
      nazov: 'Život v slobode a jednoduchosti – Bratislava',
      podnadpis: 'Seminár, 3 víkendy, vhodné aj pre terapeutov',
      termin: ['24. – 26. 9. 2027', '22. – 24. 10. 2027', '19. – 21. 11. 2027'],
      miesto: 'Centrum U seba, Bratislava',
      adresa: 'U SEBA, Súkennícka 4, Bratislava',
      cena: '300 € za každý cyklus',
      popis: ['Rozkrývanie ilúzie mysle, rozpoznanie stotožnenia s naprogramovaným ja, zvedomovanie a rozpúšťanie vzorcov, programov a presvedčení, uvoľňovanie traumy z tela, zvedomovacie konštalácie, žitie v jednoduchosti a plnosti svojej skutočnej podstaty, ktorou sme…'],
      obrazok: 'zivot-v-slobode-bratislava.jpg', sirka: 1804, vyska: 1238,
      email: 'mab.junga@gmail.com'
    }
  ];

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

  /* Pozvánky po dve vedľa seba, v riadku rovnako vysoké */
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
    info.appendChild(h); info.appendChild(el('p', 'akcia-podnadpis', a.podnadpis));
    var dl = el('dl'); udaj(dl, a.termin.length > 1 ? 'Termíny' : 'Termín', a.termin); udaj(dl, 'Miesto', a.miesto); if (a.adresa) naMapu(dl.lastChild, a); udaj(dl, 'Cena', a.cena);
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
