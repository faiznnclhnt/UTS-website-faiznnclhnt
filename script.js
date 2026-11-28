/* ============================================================
   Faaizun — interaction layer
   cursor · parallax · tilt · reveal · theme · progress
   ============================================================ */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = reduceMQ.matches;
  var fine = fineMQ.matches;

  /* ---------- theme ---------- */

  var nav = document.querySelector('header nav');
  if (nav) {
    var themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'theme-toggle';
    themeBtn.innerHTML =
      '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="4"/>' +
        '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>' +
      '</svg>' +
      '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z"/>' +
      '</svg>';
    nav.appendChild(themeBtn);

    var isDark = function () {
      return root.dataset.theme
        ? root.dataset.theme === 'dark'
        : window.matchMedia('(prefers-color-scheme: dark)').matches;
    };
    var syncTheme = function () {
      var label = isDark() ? 'Aktifkan tema terang' : 'Aktifkan tema gelap';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    };
    syncTheme();

    themeBtn.addEventListener('click', function () {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      syncTheme();
    });

    var schemeMQ = window.matchMedia('(prefers-color-scheme: dark)');
    if (schemeMQ.addEventListener) schemeMQ.addEventListener('change', syncTheme);
  }

  /* ---------- progress bar + back to top ---------- */

  var bar = document.createElement('div');
  bar.id = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  var header = document.querySelector('header');

  var topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'to-top';
  topBtn.setAttribute('aria-label', 'Kembali ke atas');
  topBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 19V5M5 12l7-7 7 7"/>' +
    '</svg>';
  document.body.appendChild(topBtn);

  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  var ticking = false;
  function onScroll() {
    var y = window.scrollY || root.scrollTop || 0;
    var max = root.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (header) header.classList.toggle('scrolled', y > 8);
    topBtn.classList.toggle('show', y > 620);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- custom cursor ---------- */

  if (fine && !reduce) {
    document.body.classList.add('custom-cursor-on');

    var dot = document.createElement('div');
    dot.className = 'cursor-dot off';
    dot.setAttribute('aria-hidden', 'true');
    var ring = document.createElement('div');
    ring.className = 'cursor-ring off';
    ring.setAttribute('aria-hidden', 'true');
    var ringLabel = document.createElement('span');
    ringLabel.className = 'cursor-label';
    ring.appendChild(ringLabel);
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    /* particle trail on canvas */

    var canvas = document.createElement('canvas');
    canvas.className = 'trail-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function sizeCanvas() {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    var palette = [[179, 32, 62], [79, 134, 171], [223, 163, 75], [240, 246, 250]];
    var parts = [];
    var trailRaf = 0;

    function pushPart(p) {
      parts.push(p);
      if (parts.length > 150) parts.splice(0, parts.length - 150);
      if (!trailRaf) trailRaf = requestAnimationFrame(drawTrail);
    }

    function spawnTrail(x, y, speed) {
      if (document.body.classList.contains('modal-open')) return;
      var n = speed > 26 ? 2 : 1;
      for (var i = 0; i < n; i++) {
        pushPart({
          x: x + (Math.random() - 0.5) * 9,
          y: y + (Math.random() - 0.5) * 9,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9 + 0.25,
          r: 1.5 + Math.random() * 2.6,
          life: 1,
          decay: 0.022 + Math.random() * 0.02,
          c: palette[(Math.random() * palette.length) | 0]
        });
      }
    }

    function burst(x, y) {
      for (var i = 0; i < 14; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 1 + Math.random() * 3.6;
        pushPart({
          x: x,
          y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: 1.3 + Math.random() * 2,
          life: 1,
          decay: 0.028 + Math.random() * 0.018,
          c: palette[(Math.random() * palette.length) | 0]
        });
      }
    }

    function drawTrail() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life -= p.decay;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + (p.life * 0.5) + ')';
        ctx.arc(p.x, p.y, p.r * (0.35 + p.life * 0.65), 0, Math.PI * 2);
        ctx.fill();
      }
      if (parts.length) {
        trailRaf = requestAnimationFrame(drawTrail);
      } else {
        trailRaf = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    /* ring follows with lag and stretches with velocity */

    var tx = window.innerWidth / 2;
    var ty = window.innerHeight / 2;
    var cx = tx;
    var cy = ty;
    var moveX = 0;
    var moveY = 0;
    var raf = 0;

    function follow() {
      var dx = tx - cx;
      var dy = ty - cy;
      var speed = Math.min(Math.sqrt(dx * dx + dy * dy), 110);
      cx += dx * 0.16;
      cy += dy * 0.16;
      if (ring.classList.contains('label')) {
        ring.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%)';
      } else {
        var stretch = 1 + Math.min(speed * 0.0024, 0.34);
        var squash = 1 - Math.min(speed * 0.001, 0.15);
        var angle = Math.atan2(moveY, moveX) * 180 / Math.PI;
        ring.style.transform =
          'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%) rotate(' + angle + 'deg) scale(' + stretch + ',' + squash + ')';
      }
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
        raf = requestAnimationFrame(follow);
      } else {
        raf = 0;
      }
    }

    window.addEventListener('pointermove', function (e) {
      moveX = e.clientX - tx;
      moveY = e.clientY - ty;
      tx = e.clientX;
      ty = e.clientY;
      dot.classList.remove('off');
      ring.classList.remove('off');
      var d = Math.min(Math.sqrt(moveX * moveX + moveY * moveY), 90);
      var angle = Math.atan2(moveY, moveX) * 180 / Math.PI;
      dot.style.transform =
        'translate3d(' + tx + 'px,' + ty + 'px,0) translate(-50%,-50%) rotate(' + angle + 'deg) scale(' +
        (1 + Math.min(d * 0.004, 0.85)) + ',' + (1 - Math.min(d * 0.0015, 0.32)) + ')';
      if (!raf) raf = requestAnimationFrame(follow);
      spawnTrail(e.clientX, e.clientY, d);
    }, { passive: true });

    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var label = '';
      if (t.closest('.t')) label = 'Lihat';
      else if (t.closest('input, textarea, label')) label = 'Tulis';
      else if (t.closest('a, button')) label = 'Buka';
      ringLabel.textContent = label;
      ring.classList.toggle('label', !!label);
      ring.classList.toggle('hot', !label && !!t.closest('a, button, input, textarea, select, label'));
      if (label) ring.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%)';
    });

    window.addEventListener('pointerdown', function (e) {
      ring.classList.add('press');
      var wave = document.createElement('span');
      wave.className = 'cursor-wave';
      wave.style.left = e.clientX + 'px';
      wave.style.top = e.clientY + 'px';
      document.body.appendChild(wave);
      setTimeout(function () { wave.remove(); }, 800);
      burst(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', function () { ring.classList.remove('press'); });
    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget) {
        dot.classList.add('off');
        ring.classList.add('off');
        ring.classList.remove('label');
        ringLabel.textContent = '';
      }
    });
    document.addEventListener('mouseover', function () {
      dot.classList.remove('off');
      ring.classList.remove('off');
    });
  }

  /* ---------- magnetic buttons ---------- */

  if (fine && !reduce) {
    document.querySelectorAll('.btn, .logo').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var mx = (e.clientX - r.left - r.width / 2) * 0.12;
        var my = (e.clientY - r.top - r.height / 2) * 0.18;
        el.style.setProperty('--mx', mx.toFixed(1) + 'px');
        el.style.setProperty('--my', my.toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  /* ---------- 3D tilt + inner photo parallax on gallery cards ---------- */

  if (fine && !reduce) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.t');
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      card.style.setProperty('--ix', ((0.5 - px) * 12).toFixed(1) + 'px');
      card.style.setProperty('--iy', ((0.5 - py) * 12).toFixed(1) + 'px');
    }, { passive: true });

    document.addEventListener('pointerout', function (e) {
      var card = e.target.closest && e.target.closest('.t');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--ix', '0px');
        card.style.setProperty('--iy', '0px');
      }
    });
  }

  /* ---------- hero cover parallax ---------- */

  var hero = document.querySelector('.hero');
  var cover = document.querySelector('.cover');
  if (hero && cover && fine && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      cover.style.setProperty('--px', (px * 16).toFixed(2) + 'px');
      cover.style.setProperty('--py', (py * 16).toFixed(2) + 'px');
      cover.style.setProperty('--crx', (py * -4).toFixed(2) + 'deg');
      cover.style.setProperty('--cry', (px * 5).toFixed(2) + 'deg');
      cover.style.setProperty('--ix', (px * -12).toFixed(2) + 'px');
      cover.style.setProperty('--iy', (py * -12).toFixed(2) + 'px');
    });
    hero.addEventListener('pointerleave', function () {
      cover.style.setProperty('--px', '0px');
      cover.style.setProperty('--py', '0px');
      cover.style.setProperty('--crx', '0deg');
      cover.style.setProperty('--cry', '0deg');
      cover.style.setProperty('--ix', '0px');
      cover.style.setProperty('--iy', '0px');
    });
  }

  /* ---------- lightbox photo parallax ---------- */

  var bigBox = document.querySelector('.big');
  if (bigBox && fine && !reduce) {
    bigBox.addEventListener('pointermove', function (e) {
      var r = bigBox.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      bigBox.style.setProperty('--bx', (px * -20).toFixed(1) + 'px');
      bigBox.style.setProperty('--by', (py * -20).toFixed(1) + 'px');
    });
    bigBox.addEventListener('pointerleave', function () {
      bigBox.style.setProperty('--bx', '0px');
      bigBox.style.setProperty('--by', '0px');
    });
  }

  /* ---------- split headings into animated words ---------- */

  document.querySelectorAll('[data-split]').forEach(function (el) {
    if (el.dataset.split === 'done') return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var texts = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.trim()) texts.push(walker.currentNode);
    }
    var index = 0;
    texts.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (!part.trim()) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        var word = document.createElement('span');
        word.className = 'wrd';
        var inner = document.createElement('span');
        inner.className = 'wrd-in';
        inner.textContent = part;
        inner.style.setProperty('--i', index++);
        word.appendChild(inner);
        frag.appendChild(word);
      });
      node.parentNode.replaceChild(frag, node);
    });
    el.dataset.split = 'done';
  });

  /* ---------- cursor text bloom ---------- */

  if (fine && !reduce) {
    var bloomItems = [];

    function wrapBloomWords(el, strength) {
      if (el.dataset.bloomed === 'done' || el.childElementCount > 0) return;
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var nodes = [];
      while (walker.nextNode()) {
        if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
      }
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
          var word = document.createElement('span');
          word.className = 'tw';
          word.textContent = part;
          frag.appendChild(word);
        });
        node.parentNode.replaceChild(frag, node);
      });
      el.dataset.bloomed = 'done';
      el.querySelectorAll('.tw').forEach(function (w) { bloomItems.push({ el: w, s: strength }); });
    }

    document.querySelectorAll('[data-split] .wrd').forEach(function (w) {
      var inner = w.querySelector('.wrd-in');
      if (inner) {
        inner.addEventListener('animationend', function (e) {
          if (e.animationName === 'wordUp') w.classList.add('done');
        });
      }
      bloomItems.push({ el: w, s: 1 });
    });
    setTimeout(function () {
      document.querySelectorAll('[data-split] .wrd').forEach(function (w) { w.classList.add('done'); });
    }, 1800);

    document.querySelectorAll('.about h2, .info a').forEach(function (el) { wrapBloomWords(el, 1); });
    document.querySelectorAll('.hero p, .about p').forEach(function (el) { wrapBloomWords(el, 0.35); });
    document.querySelectorAll('.ph p').forEach(function (el) { wrapBloomWords(el, 0.4); });

    var bx = -9999;
    var by = -9999;
    var bframe = 0;
    var brects = [];

    function bloomTick() {
      bframe = 0;
      /* read pass */
      for (var i = 0; i < bloomItems.length; i++) {
        brects[i] = bloomItems[i].el.getBoundingClientRect();
      }
      /* write pass */
      for (var j = 0; j < bloomItems.length; j++) {
        var item = bloomItems[j];
        var el = item.el;
        var s = item.s;
        var r = brects[j];
        if (!r.width) continue;
        var dx = bx - (r.left + r.width / 2);
        var dy = by - (r.top + r.height / 2);
        var dist = Math.sqrt(dx * dx + dy * dy);
        var radius = Math.min(280, Math.max(150, r.width * 0.5 + 90));
        var f = 1 - dist / radius;
        if (f < 0.001) {
          if (el.classList.contains('bloom')) {
            el.classList.remove('bloom');
            el.style.transform = '';
            el.style.setProperty('--f', '0');
          }
          continue;
        }
        f = Math.min(f, 1);
        f = f * f * (3 - 2 * f);
        var a = f * s;
        var nx = dist > 1 ? dx / dist : 0;
        var ny = dist > 1 ? dy / dist : 0;
        if (s >= 0.9) {
          el.style.transform =
            'translate3d(' + (-nx * 9 * a).toFixed(1) + 'px,' + (-ny * 7 * a - 9 * a).toFixed(1) + 'px,0) ' +
            'rotate(' + (-nx * 2.4 * a).toFixed(2) + 'deg) scale(' + (1 + a * 0.075).toFixed(3) + ')';
          el.classList.add('bloom');
        } else {
          el.style.transform =
            'translate3d(0,' + (-9 * a).toFixed(1) + 'px,0) scale(' + (1 + a * 0.06).toFixed(3) + ')';
          el.classList.remove('bloom');
        }
        el.style.setProperty('--f', (a * 0.9).toFixed(3));
      }
    }

    function queueBloom() {
      if (!bframe) bframe = requestAnimationFrame(bloomTick);
    }

    document.addEventListener('pointermove', function (e) {
      bx = e.clientX;
      by = e.clientY;
      queueBloom();
    }, { passive: true });

    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget) {
        bx = -9999;
        by = -9999;
        queueBloom();
      }
    });
  }

  /* ---------- scroll reveal ---------- */

  var reveals = document.querySelectorAll('[data-reveal]');
  var cards = document.querySelectorAll('.t');

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    reveals.forEach(function (el) { io.observe(el); });

    var grid = document.getElementById('grid');
    function observeCards() {
      if (!grid) return;
      Array.prototype.forEach.call(grid.children, function (el, i) {
        if (el.classList && el.classList.contains('t') && !el.dataset.observed) {
          el.dataset.observed = '1';
          el.style.setProperty('--d', (i % 8) * 60 + 'ms');
          io.observe(el);
        }
      });
    }
    observeCards();
    if (grid) new MutationObserver(observeCards).observe(grid, { childList: true });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
    Array.prototype.forEach.call(cards, function (el) { el.classList.add('in'); });
  }

  /* ---------- ripple on buttons ---------- */

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.btn');
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    var localX = e.detail ? e.clientX - r.left : r.width / 2;
    var localY = e.detail ? e.clientY - r.top : r.height / 2;
    var drop = document.createElement('span');
    drop.className = 'ripple';
    drop.style.left = localX + 'px';
    drop.style.top = localY + 'px';
    btn.appendChild(drop);
    setTimeout(function () { drop.remove(); }, 720);
  });

  /* ---------- nav text scramble ---------- */

  if (fine && !reduce) {
    var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>';
    document.querySelectorAll('header nav a').forEach(function (link) {
      var original = link.textContent;
      var timer = 0;
      var frame = 0;
      link.addEventListener('pointerenter', function () {
        if (timer) return;
        frame = 0;
        timer = setInterval(function () {
          frame++;
          var out = '';
          for (var i = 0; i < original.length; i++) {
            var ch = original.charAt(i);
            if (ch === ' ') { out += ' '; continue; }
            out += frame > (original.length - i) * 2.4 ? ch : glyphs.charAt((Math.random() * glyphs.length) | 0);
          }
          link.textContent = out;
          if (frame > original.length * 2.4 + 2) {
            clearInterval(timer);
            timer = 0;
            link.textContent = original;
          }
        }, 34);
      });
      link.addEventListener('pointerleave', function () {
        if (timer) { clearInterval(timer); timer = 0; }
        link.textContent = original;
      });
    });
  }

  /* ---------- native cursor over open dialog ---------- */

  var dialogs = document.querySelectorAll('dialog');
  if (dialogs.length) {
    var syncModal = function () {
      document.body.classList.toggle('modal-open', !!document.querySelector('dialog[open]'));
    };
    dialogs.forEach(function (d) {
      new MutationObserver(syncModal).observe(d, { attributes: true, attributeFilter: ['open'] });
    });
    syncModal();
  }

})();
