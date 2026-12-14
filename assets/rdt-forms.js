(function () {
  var EMAIL = 'rdtgroup@mail.ru';

  function pick(fd, names) {
    for (var i = 0; i < names.length; i++) {
      try {
        var v = fd.get(names[i]);
        if (v && String(v).trim()) return String(v).trim();
      } catch (e) {}
    }
    return '';
  }

  function show(form, text, ok) {
    var old = form.querySelector('.rdt-form-note');
    if (old) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.className = 'rdt-form-note';
    el.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:14px;line-height:1.4;' +
      (ok ? 'background:rgba(200,247,81,.14);color:#dfe8cf;' : 'background:rgba(255,90,90,.15);color:#ffd7d7;');
    el.textContent = text;
    form.appendChild(el);
  }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.classList) return;
    if (!(form.classList.contains('t-form') || form.classList.contains('lead-cp__form'))) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();

    var fd = null;
    try { fd = new FormData(form); } catch (err) {}
    var name = '', phone = '', email = '', site = '';
    if (fd) {
      name = pick(fd, ['name', 'Name']);
      phone = pick(fd, ['phone', 'Phone']);
      email = pick(fd, ['email', 'Email']);
      site = pick(fd, ['site', 'Site', 'company', 'Company']);
    }
    if (!name || !phone) {
      show(form, 'Напишите имя и телефон — так быстрее свяжемся.', false);
      return;
    }
    var lines = ['Новая заявка с сайта RDT-IT.by', '', 'Имя: ' + name, 'Телефон: ' + phone];
    if (email) lines.push('Email: ' + email);
    if (site) lines.push('Сайт организации: ' + site);
    lines.push('', 'Страница: ' + location.href);
    var href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('Заявка с сайта RDT-IT.by') +
      '&body=' + encodeURIComponent(lines.join('\n'));
    if (window.ym && window.RDT_YM_ID) { try { window.ym(window.RDT_YM_ID, 'reachGoal', 'lead_form'); } catch (err) {} }
    show(form, 'Открываю почтовый клиент — останется нажать «Отправить». Если письмо не открылось, позвоните: +375 (44) 743-33-47 или +375 (25) 654-23-61.', true);
    window.location.href = href;
  }, true);

  // цели: клик по телефону и почте
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], a[href^="mailto:"]') : null;
    if (!a || !window.ym || !window.RDT_YM_ID) return;
    try {
      var goal = a.getAttribute('href').indexOf('tel:') === 0 ? 'phone_click' : 'email_click';
      window.ym(window.RDT_YM_ID, 'reachGoal', goal);
    } catch (err) {}
  }, true);
})();
