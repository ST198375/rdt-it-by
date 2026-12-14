(function () {
  'use strict';

  var COLOR = '112,132,166';
  var MAX_DIST = 500;
  var MAX_PARTICLES = 40;
  var DENSITY = 42000;   // px² per particle
  var MIN_COUNT = 6;
  var MAX_COUNT = 30;

  var items = [];
  var started = false;

  function isWhite(color) {
    return color === 'rgb(255, 255, 255)';
  }

  function effectiveBg(el) {
    var node = el;
    while (node && node.nodeType === 1) {
      var cs = getComputedStyle(node);
      var bg = cs.backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
      node = node.parentElement;
    }
    return 'rgb(255, 255, 255)';
  }

  function makeCanvas(item) {
    var canvas = document.createElement('canvas');
    canvas.className = 'aiva-particles';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    item.wrap.insertBefore(canvas, item.wrap.firstChild);
    return canvas;
  }

  function countFor(w, h) {
    var n = Math.round((w * h) / DENSITY);
    if (n < MIN_COUNT) n = MIN_COUNT;
    if (n > MAX_COUNT) n = MAX_COUNT;
    return n;
  }

  function initOne(wrap, kind) {
    if (!wrap || wrap.getAttribute('data-aiva-particles')) return null;
    var h = wrap.clientHeight || 0;
    var w = wrap.clientWidth || 0;
    if (h < 100 || w < 100) return null;

    var cs = getComputedStyle(wrap);
    if (cs.backgroundImage !== 'none') return null;

    if (kind === 'artboard') {
      if (!isWhite(cs.backgroundColor) && !isWhite(effectiveBg(wrap))) return null;
      var carrier = wrap.querySelector('.t396__carrier');
      if (carrier && getComputedStyle(carrier).backgroundImage !== 'none') return null;
    } else {
      if (!isWhite(effectiveBg(wrap))) return null;
      if (wrap.querySelector('.aiva-particles')) return null;
      if (cs.position === 'static') wrap.style.position = 'relative';
      if (!wrap.style.zIndex) wrap.style.zIndex = '0';
    }

    if (cs.position === 'static') wrap.style.position = 'relative';

    var item = {
      wrap: wrap,
      canvas: null,
      ctx: null,
      particles: [],
      w: 0,
      h: 0,
      dpr: window.devicePixelRatio || 1
    };
    item.canvas = makeCanvas(item);
    item.canvas.style.zIndex = kind === 'artboard' ? '0' : '-1';
    item.ctx = item.canvas.getContext('2d');
    wrap.setAttribute('data-aiva-particles', '1');

    resize(item);
    createParticles(item);
    bindClick(item);
    items.push(item);
    return item;
  }

  function init() {
    var boards = document.querySelectorAll('.t396__artboard');
    for (var i = 0; i < boards.length; i++) initOne(boards[i], 'artboard');

    var recs = document.querySelectorAll('.t-rec');
    for (var j = 0; j < recs.length; j++) {
      var rec = recs[j];
      if (rec.querySelector('.t396__artboard')) continue;
      initOne(rec, 'section');
    }

    var custom = document.querySelectorAll('.aiva-section-search, .aiva-split, .lead-cp, .clients-strip, .aiva-facts-copy');
    for (var c = 0; c < custom.length; c++) initOne(custom[c], 'section');

    window.__aivaParticles = items;
    if (!started && items.length) {
      started = true;
      requestAnimationFrame(draw);
    }
  }

  function resize(item) {
    var w = item.wrap.clientWidth || 1;
    var h = item.wrap.clientHeight || 1;
    item.w = w;
    item.h = h;
    item.canvas.width = Math.round(w * item.dpr);
    item.canvas.height = Math.round(h * item.dpr);
    item.ctx.setTransform(item.dpr, 0, 0, item.dpr, 0, 0);
  }

  function createParticles(item) {
    item.particles = [];
    var n = countFor(item.w, item.h);
    for (var i = 0; i < n; i++) {
      item.particles.push({
        x: Math.random() * item.w,
        y: Math.random() * item.h,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: 2 + Math.random() * 2
      });
    }
  }

  function bindClick(item) {
    item.wrap.addEventListener('click', function (e) {
      if (e.target.closest('a,button,input,textarea,select,label')) return;
      var rect = item.wrap.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > item.w || y > item.h) return;
      for (var i = 0; i < 2; i++) {
        item.particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          r: 2 + Math.random() * 2
        });
      }
      if (item.particles.length > MAX_PARTICLES) {
        item.particles.splice(0, item.particles.length - MAX_PARTICLES);
      }
    });
  }

  function draw() {
    for (var k = 0; k < items.length; k++) {
      var item = items[k];
      var ctx = item.ctx;
      var w = item.w;
      var h = item.h;
      ctx.clearRect(0, 0, w, h);
      var ps = item.particles;

      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
      }

      ctx.lineWidth = 1;
      for (var a = 0; a < ps.length; a++) {
        for (var b = a + 1; b < ps.length; b++) {
          var dx = ps[a].x - ps[b].x;
          var dy = ps[a].y - ps[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            var alpha = 0.45 * (1 - dist / MAX_DIST);
            ctx.strokeStyle = 'rgba(' + COLOR + ',' + alpha.toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(ps[a].x, ps[a].y);
            ctx.lineTo(ps[b].x, ps[b].y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = 'rgba(' + COLOR + ',0.45)';
      for (var j = 0; j < ps.length; j++) {
        ctx.beginPath();
        ctx.arc(ps[j].x, ps[j].y, ps[j].r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  }

  function boot() {
    init();
    if (!window.__aivaParticlesTimer) {
      window.__aivaParticlesTimer = setInterval(init, 1500);
      setTimeout(function () {
        clearInterval(window.__aivaParticlesTimer);
        window.__aivaParticlesTimer = null;
        init();
      }, 15000);
    }
  }

  window.addEventListener('load', boot);
  window.addEventListener('resize', function () {
    for (var i = 0; i < items.length; i++) {
      resize(items[i]);
      createParticles(items[i]);
    }
  });
})();
