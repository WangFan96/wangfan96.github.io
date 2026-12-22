/* ==========================================================================
   Big Cat — Nocturne Atelier Interactive Engine (v2)
   Vanilla JS · Zero Dependencies · Adaptive Canvas + WebP Gallery +
   Touch Swipe Lightbox + Mobile TOC Sheet + Circular Back-to-Top + ⌘K Search
   ========================================================================== */

(function () {
  'use strict';

  var BASE = window.ATELIER_BASEURL || '';
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     Curated Van Gogh Collection (verified files inside img/VanGogh & -webp)
     ------------------------------------------------------------------------ */
  var PAINTINGS = [
    { file: '水面.jpg', plate: 'PLATE I', title: '《水面》', subtitle: '夜色倒影 · Rhône Nocturne' },
    { file: '星空.jpg', plate: 'PLATE II', title: '《星空》', subtitle: '旋涡星夜 · Starry Night' },
    { file: '葵花.jpg', plate: 'PLATE III', title: '《葵花》', subtitle: '炽烈金黄 · Sunflowers' },
    { file: '麦田.jpg', plate: 'PLATE IV', title: '《麦田》', subtitle: '普罗旺斯 · Golden Wheatfield' },
    { file: '大桥.jpg', plate: 'PLATE V', title: '《大桥》', subtitle: '河岸晴日 · Bridge over River' },
    { file: '村庄.jpg', plate: 'PLATE VI', title: '《村庄》', subtitle: '田园暮色 · Evening Village' },
    { file: '卧室.jpg', plate: 'PLATE VII', title: '《卧室》', subtitle: '阿尔勒小屋 · Bedroom in Arles' },
    { file: '帆船.jpg', plate: 'PLATE VIII', title: '《帆船》', subtitle: '地中海畔 · Boats on the Shore' },
    { file: '风车.jpg', plate: 'PLATE IX', title: '《风车》', subtitle: '蒙马特高地 · Montmartre Mill' },
    { file: '丰收.jpg', plate: 'PLATE X', title: '《丰收》', subtitle: '金色原野 · The Harvest' },
    { file: '吃饭.jpg', plate: 'PLATE XI', title: '《吃饭》', subtitle: '灯下静谧 · Warmth at Table' },
    { file: '花朵.jpg', plate: 'PLATE XII', title: '《花朵》', subtitle: '盛放枝头 · Blossoming Branches' }
  ];

  function fileStem(file) {
    return file.replace(/\.[^.]+$/, '');
  }

  function paintingFullUrl(file) {
    return encodeURI(BASE + '/img/VanGogh-webp/' + fileStem(file) + '.webp');
  }

  function paintingThumbUrl(file) {
    return encodeURI(BASE + '/img/VanGogh-webp/thumb/' + fileStem(file) + '.webp');
  }

  function paintingOrigUrl(file) {
    return encodeURI(BASE + '/img/VanGogh/' + file);
  }

  /* ------------------------------------------------------------------------
     Toast Feedback
     ------------------------------------------------------------------------ */
  var toastTimer = null;
  function showToast(message) {
    var el = document.getElementById('atelier-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Theme Switcher (Nocturne Dark / Sunlit Light)
     ------------------------------------------------------------------------ */
  function toggleTheme() {
    var html = document.documentElement;
    var current = html.getAttribute('data-theme') || 'dark';
    var next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    try {
      localStorage.setItem('atelier-theme', next);
    } catch (e) {}
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', next === 'light' ? '#f6f1e7' : '#070d18');
    }
    showToast(next === 'light' ? '已切换至「晨光画室」浅色模式' : '已切换至「梵高星夜」深色模式');
  }

  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.addEventListener('click', toggleTheme);

    var drawerBtn = document.getElementById('drawer-theme-btn');
    if (drawerBtn) drawerBtn.addEventListener('click', toggleTheme);

    // Desktop shortcut: press 'T' when not inside an input or modal
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() !== 't') return;
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var openModal = document.querySelector('.atelier-modal.is-open');
      if (openModal) return;
      toggleTheme();
    });
  }

  /* ------------------------------------------------------------------------
     Floating Navbar Scroll Transition & Mobile Drawer
     ------------------------------------------------------------------------ */
  var openCmdPaletteRef = null;

  function initNavigation() {
    var nav = document.getElementById('site-nav');
    if (nav) {
      var onScroll = function () {
        nav.classList.toggle('is-scrolled', window.scrollY > 36);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    var drawer = document.getElementById('mobile-drawer');
    var openBtn = document.getElementById('mobile-menu-open');
    if (!drawer || !openBtn) return;

    function setDrawer(open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    openBtn.addEventListener('click', function () {
      setDrawer(true);
    });

    drawer.querySelectorAll('[data-drawer-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        setDrawer(false);
      });
    });

    var drawerSearch = document.getElementById('drawer-search-btn');
    if (drawerSearch) {
      drawerSearch.addEventListener('click', function () {
        setDrawer(false);
        setTimeout(function () {
          if (typeof openCmdPaletteRef === 'function') openCmdPaletteRef();
        }, 120);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Floating Utility Dock (Circular Scroll-Progress Back-to-Top)
     ------------------------------------------------------------------------ */
  function initFloatingDock() {
    var dock = document.getElementById('floating-dock');
    var topBtn = document.getElementById('back-to-top-btn');
    var ring = document.getElementById('dock-ring-circle');
    if (!dock || !topBtn) return;

    var circumference = 2 * Math.PI * 21; // ~131.95
    if (ring) {
      ring.style.strokeDasharray = circumference.toFixed(1);
      ring.style.strokeDashoffset = circumference.toFixed(1);
    }

    var updateDock = function () {
      var scrollTop = window.scrollY;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      dock.classList.toggle('is-visible', scrollTop > 260);
      if (ring) {
        ring.style.strokeDashoffset = (circumference * (1 - ratio)).toFixed(1);
      }
    };

    window.addEventListener('scroll', updateDock, { passive: true });
    window.addEventListener('resize', updateDock, { passive: true });
    updateDock();

    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Van Gogh Starlight & Rhône Shimmer Canvas (Mobile-Adaptive)
     ------------------------------------------------------------------------ */
  function initStarlightCanvas() {
    var canvas = document.getElementById('starlight-canvas');
    var hero = document.getElementById('hero-section');
    if (!canvas || !hero || reducedMotion) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var ripples = [];
    var mouse = { x: -9999, y: -9999, active: false };
    var isVisible = true;
    var rafId = null;

    var COLORS = [
      { r: 244, g: 207, b: 114 }, // Starlight gold
      { r: 232, g: 185, b: 84 },  // Warm ochre
      { r: 246, g: 240, b: 228 }, // Parchment pearl
      { r: 108, g: 196, b: 190 }  // Rhône lagoon teal
    ];

    function resize() {
      var rect = hero.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Adaptive density: lighter on mobile phones for silky 60fps & cool battery
      var maxCount = width < 640 ? 26 : 68;
      var count = Math.min(maxCount, Math.max(20, Math.floor((width * height) / 18500)));
      particles = [];
      for (var i = 0; i < count; i++) {
        var isWaterReflection = i % 3 === 0;
        var col = COLORS[i % COLORS.length];
        particles.push({
          x: Math.random() * width,
          y: isWaterReflection ? height * (0.48 + Math.random() * 0.48) : Math.random() * height * 0.72,
          vx: (Math.random() - 0.5) * 0.22,
          vy: isWaterReflection ? (Math.random() - 0.5) * 0.08 : -0.05 - Math.random() * 0.14,
          size: isWaterReflection ? 1.3 + Math.random() * 1.7 : 1.1 + Math.random() * 2.0,
          streak: isWaterReflection ? 8 + Math.random() * 18 : 0,
          alpha: 0.22 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.013,
          col: col,
          isWater: isWaterReflection
        });
      }
    }

    function draw() {
      if (!isVisible) return;
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.phase += p.speed;

        p.x += p.vx + Math.sin(p.phase) * (p.isWater ? 0.16 : 0.08);
        p.y += p.vy + Math.cos(p.phase * 0.7) * 0.05;

        if (mouse.active) {
          var dx = p.x - mouse.x;
          var dy = p.y - mouse.y;
          var distSq = dx * dx + dy * dy;
          if (distSq < 18000 && distSq > 1) {
            var dist = Math.sqrt(distSq);
            var force = (1 - dist / 135) * 0.4;
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
          }
        }

        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;
        if (p.y < -20) p.y = height + 10;
        if (p.y > height + 20) p.y = -10;

        var twinkle = 0.55 + 0.45 * Math.sin(p.phase * 1.7);
        var a = p.alpha * twinkle;
        var c = p.col;

        if (p.isWater) {
          var grad = ctx.createLinearGradient(p.x - p.streak, p.y, p.x + p.streak, p.y);
          grad.addColorStop(0, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',0)');
          grad.addColorStop(0.5, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (a * 0.65).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x - p.streak, p.y);
          ctx.lineTo(p.x + p.streak, p.y);
          ctx.stroke();
        } else {
          var glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4.2);
          glow.addColorStop(0, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a.toFixed(3) + ')');
          glow.addColorStop(0.45, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (a * 0.28).toFixed(3) + ')');
          glow.addColorStop(1, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (var r = ripples.length - 1; r >= 0; r--) {
        var rp = ripples[r];
        rp.radius += 2.1;
        rp.alpha *= 0.94;
        if (rp.alpha < 0.015) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.strokeStyle = 'rgba(232, 185, 84, ' + rp.alpha.toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    }

    if (finePointer) {
      hero.addEventListener('mousemove', function (e) {
        var rect = hero.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
      }, { passive: true });

      hero.addEventListener('mouseleave', function () {
        mouse.active = false;
      });
    }

    hero.addEventListener('click', function (e) {
      if (e.target.closest('a, button, .hero-portrait-card, .painting-switcher')) return;
      var rect = hero.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 6,
        alpha: 0.45
      });
    });

    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(draw);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }, { threshold: 0.05 });
      obs.observe(hero);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    rafId = requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     Van Gogh Hero Painting Switcher & Curated Gallery Strip + Swipe Lightbox
     ------------------------------------------------------------------------ */
  var currentPaintingIdx = 0;
  var activeLayer = 'a';

  function swapHeroLayer(src) {
    var layerA = document.getElementById('hero-painting-a');
    var layerB = document.getElementById('hero-painting-b');
    if (!layerA || !layerB) return;
    var nextLayer = activeLayer === 'a' ? layerB : layerA;
    var prevLayer = activeLayer === 'a' ? layerA : layerB;
    nextLayer.style.backgroundImage = "url('" + src + "')";
    nextLayer.classList.add('is-visible');
    prevLayer.classList.remove('is-visible');
    activeLayer = activeLayer === 'a' ? 'b' : 'a';
  }

  function applyHeroPainting(index, announce) {
    var layerA = document.getElementById('hero-painting-a');
    var layerB = document.getElementById('hero-painting-b');
    var titleEl = document.getElementById('current-painting-title');
    if (!layerA || !layerB) return;

    var normalized = ((index % PAINTINGS.length) + PAINTINGS.length) % PAINTINGS.length;
    var item = PAINTINGS[normalized];
    var webpSrc = paintingFullUrl(item.file);
    var fallbackSrc = paintingOrigUrl(item.file);

    currentPaintingIdx = normalized;
    try {
      localStorage.setItem('atelier-hero-painting', item.file);
    } catch (e) {}

    if (titleEl) {
      titleEl.textContent = item.title + ' · 梵高馆藏';
    }

    document.querySelectorAll('.gallery-frame').forEach(function (card, idx) {
      card.classList.toggle('is-current-hero', idx === normalized);
    });

    var img = new Image();
    img.onload = function () { swapHeroLayer(webpSrc); };
    img.onerror = function () {
      var fb = new Image();
      fb.onload = function () { swapHeroLayer(fallbackSrc); };
      fb.src = fallbackSrc;
    };
    img.src = webpSrc;

    if (announce) {
      showToast('已切换首页背景为梵高 ' + item.title);
    }
  }

  function shuffleHeroPainting() {
    var next = currentPaintingIdx;
    while (next === currentPaintingIdx && PAINTINGS.length > 1) {
      next = Math.floor(Math.random() * PAINTINGS.length);
    }
    applyHeroPainting(next, true);
  }

  function initGalleryAndSwitcher() {
    var layerA = document.getElementById('hero-painting-a');
    var track = document.getElementById('gallery-track');

    if (layerA) {
      try {
        var savedFile = localStorage.getItem('atelier-hero-painting');
        if (savedFile) {
          var foundIdx = PAINTINGS.findIndex(function (p) { return p.file === savedFile; });
          if (foundIdx > 0) {
            applyHeroPainting(foundIdx, false);
          }
        }
      } catch (e) {}
    }

    var prevBtn = document.getElementById('painting-prev');
    var nextBtn = document.getElementById('painting-next');
    var shuffleBtn = document.getElementById('hero-shuffle-btn');

    if (prevBtn) prevBtn.addEventListener('click', function () { applyHeroPainting(currentPaintingIdx - 1, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { applyHeroPainting(currentPaintingIdx + 1, true); });
    if (shuffleBtn) shuffleBtn.addEventListener('click', shuffleHeroPainting);

    if (!track) return;

    var frag = document.createDocumentFragment();
    PAINTINGS.forEach(function (item, idx) {
      var card = document.createElement('article');
      card.className = 'gallery-frame' + (idx === currentPaintingIdx ? ' is-current-hero' : '');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', '赏析梵高画作 ' + item.title);

      var thumbSrc = paintingThumbUrl(item.file);
      var origSrc = paintingOrigUrl(item.file);

      card.innerHTML =
        '<div class="gallery-frame__img-wrap">' +
          '<picture>' +
            '<source srcset="' + thumbSrc + '" type="image/webp">' +
            '<img class="gallery-frame__img" src="' + origSrc + '" alt="梵高 ' + item.title + '" loading="lazy" decoding="async">' +
          '</picture>' +
          '<span class="gallery-frame__plate">' + item.plate + '</span>' +
          '<span class="gallery-frame__active-tag">当前背景</span>' +
        '</div>' +
        '<div class="gallery-frame__info">' +
          '<div>' +
            '<h3 class="gallery-frame__title">' + item.title + '</h3>' +
            '<p class="gallery-frame__sub">' + item.subtitle + '</p>' +
          '</div>' +
          '<button type="button" class="gallery-frame__use" data-use-idx="' + idx + '">设为背景</button>' +
        '</div>';

      card.addEventListener('click', function (e) {
        var useBtn = e.target.closest('[data-use-idx]');
        if (useBtn) {
          e.stopPropagation();
          applyHeroPainting(idx, true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        openLightbox(idx);
      });

      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx);
        }
      });

      frag.appendChild(card);
    });
    track.appendChild(frag);

    var scrollPrev = document.getElementById('gallery-scroll-prev');
    var scrollNext = document.getElementById('gallery-scroll-next');
    if (scrollPrev) scrollPrev.addEventListener('click', function () { track.scrollBy({ left: -300, behavior: 'smooth' }); });
    if (scrollNext) scrollNext.addEventListener('click', function () { track.scrollBy({ left: 300, behavior: 'smooth' }); });

    // Swipeable Lightbox Modal
    var lightbox = document.getElementById('lightbox-modal');
    var lightboxMedia = document.getElementById('lightbox-media');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxTitle = document.getElementById('lightbox-title');
    var lightboxSub = document.getElementById('lightbox-sub');
    var lightboxCounter = document.getElementById('lightbox-counter');
    var lightboxPrev = document.getElementById('lightbox-prev');
    var lightboxNext = document.getElementById('lightbox-next');
    var lightboxSetHero = document.getElementById('lightbox-set-hero');
    var lightboxIdx = 0;

    function pad2(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function openLightbox(idx) {
      if (!lightbox) return;
      lightboxIdx = ((idx % PAINTINGS.length) + PAINTINGS.length) % PAINTINGS.length;
      var item = PAINTINGS[lightboxIdx];
      lightboxImg.onerror = function () {
        lightboxImg.onerror = null;
        lightboxImg.src = paintingOrigUrl(item.file);
      };
      lightboxImg.src = paintingFullUrl(item.file);
      lightboxImg.alt = '梵高 ' + item.title;
      lightboxTitle.textContent = item.title;
      lightboxSub.textContent = item.plate + ' · ' + item.subtitle;
      if (lightboxCounter) {
        lightboxCounter.textContent = pad2(lightboxIdx + 1) + ' / ' + pad2(PAINTINGS.length);
      }
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    if (lightbox) {
      lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
        el.addEventListener('click', closeLightbox);
      });

      if (lightboxPrev) lightboxPrev.addEventListener('click', function () { openLightbox(lightboxIdx - 1); });
      if (lightboxNext) lightboxNext.addEventListener('click', function () { openLightbox(lightboxIdx + 1); });

      if (lightboxSetHero) {
        lightboxSetHero.addEventListener('click', function () {
          applyHeroPainting(lightboxIdx, true);
          closeLightbox();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      // Touch swipe left / right inside Lightbox
      if (lightboxMedia) {
        var touchStartX = 0;
        var touchStartY = 0;
        lightboxMedia.addEventListener('touchstart', function (e) {
          if (e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
          }
        }, { passive: true });

        lightboxMedia.addEventListener('touchend', function (e) {
          if (!e.changedTouches || !e.changedTouches.length) return;
          var dx = e.changedTouches[0].clientX - touchStartX;
          var dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0) openLightbox(lightboxIdx + 1);
            else openLightbox(lightboxIdx - 1);
          }
        }, { passive: true });
      }

      document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') openLightbox(lightboxIdx + 1);
        if (e.key === 'ArrowLeft') openLightbox(lightboxIdx - 1);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3D Perspective Tilt, Cursor Sheen & Subtle Magnetic CTA (Desktop Only)
     ------------------------------------------------------------------------ */
  function initPointerDepth() {
    if (!finePointer || reducedMotion) return;

    var portrait = document.getElementById('hero-portrait-card');
    if (portrait) {
      portrait.addEventListener('mousemove', function (e) {
        var rect = portrait.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        var rx = (0.5 - py) * 8;
        var ry = (px - 0.5) * 10;
        portrait.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        portrait.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        portrait.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-3px)';
      });

      portrait.addEventListener('mouseleave', function () {
        portrait.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0)';
      });
    }

    document.querySelectorAll('.post-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      }, { passive: true });
    });

    // Subtle tactile magnetic pull on Hero CTA buttons
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
        var y = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px, ' + (y - 2).toFixed(1) + 'px, 0)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     Homepage Live Tag Filtering
     ------------------------------------------------------------------------ */
  function initHomeTagFilter() {
    var bar = document.getElementById('home-tag-filter');
    var grid = document.getElementById('posts-grid');
    if (!bar || !grid) return;

    var buttons = bar.querySelectorAll('.filter-pill');
    var cards = grid.querySelectorAll('.post-card');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        buttons.forEach(function (b) { b.classList.toggle('is-active', b === btn); });

        var firstShown = true;
        cards.forEach(function (card) {
          var tags = (card.getAttribute('data-tags') || '').split(',');
          var match = filter === 'all' || tags.indexOf(filter) !== -1;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.toggle('post-card--featured', firstShown);
            card.classList.add('is-revealed');
            firstShown = false;
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Command Palette Search (⌘K / Ctrl+K / '/')
     ------------------------------------------------------------------------ */
  function initCommandPalette() {
    var modal = document.getElementById('cmd-modal');
    var openBtn = document.getElementById('cmd-open-btn');
    var input = document.getElementById('cmd-input');
    var resultsEl = document.getElementById('cmd-results');
    if (!modal || !input || !resultsEl) return;

    var postsData = null;
    var activeItems = [];
    var selectedIdx = 0;

    var quickActions = [
      { type: 'page', title: '首页 · Big Cat', sub: '返回主画廊与精选文章', url: BASE + '/' },
      { type: 'page', title: '标签归档 · Tags', sub: '按技术主题浏览全部文章', url: BASE + '/tags/' },
      { type: 'page', title: '关于我 · About', sub: '王帆的个人简介与工具栈', url: BASE + '/about/' },
      { type: 'action', title: '切换星夜 / 晨光主题', sub: '即时切换深色与浅色外观（快捷键 T）', action: toggleTheme },
      { type: 'action', title: '随机切换首页梵高画作', sub: '从馆藏 12 幅精选画作中随机抽取', action: function () {
          if (document.getElementById('hero-painting-a')) {
            shuffleHeroPainting();
          } else {
            window.location.href = BASE + '/#gallery';
          }
        }
      }
    ];

    function fetchPosts() {
      if (postsData !== null) return Promise.resolve(postsData);
      return fetch(BASE + '/search.json')
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (data) {
          postsData = Array.isArray(data) ? data : [];
          return postsData;
        })
        .catch(function () {
          postsData = [];
          return postsData;
        });
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderResults(query) {
      var q = (query || '').trim().toLowerCase();
      var posts = (postsData || []).filter(function (p) {
        if (!q) return true;
        var hay = [p.title, p.subtitle, (p.tags || []).join(' '), p.excerpt].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      var actions = quickActions.filter(function (a) {
        if (!q) return true;
        return (a.title + ' ' + a.sub).toLowerCase().indexOf(q) !== -1;
      });

      activeItems = [];
      var html = '';

      if (posts.length > 0) {
        html += '<div class="cmd-group-label">文章 · Notes</div>';
        posts.forEach(function (p) {
          var idx = activeItems.length;
          activeItems.push({ url: p.url });
          var tagBadge = (p.tags && p.tags.length) ? '#' + p.tags[0] : p.date;
          html +=
            '<a class="cmd-item" data-cmd-idx="' + idx + '" href="' + escapeHtml(p.url) + '">' +
              '<div>' +
                '<div class="cmd-item__title">' + escapeHtml(p.title) + '</div>' +
                '<div class="cmd-item__sub">' + escapeHtml(p.subtitle || p.excerpt) + '</div>' +
              '</div>' +
              '<span class="cmd-item__badge">' + escapeHtml(tagBadge) + '</span>' +
            '</a>';
        });
      }

      if (actions.length > 0) {
        html += '<div class="cmd-group-label">快捷导航与操作 · Actions</div>';
        actions.forEach(function (a) {
          var idx = activeItems.length;
          activeItems.push(a);
          html +=
            '<button type="button" class="cmd-item" style="width:100%;text-align:left;" data-cmd-idx="' + idx + '">' +
              '<div>' +
                '<div class="cmd-item__title">' + escapeHtml(a.title) + '</div>' +
                '<div class="cmd-item__sub">' + escapeHtml(a.sub) + '</div>' +
              '</div>' +
              '<span class="cmd-item__badge">' + (a.type === 'action' ? '操作' : '页面') + '</span>' +
            '</button>';
        });
      }

      if (activeItems.length === 0) {
        html = '<div class="cmd-empty">没有找到与「' + escapeHtml(query) + '」相关的内容</div>';
      }

      resultsEl.innerHTML = html;
      selectedIdx = 0;
      highlightSelected();

      resultsEl.querySelectorAll('[data-cmd-idx]').forEach(function (el) {
        var idx = parseInt(el.getAttribute('data-cmd-idx'), 10);
        el.addEventListener('mouseenter', function () {
          selectedIdx = idx;
          highlightSelected();
        });
        el.addEventListener('click', function (e) {
          var item = activeItems[idx];
          if (item && item.action) {
            e.preventDefault();
            closeCmd();
            item.action();
          } else if (item && item.url) {
            closeCmd();
            window.location.href = item.url;
          }
        });
      });
    }

    function highlightSelected() {
      resultsEl.querySelectorAll('[data-cmd-idx]').forEach(function (el) {
        var idx = parseInt(el.getAttribute('data-cmd-idx'), 10);
        el.classList.toggle('is-selected', idx === selectedIdx);
      });
    }

    function openCmd() {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      input.value = '';
      fetchPosts().then(function () {
        renderResults('');
        setTimeout(function () { input.focus(); }, 30);
      });
    }

    openCmdPaletteRef = openCmd;

    function closeCmd() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    if (openBtn) openBtn.addEventListener('click', openCmd);
    modal.querySelectorAll('[data-cmd-close]').forEach(function (el) {
      el.addEventListener('click', closeCmd);
    });

    input.addEventListener('input', function () {
      renderResults(input.value);
    });

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.classList.contains('is-open')) closeCmd();
        else openCmd();
        return;
      }

      if (e.key === '/' && !modal.classList.contains('is-open')) {
        var tag = document.activeElement && document.activeElement.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          openCmd();
        }
        return;
      }

      if (!modal.classList.contains('is-open')) return;

      if (e.key === 'Escape') {
        closeCmd();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (activeItems.length) {
          selectedIdx = (selectedIdx + 1) % activeItems.length;
          highlightSelected();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeItems.length) {
          selectedIdx = (selectedIdx - 1 + activeItems.length) % activeItems.length;
          highlightSelected();
        }
      } else if (e.key === 'Enter') {
        var item = activeItems[selectedIdx];
        if (item) {
          e.preventDefault();
          closeCmd();
          if (item.action) item.action();
          else if (item.url) window.location.href = item.url;
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Article Reading Tools: Progress Bar, Desktop & Mobile TOC, Code Copy, KaTeX
     ------------------------------------------------------------------------ */
  function initArticleTools() {
    var progress = document.getElementById('reading-progress');
    var prose = document.getElementById('post-prose');

    if (progress) {
      var updateProgress = function () {
        var scrollTop = window.scrollY;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        progress.style.width = pct.toFixed(1) + '%';
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }

    if (!prose) return;

    // 0. Render Obsidian ==highlight== syntax cleanly outside code blocks
    if (document.createTreeWalker) {
      var walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT, null);
      var textNodes = [];
      var currentNode;
      while ((currentNode = walker.nextNode())) {
        if (currentNode.nodeValue && currentNode.nodeValue.indexOf('==') !== -1) {
          var parentEl = currentNode.parentElement;
          if (parentEl && !parentEl.closest('pre, code, script, style, mark')) {
            textNodes.push(currentNode);
          }
        }
      }
      textNodes.forEach(function (node) {
        var parts = node.nodeValue.split(/(==[^=\n]+==)/g);
        if (parts.length <= 1) return;
        var frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (part.length > 4 && part.slice(0, 2) === '==' && part.slice(-2) === '==') {
            var mark = document.createElement('mark');
            mark.className = 'atelier-mark';
            mark.textContent = part.slice(2, -2);
            frag.appendChild(mark);
          } else if (part) {
            frag.appendChild(document.createTextNode(part));
          }
        });
        node.parentNode.replaceChild(frag, node);
      });
    }

    // 1. Code block toolbar + one-click Copy
    prose.querySelectorAll('pre').forEach(function (pre) {
      if (pre.closest('.code-block-wrap')) return;
      var codeEl = pre.querySelector('code');
      var lang = 'CODE';
      var parentHighlight = pre.closest('[class*="language-"]');
      if (parentHighlight) {
        var m = parentHighlight.className.match(/language-([a-zA-Z0-9_-]+)/);
        if (m) lang = m[1].toUpperCase();
      } else if (codeEl && codeEl.className) {
        var cm = codeEl.className.match(/language-([a-zA-Z0-9_-]+)/);
        if (cm) lang = cm[1].toUpperCase();
      }

      var wrap = document.createElement('div');
      wrap.className = 'code-block-wrap';

      var header = document.createElement('div');
      header.className = 'code-block-header';
      header.innerHTML = '<span>' + lang + '</span>';

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = '复制代码';
      copyBtn.addEventListener('click', function () {
        var text = (codeEl ? codeEl.innerText : pre.innerText) || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = '已复制 ✓';
            showToast('代码已复制到剪贴板');
            setTimeout(function () { copyBtn.textContent = '复制代码'; }, 1800);
          });
        }
      });

      header.appendChild(copyBtn);
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(header);
      wrap.appendChild(pre);
    });

    // 2. Desktop Sticky TOC + Mobile Bottom-Sheet TOC + Shared Scrollspy
    var tocList = document.getElementById('toc-list');
    var mobileTocList = document.getElementById('mobile-toc-list');
    var tocAside = document.getElementById('post-toc');
    var mobileTocBtn = document.getElementById('mobile-toc-btn');
    var tocSheet = document.getElementById('toc-sheet');

    if (tocList || mobileTocList) {
      var headings = prose.querySelectorAll('h1, h2, h3, h4');
      if (headings.length === 0) {
        if (tocAside) tocAside.style.display = 'none';
      } else {
        var links = [];

        function setTocSheet(open) {
          if (!tocSheet) return;
          tocSheet.classList.toggle('is-open', open);
          tocSheet.setAttribute('aria-hidden', String(!open));
          document.body.style.overflow = open ? 'hidden' : '';
        }

        headings.forEach(function (h, i) {
          if (!h.id) h.id = 'section-' + (i + 1);
          var levelClass = 'toc-level-' + h.tagName.toLowerCase();
          var text = h.textContent.trim();

          var entry = { id: h.id, heading: h, els: [] };

          if (tocList) {
            var li = document.createElement('li');
            li.className = levelClass;
            var a = document.createElement('a');
            a.href = '#' + h.id;
            a.textContent = text;
            li.appendChild(a);
            tocList.appendChild(li);
            entry.els.push(a);
          }

          if (mobileTocList) {
            var mli = document.createElement('li');
            mli.className = levelClass;
            var ma = document.createElement('a');
            ma.href = '#' + h.id;
            ma.textContent = text;
            ma.addEventListener('click', function () {
              setTocSheet(false);
            });
            mli.appendChild(ma);
            mobileTocList.appendChild(mli);
            entry.els.push(ma);
          }

          links.push(entry);
        });

        if (mobileTocBtn && tocSheet) {
          mobileTocBtn.classList.add('is-available');
          mobileTocBtn.addEventListener('click', function () { setTocSheet(true); });
          tocSheet.querySelectorAll('[data-toc-close]').forEach(function (el) {
            el.addEventListener('click', function () { setTocSheet(false); });
          });
          document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && tocSheet.classList.contains('is-open')) {
              setTocSheet(false);
            }
          });
        }

        if ('IntersectionObserver' in window) {
          var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                links.forEach(function (item) {
                  var active = item.id === entry.target.id;
                  item.els.forEach(function (el) { el.classList.toggle('is-active', active); });
                });
              }
            });
          }, { rootMargin: '-90px 0px -70% 0px', threshold: 0 });
          links.forEach(function (item) { spy.observe(item.heading); });
        }

        if (links[0]) {
          links[0].els.forEach(function (el) { el.classList.add('is-active'); });
        }
      }
    }

    // 3. Auto-render KaTeX Math Formulas if loaded
    window.addEventListener('load', function () {
      if (typeof window.renderMathInElement === 'function') {
        window.renderMathInElement(prose, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false },
            { left: '\\[', right: '\\]', display: true }
          ],
          throwOnError: false
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bulletproof Scroll Reveal Choreography (handles anchor jumps & fast scroll)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!nodes.length) return;

    function revealVisibleOrPassed() {
      var thresholdY = window.innerHeight * 1.06;
      for (var i = nodes.length - 1; i >= 0; i--) {
        var rect = nodes[i].getBoundingClientRect();
        if (rect.top <= thresholdY) {
          nodes[i].classList.add('is-revealed');
          nodes.splice(i, 1);
        }
      }
    }

    if (reducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('is-revealed'); });
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -20px 0px' });

    nodes.forEach(function (n) { obs.observe(n); });

    // Immediate & hash-jump safety pass so nothing ever stays hidden
    revealVisibleOrPassed();
    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
    window.addEventListener('hashchange', function () {
      setTimeout(revealVisibleOrPassed, 60);
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initNavigation();
    initFloatingDock();
    initStarlightCanvas();
    initGalleryAndSwitcher();
    initPointerDepth();
    initHomeTagFilter();
    initCommandPalette();
    initArticleTools();
    initScrollReveal();
  });
})();
