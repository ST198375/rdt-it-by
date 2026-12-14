// DARA-IT — электрические частицы на тёмных блоках (как на dara-stroy.ru)
(function () {
  'use strict';
  if (window.__daraItParticles) return;
  window.__daraItParticles = true;

  var COLOR = '64,196,255';
  var MAX_DIST = 170;
  var MAX = 90;

  function init(el) {
    if (!el || el.querySelector('canvas.fx-canvas')) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas';
    canvas.style.cssText = 'position:absolute;inset:0;z-index:1;pointer-events:none;';
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, pts = [];

    function resize() {
      var r = el.getBoundingClientRect();
      W = Math.round(r.width); H = Math.round(r.height);
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(24, Math.min(MAX, Math.round((W * H) / 16000)));
      pts = [];
      for (var i = 0; i < n; i++) pts.push(spawn());
    }

    function spawn(x, y) {
      return {
        x: (x == null) ? Math.random() * W : x,
        y: (y == null) ? Math.random() * H : y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.4 + Math.random() * 2.2
      };
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var i, j;
      for (i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
      }
      ctx.lineWidth = 0.8;
      for (i = 0; i < pts.length; i++) {
        for (j = i + 1; j < pts.length; j++) {
          var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < MAX_DIST) {
            ctx.strokeStyle = 'rgba(' + COLOR + ',' + (0.35 * (1 - d / MAX_DIST)).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      }
      ctx.shadowColor = 'rgba(' + COLOR + ',0.9)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(' + COLOR + ',0.8)';
      for (i = 0; i < pts.length; i++) {
        ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, pts[i].r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
      requestAnimationFrame(draw);
    }

    el.addEventListener('click', function (e) {
      var r = el.getBoundingClientRect();
      for (var i = 0; i < 3; i++) {
        pts.push(spawn(e.clientX - r.left + (Math.random() - 0.5) * 12, e.clientY - r.top + (Math.random() - 0.5) * 12));
      }
      if (pts.length > MAX + 30) pts.splice(0, pts.length - (MAX + 30));
    });

    resize();
    window.addEventListener('resize', resize);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(draw);
  }

  function boot() {
    var blocks = document.querySelectorAll('.aiva-hero2');
    for (var i = 0; i < blocks.length; i++) init(blocks[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
