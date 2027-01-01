/* Ovládanie statickej kópie mabjunga.sk: menu, kontaktný formulár, GDPR okno, tlačidlá. */
(function () {
  var EMAIL = 'mab.junga@gmail.com';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function mail(subject, body) {
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
  }
  function toast(text) {
    var old = $('.site-toast'); if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'site-toast'; t.setAttribute('role', 'status'); t.textContent = text;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4500);
  }

  /* Rozbaľovacie menu na počítači */
  $$('wix-dropdown-menu').forEach(function (menu) {
    var wrap = $('[id$=dropWrapper]', menu), list = $('[id$=moreContainer]', menu), timer;
    if (!wrap || !list) return;
    function close() { wrap.classList.remove('mmODQd'); wrap.dataset.dropdownShown = 'false'; wrap.style.cssText = ''; list.textContent = ''; menu.removeAttribute('data-hovered-item'); }
    function open(li) {
      clearTimeout(timer);
      var sub = $$(':scope > ul > li > a', li);
      if (!sub.length) return close();
      list.textContent = '';
      sub.forEach(function (a, i) {
        var el = document.createElement('li');
        el.className = 'NV2Ozs CUYeWp'; el.style.minWidth = li.offsetWidth + 'px';
        el.dataset.direction = 'ltr'; el.dataset.dropdown = 'true'; el.dataset.state = 'drop false  link'; el.dataset.index = i;
        el.dataset.listposition = sub.length === 1 ? 'dropLonely' : i === 0 ? 'top' : i === sub.length - 1 ? 'bottom' : 'dropCenter';
        var link = document.createElement('a'); link.className = 'qMvpu5'; link.href = a.getAttribute('href');
        link.innerHTML = '<div class="EWeavx"><div><p class="wGxoBM" style="min-width:0;line-height:31px"></p></div></div>';
        $('p', link).textContent = a.textContent;
        el.appendChild(link); list.appendChild(el);
      });
      menu.dataset.hoveredItem = li.dataset.index; menu.dataset.drophposition = 'center';
      wrap.classList.add('mmODQd'); wrap.dataset.dropdownShown = 'true'; wrap.dataset.drophposition = 'center';
      var m = menu.getBoundingClientRect(), r = li.getBoundingClientRect();  /* zarovnané s pravým okrajom položky ako v origináli */
      wrap.style.cssText = 'inset:' + li.offsetHeight + 'px auto auto 0';
      var w = list.getBoundingClientRect().width;
      var x = r.right - m.left - w;
      wrap.style.left = x + 'px'; list.style.left = '0'; list.style.right = 'auto';
    }
    $$('li[data-index]', menu).forEach(function (li) {
      if (list.contains(li)) return;
      li.addEventListener('mouseenter', function () { open(li); });
      li.addEventListener('focusin', function () { open(li); });
      $$('[role=button],button', li).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); open(li); }); });
    });
    menu.addEventListener('mouseleave', function () { timer = setTimeout(close, 200); });
    wrap.addEventListener('mouseenter', function () { clearTimeout(timer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  });

  /* Mobilné menu */
  var box = $('#MENU_AS_CONTAINER'), tog = $('#MENU_AS_CONTAINER_TOGGLE');
  if (box && tog) {
    var show = function (on) {
      box.classList.toggle('I_VSKP', on); box.dataset.undisplayed = String(!on);
      tog.classList.toggle('d0L2ow', on); tog.firstElementChild.classList.toggle('d0L2ow', on); $('.pp3XSB', tog).classList.toggle('sqDofR', on);
      $('#overlay-MENU_AS_CONTAINER').style.cssText = on ? 'opacity:1;visibility:inherit' : '';
      $('#container-MENU_AS_CONTAINER').style.visibility = on ? 'inherit' : '';
      document.body.style.overflow = on ? 'hidden' : '';
    };
    tog.addEventListener('click', function () { show(box.dataset.undisplayed === 'true'); });
    tog.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog.click(); } });
    $('#overlay-MENU_AS_CONTAINER').addEventListener('click', function () { show(false); });
    $$('a', box).forEach(function (a) { a.addEventListener('click', function () { show(false); }); });
    $$('[data-testid=expandablemenu-toggle]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.closest('li').classList.toggle('rErQ82'); b.setAttribute('aria-expanded', on);
      });
    });
  }

  /* Plávajúce tlačidlo rýchlych kontaktov na mobile */
  var qa = $('#QUICK_ACTION_BAR'), qaList = $('#QUICK_ACTION_BARactionsContainer');
  if (qa && qaList) $('button', qa).addEventListener('click', function () {
    var closed = qa.classList.toggle('DbaxV8'); qaList.style.display = closed ? 'none' : '';
  });

  /* GDPR okno */
  var pop = $('#POPUPS_ROOT');
  function popup(on) { if (pop) { pop.hidden = !on; pop.scrollTop = 0; document.body.style.overflow = on ? 'hidden' : ''; } }
  $$('[data-popupid]').forEach(function (a) {
    a.style.cursor = 'pointer';
    a.addEventListener('click', function (e) { e.preventDefault(); popup(true); });
    a.addEventListener('keydown', function (e) { if (e.key === 'Enter') popup(true); });
  });
  if (pop) pop.addEventListener('click', function (e) {
    if (!e.target.closest('[class*=rich-text]') && !e.target.closest('a[href]')) popup(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') popup(false); });

  /* Kontaktný formulár otvorí e-mail s vyplnenou správou */
  $$('form').forEach(function (f) {
    function send(e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var v = function (n) { var el = $(n, f); return el ? el.value.trim() : ''; };
      mail(v('[name=predmet]') || 'Správa z webu', v('textarea') + '\n\n' + v('[name=meno]') + '\n' + v('[name=email]'));
    }
    f.addEventListener('submit', send);
    $$('button', f).forEach(function (b) { b.type = 'button'; b.addEventListener('click', send); });
  });

  /* Nákup a prihlasovanie: bez Wixu ich nahrádza e-mail */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button,[data-offline],[data-hook=title][role=button]'); if (!b || b.closest('form')) return;
    var h = b.dataset.hook || b.dataset.testid || '';
    var title = document.title.split('|')[0].trim();
    if (/^(plan-cta|buttonContent|rsvp-button|add-to-cart|product-item-add-to-cart-button|restricted-button)$/.test(h) && !b.closest('a[href]')) {
      var card = b.closest('[data-hook=plan],[role=listitem],li');
      var name = card && $('[data-hook=plan-name],[data-hook=product-item-name],h2,h3', card);
      return mail((h === 'rsvp-button' ? 'Prihláška: ' : 'Objednávka: ') + (name ? name.textContent.trim() : title));
    }
    if (/^(overlay-play-button|title)$/.test(h) || b.getAttribute('aria-label') === 'Přehrát video') {
      for (var n = b; n && n !== document.body; n = n.parentElement) {
        var id = /(?:ytimg\.com\/vi|youtube\.com\/embed)\/([\w-]{11})/.exec(n.outerHTML);
        if (id) { window.open('https://www.youtube.com/watch?v=' + id[1], '_blank', 'noopener'); return; }
      }
    }
    if (h === 'restricted-link') { location.href = $('a[href$="pricing-plans/plans-pricing/"]').href; return; }
    if (h === 'SKIP_TO_CONTENT_BTN') { var m = $('main'); if (m) { m.tabIndex = -1; m.focus(); } return; }
    if (h === 'handle-button' || b.hasAttribute('data-offline')) {
      e.preventDefault(); toast('Táto časť zatiaľ nie je dostupná. Napíšte nám na ' + EMAIL + '.');
    }
  });
})();
