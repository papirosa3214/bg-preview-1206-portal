/* Бизнесопора — «Пульт». Кабинет, маршрут, демо. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var flat = /[?&]flat\b/.test(location.search);
  if (flat) document.documentElement.style.scrollBehavior = 'auto';
  var view = new URLSearchParams(location.search).get('view');
  if (view) {
    window.addEventListener('load', function () {
      var t = document.getElementById(view) || document.querySelector('.' + view);
      if (!t) return;
      window.scrollTo(0, t.getBoundingClientRect().top + window.pageYOffset - 72);
    });
  }

  /* header */
  var header = document.getElementById('header');
  var themeSections = document.querySelectorAll('[data-theme]');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    var dark = false;
    for (var i = 0; i < themeSections.length; i++) {
      var r = themeSections[i].getBoundingClientRect();
      if (r.top <= 72 && r.bottom > 72) { dark = themeSections[i].getAttribute('data-theme') === 'dark'; break; }
    }
    header.classList.toggle('is-dark', dark);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* menu */
  var burger = document.getElementById('burger');
  var mmenu = document.getElementById('mmenu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    mmenu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  mmenu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mmenu.hidden) setMenu(false); });

  /* reveal */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || flat || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* app tabs */
  var panels = document.querySelectorAll('.panel');
  var railBtns = document.querySelectorAll('.railbtn[data-tab]');
  var crumbs = document.getElementById('crumbs');
  var labels = {
    deal: 'Заявка · BG-2481',
    docs: 'Документы · BG-2481',
    org: 'Организация · ООО «Вектор»',
    chat: 'Чат · BG-2481'
  };
  function showTab(name, scroll) {
    panels.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-panel') === name); });
    railBtns.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (crumbs) crumbs.textContent = labels[name] || labels.deal;
    if (scroll) {
      var target = document.getElementById('app');
      if (target) {
        var y = target.getBoundingClientRect().top + window.pageYOffset - 60;
        window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  }
  document.querySelectorAll('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab'), false); });
  });
  document.querySelectorAll('[data-app-tab]').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-app-tab'), true); });
  });
  document.querySelectorAll('[data-open-app]').forEach(function (b) {
    b.addEventListener('click', function () { if (!mmenu.hidden) setMenu(false); showTab('deal', true); });
  });

  /* route: vertical scroll -> horizontal track */
  var pin = document.getElementById('routePin');
  var track = document.getElementById('routeTrack');
  var viewport = document.getElementById('routeViewport');
  var bar = document.getElementById('routeBar');
  var num = document.getElementById('routeNum');
  var dots = document.querySelectorAll('#routeDots i');
  var routeTicking = false;

  function updateRoute() {
    if (!pin || !track || !viewport) return;
    if (window.innerWidth <= 900 || reduce) {
      track.style.transform = '';
      return;
    }
    var rect = pin.getBoundingClientRect();
    var distance = pin.offsetHeight - window.innerHeight;
    var raw = distance > 0 ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;
    var p = Math.min(1, Math.max(0, (raw - 0.1) / 0.8));
    var max = Math.max(0, track.scrollWidth - viewport.clientWidth);
    track.style.transform = 'translate3d(' + (-p * max).toFixed(2) + 'px,0,0)';
    if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    if (num) num.textContent = String(Math.min(5, Math.floor(p * 4.999) + 1)).padStart(2, '0');
    dots.forEach(function (d, i) { d.classList.toggle('is-on', i === Math.min(4, Math.floor(p * 4.999))); });
  }
  function requestRoute() {
    if (routeTicking) return;
    routeTicking = true;
    requestAnimationFrame(function () { updateRoute(); routeTicking = false; });
  }
  window.addEventListener('scroll', requestRoute, { passive: true });
  window.addEventListener('resize', requestRoute);
  updateRoute();

  /* anchors with header offset */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      if (!mmenu.hidden) setMenu(false);
      var y = t.getBoundingClientRect().top + window.pageYOffset - 56;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* forms */
  var form = document.getElementById('accessForm');
  if (form) {
    var status = document.getElementById('accessStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('input[name="name"]');
      var phone = form.querySelector('input[name="phone"]');
      if (!name.value.trim()) { status.textContent = 'Напишите имя.'; name.focus(); return; }
      if (phone.value.replace(/\D/g, '').length < 10) { status.textContent = 'Проверьте телефон.'; phone.focus(); return; }
      status.textContent = 'Это демонстрационный макет: данные не отправлены.';
      form.classList.add('is-sent');
    });
  }
})();
