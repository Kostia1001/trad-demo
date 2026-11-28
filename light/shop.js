/* Навігація й полки вітрини (17 листопада 2026, після незалежної оцінки макета):
   меню профілю й рядок розділів у шапці, рядок розділів на головній, шлях, швидкі фільтри,
   мініатюри й лічильник у галереї, «Схожі оголошення». Підключає build_shop.py; розмітку сторінок не переписує,
   а доповнює під час відкриття, тому всі попередні кнопки й стани працюють як раніше. */
(function () {
  var q = new URLSearchParams(location.search), page = location.pathname.split('/').pop() || 'home.html';
  var wide = window.matchMedia('(min-width: 900px)');

  /* ---------- «Назад» (28.11.2026, план навігації docs/PLAN-ia.md): прийшли з іншої сторінки TRAD — повертаємо туди ж
     (каталог із фільтрами, обране, чат); відкрили з посилання — веде, куди вказує стрілка («батько»). Номер запису — history.state.tradIdx ---------- */
  try {
    var hs = history.state || {}, navLast = +(sessionStorage.getItem('trad:navIdx') || -1), navIdx;
    if (typeof hs.tradIdx === 'number') navIdx = hs.tradIdx;
    else {
      var fromUs = false;
      try { fromUs = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
      if (location.protocol === 'file:') fromUs = navLast >= 0 && !!document.referrer;
      navIdx = fromUs && navLast >= 0 ? navLast + 1 : 0;
      history.replaceState(Object.assign({}, hs, { tradIdx: navIdx }), '');
    }
    sessionStorage.setItem('trad:navIdx', String(navIdx));
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[aria-label="Назад"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((history.state && history.state.tradIdx) > 0) { e.preventDefault(); e.stopImmediatePropagation(); history.back(); }
    }, true);
  } catch (e) {}

  var CATS = [
    ['Жіночий одяг', 'women', 'cat-women.jpg', ['Куртки й пальта', 'Джинси', 'Худі та світшоти', 'Футболки', 'Сукні'], 'Жіноче'],
    ['Чоловічий одяг', 'men', 'cat-men.jpg', ['Куртки й пальта', 'Джинси', 'Худі та світшоти', 'Футболки'], 'Чоловіче'],
    ['Взуття', 'shoes', 'cat-shoes.jpg', ['Кросівки', 'Черевики', 'Туфлі'], 'Взуття'],
    ['Смартфони', 'phones', 'cat-phones.jpg', ['Apple', 'Samsung', 'Xiaomi', 'Google'], 'Смартфони'],
    /* розділи нижче — припущення для макета: показати, як вітрина живе, коли розділів більше; остаточний список дає замовник */
    ['Сумки й аксесуари', 'bags', 'cat-bags.jpg', ['Сумки', 'Рюкзаки', 'Ремені', 'Шарфи й шапки'], 'Сумки'],
    ['Дитячі речі', 'kids', 'cat-kids.jpg', ['Одяг', 'Взуття', 'Іграшки', 'Візочки'], 'Дитячі'],
    ['Електроніка', 'tech', 'cat-electronics.jpg', ['Ноутбуки', 'Навушники', 'Планшети', 'Фото й відео'], 'Електроніка'],
    ['Дім і сад', 'home', 'cat-home.jpg', ['Меблі', 'Посуд', 'Освітлення', 'Рослини'], 'Дім']
  ];
  var NAVCATS = CATS.slice(0, 5);   /* у текстовому рядку шапки (комп'ютер, усі сторінки, крім головної) — перші розділи, решта в «Усі категорії» */
  function icons() { if (window.lucide) lucide.createIcons(); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  /* комп'ютер (22.11.2026, огляд усіх екранів): пошук — у шапці, тому окрема сторінка пошуку веде в каталог;
     «Усі категорії», вибір розділу й розмова отримують шапку сайту замість вигляду телефона */
  if (wide.matches && page === 'search.html') { location.replace('catalog.html' + (q.get('q') ? '?q=' + encodeURIComponent(q.get('q')) : '')); return; }
  /* у «Чаті» на комп'ютері розмова відкрита віконцем справа (iframe) — там шапка не потрібна */
  if (wide.matches && (page === 'category.html' || page === 'dialog.html') && !$('header.top') && window.self === window.top) {
    document.body.classList.add('wide', 'deskhead');
    document.body.insertBefore(el('<header class="top"><div class="top-row"><a class="wordmark" href="home.html"><span class="hw"><span class="tagx">TRAD</span></span></a><nav class="desk" aria-label="Меню"><a class="icon-btn" href="favorites.html" aria-label="Обране"><i data-lucide="heart"></i></a><a class="icon-btn" href="chat.html" aria-label="Чат"><i data-lucide="message-circle"></i><span class="dot"></span></a><a class="icon-btn" href="notifications.html" aria-label="Сповіщення"><i data-lucide="bell"></i></a><a class="icon-btn" href="profile.html" aria-label="Профіль"><i data-lucide="user"></i></a><a class="btn primary cta" href="create-ai.html"><i data-lucide="plus"></i>Додати оголошення</a></nav></div><form class="search" role="search" action="catalog.html"><i data-lucide="search"></i><input type="search" name="q" placeholder="Що шукаєте?" aria-label="Пошук оголошень"><a class="where" href="city.html"><i data-lucide="map-pin"></i>Вся Україна</a></form></header>'), document.body.firstChild);
  }
  /* ---- Обкладинка «на чистому фоні» з AI-студії (23.11.2026). Стан — у sessionStorage лише для показу (?cover=jeans додає).
          Фото міняємо до того, як сторінку дооформлять: картки, рядки «Моїх оголошень», перший кадр оголошення ---- */
  var CLEAN = { jeans: 'jeans-1.jpg', bag: 'bag.jpg', hoodie: 'hoodie.jpg' };   /* оригінал обкладинки; варіанти — <річ>-clean|blur(-w).jpg */
  var CVTAG = { clean: 'Фон прибрано', blur: 'Фон розмито' };
  var covers = (function () {
    var c = {}; try { c = JSON.parse(sessionStorage.getItem('trad-covers') || '{}'); } catch (e) { c = {}; }
    if (Array.isArray(c)) { var o = {}; c.forEach(function (k) { o[k] = 'clean'; }); c = o; }
    var qc = (q.get('cover') || '').split('-');   /* ?cover=jeans або ?cover=jeans-blur */
    if (CLEAN[qc[0]]) c[qc[0]] = qc[1] === 'blur' ? 'blur' : 'clean';
    var save = function () { try { sessionStorage.setItem('trad-covers', JSON.stringify(c)); } catch (e) {} };
    save();
    return { get: function (k) { return c[k]; }, has: function (k) { return !!c[k]; }, list: function () { return Object.keys(c); },
      remove: function (k) { delete c[k]; save(); } };
  })();
  var isSrc = function (im, f) { var s0 = im.getAttribute('src') || ''; return s0.slice(-f.length - 1) === '/' + f; };
  covers.list().forEach(function (k) {
    var st = covers.get(k);
    $$('.card .frame img').forEach(function (im) { if (isSrc(im, CLEAN[k])) { im.src = 'assets/' + k + '-' + st + '-w.jpg'; im.dataset.nowide = '1'; } });
    $$('.mrow .th img').forEach(function (im) { if (isSrc(im, CLEAN[k])) im.src = 'assets/' + k + '-' + st + '.jpg'; });
  });
  if (page === 'product.html' && covers.has('jeans')) {
    var cg0 = $('#gallery .slide');
    if (cg0 && !$('.cv-chip')) {
      cg0.after(el('<div class="slide"><img src="assets/jeans-1.jpg" alt="Джинси, пояс спереду — фото продавця"></div>'));
      $('img', cg0).src = 'assets/jeans-' + covers.get('jeans') + '.jpg';
      cg0.appendChild(el('<span class="cv-chip">' + CVTAG[covers.get('jeans')] + '</span>'));
    }
  }
  var holders = [];
  function shut(except) { holders.forEach(function (h) { if (h !== except) { h.classList.remove('open'); var b = $('button', h); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  function holder(h, hover) {
    holders.push(h);
    var b = $('button', h);
    b.addEventListener('click', function (e) { e.stopPropagation(); shut(h); b.setAttribute('aria-expanded', String(h.classList.toggle('open'))); });
    if (hover) { h.addEventListener('mouseenter', function () { shut(h); h.classList.add('open'); }); h.addEventListener('mouseleave', function () { h.classList.remove('open'); }); }
  }
  document.addEventListener('click', function () { shut(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });

  /* ---------- шапка на комп'ютері: меню профілю або «Увійти» для гостя ---------- */
  var desk = $('header.top nav.desk');
  if (desk) {
    /* комп'ютер: поруч зі знаком — головні шляхи сайту */
    var wm = $('header.top .wordmark');
    if (wm && !$('.topnav')) wm.after(el('<nav class="topnav" aria-label="Головне меню"><a href="how.html"' + (page === 'how.html' ? ' aria-current="page"' : '') + '>Про TRAD</a></nav>'));
    var prof = $('[aria-label="Профіль"]', desk);
    if (q.get('guest') === '1') {
      $$('.icon-btn', desk).forEach(function (b) { b.remove(); });
      desk.insertBefore(el('<a class="loginbtn" href="login.html?next=' + page + '">Увійти</a>'), desk.firstChild);
    } else if (prof) {
      var me = el('<div class="pmenu" id="me"><button class="mebtn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Меню профілю"><img src="assets/avatar.jpg" alt="">Олена<i data-lucide="chevron-down"></i></button>'
        + '<div class="drop" role="menu"><a class="who" href="profile.html"><img src="assets/avatar.jpg" alt=""><span><b>Олена</b><small>+380 67 123 45 67 · Одеса</small></span></a>'
        + '<a href="my.html"><i data-lucide="layout-list"></i>Мої оголошення<small>3 активні</small></a>'
        + '<a href="ai-studio.html"><i data-lucide="sparkles"></i>AI-студія</a>'
        + '<a href="favorites.html"><i data-lucide="heart"></i>Обране<small>4</small></a>'
        + '<a href="chat.html"><i data-lucide="message-circle"></i>Чат<small>2 нових</small></a><hr>'
        + '<a href="profile.html"><i data-lucide="settings"></i>Профіль і налаштування</a>'
        + '<a href="help.html"><i data-lucide="circle-help"></i>Допомога</a><hr>'
        + '<a href="login.html"><i data-lucide="log-out"></i>Вийти</a></div></div>');
      prof.replaceWith(me); holder(me);
    }
  }

  /* ---------- рядок розділів під шапкою (вітрина, комп'ютер) ---------- */
  var SHOP = ['home.html', 'catalog.html', 'product.html', 'seller.html', 'favorites.html', 'search.html'];
  var top = $('header.top');
  if (top && SHOP.indexOf(page) >= 0) {
    /* «Усі категорії» — повний список розділів із підкатегоріями; у рядку далі лише головні розділи (до восьми) */
    var nav = el('<nav class="catnav" aria-label="Розділи"><div class="ca"><button class="cb allc" type="button" aria-haspopup="true" aria-expanded="false"><i data-lucide="layout-grid"></i>Усі категорії</button><div class="drop mega" role="menu">'
      + CATS.map(function (c) {
        return '<div class="mcol"><a class="all" href="catalog.html?cat=' + c[1] + '">' + c[0] + '</a>'
          + c[3].map(function (s) { return '<a href="catalog.html?cat=' + c[1] + '&sub=' + encodeURIComponent(s) + '">' + s + '</a>'; }).join('') + '</div>';
      }).join('') + '</div></div>' + NAVCATS.map(function (c) {
      return '<div class="ci"><button class="cb" type="button" aria-haspopup="true" aria-expanded="false">' + c[0] + '<i data-lucide="chevron-down"></i></button><div class="drop" role="menu"><a class="all" href="catalog.html?cat=' + c[1] + '">Усе в розділі</a>'
        + c[3].map(function (s) { return '<a href="catalog.html?cat=' + c[1] + '&sub=' + encodeURIComponent(s) + '">' + s + '</a>'; }).join('') + '</div></div>';
    }).join('') + '</nav>');
    top.after(nav);
    $$('.ci, .ca', nav).forEach(function (h) { holder(h, true); });
  }

  /* ---------- телефон: темний верх зі знаком, пошуком і дзвіночком — як на головній — у каталозі й на сторінці оголошення ---------- */
  if (top && (page === 'catalog.html' || page === 'product.html' || page === '404.html')) {
    document.body.classList.add('dk');
    if (page === 'catalog.html') document.body.classList.add('dkfix');
    var dkw = $('.top-row .wordmark', top);
    if (dkw && !$('.top-row > .icon-btn', top)) dkw.after(el('<a class="icon-btn" href="notifications.html" aria-label="Сповіщення"><i data-lucide="bell"></i><span class="dot"></span></a>'));
  }

  if (page === 'product.html' && q.get('sold') === '1') document.body.classList.add('is-sold');
  if (page === 'favorites.html' && q.get('empty') === '1') { var fnum = $('.tline [data-tab="items"] .num'); if (fnum) fnum.textContent = '0'; }
  if (page === 'chat.html' && q.get('empty') === '1') document.body.classList.add('nochats');

  /* ---------- «Усі категорії» на телефоні: той самий список, що й під час створення, але веде в каталог ---------- */
  if (page === 'category.html' && q.get('browse') === '1') {
    var cttl = $('#ttl'), croot = $('#root'), cback = $('#back');
    var ctitle = function () { if (croot && !croot.hidden && cttl) cttl.textContent = 'Усі категорії'; };
    if (cback) cback.setAttribute('href', 'home.html');
    $$('[data-level]').forEach(function (sec) {
      var c = CATS[+sec.dataset.level]; if (!c) return;
      $$('a.lrow', sec).forEach(function (a) {
        var t = a.textContent.trim();
        if (c[3].indexOf(t) < 0) { a.remove(); return; }
        a.setAttribute('href', 'catalog.html?cat=' + c[1] + '&sub=' + encodeURIComponent(t));
      });
      sec.insertBefore(el('<a class="lrow allrow" href="catalog.html?cat=' + c[1] + '"><span class="t">Усе в розділі</span></a>'), sec.firstChild);
    });
    /* у списку розділів — та сама картинка, що й на головній */
    $$('#root .lrow').forEach(function (r) { var c = CATS[+r.dataset.open]; if (c && !$('.ph', r)) r.insertBefore(el('<span class="ph"><img src="assets/' + c[2].replace('cat-', 'obj-') + '" alt=""></span>'), r.firstChild); });
    /* розділи, яких немає в розмітці сторінки, ведуть одразу в каталог: підкатегорії там рядком угорі */
    CATS.slice($$('#root .lrow').length).forEach(function (c) {
      croot.appendChild(el('<a class="lrow" href="catalog.html?cat=' + c[1] + '"><span class="ph"><img src="assets/' + c[2].replace('cat-', 'obj-') + '" alt=""></span><span class="t">' + c[0] + '</span><i data-lucide="chevron-right"></i></a>'));
    });
    var CNT = { women: 128, men: 6 };
    $$('#root .lrow').forEach(function (r, i) { var c = CATS[i], t = $('.t', r); if (!c || !t || $('small', t)) return; var k = CNT[c[1]] || 4; t.appendChild(el('<small>' + k + (k < 5 ? ' оголошення' : ' оголошень') + '</small>')); });
    document.addEventListener('click', function () { setTimeout(ctitle, 0); });
    ctitle();
    /* сюди приходять із пункту «Категорії» нижнього меню — меню лишається на місці */
    if (!$('nav.tabs') && !wide.matches) {
      document.body.appendChild(el('<nav class="tabs" aria-label="Головне меню"><a class="tab" href="home.html"><i data-lucide="house"></i>Головна</a><a class="tab" href="favorites.html"><i data-lucide="heart"></i>Обране</a>'
        + '<a class="tab create" href="create-ai.html"><span class="plus"><i data-lucide="tag"></i></span>Створити</a><a class="tab" href="chat.html"><i data-lucide="message-circle"></i><span class="count num">2</span>Чат</a>'
        + '<a class="tab" href="profile.html"><i data-lucide="user"></i>Профіль</a></nav>'));
      document.body.classList.add('browse');
    }
  }

  /* ---------- вхід: шлях назад до оголошень; кабінет: швидке редагування ---------- */
  if (page === 'login.html') {
    var toshop = el('<a class="toshop" href="home.html">Дивитися без входу<i data-lucide="x"></i></a>'), send1 = $('.step[data-step="1"] #send');
    if (!wide.matches && send1) { toshop.classList.add('inform'); send1.after(toshop); } else document.body.appendChild(toshop);
    /* телефон: знак-бирка прив'язана шнурком до кута картки з формою (на комп'ютері знак лишається ліворуч угорі сторінки) */
    var lgn = $('main.login'), wm0 = $('.authbrand .wordmark');
    if (lgn && wm0) {
      var ctag = el('<div class="cardtag"></div>');
      ctag.appendChild(wm0.cloneNode(true));
      ctag.appendChild(el('<img class="cord" src="assets/tag-cord.png" alt="">'));
      lgn.insertBefore(ctag, lgn.firstChild);
    }
    var ph1 = $('.step[data-step="1"] .phone');
    if (ph1) ph1.before(el('<span class="flabel">Номер телефону</span>'));
  }
  /* мої оголошення: у рядку одне меню «⋮»; «Редагувати» в ньому веде до форми */
  if (page === 'my.html') { var actEdit = $$('#acts .lrow').filter(function (x) { return /Редагувати/.test(x.textContent); })[0]; if (actEdit) actEdit.addEventListener('click', function () { location.href = 'create.html?step=2'; }); }

  /* ---------- пошук: явна дія «Шукати …» і область пошуку в підказках ---------- */
  if (page === 'search.html') {
    var sq = $('#q'), sugg = $('#sugg');
    if (sq && sugg) {
      var goRow = el('<a class="lrow go" href="catalog.html"><i data-lucide="search"></i><span class="t">Шукати «<b></b>»<small>У всіх категоріях</small></span><i data-lucide="arrow-right"></i></a>');
      sugg.insertBefore(goRow, sugg.firstChild);
      var setGo = function () { var v = sq.value.trim(); $('b', goRow).textContent = v; goRow.setAttribute('href', 'catalog.html?q=' + encodeURIComponent(v)); goRow.hidden = !v; };
      sq.addEventListener('input', setGo); setGo();
    }
  }

  /* ---------- список розмов: про що розмова видно з фото товару ---------- */
  if (page === 'chat.html') {
    var PH = [['Джинси', 'jeans-1.jpg'], ['Сумка', 'bag.jpg'], ['iPhone', 'phone.jpg'], ['Туфлі', 'shoes.jpg'], ['Худі', 'hoodie.jpg']];
    $$('.crow').forEach(function (r) {
      var it = $('.item', r), av = $('.ava', r); if (!it || !av || av.classList.contains('withitem')) return;
      it.textContent = it.textContent.replace(/^Ваше оголошення:\s*/, 'Продаю · ');
      var hit = PH.filter(function (x) { return it.textContent.indexOf(x[0]) >= 0; })[0]; if (!hit) return;
      var mini = el('<span class="mini-ava"></span>'); while (av.firstChild) mini.appendChild(av.firstChild);
      av.appendChild(el('<img class="it" src="assets/' + hit[1] + '" alt="">')); av.appendChild(mini); av.classList.add('withitem');
    });
  }

  /* ---------- розмова: месенджери продавця поруч із полем ---------- */
  if (page === 'dialog.html' && +q.get('offer') > 0) {
    var lastMsg = $$('.msg').pop();
    if (lastMsg) lastMsg.after(el('<div class="msg out">Пропоную ' + String(+q.get('offer')).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0грн. Що скажете?<span class="mt num">щойно</span></div>'));
  }
  if (page === 'dialog.html') {
    var cbox = $('.cbox');
    if (cbox) {
      var via = el('<div class="viaapp"><span>Продавець також відповідає в</span><a class="tg" href="#" data-app="Telegram" aria-label="Написати в Telegram"><img src="assets/icons/telegram-white.svg" alt=""></a><a class="vb" href="#" data-app="Viber" aria-label="Написати у Viber"><img src="assets/icons/viber-white.svg" alt=""></a></div>');
      cbox.insertBefore(via, cbox.firstChild);
      via.addEventListener('click', function (e) {
        var a = e.target.closest('a'); if (!a) return; e.preventDefault();
        var t = $('#toast'); if (!t) { t = el('<div class="toast" id="toast" role="status"></div>'); document.body.appendChild(t); }
        t.textContent = 'Відкриваємо ' + a.dataset.app; t.classList.add('on'); setTimeout(function () { t.classList.remove('on'); }, 2200);
      });
    }
  }

  /* ---------- продавець: підтверджений телефон і вихід до всіх оголошень; обране: лише доступні ---------- */
  if (page === 'seller.html') {
    var pn = $('.phead .sub'); if (pn) pn.after(el('<span class="vbadge"><i data-lucide="shield-check"></i>Телефон підтверджено</span>'));
    var sg = $('main .grid'); if (sg) { sg.classList.add('hasmore'); sg.after(el('<div class="morebox"><a class="morelink" href="home.html">Усі оголошення TRAD<i data-lucide="chevron-right"></i></a></div>')); }
  }
  if (page === 'favorites.html') {
    var fg = $('main .grid'), ftools = $('#tools');
    if (ftools) ftools.hidden = true;          /* число оголошень уже є у вкладці «Оголошення 4» */
    if (fg && $$('.card', fg).length) {
      var ff = el('<div class="favflt" aria-label="Показати"><button class="qchip" type="button" aria-pressed="true">Усі</button><button class="qchip" type="button" aria-pressed="false">Доступні</button></div>');
      fg.before(ff);
      ff.addEventListener('click', function (e) {
        var b = e.target.closest('.qchip'); if (!b) return;
        var only = b.textContent === 'Доступні';
        $$('.qchip', ff).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('.card', fg).forEach(function (c) { var st = $('.state', c); c.hidden = only && !!st && /Продано|Неактивне/.test(st.textContent); });
      });
    }
  }
  if (page === 'my.html') { var qc = $('#qcard'); if (qc && !$('.qx', qc)) { qc.appendChild(el('<button class="qx" type="button" aria-label="Закрити"><i data-lucide="x"></i></button>')); $('.qx', qc).addEventListener('click', function () { qc.hidden = true; }); } }

  /* ---------- сповіщення: вхід у налаштування ---------- */
  if (page === 'notifications.html') $$('.nrow').forEach(function (r) { var tx = $('.tx', r); if (tx && /знято з публікації/.test(r.textContent) && !$('.mini', r)) tx.after(el('<a class="mini" href="create.html?step=2">Виправити оголошення</a>')); });
  if (page === 'notifications.html') $$('.nrow .tt').forEach(function (t) { if (/відповіла$/.test(t.textContent.trim())) t.textContent = t.textContent.trim() + ' щодо «Джинси Levi’s 501»'; });
  if (page === 'notifications.html') { var nbar = $('.bar'), ra = $('#readall'); if (nbar && ra) ra.before(el('<a class="act" href="notify.html" aria-label="Налаштування сповіщень"><i data-lucide="settings"></i></a>')); }

  /* ---------- головна ---------- */
  if (page === 'home.html') {
    document.body.classList.add('home');
    var chips = $('nav.chips'); if (chips) chips.remove();
    var main = $('main'), head = $('.head', main), grid = $('.grid', main);
    /* розділи — картинки з підписом (як у OLX і Kleinanzeigen); перша плитка — «Усі категорії», вона завжди на виду.
       Телефон: один ряд, що гортається вбік, коли розділів стане більше п'яти; плитка веде на екран з усіма розділами.
       Комп'ютер: той самий ряд замість текстового рядка розділів у шапці; «Усі категорії» розкриває повний список. */
    /* розділи на головній: заголовок «Розділи» і картинки з підписами; натиск одразу відкриває оголошення розділу
       (панелі з підрозділами немає: при 3–5 підрозділах це зайвий крок, підрозділи видно рядком у самому розділі).
       Телефон: сітка 4 x 2 — перші вісім розділів, «Усі категорії» посиланням біля заголовка. Комп'ютер: вісім рівних колонок. */
    /* телефон: на головній перші вісім розділів, решта — за «Усі категорії»; комп'ютер: усі розділи, по вісім у ряд */
    var TSHORT = { women: 'Жінкам', men: 'Чоловікам' };   /* телефон: підпис плитки в один рядок */
    var catsNav = el('<nav class="cats" aria-label="Розділи">' + (wide.matches ? CATS : CATS.slice(0, 8)).map(function (c) {
      return '<a href="catalog.html?cat=' + c[1] + '"><span class="ph"><img src="assets/' + c[2].replace('cat-', 'obj-') + '" alt=""></span><span class="lb">' + ((!wide.matches && TSHORT[c[1]]) || (c[1] === 'bags' ? c[4] : c[0])) + '</span></a>';
    }).join('') + '</nav>');
    main.insertBefore(catsNav, head);
    /* обкладинка головної: що робить TRAD для продавця — фото, а решту заповнює AI */
    main.insertBefore(el('<section class="hero" aria-label="Про TRAD"><div class="hin"><h1>Сфотографуйте. <b>AI</b> зробить решту.</h1>'
      + '<p>Додайте фото — AI заповнить оголошення і збере з них відео.</p>'
      + '<a class="btn primary" href="create-ai.html">Продати з AI<i data-lucide="arrow-right"></i></a>'
      + '<div class="hart" aria-hidden="true"><img src="assets/hero-ai.webp" alt="">'
      + '<ul class="hvis"><li><i data-lucide="sparkles"></i>Розпізнає товар</li><li><i data-lucide="file-text"></i>Заповнить опис</li><li><i data-lucide="tag"></i>Підкаже ціну</li><li><i data-lucide="clapperboard"></i>Збере відео з фото</li></ul></div><span class="hhand" aria-hidden="true"><img src="assets/hero-hand.webp" alt=""></span></div></section>'), main.firstChild);
    catsNav.before(el('<div class="catshead"><h2>Розділи</h2><a class="allcat" href="category.html?browse=1">Дивитися всі<i data-lucide="arrow-right"></i></a></div>'));
    var pill = $('.pill', head), box = el('<div class="headr"><select class="sortsel" id="hsort" aria-label="Сортування"><option value="new">Спочатку нові</option><option value="cheap">Спочатку дешевші</option><option value="dear">Спочатку дорожчі</option></select></div>');
    head.classList.add('wraps'); head.appendChild(box); box.appendChild(pill);
    /* телефон: регіон і фільтри — у рядку заголовка; сортування на головній немає, воно у фільтрах каталогу */
    head.appendChild(el('<div class="hr"><a class="rg" href="city.html"><i data-lucide="map-pin"></i><span>Вся Україна</span><i data-lucide="chevron-down"></i></a><a class="fb" href="catalog.html?filters=1" aria-label="Фільтри і сортування"><i data-lucide="sliders-horizontal"></i></a></div>'));
    var order0 = $$('.card', grid);
    function cost(c) { return +($('.price', c).textContent.replace(/\D/g, '')) || 0; }
    $('#hsort').addEventListener('change', function () {
      var v = this.value, list = $$('.card', grid);
      if (v === 'new') list.sort(function (a, b) { return (order0.indexOf(a) < 0 ? 99 : order0.indexOf(a)) - (order0.indexOf(b) < 0 ? 99 : order0.indexOf(b)); });
      else list.sort(function (a, b) { return v === 'cheap' ? cost(a) - cost(b) : cost(b) - cost(a); });
      list.forEach(function (c) { grid.appendChild(c); });
    });
    grid.classList.add('hasmore');
    var more = el('<div class="morebox"><button class="btn ghost" type="button" id="more">Показати ще</button><p class="endnote" hidden>Ви переглянули всі нові оголошення</p></div>'), shown = 0;
    grid.after(more);
    $('#more').addEventListener('click', function () {
      order0.slice(shown * 5, shown * 5 + 5).forEach(function (c) { var n = c.cloneNode(true); grid.appendChild(n); });
      shown++;
      if (shown >= 2) { this.hidden = true; $('.endnote', more).hidden = false; }
    });
    grid.addEventListener('click', function (e) {
      var f = e.target.closest('.fav'); if (!f || order0.indexOf(f.closest('.card')) >= 0) return;
      e.preventDefault(); f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true'));
    });
  }

  /* ---------- каталог: шлях і швидкі фільтри ---------- */
  if (page === 'catalog.html') {
    var h1 = $('h1.cat'), tools = $('.tools');
    /* приклади оголошень для розділів: у «Жіночому одязі» лишається стрічка зі сторінки, в інших розділах — свої товари */
    var CITEMS = {
      men: [['hoodie.jpg', '650', 'Худі сіре', 'Вживане · L', 'Київ · вчора'], ['tshirt.jpg', '250', 'Футболка з принтом', 'Нове · M', 'Одеса · 11 листопада'], ['jeans-black.jpg', '1 100', 'Джинси чорні слім', 'Вживане · W32 L34', 'Львів · сьогодні'], ['puffer-green.jpg', '1 700', 'Пуховик зелений', 'Вживане · L', 'Харків · вчора'], ['jeans-grey.jpg', '600', 'Джинси сірі прямі', 'Вживане · W31 L32', 'Дніпро · вчора'], ['boots.jpg', '2 200', 'Черевики зимові', 'Вживане · 43', 'Вінниця · вчора']],
      shoes: [['it-sneakers.jpg', '900', 'Кросівки білі шкіряні', 'Вживане · 39', 'Київ · сьогодні'], ['shoes.jpg', '1 350', 'Туфлі шкіряні', 'Вживане · 42', 'Дніпро · вчора'], ['boots.jpg', '2 200', 'Черевики зимові', 'Вживане · 41', 'Вінниця · вчора'], ['it-heels.jpg', '1 100', 'Ботильйони замшеві', 'Вживане · 38', 'Львів · вчора']],
      phones: [['phone.jpg', '9 800', 'iPhone 11, чорний', 'Вживане · 64 ГБ', 'Львів · сьогодні'], ['it-phone-3.jpg', '6 500', 'Samsung Galaxy A34, синій', 'Вживане · 128 ГБ', 'Київ · сьогодні'], ['it-phone-4.jpg', '7 200', 'iPhone XR, чорний', 'Вживане · 64 ГБ', 'Одеса · вчора'], ['it-phone-2.jpg', '3 200', 'iPhone SE, білий, з чохлом', 'Вживане · 64 ГБ', 'Харків · вчора']],
      bags: [['it-backpack.jpg', '700', 'Рюкзак міський сірий', 'Вживане', 'Львів · сьогодні'], ['it-crossbody.jpg', '850', 'Сумка через плече, чорна', 'Вживане', 'Одеса · сьогодні'], ['it-belt.jpg', '300', 'Ремінь шкіряний', 'Вживане · 105 см', 'Дніпро · вчора'], ['it-scarf.jpg', '250', 'Шарф вовняний', 'Нове', 'Харків · 11 листопада']],
      kids: [['it-kids-jacket.jpg', '450', 'Дощовик дитячий жовтий', 'Вживане · 104 см', 'Київ · сьогодні'], ['it-kids-shoes.jpg', '350', 'Кросівки дитячі', 'Вживане · 24', 'Львів · сьогодні'], ['it-kids-toy.jpg', '400', 'Потяг дерев’яний', 'Вживане', 'Одеса · вчора'], ['it-stroller.jpg', '3 200', 'Візочок прогулянковий', 'Вживане', 'Харків · вчора']],
      tech: [['it-laptop.jpg', '14 500', 'Ноутбук 14″, сірий', 'Вживане · 256 ГБ', 'Київ · сьогодні'], ['it-headphones.jpg', '1 800', 'Навушники накладні з чохлом', 'Вживане', 'Львів · сьогодні'], ['it-tablet.jpg', '5 400', 'Планшет 10″ з чохлом', 'Вживане · 64 ГБ', 'Дніпро · вчора'], ['it-camera.jpg', '3 900', 'Фотоапарат компактний', 'Вживане', 'Одеса · вчора']],
      home: [['it-lamp.jpg', '450', 'Лампа настільна біла', 'Вживане', 'Київ · сьогодні'], ['it-plates.jpg', '600', 'Набір тарілок, 8 предметів', 'Вживане', 'Харків · сьогодні'], ['it-chair.jpg', '900', 'Стілець дерев’яний', 'Вживане', 'Львів · вчора'], ['it-plant.jpg', '0', 'Вазон у горщику', 'Вживане', 'Вінниця · вчора']]
    };
    var citems = !q.get('q') && q.get('empty') !== '1' && CITEMS[q.get('cat')], cg0 = $('#grid');
    if (citems && cg0) {
      cg0.innerHTML = citems.map(function (x) {
        return '<a class="card" href="product.html"><div class="frame"><img src="assets/' + x[0] + '" alt=""><button class="fav" type="button" aria-pressed="false" aria-label="Додати в обране"><i data-lucide="heart"></i></button>'
          + '<div class="cap"><div class="price num">' + (x[1] === '0' ? 'Безкоштовно' : x[1].replace(/ /g, '&nbsp;') + '&nbsp;грн') + '</div><div class="title">' + x[2] + '</div><div class="attrs">' + x[3] + '</div></div></div><div class="meta">' + x[4] + '</div></a>';
      }).join('');
      cg0.addEventListener('click', function (e) { var f = e.target.closest('.fav'); if (!f) return; e.preventDefault(); f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true')); });
      var cn0 = $('#n'); if (cn0) cn0.textContent = citems.length + (citems.length < 5 ? ' оголошення' : ' оголошень');
    }
    var sq = (q.get('q') || '').trim();
    if (sq && h1) {                                 /* пошук: запит видно в полі й у заголовку */
      h1.textContent = 'Пошук: «' + sq + '»';
      $$('header.top .search input').forEach(function (i) { i.value = sq; });
    }
    if (h1) h1.before(el('<nav class="crumbs" aria-label="Шлях"><a href="home.html">Головна</a><i data-lucide="chevron-right"></i><span>' + (sq ? 'Пошук' : h1.textContent) + '</span></nav>'));
    var sheet = $('#sheet'), side = $('aside.side'), apply = $('#apply');
    if (tools && sheet && apply) {
      var quick = el('<div class="qflt" aria-label="Швидкі фільтри">'
        + '<button class="qchip" type="button" data-q="size">Розмір<i data-lucide="chevron-down"></i></button><button class="qchip" type="button" data-q="1" aria-pressed="false">Нове</button><button class="qchip" type="button" data-q="2" aria-pressed="false">Вживане</button>'
        + '<button class="qchip" type="button" data-q="price">Ціна<i data-lucide="chevron-down"></i></button></div>');
      tools.after(quick);
      if (!wide.matches) {
        var tn = $('.n', tools), tsort = $('.sortsel', tools), tfol = $('#follow', tools), topen = $('#openf');
        if (tsort) quick.insertBefore(tsort, quick.firstChild);
        if (topen) quick.insertBefore(topen, quick.firstChild);
        var cline = el('<div class="cline"></div>');
        if (tn) cline.appendChild(tn);
        if (tfol) { tfol.classList.remove('icon-btn'); tfol.classList.add('flw'); tfol.appendChild(el('<span class="off">Стежити за пошуком</span>')); tfol.appendChild(el('<span class="on">Стежите за пошуком</span>')); cline.appendChild(tfol); }
        quick.after(cline); tools.hidden = true;
      }
      var panel = function () { return wide.matches && side ? side : sheet; };
      var sync = function () {
        var p = panel(), cond = $$('.opts[data-single] .opt', p), sw = $('.sw', p);
        $$('.qchip', quick).forEach(function (b) {
          var k = b.dataset.q;
          if (k === 'size') { var ss = $$('.opts:not([data-single]) .opt[aria-pressed="true"]', p).map(function (x) { return x.textContent; }); b.firstChild.textContent = ss.length ? 'Розмір ' + ss.join(', ') : 'Розмір'; b.classList.toggle('set', !!ss.length); }
          else if (k !== 'price') b.setAttribute('aria-pressed', String(!!cond[+k] && cond[+k].getAttribute('aria-pressed') === 'true'));
        });
      };
      quick.addEventListener('click', function (e) {
        var b = e.target.closest('.qchip'); if (!b) return;
        var k = b.dataset.q, p = panel(), cond = $$('.opts[data-single] .opt', p);
        if (k === 'price' || k === 'size') { e.stopPropagation(); if (!(wide.matches && document.body.classList.contains('fopen'))) $('#openf').click(); var inp = $('[aria-label="Ціна до"]', p); if (inp && k === 'price') setTimeout(function () { inp.focus(); }, 350); return; }
        (cond[+k].getAttribute('aria-pressed') === 'true' ? cond[0] : cond[+k]).click();
        if (p === sheet) apply.click();
      });
      document.addEventListener('click', function () { setTimeout(sync, 60); });
      var cgrid = $('#grid'), cards0 = $$('.card', cgrid), cmore = el('<div class="morebox"><p class="endnote" id="shown"></p><button class="btn ghost" type="button" id="more">Показати ще</button></div>'), extra = 0;
      var shownText = function () { var t = parseInt($('#n').textContent, 10) || 0, s = Math.min(t, $$('.card', cgrid).length); $('#shown').textContent = 'Показано ' + s + ' зі ' + t; $('#more').hidden = s >= t || extra >= 2; };
      cgrid.classList.add('hasmore'); cgrid.after(cmore);
      $('#more').addEventListener('click', function (e) { e.stopPropagation(); cards0.forEach(function (c) { cgrid.appendChild(c.cloneNode(true)); }); extra++; shownText(); });
      document.addEventListener('click', function () { setTimeout(shownText, 90); }); setTimeout(shownText, 120);
      var hometab = $('nav.tabs .tab'); if (hometab) hometab.setAttribute('aria-current', 'page');
      setTimeout(sync, 80);
    }
  }

  /* ---------- картка товару ---------- */
  if (page === 'product.html') {
    var pmain = $('.pwrap main'), info = $('.info', pmain), media = $('section.media'), gallery = $('#gallery');
    if (pmain && info) pmain.insertBefore(el('<nav class="crumbs" aria-label="Шлях"><a href="catalog.html?cat=women">Жіночий одяг</a><i data-lucide="chevron-right"></i><a href="catalog.html?cat=women&sub=' + encodeURIComponent('Джинси') + '">Джинси</a></nav>'), pmain.firstChild);
    var specs = $$('.specs dd'), sblock = specs.length ? specs[0].closest('.block') : null, facts = $('.facts', info);
    if (specs.length && specs.length <= 4 && facts) {
      facts.before(el('<div class="pchips" aria-label="Характеристики">' + specs.map(function (d) { return '<span>' + d.textContent + '</span>'; }).join('') + '</div>'));
      if (!wide.matches) sblock.classList.add('folded');
    }
    /* комп'ютер, за рисунком: шлях над усією сторінкою, місто й дата — плашками під фото, характеристики — списком зі значками */
    if (wide.matches) {
      var pw = $('.pwrap'), cr = $('.crumbs', pmain);
      if (pw && cr) { cr.insertBefore(el('<i data-lucide="chevron-right"></i>'), cr.firstChild); cr.insertBefore(el('<a href="home.html">Головна</a>'), cr.firstChild); pw.insertBefore(cr, pw.firstChild); }
      if (facts && media) setTimeout(function () { media.appendChild(facts); }, 0);
      /* кнопки зв'язку: головна «Написати в чат», поруч спокійна «Запропонувати ціну», месенджери — малими значками нижче */
      setTimeout(function () {
        var ct = $$('aside.contact').filter(function (a) { return a.id !== 'ownbar'; })[0], ob = $('.offerbtn');
        if (ct && ob) ct.appendChild(ob);
        var sl = $('.safeline'); if (sl && media) { sl.classList.add('safebar'); media.appendChild(sl); }
        var ml = $('.pbelow .morelink.under'); if (ml) ml.firstChild.textContent = 'Дивитися всі';
      }, 0);   /* після того, як фото загорнуто в .stage */
      var SI = { 'Стан': 'sparkles', 'Бренд': 'tag', 'Розмір': 'ruler', 'Колір': 'palette' };
      $$('.specs dt').forEach(function (t) { t.insertBefore(el('<i data-lucide="' + (SI[t.textContent.trim()] || 'circle') + '"></i>'), t.firstChild); });
      $$('.pchips span', info).forEach(function (x, i) { if (i !== 0 && i !== 2) x.hidden = true; });
    }
    var sname = $('.seller .name');
    if (sname) sname.after(el('<span class="vbadge"><i data-lucide="shield-check"></i>Телефон підтверджено</span>'));
    var ssub = $('.seller .sub'); if (ssub && ssub.textContent.indexOf('з жовтня ·') >= 0) ssub.textContent = ssub.textContent.replace('з жовтня ·', 'з жовтня 2026 ·');
    if (media && gallery) {
      var slides = $$('.slide', gallery), stage = el('<div class="stage"></div>');
      while (media.firstChild) stage.appendChild(media.firstChild);
      media.appendChild(stage); media.classList.add('hasthumbs');
      var count = el('<span class="gcount num">1 / ' + slides.length + '</span>'); stage.appendChild(count);
      stage.appendChild(el('<button class="garrow prev" type="button" aria-label="Попереднє фото"><i data-lucide="chevron-left"></i></button>'));
      stage.appendChild(el('<button class="garrow next" type="button" aria-label="Наступне фото"><i data-lucide="chevron-right"></i></button>'));
      var thumbs = el('<div class="thumbs" aria-label="Фото й відео">' + slides.map(function (s, i) {
        return '<button type="button" aria-label="' + (i ? 'Фото ' + i : 'Відео') + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + $('img', s).getAttribute('src') + '" alt="">' + (i ? '' : '<i data-lucide="play"></i>') + '</button>';
      }).join('') + '</div>');
      media.appendChild(thumbs);
      var cur = 0, go = function (i) { gallery.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, i)) * gallery.clientWidth, behavior: 'smooth' }); };
      $$('button', thumbs).forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
      $('.prev', stage).addEventListener('click', function () { go(cur - 1); });
      $('.next', stage).addEventListener('click', function () { go(cur + 1); });
      gallery.addEventListener('scroll', function () {
        cur = Math.round(gallery.scrollLeft / gallery.clientWidth);
        count.textContent = (cur + 1) + ' / ' + slides.length;
        $$('button', thumbs).forEach(function (b, i) { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      }, { passive: true });
    }
    if (gallery) {
      /* перегляд на весь екран: фото гортаються пальцем, лічильник, «×», Esc; на компʼютері — стрілки (на сайті сюди ж і ролик) */
      var pslides = $$('.slide', gallery).filter(function (sl) { return !$('.play', sl) && $('img', sl); });   /* перший кадр — відео, його вмикає своя кнопка */
      var pz = el('<div class="pzoom" hidden tabindex="-1" role="dialog" aria-modal="true" aria-label="Фото на весь екран"><div class="pz-track">'
        + pslides.map(function (sl) { return '<div class="pz-slide"><img src="' + $('img', sl).getAttribute('src') + '" alt=""></div>'; }).join('') + '</div>'
        + '<button class="round pz-x" type="button" aria-label="Закрити"><i data-lucide="x"></i></button><span class="gcount num pz-n"></span>'
        + '<button class="garrow prev" type="button" aria-label="Попереднє"><i data-lucide="chevron-left"></i></button>'
        + '<button class="garrow next" type="button" aria-label="Наступне"><i data-lucide="chevron-right"></i></button></div>');
      document.body.appendChild(pz);
      var ptrack = $('.pz-track', pz), pcur = 0;
      var pzset = function () { pcur = Math.round(ptrack.scrollLeft / Math.max(1, ptrack.clientWidth)); $('.pz-n', pz).textContent = (pcur + 1) + ' / ' + pslides.length; $('.prev', pz).disabled = pcur === 0; $('.next', pz).disabled = pcur === pslides.length - 1; };
      var pzgo = function (k) { ptrack.scrollTo({ left: Math.max(0, Math.min(pslides.length - 1, k)) * ptrack.clientWidth, behavior: 'smooth' }); };
      var pzoff = function () { pz.hidden = true; document.body.style.overflow = ''; };
      ptrack.addEventListener('scroll', pzset, { passive: true });
      $$('.pz-slide', pz).forEach(function (x) { x.addEventListener('click', pzoff); });
      $('.pz-x', pz).addEventListener('click', pzoff);
      $('.prev', pz).addEventListener('click', function () { pzgo(pcur - 1); });
      $('.next', pz).addEventListener('click', function () { pzgo(pcur + 1); });
      document.addEventListener('keydown', function (e) { if (pz.hidden) return; if (e.key === 'Escape') pzoff(); else if (e.key === 'ArrowRight') pzgo(pcur + 1); else if (e.key === 'ArrowLeft') pzgo(pcur - 1); });
      pslides.forEach(function (sl, k) {
        sl.classList.add('zoomable');
        sl.addEventListener('click', function () { pz.hidden = false; document.body.style.overflow = 'hidden'; ptrack.scrollLeft = k * ptrack.clientWidth; pzset(); pz.focus({ preventScroll: true }); });
      });
    }
    var ptitle = info ? $('h1', info) : null, pprice = info ? $('.price', info) : null;
    if (ptitle && pprice && q.get('own') !== '1') {
      var obase = +(pprice.textContent.replace(/\D/g, '')) || 0, ostep = obase >= 2000 ? 100 : 50;
      var osug = [0.95, 0.9, 0.85].map(function (k) { return Math.round(obase * k / ostep) * ostep; }).filter(function (v, i, arr) { return v > 0 && v < obase && arr.indexOf(v) === i; });
      var ofmt = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0грн'; };
      var ob = el('<button class="offerbtn" type="button"><i data-lucide="hand-coins"></i><span>Запропонувати ціну</span></button>');
      ptitle.after(ob);
      var osh = el('<div class="osh" hidden><div class="oscrim"></div><section class="obox" role="dialog" aria-modal="true" aria-label="Запропонувати ціну">'
        + '<div class="sheet-head"><h2>Ваша ціна</h2><button class="x" type="button" aria-label="Закрити"><i data-lucide="x"></i></button></div>'
        + '<label class="ofield"><input class="num" id="oprice" inputmode="numeric" autocomplete="off" aria-label="Ваша ціна, грн"><span>грн</span></label>'
        + '<div class="ochips">' + osug.map(function (v) { return '<button class="qchip" type="button" data-v="' + v + '">' + ofmt(v) + '</button>'; }).join('') + '</div>'
        + '<p class="ohint" id="ohint"></p><button class="btn primary wide" type="button" id="osend">Надіслати продавцю</button></section></div>');
      document.body.appendChild(osh);
      var oin = $('#oprice', osh), osend = $('#osend', osh), ohint = $('#ohint', osh);
      var ocheck = function () {
        var v = +(oin.value.replace(/\D/g, '')) || 0, ok = v > 0 && v < obase;
        osend.disabled = !ok;
        ohint.textContent = v >= obase ? 'Запропонуйте менше, ніж ' + ofmt(obase) + '.' : 'Продавець просить ' + ofmt(obase) + '. Вашу пропозицію він побачить у чаті TRAD.';
        $$('.qchip', osh).forEach(function (c) { c.setAttribute('aria-pressed', String(+c.dataset.v === v)); });
        return ok ? v : 0;
      };
      var oclose = function () { osh.hidden = true; };
      ob.addEventListener('click', function () {
        if (q.get('guest') === '1') { location.href = 'login.html?next=product.html'; return; }
        oin.value = String(osug[1] || osug[0] || ''); ocheck(); osh.hidden = false;
      });
      oin.addEventListener('input', ocheck);
      osh.addEventListener('click', function (e) {
        var chip = e.target.closest('.qchip');
        if (chip) { oin.value = chip.dataset.v; ocheck(); return; }
        if (e.target.closest('.x') || e.target.classList.contains('oscrim')) oclose();
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') oclose(); });
      osend.addEventListener('click', function () {
        var v = ocheck(); if (!v) return;
        oclose();
        ob.replaceWith(el('<a class="offerbtn sent" href="dialog.html?offer=' + v + '"><span>Ви запропонували ' + ofmt(v) + '</span><b>Відкрити чат</b></a>'));
      });
    }
    var sblk = $('.seller', pmain) ? $('.seller', pmain).closest('.block') : null;
    if (sblk && q.get('own') !== '1') sblk.appendChild(el('<p class="safeline"><i data-lucide="shield-alert"></i><span>TRAD не приймає оплату й не доставляє товар. Огляньте річ перед оплатою. <a href="rules.html">Правила безпеки</a></span></p>'));
    var foot = $('.foot', pmain);
    if (foot && q.get('own') !== '1') {
      var SIM = [['jeans-light.jpg', '750&nbsp;грн', 'Джинси мом, W30 L30', '0:20'], ['jeans-black.jpg', '1&nbsp;100&nbsp;грн', 'Джинси чорні слім, W32 L34', '0:15'], ['jeans-grey.jpg', '600&nbsp;грн', 'Джинси сірі прямі, W31 L32', ''], ['jeans-2.jpg', '1&nbsp;200&nbsp;грн', 'Джинси прямі, W28 L30', '0:22'], ['jeans-3.jpg', '700&nbsp;грн', 'Джинси сині, W30 L32', '']];
      var sellerMore = $$('.block', pmain).filter(function (b) { return $('.more', b); })[0];
      (sellerMore || foot).before(el('<section class="block"><h2>Схожі оголошення</h2><div class="more" id="similar">' + SIM.map(function (s) {
        return '<a class="card" href="product.html"><div class="frame"><img src="assets/' + s[0] + '" alt=""><span class="segs" aria-hidden="true"><i class="video"></i><i></i><i></i></span>'
          + '<div class="cap"><div class="price num">' + s[1] + '</div><div class="title">' + s[2] + '</div></div></div></a>';
      }).join('') + '</div><a class="morelink under" href="catalog.html?cat=women">Усі джинси<i data-lucide="chevron-right"></i></a></section>'));
    }
  }
  if (page === 'product.html') {
    var wrap = $('.pwrap'), pm = $('.pwrap main'), below = el('<div class="pbelow"></div>');
    if (wrap && pm) {
      wrap.after(below);
      var movers = $$('.block', pm).filter(function (b) { return $('.more', b); }).concat($$('.foot', pm)), marks = movers.map(function (m) { var c = document.createComment('shelf'); m.before(c); return c; });
      var place = function () { movers.forEach(function (m, i) { if (wide.matches) below.appendChild(m); else marks[i].after(m); }); };
      place(); wide.addEventListener('change', place);
    }
  }
  /* ---------- стан завантаження стрічки: ?loading=1 ---------- */
  if (q.get('loading') === '1' && (page === 'home.html' || page === 'catalog.html')) {
    var lg = page === 'home.html' ? $('main > .grid') : $('#grid');
    if (lg) { lg.innerHTML = new Array(9).join('<div class="card skel" aria-hidden="true"><div class="frame"></div><div class="meta"></div></div>'); lg.setAttribute('aria-busy', 'true'); var sh = $('.shelf'); if (sh) sh.hidden = true; var mb = $('.morebox'); if (mb) mb.hidden = true; }
  }
  /* ---------- картки в стрічках: рядок «стан · розмір» під назвою ---------- */
  $$('.card .title').forEach(function (t) {
    if ($('.attrs', t.parentNode)) return;
    var s = t.textContent, m = s.match(/,?\s*(?:розмір\s+([\w.]+)|(\d{2})\s+розмір|(W\d+\s?L\d+)|(\d+\s?ГБ))/i), size = m ? (m[1] || m[2] || m[3] || m[4]) : '';
    var cond = /принтом/i.test(s) ? 'Нове' : 'Вживане';
    if (m) t.textContent = s.replace(m[0], '').replace(/,\s*$/, '').trim();
    t.after(el('<div class="attrs">' + cond + (size ? ' · ' + size : '') + '</div>'));
  });
  /* ---------- картки в стрічках: фото чисте, ціна, назва й «стан · розмір · місто» під ним ----------
     Відео є в кожного оголошення (його склеєно з фото), тому на фото лише маленький значок відтворення.
     Сторінки збирають різні скрипти з розміткою «текст поверх фото» — до одного вигляду їх приводимо тут.
     Стіну оголошень на вході й заглушки завантаження не чіпаємо. */
  /* каталог на комп'ютері: кількість оголошень стоїть поруч із назвою розділу */
  (function () {
    var h = $('h1.cat'), n = $('#n');
    if (h && n && wide.matches) { var w = el('<div class="cathead"></div>'); h.before(w); w.appendChild(h); w.appendChild(n); }
    else if (h && page === 'catalog.html') {        /* телефон: заголовок розділу і місто в одному рядку, «назад» — на початку шляху */
      var w2 = el('<div class="cathead"></div>'); h.before(w2); w2.appendChild(h);
      w2.appendChild(el('<a class="ccity" href="city.html"><i data-lucide="map-pin"></i>Вся Україна<i data-lucide="chevron-down"></i></a>'));
      var cr2 = $('.shop .crumbs'); if (cr2) cr2.insertBefore(el('<a class="cback" href="home.html" aria-label="Назад"><i data-lucide="arrow-left"></i></a>'), cr2.firstChild);
      /* кількість оголошень — у рядку шляху; сортування — поруч зі «Стежити за пошуком»: рядок фільтрів лишається для самих фільтрів */
      var cl2 = $('.cline'), ss2 = $('.qflt .sortsel');
      if (cr2 && n) cr2.appendChild(n);
      if (cl2 && ss2) cl2.appendChild(ss2);
    }
  })();
  (function () {
    var hs = $('#hsort');
    if (!hs || !wide.matches || hs.options.length < 2) return;
    var seg = el('<div class="segsort" role="group" aria-label="Сортування"></div>');
    [].slice.call(hs.options, 0, 3).forEach(function (o, i) {
      var t = o.textContent.replace(/^Спочатку\s+/, ''); t = t.charAt(0).toUpperCase() + t.slice(1);
      var b = el('<button type="button"' + (i === hs.selectedIndex ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + t + '</button>');
      b.addEventListener('click', function () {
        hs.selectedIndex = i; hs.dispatchEvent(new Event('change', { bubbles: true }));
        $$('button', seg).forEach(function (x, k) { x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      });
      seg.appendChild(b);
    });
    hs.addEventListener('change', function () { $$('button', seg).forEach(function (x, k) { x.setAttribute('aria-pressed', k === hs.selectedIndex ? 'true' : 'false'); }); });
    hs.before(seg); hs.classList.add('segged');
  })();
  function cardfix(c) {
    if (c.classList.contains('cv') || c.classList.contains('skel') || c.closest('.authwall')) return;
    var f = $('.frame', c), cap = $('.cap', c); if (!f || !cap) return;
    var d = $('.dur', f), segs = $('.segs', f), fav = $('.fav', f), meta = $('.meta', c), at = $('.attrs', cap), title = $('.title', cap);
    if (d) d.remove(); if (segs) segs.remove();
    if (meta) {                                   /* «Київ · сьогодні, 14:20» → «Київ · сьогодні»: година в стрічці зайва */
      meta.textContent = meta.textContent.split('·').map(function (x) { return x.trim().replace(/,\s*\d{1,2}:\d{2}$/, ''); }).join(' · ');
      meta.insertBefore(el('<i data-lucide="' + (meta.textContent.indexOf('·') >= 0 ? 'map-pin' : 'clock') + '"></i>'), meta.firstChild);   /* лише дата — годинник, не геомітка */
      cap.appendChild(meta);
    }
    f.after(cap);
    f.appendChild(el('<span class="vmark" aria-hidden="true"><i data-lucide="play"></i></span>'));
    c.classList.add('cv');
  }
  $$('.card').forEach(cardfix);
  /* рамка фото в картці горизонтальна (4:3), а фото товарів вертикальні: беремо горизонтальний кадр «-w», де річ видно цілою */
  function widePhotos() {
    $$('.card.cv .frame img').forEach(function (im) {
      var src = im.getAttribute('src') || '', base = im.dataset.base || src;
      if (im.dataset.nowide || !/assets\/[a-z0-9-]+\.jpg$/.test(base) || /assets\/jeans-\d/.test(base)) return;
      im.dataset.base = base;
      var want = base.replace(/\.jpg$/, '-w.jpg');
      if (src === want) return;
      im.onerror = function () { im.onerror = null; im.dataset.nowide = '1'; im.src = base; };
      im.src = want;
    });
  }
  widePhotos();
  if ('MutationObserver' in window) {
    var wpT = 0;
    new MutationObserver(function () { if (!wpT) wpT = requestAnimationFrame(function () { wpT = 0; widePhotos(); }); }).observe(document.body, { childList: true, subtree: true });
  }
  /* доступні оголошення — першими: заброньовані й продані не мають стояти на початку стрічки */
  $$('#grid, main .grid').forEach(function (g) { $$('.card', g).filter(function (c) { return $('.state', c); }).forEach(function (c) { g.appendChild(c); }); });
  /* наступні оголошення підвантажуються самі, коли людина догортала; кнопка «Показати ще» лишається запасною */
  var moreBtn = $('#more');
  if (moreBtn && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting && !moreBtn.hidden) moreBtn.click(); }, { rootMargin: '0px 0px 300px 0px' }).observe(moreBtn);
  /* ---------- нижнє меню на телефоні: їде разом зі сторінкою, а не «стрибає» ----------
     Гортаємо вниз — меню з'їжджає за край рівно настільки, наскільки прогорнули; гортаємо вгору — так само повертається.
     Зупинилися — плавно стає на місце (так поводиться меню на сайті OLX). Якщо людина просила менше руху, меню не рухається. */
  /* нижнє меню є на всіх звичайних сторінках (план навігації, етап 2, 28.11.2026); без нього — потоки: створення, розмова, вхід, місто, пошук, оголошення */
  var NAVADD = ['ai-studio.html', 'seller.html', 'help.html', 'how.html', 'rules.html', 'terms.html', 'privacy.html', 'security.html', 'contacts.html', 'profile-edit.html', 'promote.html', 'notify.html', 'verify.html'];
  if (NAVADD.indexOf(page) >= 0 && !$('nav.tabs') && !wide.matches) {
    document.body.appendChild(el('<nav class="tabs" aria-label="Головне меню"><a class="tab" href="home.html"><i data-lucide="house"></i>Головна</a><a class="tab" href="favorites.html"><i data-lucide="heart"></i>Обране</a>'
      + '<a class="tab create" href="create-ai.html"><span class="plus"><i data-lucide="tag"></i></span>Створити</a><a class="tab" href="chat.html"><i data-lucide="message-circle"></i><span class="count num">2</span>Чат</a>'
      + '<a class="tab" href="profile.html"><i data-lucide="user"></i>Профіль</a></nav>'));
    document.body.classList.add('browse', 'navadd');
  }
  var PROFP = ['profile.html', 'my.html', 'notifications.html', 'favorites.html', 'ai-studio.html', 'studio.html', 'security.html', 'contacts.html', 'profile-edit.html', 'promote.html', 'notify.html', 'verify.html'];
  if (PROFP.indexOf(page) >= 0) {
    var ptab = $('nav.tabs a.tab[href="profile.html"]');
    if (ptab) { $$('nav.tabs a.tab').forEach(function (t) { t.removeAttribute('aria-current'); }); ptab.setAttribute('aria-current', 'page'); }
  }
  /* нижнє меню телефона: другий пункт — «Категорії» (обраний власником варіант меню); «Обране» лишається в профілі */
  (function () {
    var ft = $('nav.tabs a.tab[href="favorites.html"]');
    if (!ft) return;
    ft.setAttribute('href', 'category.html?browse=1');
    ft.innerHTML = '<i data-lucide="layout-grid"></i>Категорії';
    if (page === 'category.html' || page === 'catalog.html') ft.setAttribute('aria-current', 'page'); else ft.removeAttribute('aria-current');
    var hometab = $('nav.tabs a.tab[href="home.html"]'); if (hometab && page === 'catalog.html') hometab.removeAttribute('aria-current');
    if (window.lucide) lucide.createIcons();
  })();
  var tabsNav = $('nav.tabs');
  if (tabsNav && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var navOff = 0, navY = Math.max(0, window.scrollY), navEnd, navRaf = 0;
    var navPaint = function () { navRaf = 0; tabsNav.style.setProperty('--nav-off', navOff + 'px'); };
    window.addEventListener('scroll', function () {
      var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var y = Math.min(Math.max(window.scrollY, 0), max), dy = y - navY;       /* без «гумового» відскоку iOS за краями сторінки */
      navY = y; if (!dy) return;
      if (!tabsNav.classList.contains('moving')) {                              /* підхоплюємо меню там, де воно зараз, навіть посеред повернення */
        var m = getComputedStyle(tabsNav).transform;
        navOff = m === 'none' ? 0 : parseFloat(m.split(',')[5]) || 0;
        tabsNav.classList.add('moving');
      }
      /* меню плаває над краєм екрана: ховаємо його повністю — на висоту, відступ знизу й тінь */
      navOff = Math.min(Math.max(navOff + dy, 0), tabsNav.offsetHeight + (parseFloat(getComputedStyle(tabsNav).bottom) || 0) + 44);
      if (!navRaf) navRaf = requestAnimationFrame(navPaint);
      clearTimeout(navEnd);
      navEnd = setTimeout(function () { tabsNav.classList.remove('moving'); navOff = 0; navPaint(); }, 380);
    }, { passive: true });
  }

  /* ================= функції після оцінки повноти (20 листопада 2026) ================= */
  (function () {
  var say = function (t) { if (typeof window.toast === 'function') window.toast(t); };

  /* ---------- 1 і 9. Розмова очима продавця (?as=seller): відповідь на пропозицію ціни, швидкі відповіді ---------- */
  if (page === 'chat.html') $$('.crow[data-kind="sell"]').forEach(function (a) { a.setAttribute('href', 'dialog.html?as=seller'); });
  if (page === 'dialog.html' && q.get('as') === 'seller') {
    document.body.classList.add('asseller');
    var sn = $('.dtop .nm'), sav = $('.dtop .ava'), sit = $('.dtop .ditem'), sms = $('#msgs'), smh = $('#dmenu h2');
    if (sn) { sn.textContent = 'Максим'; sn.removeAttribute('href'); }
    if (sav) { sav.innerHTML = '<span class="ltr">М</span>'; sav.removeAttribute('href'); }
    if (smh) smh.textContent = 'Розмова з Максимом';
    if (sit) { sit.setAttribute('href', 'product.html?own=1'); sit.innerHTML = '<img src="assets/bag.jpg" alt=""><span class="t">Сумка шкіряна, коричнева<span class="p num">1&nbsp;100&nbsp;грн</span></span><i data-lucide="chevron-right"></i>'; }
    if (sms) {
      sms.innerHTML = '<div class="safety"><i data-lucide="shield-alert"></i><span>Нікому не повідомляйте коди з SMS і дані картки. Гроші беріть під час зустрічі.</span></div>'
        + '<span class="daysep old">Сьогодні</span>'
        + '<div class="msg in old">Доброго дня! Сумка ще в продажу?<span class="mt num">12:03</span></div>'
        + '<div class="offer in" id="offer"><div class="of-h"><i data-lucide="hand-coins"></i>Максим пропонує свою ціну</div>'
        + '<div class="of-sum num"><b>950&nbsp;грн</b><s>1&nbsp;100&nbsp;грн</s></div>'
        + '<div class="of-acts"><button class="btn primary" type="button" data-of="ok">Прийняти</button><button class="btn ghost" type="button" data-of="own">Своя ціна</button><button class="btn ghost" type="button" data-of="no">Відхилити</button></div>'
        + '<form class="of-own" hidden><div class="pricebox"><input class="num" inputmode="numeric" value="1 000" aria-label="Ваша ціна"><span>грн</span></div><button class="btn primary" type="submit">Надіслати</button></form>'
        + '<p class="of-res" hidden></p></div>';
      var ofc = $('#offer'), ofa = $('.of-acts', ofc), ofo = $('.of-own', ofc), ofr = $('.of-res', ofc);
      var ofdone = function (cls, t) { ofa.hidden = true; ofo.hidden = true; ofr.hidden = false; ofr.textContent = t; ofc.classList.add(cls); };
      ofa.addEventListener('click', function (e) {
        var b = e.target.closest('[data-of]'); if (!b) return;
        if (b.dataset.of === 'ok') ofdone('ok', 'Ви погодилися на 950\u00a0грн. Домовтеся про зустріч.');
        else if (b.dataset.of === 'no') ofdone('no', 'Ви відхилили пропозицію. Ціна лишається 1\u00a0100\u00a0грн.');
        else { ofa.hidden = true; ofo.hidden = false; $('input', ofo).focus(); }
      });
      ofo.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = $('input', ofo).value.replace(/\D/g, ''); if (!v) return;
        ofdone('own', 'Ви запропонували ' + v.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0грн. Чекаємо відповіді покупця.');
      });
    }
    var sq = ['Так, ще в продажу', 'Можу показати сьогодні', 'Можу відправити поштою'];
    $$('#quick button').forEach(function (b, i) { if (sq[i]) b.textContent = sq[i]; });
    var sqb = $('#quick'); if (sqb) sqb.hidden = false;
  }
  /* покупець бачить свою пропозицію й відповідь продавця (?offer=750&ans=ok|no|own) */
  if (page === 'dialog.html' && +q.get('offer') > 0 && q.get('as') !== 'seller') {
    var bo = String(+q.get('offer')).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0грн', ba = q.get('ans'), blast = $$('.msg').pop();
    var bres = ba === 'ok' ? 'Продавець погодився. Домовтеся про зустріч.' : ba === 'no' ? 'Продавець не погодився. Ціна лишається 900\u00a0грн.' : ba === 'own' ? 'Продавець пропонує 800\u00a0грн.' : 'Очікує відповіді продавця';
    if (blast) blast.after(el('<div class="offer out' + (ba ? ' ' + ba : '') + '"><div class="of-h"><i data-lucide="hand-coins"></i>Ваша пропозиція</div><div class="of-sum num"><b>' + bo + '</b><s>900&nbsp;грн</s></div><p class="of-res">' + bres + '</p>'
      + (ba === 'own' ? '<div class="of-acts"><button class="btn primary" type="button" data-say="Ви погодилися на 800\u00a0грн">Погодитися</button><button class="btn ghost" type="button" data-say="Ви відмовилися">Відмовитися</button></div>' : '') + '</div>'));
    $$('.offer [data-say]').forEach(function (b) { b.addEventListener('click', function () { var o = b.closest('.offer'); $('.of-acts', o).hidden = true; $('.of-res', o).textContent = b.dataset.say + '.'; }); });
  }
  /* повідомлення не пішло (?fail=1): видно, що продавець його не отримав, і можна надіслати ще раз */
  if (page === 'dialog.html' && q.get('fail') === '1') {
    var fl = $$('.msg').pop();
    if (fl) {
      fl.after(el('<div class="msg out failed">Можна подивитися сьогодні о 18:00?<span class="mt"><i data-lucide="circle-alert"></i>Не надіслано<button type="button" class="retry">Надіслати ще раз</button></span></div>'));
      $('.msg.failed .retry').addEventListener('click', function () { var m = $('.msg.failed'); m.classList.remove('failed'); $('.mt', m).innerHTML = 'щойно'; $('.mt', m).classList.add('num'); });
    }
  }

  /* ---------- 2. Створення оголошення: ті самі вісім розділів, що й на вітрині ---------- */
  if (page === 'category.html' && q.get('browse') !== '1' && typeof window.show === 'function' && window.names) {
    var cr0 = $('#root'), cback2 = q.get('from') === 'ai' ? 'create-ai.html?step=2' : 'create.html?step=2';
    CATS.slice($$('#root [data-open]').length).forEach(function (c) {
      var i = window.names.length; window.names.push(c[0]);
      var b = el('<button class="lrow" type="button" data-open="' + i + '"><span class="t">' + c[0] + '</span><i data-lucide="chevron-right"></i></button>');
      b.addEventListener('click', function () { window.show(i); });
      cr0.appendChild(b);
      cr0.parentNode.appendChild(el('<section class="listsec alist" data-level="' + i + '" hidden style="padding-top:8px">'
        + c[3].concat(['Інше']).map(function (n) { return '<a class="lrow" href="' + cback2 + '"><span class="t">' + n + '</span></a>'; }).join('') + '</section>'));
    });
  }

  /* ---------- 4, 5, 7. Сторінка оголошення: «Відправка поштою», «Показати номер», «Безкоштовно» ---------- */
  if (page === 'product.html') {
    var pf = $('.info .facts') || $('.facts');
    if (pf && !$('.ship', pf)) pf.appendChild(el('<span class="ship"><i data-lucide="package"></i>Відправка поштою</span>'));
    if (q.get('free') === '1') {
      document.body.classList.add('is-free');
      $$('.info .price').forEach(function (x) { x.textContent = 'Безкоштовно'; });
    }
    var pc = $$('aside.contact').filter(function (a) { return a.id !== 'ownbar'; })[0];
    if (pc && !$('.msgr.ph', pc)) {
      var pw = $('.msgr.wa', pc), pb = el('<button class="msgr ph" type="button" aria-label="Показати номер телефону"><i data-lucide="phone"></i></button>');
      if (pw) pw.after(pb); else pc.insertBefore(pb, pc.firstChild);
      var csh = el('<section class="sheet" id="callsh" style="display:none" role="dialog" aria-modal="true" aria-label="Номер продавця"><div class="sheet-head"><h2>Номер продавця</h2><button class="x" type="button" aria-label="Закрити"><i data-lucide="x"></i></button></div>'
        + '<div class="sheet-body callbody"><a class="callnum num" href="tel:+380671234567">+380 67 123 45 67</a><p>Олена · дзвінки з 9:00 до 21:00</p>'
        + '<a class="btn primary wide" href="tel:+380671234567"><i data-lucide="phone"></i>Подзвонити</a>'
        + '<p class="callnote"><i data-lucide="shield-alert"></i>Не переказуйте передоплату й не називайте коди з SMS.</p></div></section>');
      document.body.appendChild(csh);
      pb.addEventListener('click', function () {
        if (q.get('guest') === '1') { location.href = 'login.html?next=product.html'; return; }
        if (typeof window.openSheet === 'function') window.openSheet('callsh');
      });
      $('.x', csh).addEventListener('click', function () { if (typeof window.closeSheet === 'function') window.closeSheet(); });
    }
  }
  if (page === 'contacts.html') {
    var cw = $('.ways'), cch = cw && $('.ic.ch', cw);
    if (cw && !$('#ph', cw)) {
      var prow = el('<div class="crowin"><span class="ic ph"><i data-lucide="phone"></i></span><div class="f"><label for="ph">Дзвінки</label><input id="ph" class="num" inputmode="tel" value="+380 67 123 45 67" placeholder="Не показувати номер"></div></div>');
      if (cch) cch.closest('.crowin').before(prow); else cw.appendChild(prow);
    }
  }

  /* ---------- 4, 6, 7. Каталог: фільтри «З відправкою поштою» й «Віддають безкоштовно»; порожня видача ---------- */
  if (page === 'catalog.html') {
    $$('#sheet .fgroup, aside.side .fgroup').forEach(function (g) {
      var lb = $('.lbl', g); if (!lb || $('.xopt', g)) return;
      var t = lb.textContent.trim().indexOf('Ціна') === 0 ? 'Віддають безкоштовно' : lb.textContent.trim() === 'Місто' ? 'З відправкою поштою' : '';
      if (!t) return;
      var xb = el('<button class="opt xopt" type="button" aria-pressed="false">' + t + '</button>');
      xb.addEventListener('click', function () { xb.setAttribute('aria-pressed', String(xb.getAttribute('aria-pressed') !== 'true')); });
      g.appendChild(xb);
    });
    var em = $('#empty'), er = $('#reset2');
    if (em && er && !$('#efollow')) {
      var ecity = q.get('city'), eh = $('h2', em), ep = $('p', em), eact = el('<div class="eacts"></div>');
      er.before(eact);
      if (ecity) {
        if (eh) eh.textContent = 'У місті ' + ecity + ' нічого не знайшли';
        if (ep) ep.textContent = 'Пошукайте в інших містах: багато продавців відправляють поштою.';
        eact.appendChild(el('<a class="btn primary" href="catalog.html?cat=women">Шукати по всій Україні</a>'));
      }
      eact.appendChild(er);
      var ef = el('<button class="btn ghost" type="button" id="efollow"><i data-lucide="bell-plus"></i><span>Стежити за пошуком</span></button>');
      eact.appendChild(ef);
      em.appendChild(el('<p class="enote">Повідомимо, щойно з’явиться оголошення за цим пошуком.</p>'));
      ef.addEventListener('click', function () {
        var on = ef.getAttribute('aria-pressed') !== 'true'; ef.setAttribute('aria-pressed', String(on));
        $('span', ef).textContent = on ? 'Стежите за пошуком' : 'Стежити за пошуком';
      });
    }
  }

  /* ---------- 8. Мої оголошення: продане можна повернути в продаж ---------- */
  if (page === 'my.html') $$('[data-panel="sold"] .mrow .b').forEach(function (b) {
    if ($('.backsale', b)) return;
    var bs = el('<button class="mini backsale" type="button">Повернути у продаж</button>');
    bs.addEventListener('click', function () { var r = bs.closest('.mrow'); if (r) r.hidden = true; say('Оголошення знову в продажу'); });
    b.appendChild(bs);
  });

  /* ---------- 10. Підтримка: після надсилання видно номер звернення, статус і куди прийде відповідь ---------- */
  if (page === 'help.html') {
    var hb = $('.helpbox'), ss = $('#supsend');
    var tickets = function (fresh) {
      if ($('#tickets') || !hb) return;
      hb.after(el('<section class="tickets" id="tickets"><h2>Мої звернення</h2>'
        + (fresh ? '<div class="tk"><div class="tk-h"><b>№ 48 213 · ' + fresh + '</b><span class="tk-s wait">Очікує відповіді</span></div><p>Надіслано щойно. Відповімо протягом дня — у «Сповіщеннях» і повідомленням на +380 67 123 45 67.</p></div>' : '')
        + '<details class="tk"><summary class="tk-h"><b>№ 47 902 · Оголошення зняли</b><span class="tk-s ok">Відповіли 12 листопада</span></summary><p>Оголошення «Навушники бездротові» зняли через неправдиву назву моделі. Виправте назву й опублікуйте знову — перевірка триває до години.</p></details></section>'));
    };
    if (ss) ss.addEventListener('click', function () {
      setTimeout(function () {
        if (document.body.classList.contains('sheet-on')) return;      /* форму не надіслано: поле порожнє */
        var tp = $('#suptopic .opt[aria-pressed="true"]');
        var old = $('#tickets'); if (old) old.remove();
        tickets(tp ? tp.textContent.trim() : 'Звернення');
        var tk = $('#tickets'); if (tk) tk.scrollIntoView({ block: 'center' });
        icons();
      }, 0);
    });
    if (q.get('tickets') === '1') tickets('Не можу увійти');
  }
  })();
  /* ---- AI-студія — окремий розділ кабінету (22–23 листопада 2026): головна ai-studio.html, сторінка оголошення studio.html,
          стилі — tools/studio.css. Входи: меню кабінету й аватара, «Профіль» на телефоні, «⋮ → Відкрити в AI-студії», сповіщення ---- */
  (function () {
    var inStudio = page === 'ai-studio.html' || page === 'studio.html';
    $$('aside.acct nav').forEach(function (nav) {
      var my = $('a[href="my.html"]', nav);
      if (my && !$('a[href="ai-studio.html"]', nav)) my.after(el('<a href="ai-studio.html"><i data-lucide="sparkles"></i>AI-студія</a>'));
      if (inStudio) $$('a', nav).forEach(function (x) { if (x.getAttribute('href') === 'ai-studio.html') x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    });
    if (page === 'ai-studio.html') {
      var NMC = { jeans: 'Джинси Levi’s 501', bag: 'Сумка шкіряна', hoodie: 'Худі сіре' }, mn = $('#ah-mine');
      covers.list().forEach(function (k) {
        if (mn && !$('#ahc-' + k)) mn.appendChild(el('<a class="ah-row" id="ahc-' + k + '" href="studio.html?item=' + k + '&amp;tool=photo"><span class="ah-vth ah-ph"><img src="assets/' + k + '-' + covers.get(k) + '.jpg" alt=""></span><span class="ah-t"><b>Фото · ' + NMC[k] + '</b><small>Обкладинка оголошення</small></span><i class="ah-chev" data-lucide="chevron-right"></i></a>'));
      });
      var SCN = { studio: 'Студія', interior: 'Кімната', street: 'Вулиця' }, scs = {};
      try { scs = JSON.parse(sessionStorage.getItem('trad-scenes') || '{}'); } catch (e) { scs = {}; }
      Object.keys(scs).forEach(function (k) {
        var v = String(scs[k]), sc = v.split('-')[0];
        if (mn && NMC[k] && !$('#ahs-' + k)) mn.appendChild(el('<a class="ah-row" id="ahs-' + k + '" href="studio.html?item=' + k + '&amp;tool=photo"><span class="ah-vth ah-sq"><img src="assets/' + k + '-sc-' + v + '.jpg" alt=""></span><span class="ah-t"><b>Фото для соцмереж · ' + NMC[k] + '</b><small>' + (SCN[sc] || '') + ' · Створено AI</small></span><i class="ah-chev" data-lucide="chevron-right"></i></a>'));
      });
    }
    if (page === 'profile.html') {
      var mr = $('main .group a[href="my.html"]');
      if (mr && !$('#aiprof')) mr.after(el('<a class="lrow" id="aiprof" href="ai-studio.html"><i data-lucide="sparkles"></i><span class="t">AI-студія</span><i data-lucide="chevron-right"></i></a>'));
    }
    if (page === 'notifications.html') {
      var first = $('#list .nrow') || $('.nrow');
      if (first && !$('#nvid')) first.before(el('<div class="nrow new" id="nvid"><span class="ic"><i data-lucide="clapperboard"></i></span><div class="b"><div class="tt">Відео готове</div><div class="tx">Джинси Levi’s 501, W32 L32</div><a class="mini" href="studio.html?video=ready&amp;push=0">Переглянути</a><div class="tm">щойно</div></div></div>'));
    }
  })();
  /* ---- Відгуки, «Особу підтверджено» і «Просування оголошення» (23–24 листопада 2026). Стилі — tools/trust.css,
          сторінки — promote.html, verify.html, опис — кінець docs/SCREENS.md. Відгук — лише після підтвердженої продажу:
          продавець позначає «Продано» й обирає покупця (основний шлях) або покупець сам натискає «Підтвердити покупку» ---- */
  (function () {
    var A = 'assets/';
    var stars = function (n) {
      var s = '<span class="tr-st" role="img" aria-label="' + String(n).replace('.', ',') + ' з 5">';
      for (var i = 1; i <= 5; i++) s += i <= n ? '<i data-lucide="star"></i>' : n > i - 1 ? '<span class="st-part"><i data-lucide="star" class="st-no"></i><span class="st-fill" style="width:' + Math.round((n - i + 1) * 100) + '%"><i data-lucide="star"></i></span></span>' : '<i data-lucide="star" class="st-no"></i>';
      return s + '</span>';
    };
    var say = function (t) {
      if (typeof window.toast === 'function') { window.toast(t); return; }
      var e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on'); }, 2400);
    };
    var openS = function (id) {
      if (!$('.scrim')) document.body.appendChild(el('<div class="scrim"></div>'));
      $$('.sheet').forEach(function (s) { s.style.display = s.id === id ? '' : 'none'; }); document.body.classList.add('sheet-on');
    };
    var closeS = function () { document.body.classList.remove('sheet-on'); $$('.sheet').forEach(function (s) { s.style.display = ''; }); };
    document.addEventListener('click', function (e) { if (e.target.closest('[data-trclose]') || e.target.classList.contains('scrim')) closeS(); });
    var REVIEWS = [
      ['А', 'Андрій', 5, '10 лист.', 'Туфлі як на фото, майже нові. Зустрілись вчасно.', 'shoes.jpg', 'Туфлі шкіряні, 42 розмір', 'Дякую, гарного носіння!'],
      ['І', 'Ірина', 4, '2 лист.', 'Футболка гарна, але принт трохи потертий — Олена чесно попередила.', 'tshirt.jpg', 'Футболка з принтом, розмір M', ''],
      ['О', 'Олег', 5, '28 жовт.', 'Швидко відповіла, усе чесно. Рекомендую.', 'it-sneakers.jpg', 'Кросівки білі, 38 розмір', ''],
      ['М', 'Марія', 5, '20 жовт.', 'Річ як на фото, домовились за пів години.', 'it-scarf.jpg', 'Шарф вовняний', '']
    ];

    /* лист «Оцініть продавця»: спершу порожні зірки, «Опублікувати» — лише після оцінки */
    var rateSheet = function (who, item, done) {
      if ($('#trrate')) return;
      var sh = el('<section class="sheet" id="trrate" role="dialog" aria-modal="true" aria-label="Оцініть продавця"><div class="sheet-head"><h2>Оцініть продавця</h2><button class="x" type="button" data-trclose aria-label="Закрити"><i data-lucide="x"></i></button></div>'
        + '<div class="sheet-body tr-rate"><div class="rt-who"><img src="' + A + 'avatar.jpg" alt=""><b>' + who + '</b><small>' + item + '</small></div>'
        + '<div class="tr-stars" role="radiogroup" aria-label="Оцінка">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" role="radio" aria-checked="false" aria-label="' + n + ' з 5" data-n="' + n + '"><i data-lucide="star"></i></button>'; }).join('') + '</div>'
        + '<div class="tr-chips"><button type="button" aria-pressed="false">Річ як на фото</button><button type="button" aria-pressed="false">Швидко відповідає</button><button type="button" aria-pressed="false">Вчасно на зустрічі</button></div>'
        + '<textarea rows="2" placeholder="Коментар (необов’язково)" aria-label="Коментар"></textarea>'
        + '<button class="btn primary wide" type="button" id="trpub" disabled>Опублікувати відгук</button></div></section>');
      document.body.appendChild(sh);
      var sb = $$('.tr-stars button', sh), pub = $('#trpub', sh);
      sb.forEach(function (b) {
        b.addEventListener('click', function () {
          var n = +b.dataset.n;
          sb.forEach(function (x, i) { x.classList.toggle('lit', i < n); x.setAttribute('aria-checked', String(i === n - 1)); });
          b.classList.add('tr-pop'); setTimeout(function () { b.classList.remove('tr-pop'); }, 260);
          pub.disabled = false;
        });
      });
      $$('.tr-chips button', sh).forEach(function (c) { c.addEventListener('click', function () { c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true')); }); });
      pub.addEventListener('click', function () { closeS(); say('Відгук опубліковано'); if (done) done(); });
      icons();
    };
    var reqCard = function (img, text, yes, no, okText, noText, onYes) {
      var c = el('<div class="tr-req" id="trreq"><div class="rq-top"><img src="' + A + img + '" alt=""><p>' + text + '</p></div>'
        + '<div class="rq-acts"><button class="btn primary" type="button" data-tr="yes">' + yes + '</button><button class="btn ghost" type="button" data-tr="no">' + no + '</button></div>'
        + '<p class="rq-res" hidden><i data-lucide="circle-check"></i><span></span></p></div>');
      c.addEventListener('click', function (e) {
        var b = e.target.closest('[data-tr]'); if (!b) return;
        var r = $('.rq-res', c);
        if (b.dataset.tr === 'yes') { c.classList.add('rq-done'); $('span', r).textContent = okText; r.hidden = false; if (onYes) setTimeout(onYes, 350); }
        else { $('.rq-acts', c).hidden = true; r.classList.add('no'); $('span', r).textContent = noText; r.hidden = false; }
      });
      return c;
    };

    /* розмова очима покупця: запит продавця (?sold=1) або запасна кнопка «Підтвердити покупку» */
    if (page === 'dialog.html' && q.get('as') !== 'seller' && q.get('new') !== '1') {
      var msgs = $('#msgs'), item = $('.dtop .ditem');
      var markDone = function () { var r = $('#trreq .rq-res span'); if (r) r.textContent = 'Покупку підтверджено · відгук опубліковано'; var sl = $('#trslot'); if (sl) sl.hidden = true; };
      rateSheet('Олена', 'Джинси Levi’s 501', markDone);
      if (q.get('sold') === '1' && msgs) {
        msgs.appendChild(el('<div class="msg in">Гарного носіння!<span class="mt num">18:24</span></div>'));
        msgs.appendChild(reqCard('jeans-1.jpg', 'Олена просить підтвердити покупку джинсів', 'Підтвердити покупку', 'Покупки не було', 'Покупку підтверджено', 'Ви відповіли, що покупки не було', function () { openS('trrate'); }));
        setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 50);
      } else if (item && !$('#trslot')) {
        item.after(el('<div class="tr-slot" id="trslot"><button class="btn" type="button" id="trbuy"><i data-lucide="circle-check"></i>Позначити як куплене</button>'
          + '<div class="tr-wait" id="trwait" hidden><i data-lucide="clock"></i>Очікуємо підтвердження від Олени</div>'
          + '<button class="btn primary" type="button" id="trleave" hidden><i data-lucide="star"></i>Залишити відгук</button></div>'));
        $('#trbuy').addEventListener('click', function () {
          $('#trbuy').hidden = true; $('#trwait').hidden = false;
          setTimeout(function () { $('#trwait').hidden = true; $('#trleave').hidden = false; say('Олена підтвердила продаж'); }, 3000);   /* для показу: продавець відповідає за 3 с */
        });
        $('#trleave').addEventListener('click', function () { openS('trrate'); });
      }
    }
    /* розмова очима продавця: покупець просить підтвердити продаж (?as=seller&confirm=1) */
    if (page === 'dialog.html' && q.get('as') === 'seller' && q.get('confirm') === '1') {
      var sm = $('#msgs'), of = $('#offer');
      if (of) of.remove();
      if (sm) {
        sm.appendChild(el('<div class="msg out">Так, можу показати сьогодні<span class="mt num">12:10</span></div>'));
        sm.appendChild(el('<div class="msg in">Тоді о 18:00, домовились<span class="mt num">12:14</span></div>'));
        sm.appendChild(reqCard('bag.jpg', 'Максим просить підтвердити продаж сумки', 'Підтвердити продаж', 'Продажу не було', 'Продаж підтверджено. Максим може залишити відгук', 'Ви відповіли, що продажу не було'));
        var qk = $('#quick'); if (qk) qk.hidden = true;
        setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 50);
      }
    }

    /* оголошення: оцінка й перевірена особа в блоці продавця; своє оголошення — «Просунути» */
    if (page === 'product.html') {
      $$('.seller .vbadge').forEach(function (v) { v.remove(); });
      var who = $('.seller .who');
      if (who && q.get('own') !== '1') {
        var isNew = q.get('seller') === 'new';
        who.innerHTML = '<span class="name">Олена</span>'
          + (isNew ? '<span class="sub tr-rt">Поки немає відгуків</span>' : '<span class="sub tr-rt tr-rt-star"><i data-lucide="star"></i><b>4,8</b> · 12 відгуків</span>')
          + '<span class="sub tr-rt tr-rt-vf"><i data-lucide="badge-check"></i>Особу підтверджено</span>'
          + '<span class="sub tr-rt"><i data-lucide="clock"></i>Відповідає протягом години</span>';
        var sc = $('.seller'); if (sc && !isNew && !$('.tr-quote')) sc.after(el('<a class="tr-quote" href="seller.html?tab=reviews">«' + REVIEWS[0][4] + '»<small>' + REVIEWS[0][1] + ' · 10 листопада</small></a>'));
      }
      var ost = $('.info');   /* під галереєю (телефон) або вгорі колонки опису (компʼютер) */
      if (q.get('own') === '1' && covers.has('jeans') && ost && !$('#cvown')) {
        ost.insertBefore(el('<p class="cv-own" id="cvown"><button type="button" id="cvback"><i data-lucide="image"></i>Повернути попередню обкладинку</button></p>'), ost.firstChild);
        $('#cvback').addEventListener('click', function () { covers.remove('jeans'); location.replace('product.html?own=1'); });
      }
      var ob = $('#ownbar'), om = $('#omore');
      if (ob && om && !$('.pr-own')) om.before(el('<a class="pr-own" href="promote.html?item=jeans"><i data-lucide="arrow-up"></i>Просунути</a>'));
      if (ob && om && !$('.ai-own')) {
        if (window.matchMedia('(min-width: 1200px)').matches) om.before(el('<a class="pr-own ai-own" href="ai-studio.html?item=jeans"><i data-lucide="sparkles"></i>Реклама в AI-студії</a>'));
        else { var osb = $('#osheet .sheet-body'); if (osb) osb.insertBefore(el('<a class="lrow ai-own" href="ai-studio.html?item=jeans"><i data-lucide="sparkles"></i><span class="t">Реклама в AI-студії</span></a>'), osb.firstChild); }
      }
    }

    /* сторінка продавця: «Особу підтверджено», оцінка, вкладки «Оголошення / Відгуки» */
    if (page === 'seller.html') {
      var vb = $('.phead .vbadge'), pnm = $('.phead .nm'), isNewS = q.get('new') === '1';
      if (vb) vb.remove();
      if (pnm && !$('.tr-vchip')) pnm.after(el('<span class="tr-vchip"><i data-lucide="badge-check"></i>Особу підтверджено</span>'));
      $$('.phead .facts span').forEach(function (s) { if (/продано/.test(s.textContent)) s.lastChild.textContent = isNewS ? '0 продано' : '8 продано'; });
      var ph = $('.phead'), hd = $('main .head'), grid = $('main .grid');
      if (ph && hd && grid && !$('.tr-tabs')) {
        if (isNewS) ph.after(el('<div class="tr-score"><span class="tr-new" style="margin:0">Поки немає відгуків</span></div>'));
        else ph.after(el('<div class="tr-score"><span class="sc-n">4,8</span><span>' + stars(4.8) + '<small>12 відгуків</small></span></div>'));
        var tabs = el('<div class="tr-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-trtab="ads">Оголошення 4</button>' + (isNewS ? '' : '<button type="button" role="tab" aria-selected="false" data-trtab="rv">Відгуки 12</button>') + '</div>');
        hd.replaceWith(tabs);
        var list = el('<section class="tr-list" id="trlist" hidden aria-label="Відгуки">' + REVIEWS.map(function (r) {
          return '<article class="tr-rv"><div class="rv-h"><span class="ava sm"><span class="ltr">' + r[0] + '</span></span><div><b>' + r[1] + '</b>' + stars(r[2]) + '</div><time>' + r[3] + '</time></div><p>' + r[4] + '</p>'
            + '<div class="rv-it"><img src="' + A + r[5] + '" alt="">' + r[6] + '</div>' + (r[7] ? '<div class="rv-re"><b>Відповідь Олени</b>' + r[7] + '</div>' : '') + '</article>';
        }).join('') + '</section>');
        grid.after(list);
        var showTab = function (t) {
          $$('[data-trtab]', tabs).forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.trtab === t)); });
          grid.hidden = t !== 'ads'; var mb = $('main .morebox'); if (mb) mb.hidden = t !== 'ads'; list.hidden = t !== 'rv';
        };
        tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-trtab]'); if (b) showTab(b.dataset.trtab); });
        if (q.get('tab') === 'reviews' && !isNewS) showTab('rv');
      }
    }

    /* профіль: відгуки про мене й перевірка особи */
    if (page === 'profile.html') {
      var g = $('main .group');
      if (g && !$('#trprof')) {
        g.appendChild(el('<a class="lrow" id="trprof" href="seller.html?tab=reviews"><i data-lucide="star"></i><span class="t">Відгуки про мене</span><span class="v num">4,8 · 12</span><i data-lucide="chevron-right"></i></a>'));
        g.appendChild(q.get('verified') === '1'
          ? el('<a class="lrow" id="trverify" href="seller.html"><i data-lucide="badge-check"></i><span class="t">Особу підтверджено</span><i data-lucide="chevron-right"></i></a>')
          : el('<a class="lrow" id="trverify" href="verify.html"><i data-lucide="badge-check"></i><span class="t">Підтвердити особу</span><i data-lucide="chevron-right"></i></a>'));
      }
    }

    /* сповіщення: запит підтвердити покупку, запит підтвердити продаж, пропозиція підняти */
    if (page === 'notifications.html') {
      var lst = $('#list');
      if (lst && !$('#nbuy')) {
        var nbuy = el('<div class="nrow new" id="nbuy"><span class="ic"><i data-lucide="circle-check"></i></span><div class="b"><div class="tt">Олена просить підтвердити покупку</div><div class="tx">Джинси Levi’s 501, W32 L32. Після підтвердження можна залишити відгук.</div><a class="mini hot" href="dialog.html?sold=1">Підтвердити покупку</a><div class="tm">щойно</div></div></div>');
        lst.insertBefore(nbuy, lst.firstChild);
        nbuy.after(el('<div class="nrow new" id="nconf"><span class="ic"><i data-lucide="handshake"></i></span><div class="b"><div class="tt">Максим просить підтвердити продаж</div><div class="tx">Сумка шкіряна, коричнева</div><a class="mini" href="dialog.html?as=seller&amp;confirm=1">Відкрити розмову</a><div class="tm">13:10</div></div></div>'));
        var exp = $$('.nrow', lst).filter(function (r) { return /завершується/.test(r.textContent); })[0];
        var nup = el('<div class="nrow" id="nup"><span class="ic"><i data-lucide="arrow-up"></i></span><div class="b"><div class="tt">Підніміть оголошення про джинси</div><div class="tx">Оголошення стане першим у стрічці категорії «Жіночий одяг» за сортуванням «Спочатку нові».</div><a class="mini" href="promote.html?item=jeans">Підняти за 19 грн</a><div class="tm">вчора</div></div></div>');
        if (exp) exp.before(nup); else lst.appendChild(nup);
      }
    }

    /* «Мої оголошення»: «Просунути» — у рядку активного оголошення й у діях; заброньоване не просуваємо.
       Після оплати — результат у рядку: ?up=jeans|hoodie&svc=lift|three|top, &day=1 — через добу, з цифрами */
    if (page === 'my.html') {
      var KEY = function (r) { var n = $('.nm', r); n = n ? n.textContent : ''; return /Levi/.test(n) ? 'jeans' : /Сумка/.test(n) ? 'bag' : /Худі/.test(n) ? 'hoodie' : ''; };
      var up = q.get('up'), svc = { three: 1, top: 1 }[q.get('svc')] ? q.get('svc') : 'lift';
      $$('[data-panel="active"] .mrow').forEach(function (r) {
        var k = KEY(r); if (!k || k === up || $('.rsv', r) || $('.pm-go', r)) return;
        var row = $('.tp-row', r) || $('.b', r).appendChild(el('<div class="tp-row"></div>'));
        row.insertBefore(el('<a class="pm-go" href="promote.html?item=' + k + '"><i data-lucide="arrow-up"></i>Просунути</a>'), row.firstChild);
        r.classList.add('has-go');
      });
      var acts = $('#acts .alist');
      if (acts && !$('#prrow')) {
        var pr = el('<a class="lrow" id="prrow" href="promote.html?item=jeans"><i data-lucide="arrow-up"></i><span class="t">Просунути</span></a>');
        acts.insertBefore(pr, acts.firstChild);
        var ai = el('<a class="lrow" id="airow" href="ai-studio.html?item=jeans"><i data-lucide="sparkles"></i><span class="t">AI-студія: реклама й оформлення</span></a>');
        pr.after(ai);
        $$('.mrow .more').forEach(function (b) {
          b.addEventListener('click', function () {
            var r = b.closest('.mrow'), act = !!r.closest('[data-panel="active"]'), key = KEY(r), off = !!$('.rsv', r);
            pr.hidden = ai.hidden = !act || !key; pr.style.display = ai.style.display = pr.hidden ? 'none' : '';
            if (key) { pr.setAttribute('href', 'promote.html?item=' + key); ai.setAttribute('href', 'ai-studio.html?item=' + key); }
            pr.classList.toggle('pm-off', off);
            if (off) { pr.setAttribute('aria-disabled', 'true'); pr.setAttribute('tabindex', '-1'); } else { pr.removeAttribute('aria-disabled'); pr.removeAttribute('tabindex'); }
            $('.t', pr).innerHTML = off ? 'Просунути<small>Просування недоступне під час бронювання</small>' : 'Просунути';
          }, true);
        });
      }
      if (up) {
        var ur = $$('[data-panel="active"] .mrow').filter(function (r) { return KEY(r) === up; })[0];
        var note = ur && $('.note', ur);
        if (note) {
          var day = q.get('day') === '1', cat = up === 'bag' ? 'Сумки' : 'Жіночий одяг';
          var line = svc === 'top' ? 'Оголошення в ряду «Топ» над каталогом категорії «' + cat + '» до 14:32 1 грудня.'
            : svc === 'three' ? 'Виконано 1 із 3 піднять. Наступне — завтра о 14:32.'
            : (day ? '24 листопада' : 'Сьогодні') + ' о 14:32 оголошення стало першим у стрічці категорії «' + cat + '».';
          var stat = day ? '<table><tr><th></th><th>24 год до<small>23.11, 14:32 — 24.11, 14:32</small></th><th>24 год після<small>24.11, 14:32 — 25.11, 14:32</small></th></tr><tr><td>Перегляди</td><td>12</td><td><b>47</b></td></tr><tr><td>Повідомлення</td><td>1</td><td><b>3</b></td></tr></table>' : '<p>Дані для порівняння ще збираються.</p>';
          note.className = 'note pm-res';
          if (q.get('pay') === 'wait') {      /* оплату надіслано, банк ще не відповів (людина закрила вікно чи сторінка не оновилась) */
            note.innerHTML = '<div class="pm-r1"><span class="py-spin" aria-hidden="true"></span><span>Перевіряємо оплату. Зазвичай це займає до хвилини.</span></div><span class="pm-links"><a class="pm-see" href="my.html?up=' + up + '&svc=' + svc + '">Оновити статус</a></span>';
          } else {
          note.innerHTML = '<div class="pm-r1"><i data-lucide="circle-check"></i><span>' + line + '</span></div><span class="pm-links"><a class="pm-see" href="catalog.html?' + (svc === 'top' ? 'top' : 'up') + '=' + up + '">Переглянути в каталозі</a><button class="pm-see" type="button" aria-expanded="' + day + '" aria-controls="pm-stat">Переглянути результат<i data-lucide="chevron-down"></i></button></span><div class="pm-stat" id="pm-stat"' + (day ? '' : ' hidden') + '><b>Перегляди й повідомлення</b>' + stat + '</div>';
          $('button.pm-see', note).addEventListener('click', function () {
            var o = this.getAttribute('aria-expanded') !== 'true'; this.setAttribute('aria-expanded', String(o)); $('.pm-stat', note).hidden = !o;
          });
          }
        }
      }
    }

    /* каталог: підняте оголошення стає першим і має мітку «Платне підняття» (?up=jeans|hoodie) */
    if (page === 'catalog.html' && q.get('up')) {
      var RE = { jeans: /Levi/, hoodie: /Худі сіре/ }[q.get('up')];
      var cg = $('#grid') || $('main .grid');
      var cards = cg ? $$('.card', cg) : [];
      var mine = RE && cards.filter(function (c) { return RE.test(c.textContent); })[0];
      if (mine) {
        if (cards.indexOf(mine) < 4 && cards[4]) cards[4].after(mine);      /* до підняття — нижче в стрічці */
        var ttl = $('.title', mine);
        if (ttl && !$('.pm-paid', mine)) ttl.after(el('<div class="pm-paid" title="Продавець оплатив підняття. Оголошення піднялося на перше місце у стрічці категорії за сортуванням «Спочатку нові». Нові оголошення з’являються вище.">Платне підняття</div>'));
        var tw = document.createTreeWalker(mine, NodeFilter.SHOW_TEXT), tn;   /* час у картці — час підняття */
        while ((tn = tw.nextNode())) if (/·\s*(сьогодні|вчора)/.test(tn.nodeValue)) tn.nodeValue = tn.nodeValue.replace(/·.*$/, '· 14:32');
        setTimeout(function () {
          var all = $$('.card', cg), first = all.map(function (c) { return c.getBoundingClientRect(); });
          cg.insertBefore(mine, cg.firstChild);
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !mine.animate) return;
          all.forEach(function (c, i) {
            var l = c.getBoundingClientRect(), dx = first[i].left - l.left, dy = first[i].top - l.top;
            if (!dx && !dy) return;
            var me = c === mine;
            c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(' + dx / 2 + 'px,' + dy / 2 + 'px)' + (me ? ' scale(1.04)' : ''), offset: 0.5 }, { transform: 'none' }],
              { duration: me ? 900 : 700, delay: me ? 0 : 60, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
          });
        }, 900);
      }
    }
    /* каталог: ряд «Топ» — постійна частина каталогу категорії. У ньому оголошення, за які продавці оплатили «Топ на 7 днів»:
       до 4 на компʼютері, до 2 на телефоні; якщо оплачених немає (інші розділи, пошук, порожня видача) — ряду немає.
       Ряд лежить на підкладці з підписом «Оплачені оголошення»; на фото позначок немає (24.11.2026, вибір із трьох малюнків Codex — menu/codex/topmark-3.png).
       ?top=jeans|hoodie — своє оголошення після оплати стоїть у ряду першим і не повторюється у стрічці */
    if (page === 'catalog.html' && !q.get('q') && q.get('empty') !== '1' && (!q.get('cat') || q.get('cat') === 'women')) {
      var TOPS = [['jeans-light.jpg', '750', 'Джинси мом', 'Вживане · W30 L30', 'Львів · сьогодні'], ['it-scarf.jpg', '250', 'Шарф вовняний', 'Вживане', 'Харків · вчора'],
        ['jeans-black.jpg', '1 100', 'Джинси чорні слім', 'Вживане · W27 L32', 'Київ · сьогодні'], ['it-crossbody.jpg', '850', 'Сумка через плече, чорна', 'Вживане', 'Одеса · сьогодні']];
      var RT = { jeans: /Levi/, hoodie: /Худі сіре/ }[q.get('top')];
      var tg0 = $('#grid') || $('main .grid'), tc = tg0 ? $$('.card', tg0) : [];
      var tm = RT && tc.filter(function (c) { return RT.test(c.textContent); })[0];
      var tpl = tc.filter(function (c) { return !$('.state', c); })[0];
      if (tpl && !$('.pm-topg')) {
        var mark = function (k) {
          var sg = $('.segs', k); if (sg) sg.parentNode.removeChild(sg);
          var fv = $('.fav', k); if (fv) { fv.setAttribute('aria-pressed', 'false'); fv.setAttribute('aria-label', 'Додати в обране'); }
          return k;
        };
        var make = function (x) {
          var k = tpl.cloneNode(true), im = $('img', k), mt = $('.meta', k);
          im.src = 'assets/' + x[0].replace('.jpg', '-w.jpg'); im.setAttribute('data-base', 'assets/' + x[0]);
          $('.price', k).innerHTML = x[1].replace(/ /g, '&nbsp;') + '&nbsp;грн'; $('.title', k).textContent = x[2];
          var at = $('.attrs', k); if (at) at.textContent = x[3];
          if (mt && mt.lastChild) mt.lastChild.nodeValue = x[4];
          return mark(k);
        };
        var th = el('<div class="pm-toprow"><span><h2 class="pm-toph2" id="pm-toph2">Топ</h2><small class="pm-sub">Оплачені оголошення</small></span><button class="pm-why" type="button" aria-expanded="false" aria-controls="pm-whyt">Чому я це бачу?</button></div>');
        var tp = el('<section class="pm-toppanel" aria-labelledby="pm-toph2"></section>');
        var tw = el('<p class="pm-whyt" id="pm-whyt" hidden>Продавці оплатили просування цих оголошень. Вони показуються в ряду «Топ», якщо відповідають вибраній категорії та фільтрам.</p>');
        var tg = el('<div class="grid tight pm-topg"></div>');
        if (tm) { tg.appendChild(mark(tm.cloneNode(true))); tm.hidden = true; }
        TOPS.slice(0, tm ? 3 : 4).forEach(function (x) { tg.appendChild(make(x)); });
        tg0.before(tp); tp.appendChild(th); tp.appendChild(tw); tp.appendChild(tg);
        $('.pm-why', th).addEventListener('click', function () { var on = tw.hidden; tw.hidden = !on; this.setAttribute('aria-expanded', String(on)); });
        tg.addEventListener('click', function (e) { var f = e.target.closest('.fav'); if (!f) return; e.preventDefault(); f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true')); });
      }
    }
  })();
  /* ---- огляд 23.11 (2): активний розділ у шапці; «Поновити» — вторинна дія; «Написати в підтримку» вгорі «Допомоги» ---- */
  (function () {
    var cur = { 'favorites.html': 'favorites.html', 'chat.html': 'chat.html', 'notifications.html': 'notifications.html' }[page];
    if (cur) $$('.desk .icon-btn[href="' + cur + '"]').forEach(function (a) { a.setAttribute('aria-current', 'page'); });
    if (page === 'notifications.html') $$('#list .mini.hot').forEach(function (b) { if (/Поновити/.test(b.textContent)) b.classList.remove('hot'); });
    if (page === 'rules.html') {      /* «Платні послуги»: сюди ведуть «публічна оферта» й «Умови повернення коштів» з вікна оплати */
      var rh = $$('main.doc h2').filter(function (h) { return /Що буде за порушення/.test(h.textContent); })[0];
      if (rh && !$('#paid')) {
        rh.before(el('<h2 id="paid">Платні послуги</h2>'));
        rh.before(el('<p>Просування оголошення — платна послуга. Ви бачите ціну до оплати. Просування починається одразу після підтвердження оплати. Квитанцію надішлемо на вашу електронну пошту.</p>'));
        rh.before(el('<p>Якщо гроші списано, а просування не почалося, зверніться до служби підтримки. Ми перевіримо платіж і повернемо кошти.</p>'));
        if (location.hash === '#paid') $('#paid').scrollIntoView();
      }
    }
    if (page === 'help.html') {
      var hm = $('main.page.doc'), sup = $('#support');
      if (hm && sup && !$('#helptop')) {
        hm.insertBefore(el('<a class="helplink" id="helptop" href="#support"><i data-lucide="message-circle"></i>Написати в підтримку</a>'), hm.firstChild);
        $('#helptop').addEventListener('click', function (e) { e.preventDefault(); sup.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
      }
    }
  })();
  /* ---- огляд 23.11 (3): «Завершується…» в «Моїх оголошеннях» помітніше ---- */
  (function () {
    if (page === 'my.html') $$('.mrow .note').forEach(function (n) { if (/Завершується/.test(n.textContent)) n.classList.add('soon'); });
  })();
  /* ---- Місто людини чи речі ≠ місто для пошуку (23.11.2026). Раніше реєстрація, профіль і створення оголошення
          відкривали сторінку пошуку («Вся Україна») і після вибору викидали на головну — заповнене губилося ---- */
  (function () {
    var CITIES = ['Київ', 'Харків', 'Одеса', 'Дніпро', 'Львів', 'Запоріжжя', 'Кривий Ріг', 'Миколаїв', 'Вінниця', 'Полтава', 'Чернігів', 'Черкаси', 'Житомир', 'Суми', 'Івано-Франківськ', 'Тернопіль', 'Луцьк', 'Ужгород'];
    /* реєстрація: місто — у віконці на тому ж кроці, імʼя й пароль не губляться */
    if (page === 'login.html') {
      var rb = $('[data-step="3"] a.rowbtn[href="city.html"]');
      if (rb && !$('#mycity')) {
        var cb = el('<button class="rowbtn" type="button" id="mycity" aria-haspopup="dialog"><span>Обрати місто</span><i data-lucide="chevron-right"></i></button>');
        rb.replaceWith(cb);
        if (!$('.scrim')) document.body.appendChild(el('<div class="scrim"></div>'));
        var sh = el('<section class="sheet" id="citysh" role="dialog" aria-modal="true" aria-label="Оберіть місто"><div class="sheet-head"><h2>Оберіть місто</h2><button class="x" type="button" data-cityclose aria-label="Закрити"><i data-lucide="x"></i></button></div>'
          + '<div class="sheet-body"><form class="search cs-search" role="search" onsubmit="return false"><i data-lucide="search"></i><input type="search" id="csq" placeholder="Введіть назву міста" aria-label="Пошук міста" autocomplete="off"></form>'
          + '<div class="alist cs-list">' + CITIES.map(function (c) { return '<button class="lrow" type="button" data-c="' + c + '"><span class="t">' + c + '</span></button>'; }).join('') + '</div>'
          + '<p class="cs-none" id="csnone" hidden>Збігів не знайдено</p></div></section>');
        document.body.appendChild(sh);
        var csOpen = function () { $$('.sheet').forEach(function (s) { s.style.display = s === sh ? '' : 'none'; }); document.body.classList.add('sheet-on'); setTimeout(function () { var i = $('#csq'); if (i && wide.matches) i.focus(); }, 300); };
        var csClose = function () { document.body.classList.remove('sheet-on'); cb.focus(); };
        cb.addEventListener('click', csOpen);
        document.addEventListener('click', function (e) { if (e.target.closest('[data-cityclose]') || (e.target.classList.contains('scrim') && document.body.classList.contains('sheet-on'))) csClose(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('sheet-on')) csClose(); });
        $('#csq').addEventListener('input', function () {
          var v = this.value.trim().toLowerCase(), n = 0;
          $$('[data-c]', sh).forEach(function (r) { var on = r.dataset.c.toLowerCase().indexOf(v) === 0; r.hidden = !on; r.style.display = on ? '' : 'none'; if (on) n++; });
          $('#csnone').hidden = n > 0;
        });
        $$('[data-c]', sh).forEach(function (r) {
          r.addEventListener('click', function () {
            $('span', cb).textContent = r.dataset.c; cb.classList.add('chosen');
            $$('[data-c]', sh).forEach(function (x) { x.setAttribute('aria-current', String(x === r)); });
            csClose();
          });
        });
      }
    }
    /* профіль: та сама сторінка міст, але «ваше місто» — без «Вся Україна», вибір повертає в профіль */
    var BACK = { 'profile-edit.html': 'profile-edit.html' }[page];
    if (BACK) {
      $$('a.rowbtn[href="city.html"]').forEach(function (a) { a.setAttribute('href', 'city.html?for=me&back=' + encodeURIComponent(BACK)); });
      var picked = q.get('city');
      if (picked) $$('a.rowbtn[href^="city.html"] span').forEach(function (s) { s.textContent = picked; });
    }
    /* місто для пошуку: вибір повертає туди, звідки прийшли (каталог із фільтрами), а не завжди на головну */
    if (page === 'city.html' && q.get('for') !== 'me') {
      var cref = '';
      try { var ru = document.referrer ? new URL(document.referrer) : null; if (ru && ru.origin === location.origin && !/city\.html$/.test(ru.pathname)) cref = ru.pathname.split('/').pop() + ru.search; } catch (e) {}
      if (cref) {
        var withCity = function (u, c) { u = u.replace(/([?&])city=[^&]*&?/, '$1').replace(/[?&]$/, ''); return c ? u + (u.indexOf('?') >= 0 ? '&' : '?') + 'city=' + encodeURIComponent(c) : u; };
        $$('[data-city]').forEach(function (a) { var t = $('.t', a); a.setAttribute('href', withCity(cref, t ? t.textContent : '')); });
        var callA = $('[data-all]'); if (callA) callA.setAttribute('href', withCity(cref, ''));
      }
    }
    if (page === 'city.html' && q.get('for') === 'me') {
      var bk = q.get('back') || 'profile.html', all = $('[data-all]');
      if (all) { all.hidden = true; all.style.display = 'none'; }
      $$('[data-city]').forEach(function (a) { var t = $('.t', a); a.setAttribute('href', bk + (bk.indexOf('?') >= 0 ? '&' : '?') + 'city=' + encodeURIComponent(t ? t.textContent : '')); });
      var bx = $('#back'); if (bx) bx.setAttribute('href', bk);
      var cq = $('#q'); if (cq) cq.setAttribute('placeholder', 'Введіть назву міста');
    }
  })();
  /* ---- Поради щодо оголошення (24.11.2026; ТЗ: «Рекомендації щодо покращення оголошення»). Блок на сторінці свого
          оголошення й посилання «N порад» у «Моїх оголошеннях». Радимо лише те, чого AI сам зробити не може: ціна за ринком,
          заміри, опис, фото. Назву й опис AI пише сам під час створення, тож поради «уточніть назву» немає. Кожна порада —
          з цифрою або конкретною прогалиною, без відсотків і «шкал якості»; заброньовану річ до зниження ціни не підштовхуємо.
          Розклад і тексти — Codex (critique/codex/tips-plan.txt, tips-review.txt). Стилі — tools/studio.css ---- */
  (function () {
    var EDIT = 'create.html?step=2';
    var TIPS = {
      jeans: { name: 'Джинси Levi’s 501, W32 L32', price: '900', img: 'jeans-1.jpg', tips: [
        { t: 'Перегляньте ціну', why: 'Ціни в схожих оголошеннях на TRAD — 700–850 грн.', btn: 'Змінити ціну' }] },
      bag: { name: 'Сумка шкіряна, коричнева', price: '1 100', img: 'bag-w.jpg', tips: [
        { t: 'Додайте розміри й матеріал підкладки', why: 'В описі бракує 2 деталей: розмірів сумки й матеріалу підкладки.', btn: 'Доповнити опис' }] },
      hoodie: { name: 'Худі сіре, розмір L', price: '650', img: 'hoodie-w.jpg', tips: [
        { t: 'Перегляньте ціну', why: 'Ціни в схожих оголошеннях на TRAD — 480–600 грн.', btn: 'Змінити ціну' },
        { t: 'Додайте заміри', why: 'Укажіть ширину худі під пахвами та його довжину.', btn: 'Додати заміри' }] }
    };
    function word(n) { return n + (n === 1 ? ' порада' : n < 5 ? ' поради' : ' порад'); }
    function list(k) {
      var l = TIPS[k].tips;
      if (!l.length) return '<p class="tp-none">Поки що порад немає.</p>';
      return l.map(function (x) { return '<div class="tp-i"><b>' + x.t + '</b><p>' + x.why + '</p><a class="mini" href="' + EDIT + '">' + x.btn + '</a></div>'; }).join('');
    }
    /* своє оголошення: блок після кнопок «Редагувати» й «Просунути» (на телефоні — одразу після статистики) */
    if (page === 'product.html' && q.get('own') === '1') {
      var info = $('.pwrap main > .info');
      if (info && !$('#tips')) info.after(el('<section class="owntips" id="tips" aria-label="Рекомендації щодо оголошення"><div class="t">Рекомендації щодо оголошення</div>' + list('jeans') + '</section>'));
    }
    /* «Мої оголошення»: «N порад» у рядку → віконце з порадами щодо цієї речі */
    if (page === 'my.html') {
      var keyOf = function (r) { var n = $('.nm', r); n = n ? n.textContent : ''; return /Levi/.test(n) ? 'jeans' : /Сумка/.test(n) ? 'bag' : /Худі/.test(n) ? 'hoodie' : ''; };
      var rows = $$('[data-panel="active"] .mrow');
      if (rows.length && !$('#tipsh')) {
        var sh = el('<section class="sheet tp-sheet" id="tipsh" role="dialog" aria-modal="true" aria-label="Рекомендації щодо оголошення"><div class="sheet-head"><h2>Рекомендації щодо оголошення</h2><button class="x" type="button" data-tipclose aria-label="Закрити"><i data-lucide="x"></i></button></div><div class="sheet-body" id="tipsb"></div></section>');
        document.body.appendChild(sh);
        var cur = '';
        rows.forEach(function (r) {
          var k = keyOf(r); if (!TIPS[k] || !TIPS[k].tips.length) return;
          ($('.tp-row', r) || $('.b', r).appendChild(el('<div class="tp-row"></div>'))).appendChild(el('<button class="tp-link" type="button" data-tips="' + k + '"><i data-lucide="lightbulb"></i>' + word(TIPS[k].tips.length) + '</button>'));
        });
        var openT = function (k) {
          var d = TIPS[k]; cur = k;
          $('#tipsb').innerHTML = '<div class="tp-for"><img src="assets/' + d.img + '" alt=""><span><b>' + d.name + '</b><small class="num">' + d.price.replace(' ', ' ') + ' грн</small></span></div>' + list(k);
          $$('.sheet').forEach(function (s) { s.style.display = s === sh ? '' : 'none'; }); document.body.classList.add('sheet-on'); icons();
        };
        var closeT = function () { document.body.classList.remove('sheet-on'); $$('.sheet').forEach(function (s) { s.style.display = ''; }); var o = $('[data-tips="' + cur + '"]'); if (o) o.focus(); };
        document.addEventListener('click', function (e) {
          var b = e.target.closest('[data-tips]'); if (b) { openT(b.dataset.tips); return; }
          if (e.target.closest('[data-tipclose]')) closeT();
        });
      }
    }
  })();
  /* ---------- «Мої оголошення» → «Дії»: «Зняти з продажу» й «Видалити» справді прибирають рядок (раніше — лише плашка) ---------- */
  if (page === 'my.html') {
    var actRow = null;
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.mrow .more'); if (b) actRow = b.closest('.mrow'); }, true);
    var tabNum = function (t, d) { var n = document.querySelector('.tline [data-tab="' + t + '"] .num'); if (n) n.textContent = String(Math.max(0, (+n.textContent || 0) + d)); };
    [['Зняти з продажу', 'off'], ['Видалити', '']].forEach(function (p) {
      [].forEach.call(document.querySelectorAll('.sheet .lrow'), function (b) {
        var t = b.querySelector('.t'); if (!t || t.textContent.trim() !== p[0]) return;
        b.addEventListener('click', function () {
          var r = actRow; if (!r) return; var pan = r.closest('[data-panel]'), from = pan ? pan.getAttribute('data-panel') : 'active';
          r.style.transition = 'opacity .25s, transform .25s'; r.style.opacity = '0'; r.style.transform = 'translateX(12px)';
          setTimeout(function () {
            var to = p[1] && document.querySelector('[data-panel="' + p[1] + '"]');
            if (to) { r.style.opacity = ''; r.style.transform = ''; var em = to.querySelector('.empty'); if (em) em.hidden = true; to.prepend(r); tabNum(p[1], 1); } else r.remove();
            tabNum(from, -1);
          }, 260);
        });
      });
    });
  }

  /* ---------- Кабінет — один список (план навігації, етап 2, 28.11.2026). Меню під аватаром, бічне меню й «Профіль» телефона
     будуються з одного переліку: ті самі назви й порядок. Групи — Codex (critique/codex/nav2-copy.txt). ---------- */
  (function () {
    var TOP = [['chat.html', 'message-circle', 'Чат', '2 нових', '2'], ['notifications.html', 'bell', 'Сповіщення', ''], ['favorites.html', 'heart', 'Обране', '4', '4']];
    var GR = [
      ['Продаж', [['my.html', 'layout-list', 'Мої оголошення', '3 активні', '3'], ['ai-studio.html', 'sparkles', 'AI-студія', '']]],
      ['Профіль', [['seller.html?tab=reviews', 'star', 'Відгуки про мене', '4,8 · 12'], ['profile-edit.html', 'user-pen', 'Редагувати профіль', ''], ['verify.html', 'badge-check', 'Підтвердити особу', '']]],
      ['Налаштування', [['contacts.html', 'send', 'Способи зв’язку', 'Telegram, Viber'], ['security.html', 'shield-check', 'Вхід і безпека', '']]],
      ['Довідка', [['help.html', 'circle-help', 'Допомога', ''], ['rules.html', 'scroll-text', 'Правила', '']]]
    ];
    var LEGAL = [['terms.html', 'file-text', 'Умови використання', ''], ['privacy.html', 'lock', 'Політика конфіденційності', '']];
    var here = page === 'studio.html' ? 'ai-studio.html' : page;
    var cur = function (h) { return h.split('?')[0] === here ? ' aria-current="page"' : ''; };
    var item = function (r) { return '<a href="' + r[0] + '"' + cur(r[0]) + '><i data-lucide="' + r[1] + '"></i>' + r[2] + (r[4] ? '<small class="num">' + r[4] + '</small>' : '') + '</a>'; };
    var row = function (r) { return '<a class="lrow" href="' + r[0] + '"><i data-lucide="' + r[1] + '"></i><span class="t">' + r[2] + '</span>' + (r[3] ? '<span class="v num">' + r[3] + '</span>' : '') + '<i data-lucide="chevron-right"></i></a>'; };
    var menu = TOP.map(item).join('') + GR.map(function (g) { return '<div class="gh">' + g[0] + '</div>' + g[1].map(item).join(''); }).join('') + '<hr><a href="login.html"><i data-lucide="log-out"></i>Вийти</a>';
    var an = $('aside.acct nav');
    if (an) an.innerHTML = '<a href="profile.html"' + cur('profile.html') + '><i data-lucide="user"></i>Профіль</a>' + menu;
    var dr = $('#me .drop');
    if (dr) { var who = $('.who', dr); dr.innerHTML = ''; if (who) dr.appendChild(who); dr.insertAdjacentHTML('beforeend', menu); }
    if (page === 'profile.html') {
      var pm = $('main.page');
      if (pm && q.get('guest') === '1') {
        $$('nav.tabs .count, header .dot').forEach(function (x) { x.hidden = true; x.style.display = 'none'; });
        pm.innerHTML = '<div class="gst"><h1>Увійдіть до TRAD</h1><p>Увійдіть, щоб писати в чаті, зберігати обране й додавати оголошення.</p>'
          + '<a class="btn primary wide" href="login.html?next=profile.html"><i data-lucide="log-in"></i>Увійти</a></div>'
          + '<div class="group">' + [['how.html', 'compass', 'Як це працює', '']].concat(GR[3][1], LEGAL).map(row).join('') + '</div>';
      } else if (pm) {
        var keep = [].filter.call(pm.children, function (c) { return !c.classList.contains('group') && !(c.matches && c.matches('a.btn.ghost.wide[href="profile-edit.html"]')); });
        var out = $('a.btn.ghost.wide[href="login.html"]', pm);
        var html = '<div class="group">' + TOP.map(row).join('') + '</div>' + GR.map(function (g) {
          return '<h2 class="group-h">' + g[0] + '</h2><div class="group">' + g[1].concat(g[0] === 'Довідка' ? LEGAL : []).map(row).join('') + '</div>'; }).join('');
        pm.innerHTML = ''; keep.forEach(function (c) { pm.appendChild(c); });
        if (out) out.insertAdjacentHTML('beforebegin', html); else pm.insertAdjacentHTML('beforeend', html);
      }
    }
    /* каталог (компʼютер): «Усі категорії» першим у ряду швидких фільтрів — перехід в інший розділ без головної */
    var qf = $('.qflt');
    if (page === 'catalog.html' && qf && wide.matches && !$('.qcat', qf)) {
      var curc = q.get('cat') || 'women';
      var qc = el('<div class="ca qcat"><button class="qchip" type="button" aria-haspopup="true" aria-expanded="false"><i data-lucide="layout-grid"></i>Усі категорії<i data-lucide="chevron-down"></i></button><div class="drop mega" role="menu">'
        + CATS.map(function (c) { return '<div class="mcol"><a class="all' + (c[1] === curc ? '" aria-current="page' : '') + '" href="catalog.html?cat=' + c[1] + '">' + c[0] + '</a>'
          + c[3].map(function (n) { return '<a href="catalog.html?cat=' + c[1] + '&sub=' + encodeURIComponent(n) + '">' + n + '</a>'; }).join('') + '</div>'; }).join('') + '</div></div>');
      qf.insertBefore(qc, qf.firstChild); holder(qc);
    }
    /* каталог (компʼютер): блок «Категорії» першим у лівій колонці — як на рисунку власника refs/trad-gpt-catalog-desk.png */
    var sd = $('aside.side');
    if (page === 'catalog.html' && sd && !$('.fcats', sd)) {
      var cc = CATS.filter(function (c) { return c[1] === (q.get('cat') || 'women'); })[0] || CATS[0], picked = q.get('sub');
      var fc = el('<div class="fgroup fcats"><span class="lbl">Категорії</span><div class="cklist">' + cc[3].map(function (n) {
        return '<label class="ck"><input type="checkbox"' + (n === picked ? ' checked' : '') + '><span>' + n + '</span></label>'; }).join('')
        + '</div><a class="textlink" href="category.html?browse=1">Усі категорії</a></div>');
      var h2 = $('h2', sd); if (h2) h2.after(fc); else sd.insertBefore(fc, sd.firstChild);
      $$('input', fc).forEach(function (cb) { cb.addEventListener('change', function () {
        var n = cb.nextElementSibling.textContent;
        $$('nav.chips a, nav.chips button').forEach(function (ch) { if (ch.textContent.trim() === n) ch.click(); });
      }); });
    }
  })();
  icons();
})();
