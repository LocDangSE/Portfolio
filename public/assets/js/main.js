(function () {
  'use strict';

  var root = document.documentElement;
  var motion = root.classList.contains('motion');
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Theme toggle (circular reveal via View Transitions when supported) ---------- */
  var toggle = $('#theme-toggle');

  function currentTheme() {
    return root.getAttribute('data-theme') || (darkQuery.matches ? 'dark' : 'light');
  }
  function syncToggle() {
    if (!toggle) return;
    var t = currentTheme();
    toggle.setAttribute('data-mode', t);
    toggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  function applyTheme(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
    syncToggle();
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      if (!motion || !document.startViewTransition) { applyTheme(next); return; }

      var r = toggle.getBoundingClientRect();
      var x = r.left + r.width / 2;
      var y = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var vt = document.startViewTransition(function () { applyTheme(next); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 600, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () { /* transition skipped */ });
    });
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', syncToggle);
    syncToggle();
  }

  /* ---------- Copy email ---------- */
  var copyBtn = $('#copy-email');
  var copyOut = $('#copy-status');
  if (copyBtn && copyOut) {
    var label = copyBtn.textContent;
    var resetTimer;
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      function show(msg, ok) {
        copyOut.textContent = msg;
        copyOut.classList.remove('flash');
        void copyOut.offsetWidth; // restart the animation
        copyOut.classList.add('flash');
        if (ok) {
          copyBtn.textContent = 'Copied ✓';
          copyBtn.classList.add('done');
          clearTimeout(resetTimer);
          resetTimer = setTimeout(function () { copyBtn.textContent = label; copyBtn.classList.remove('done'); }, 1800);
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { show('Copied ' + email, true); }, function () { show(email); });
      } else {
        show(email);
      }
    });
  }

  /* ---------- Scroll: progress bar, sticky bar shadow, back-to-top, active nav link ---------- */
  var scroller = document.scrollingElement || document.documentElement;
  var bar = $('.bar');
  var progress = $('.progress span');
  var toTop = $('#to-top');
  var nav = $('.bar nav');
  var navLinks = $$('.bar nav a[href^="#"]');
  var targets = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var activeIndex = -2;

  function updateSpy() {
    var line = innerHeight * 0.4;
    var idx = -1;
    targets.forEach(function (el, i) { if (el && el.getBoundingClientRect().top <= line) idx = i; });
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) idx = targets.length - 1;
    if (idx === activeIndex) return;
    activeIndex = idx;
    navLinks.forEach(function (a, i) {
      var on = i === idx;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    // keep the active link visible in the horizontally scrolling mobile nav
    if (idx >= 0 && nav && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: navLinks[idx].offsetLeft - nav.offsetLeft - 16, behavior: motion ? 'smooth' : 'auto' });
    }
  }

  var ticking = false;
  function onScroll() {
    var y = scroller.scrollTop;
    var max = scroller.scrollHeight - scroller.clientHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (bar) bar.classList.toggle('scrolled', y > 8);
    if (toTop) toTop.classList.toggle('show', y > 700);
    updateSpy();
    ticking = false;
  }
  function requestScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }
  addEventListener('scroll', requestScroll, { passive: true });
  addEventListener('resize', requestScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' });
      var hero = $('#hero');
      if (hero) hero.focus({ preventScroll: true });
    });
  }

  /* ---------- Scroll reveal ---------- */
  if (motion && 'IntersectionObserver' in window) {
    var items = $$('.sec-head, .sec-body > .side, .case .intro, .case .note, .case h3.sub, .contact .wrap > *');
    $$('.tech, .outcomes, .stack, .grid3').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty('--i', Math.min(i, 12));
        items.push(child);
      });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('in');
        // hand the element back to its own hover transitions once it has settled
        setTimeout(function () {
          el.classList.remove('reveal', 'in');
          el.style.removeProperty('--i');
        }, 2000);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- Receipt: rows print out one by one, then the stamp lands ---------- */
  var receipt = $('.hero .receipt');
  if (receipt && motion) {
    var rows = $$('.row', receipt);
    var stamp = $('.stamp', receipt);
    var texts = rows.map(function (row) {
      var dd = $('dd', row);
      var chars = Array.from(dd.textContent);
      dd.textContent = '';
      return chars;
    });
    receipt.classList.add('will-print');
    receipt.setAttribute('aria-busy', 'true');

    var rowIndex = 0;
    var finish = function () {
      receipt.removeAttribute('aria-busy');
      if (stamp) stamp.classList.add('stamped');
      setTimeout(function () { receipt.classList.add('thud'); }, 260);
    };
    var printRow = function () {
      if (rowIndex >= rows.length) { finish(); return; }
      var row = rows[rowIndex];
      var dd = $('dd', row);
      var chars = texts[rowIndex];
      var n = 0;
      row.classList.add('on', 'typing');
      (function type() {
        n += 1;
        dd.textContent = chars.slice(0, n).join('');
        if (n < chars.length) {
          setTimeout(type, 14 + Math.random() * 18);
        } else {
          row.classList.remove('typing');
          row.classList.add('done');
          rowIndex += 1;
          setTimeout(printRow, 110);
        }
      })();
    };
    // .thud stays on: removing it would hand the receipt back its entrance animation and replay it.
    // Start printing once the receipt is on screen (on phones it sits below the fold), never before
    // the hero entrance has played.
    var loadedAt = Date.now();
    var startPrint = function () { setTimeout(printRow, Math.max(250, 900 - (Date.now() - loadedAt))); };
    if ('IntersectionObserver' in window) {
      var printIo = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { printIo.disconnect(); startPrint(); }
      }, { threshold: 0.35 });
      printIo.observe(receipt);
    } else {
      startPrint();
    }
  }

  /* ---------- Pointer effects (mouse / trackpad only) ---------- */
  if (finePointer) {
    // spotlight that follows the cursor inside panels
    $$('.tech > div, .outcomes > div, .receipt').forEach(function (el) {
      el.classList.add('spot');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--x', (e.clientX - r.left) + 'px');
        el.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
    });

    // the yard grid in the hero lights up around the cursor
    var hero = $('.hero');
    if (hero) {
      var heroFrame = 0;
      hero.addEventListener('pointermove', function (e) {
        if (heroFrame) return;
        heroFrame = requestAnimationFrame(function () {
          var r = hero.getBoundingClientRect();
          hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
          heroFrame = 0;
        });
      });
    }

    // gentle 3D tilt on the receipt
    if (motion && receipt) {
      receipt.classList.add('tilt');
      receipt.addEventListener('pointermove', function (e) {
        var r = receipt.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        receipt.style.transform = 'perspective(900px) rotateX(' + (-py * 5).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg)';
      });
      receipt.addEventListener('pointerleave', function () { receipt.style.transform = ''; });
    }
  }
})();
