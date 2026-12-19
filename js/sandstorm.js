/* ==========================================================================
   VISE VERSE27 — Mouse-Tracking Dune Sandstorm Engine
   Simulates a localized swirling Arrakis dust vortex & spice motes
   that dynamically follow and react to pointer velocity.
   ========================================================================== */

(function () {
  const canvas = document.getElementById('sandstorm-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Palette RGB tuples matching Futuristic Desert theme (Champagne Gold / Smoked Bronze / Warm Sand)
  const COLORS = {
    gold: '232, 205, 154',    // #E8CD9A Champagne Gold
    amber: '207, 169, 110',   // #CFA96E Warm Desert Gold
    rust: '150, 112, 68',     // #967044 Smoked Bronze
    haze: '217, 197, 167',    // #D9C5A7 Desert Sand Haze
    violet: '61, 49, 37'      // #3D3125 Umber Shadow
  };

  const isTouchOrMobile =
    window.innerWidth < 768 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, isTouchOrMobile ? 1 : 1.25);

  // Pointer & Storm Core Physics
  let targetX = width * 0.62;
  let targetY = height * 0.42;
  let prevTargetX = targetX;
  let prevTargetY = targetY;
  let stormX = targetX;
  let stormY = targetY;
  let stormVx = 0;
  let stormVy = 0;
  let pointerSpeed = 0;
  let hasPointerMoved = false;
  let enabled = !prefersReducedMotion;
  let globalOpacity = 0;
  let animFrameId = null;
  let time = 0;
  let lastTouchTs = 0;
  let lastPointerTs = 0;
  const TOUCH_IDLE_MS = 1400;
  const DESKTOP_IDLE_MS = 2600;
  let dirtyBox = null;

  // Pre-rendered radial aura sprite (avoids allocating createRadialGradient 60fps)
  const auraCanvas = document.createElement('canvas');
  auraCanvas.width = 128;
  auraCanvas.height = 128;
  const aCtx = auraCanvas.getContext('2d');
  if (aCtx) {
    const aGrad = aCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
    aGrad.addColorStop(0, `rgba(${COLORS.gold}, 0.14)`);
    aGrad.addColorStop(0.45, `rgba(${COLORS.amber}, 0.085)`);
    aGrad.addColorStop(0.8, `rgba(${COLORS.violet}, 0.03)`);
    aGrad.addColorStop(1, 'rgba(20, 16, 12, 0)');
    aCtx.fillStyle = aGrad;
    aCtx.fillRect(0, 0, 128, 128);
  }

  // Pre-rendered soft dust puff sprite for buttery 60fps volumetric haze
  const puffCanvas = document.createElement('canvas');
  puffCanvas.width = 128;
  puffCanvas.height = 128;
  const pCtx = puffCanvas.getContext('2d');
  if (pCtx) {
    const grad = pCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(207, 169, 110, 0.34)');
    grad.addColorStop(0.45, 'rgba(217, 197, 167, 0.16)');
    grad.addColorStop(0.75, 'rgba(150, 112, 68, 0.06)');
    grad.addColorStop(1, 'rgba(33, 26, 19, 0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, 128, 128);
  }

  // Particle Pools (Compact localized storm around cursor; lighter pool on mobile)
  const GRAIN_COUNT = isTouchOrMobile ? 36 : 64;
  const PUFF_COUNT = isTouchOrMobile ? 4 : 8;
  const SPICE_COUNT = isTouchOrMobile ? 6 : 10;

  const grains = [];
  const puffs = [];
  const spices = [];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function resetGrain(g, initial) {
    const angle = rand(0, Math.PI * 2);
    const radius = initial ? rand(4, 62) : rand(3, 24);
    g.x = stormX + Math.cos(angle) * radius;
    g.y = stormY + Math.sin(angle) * radius * 0.72;
    g.vx = rand(-0.45, 0.45) + stormVx * 0.2;
    g.vy = rand(-0.35, 0.35) + stormVy * 0.2;
    g.life = initial ? rand(0, 1) : 0;
    g.maxLife = rand(0.55, 1.2);
    g.size = rand(0.7, 1.55);
    g.orbitSpeed = rand(0.9, 2.1) * (Math.random() > 0.15 ? 1 : -1);
    const roll = Math.random();
    if (roll < 0.36) g.color = COLORS.gold;
    else if (roll < 0.72) g.color = COLORS.amber;
    else if (roll < 0.90) g.color = COLORS.haze;
    else g.color = COLORS.rust;
    g.alphaMax = rand(0.28, 0.70);
  }

  function resetPuff(p, initial) {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(2, 24);
    p.x = stormX + Math.cos(angle) * dist;
    p.y = stormY + Math.sin(angle) * dist * 0.7;
    p.vx = rand(-0.25, 0.3) + stormVx * 0.1;
    p.vy = rand(-0.25, 0.2) + stormVy * 0.1;
    p.size = rand(26, 54);
    p.life = initial ? rand(0, 1) : 0;
    p.maxLife = rand(0.95, 1.75);
    p.alphaMax = rand(0.08, 0.16);
    p.spin = rand(-0.5, 0.5);
  }

  function resetSpice(s, initial) {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(5, 44);
    s.x = stormX + Math.cos(angle) * dist;
    s.y = stormY + Math.sin(angle) * dist;
    s.vx = rand(-0.25, 0.25);
    s.vy = rand(-0.3, 0.2);
    s.life = initial ? rand(0, 1) : 0;
    s.maxLife = rand(0.85, 1.65);
    s.size = rand(0.9, 1.75);
    s.twinkleOffset = rand(0, Math.PI * 2);
    s.isViolet = Math.random() < 0.22;
  }

  function initPools() {
    grains.length = 0;
    puffs.length = 0;
    spices.length = 0;
    for (let i = 0; i < GRAIN_COUNT; i++) {
      const g = {};
      resetGrain(g, true);
      grains.push(g);
    }
    for (let i = 0; i < PUFF_COUNT; i++) {
      const p = {};
      resetPuff(p, true);
      puffs.push(p);
    }
    for (let i = 0; i < SPICE_COUNT; i++) {
      const s = {};
      resetSpice(s, true);
      spices.push(s);
    }
  }

  function isIntroActive() {
    return document.body && document.body.classList.contains('is-intro-active');
  }

  function wakeTouchStorm(x, y, pulseSpeed) {
    if (!enabled || document.hidden || isIntroActive()) return;
    hasPointerMoved = true;
    targetX = x;
    targetY = y;
    if (!animFrameId) {
      stormX = x;
      stormY = y;
      initPools();
      dirtyBox = null;
      lastTs = performance.now();
      animFrameId = window.requestAnimationFrame(frame);
    }
    lastTouchTs = performance.now();
    if (pulseSpeed) {
      pointerSpeed = Math.min(pointerSpeed + pulseSpeed, 36);
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, isTouchOrMobile || width < 768 ? 1 : 1.25);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirtyBox = null;
  }

  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener(
    'pointermove',
    function (e) {
      if (e.pointerType === 'touch') return;
      hasPointerMoved = true;
      targetX = e.clientX;
      targetY = e.clientY;
      lastPointerTs = performance.now();
      if (enabled && !document.hidden && !isIntroActive() && !animFrameId) {
        lastTs = lastPointerTs;
        animFrameId = window.requestAnimationFrame(frame);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'touchstart',
    function (e) {
      if (e.touches && e.touches.length > 0) {
        wakeTouchStorm(e.touches[0].clientX, e.touches[0].clientY, 14);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    function (e) {
      if (e.touches && e.touches.length > 0) {
        wakeTouchStorm(e.touches[0].clientX, e.touches[0].clientY, 0);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerdown',
    function (e) {
      if (e.pointerType === 'touch') return;
      hasPointerMoved = true;
      targetX = e.clientX;
      targetY = e.clientY;
      lastPointerTs = performance.now();
      // Subtle micro-gust pulse on click
      pointerSpeed = Math.min(pointerSpeed + 18, 42);
      if (enabled && !document.hidden && !isIntroActive() && !animFrameId) {
        lastTs = lastPointerTs;
        animFrameId = window.requestAnimationFrame(frame);
      }
    },
    { passive: true }
  );

  let lastTs = performance.now();

  function frame(now) {
    if (isIntroActive()) {
      ctx.clearRect(0, 0, width, height);
      dirtyBox = null;
      animFrameId = null;
      return;
    }

    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;
    time += dt;

    // Auto-sleep when idle on BOTH mobile and desktop so GPU stays at 0% while reading/scrolling
    const activeTs = isTouchOrMobile ? lastTouchTs : lastPointerTs;
    const idleLimit = isTouchOrMobile ? TOUCH_IDLE_MS : DESKTOP_IDLE_MS;
    const stormActive = now - activeTs < idleLimit;
    const targetOpacity = enabled && stormActive ? 1 : 0;
    globalOpacity += (targetOpacity - globalOpacity) * Math.min(1, dt * (stormActive ? 10 : 4.5));

    if (dirtyBox) {
      ctx.clearRect(dirtyBox.x, dirtyBox.y, dirtyBox.w, dirtyBox.h);
    } else {
      ctx.clearRect(0, 0, width, height);
    }

    if (globalOpacity <= 0.01 && (!enabled || !stormActive)) {
      globalOpacity = 0;
      ctx.clearRect(0, 0, width, height);
      dirtyBox = null;
      animFrameId = null;
      return;
    }

    // Gentle figure-eight idle hover before pointer interaction
    if (!hasPointerMoved) {
      targetX = width * 0.56 + Math.cos(time * 0.55) * 68;
      targetY = height * 0.36 + Math.sin(time * 0.85) * 28;
    }

    // Measure pointer speed & apply spring-damper wind lag
    const dxTarget = targetX - prevTargetX;
    const dyTarget = targetY - prevTargetY;
    prevTargetX = targetX;
    prevTargetY = targetY;

    const instantSpeed = Math.hypot(dxTarget, dyTarget);
    pointerSpeed = pointerSpeed * 0.88 + instantSpeed * 0.28;
    const energy = Math.min(1, pointerSpeed / 24);

    // Storm center trails behind fast mouse movement like a desert dust vortex
    const followRate = 1 - Math.exp(-10.5 * dt);
    const oldStormX = stormX;
    const oldStormY = stormY;
    stormX += (targetX - stormX) * followRate;
    stormY += (targetY - stormY) * followRate;
    stormVx = (stormX - oldStormX) / Math.max(dt, 0.008) * 0.04;
    stormVy = (stormY - oldStormY) / Math.max(dt, 0.008) * 0.04;

    // Track localized dirty bounding box to clear only ~280x280 instead of full viewport
    let minX = stormX - 110;
    let minY = stormY - 110;
    let maxX = stormX + 110;
    let maxY = stormY + 110;

    // 1. Subtle localized desert vortex ambient aura around cursor (pre-rendered sprite)
    const coreRadius = 42 + energy * 32;
    ctx.globalAlpha = globalOpacity * (0.45 + energy * 0.45);
    ctx.drawImage(auraCanvas, stormX - coreRadius, stormY - coreRadius, coreRadius * 2, coreRadius * 2);

    // 2. Soft volumetric sandstorm haze puffs
    for (let i = 0; i < PUFF_COUNT; i++) {
      const p = puffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        resetPuff(p, false);
      }
      const progress = p.life / p.maxLife;
      const envelope = Math.sin(progress * Math.PI);

      // Swirl puff softly around storm core
      const dx = p.x - stormX;
      const dy = p.y - stormY;
      const dist = Math.hypot(dx, dy) + 0.001;
      const tangentX = -dy / dist;
      const tangentY = dx / dist;

      const swirlForce = (11 + energy * 28) * dt;
      const pullForce = dist > 36 ? (dist - 36) * 0.45 * dt : 0;

      p.vx += (tangentX * swirlForce - (dx / dist) * pullForce) * 0.06;
      p.vy += (tangentY * swirlForce - (dy / dist) * pullForce - 3 * dt) * 0.06;
      p.vx *= 0.92;
      p.vy *= 0.92;

      p.x += p.vx + stormVx * 0.12;
      p.y += p.vy + stormVy * 0.12;

      const alpha = envelope * p.alphaMax * (0.68 + energy * 0.5);
      const drawSize = p.size * (0.76 + progress * 0.35 + energy * 0.2);
      const halfDraw = drawSize * 0.5;
      if (p.x - halfDraw < minX) minX = p.x - halfDraw;
      if (p.y - halfDraw < minY) minY = p.y - halfDraw;
      if (p.x + halfDraw > maxX) maxX = p.x + halfDraw;
      if (p.y + halfDraw > maxY) maxY = p.y + halfDraw;

      ctx.globalAlpha = globalOpacity * alpha;
      ctx.drawImage(puffCanvas, p.x - halfDraw, p.y - halfDraw, drawSize, drawSize);
    }

    // 3. Swirling Wind-Swept Sand Streaks (batched by palette color for minimal GPU draw calls)
    const bucketColors = [COLORS.gold, COLORS.amber, COLORS.haze, COLORS.rust];
    const segBuckets = [[], [], [], []];

    for (let i = 0; i < GRAIN_COUNT; i++) {
      const g = grains[i];
      g.life += dt;
      if (g.life >= g.maxLife) {
        resetGrain(g, false);
      }

      const progress = g.life / g.maxLife;
      const fade = Math.sin(progress * Math.PI);

      const dx = g.x - stormX;
      const dy = g.y - stormY;
      const dist = Math.hypot(dx, dy) + 0.001;

      const nx = dx / dist;
      const ny = dy / dist;
      const tx = -ny * g.orbitSpeed;
      const ty = nx * g.orbitSpeed * 0.82;

      const curl = Math.sin(g.x * 0.03 + time * 2.4) * Math.cos(g.y * 0.03 - time * 1.9);
      const targetRadius = 17 + energy * 28;
      const radialCorrection = (targetRadius - dist) * 0.065;

      const swirlSpeed = 24 + energy * 62;
      g.vx += (tx * swirlSpeed + nx * radialCorrection * 12 + curl * 11) * dt * 2.2;
      g.vy += (ty * swirlSpeed + ny * radialCorrection * 12 - curl * 8) * dt * 2.2;

      g.vx *= 0.89;
      g.vy *= 0.89;

      const prevX = g.x;
      const prevY = g.y;
      g.x += g.vx + stormVx * 0.18;
      g.y += g.vy + stormVy * 0.18;

      const tailScale = (0.35 + fade * 0.95) * (1.1 + energy * 0.85);
      const x0 = g.x - (g.x - prevX) * tailScale;
      const y0 = g.y - (g.y - prevY) * tailScale;

      if (x0 < minX) minX = x0;
      if (y0 < minY) minY = y0;
      if (g.x > maxX) maxX = g.x;
      if (g.y > maxY) maxY = g.y;
      if (g.x < minX) minX = g.x;
      if (g.y < minY) minY = g.y;
      if (x0 > maxX) maxX = x0;
      if (y0 > maxY) maxY = y0;

      let bIdx = 3;
      if (g.color === COLORS.gold) bIdx = 0;
      else if (g.color === COLORS.amber) bIdx = 1;
      else if (g.color === COLORS.haze) bIdx = 2;
      segBuckets[bIdx].push(x0, y0, g.x, g.y);
    }

    ctx.lineCap = 'round';
    ctx.lineWidth = 1.25;
    ctx.globalAlpha = globalOpacity * (0.48 + energy * 0.34);
    for (let b = 0; b < 4; b++) {
      const segs = segBuckets[b];
      if (!segs.length) continue;
      ctx.strokeStyle = `rgb(${bucketColors[b]})`;
      ctx.beginPath();
      for (let j = 0; j < segs.length; j += 4) {
        ctx.moveTo(segs[j], segs[j + 1]);
        ctx.lineTo(segs[j + 2], segs[j + 3]);
      }
      ctx.stroke();
    }

    // 4. Shimmering Spice Melange Motes (batched into 2 fills)
    ctx.globalAlpha = globalOpacity * 0.72;
    const spiceGold = [];
    const spiceViolet = [];
    const spiceScale = 0.75 + energy * 0.35;

    for (let i = 0; i < SPICE_COUNT; i++) {
      const s = spices[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        resetSpice(s, false);
      }

      const progress = s.life / s.maxLife;
      const fade = Math.sin(progress * Math.PI);

      const dx = s.x - stormX;
      const dy = s.y - stormY;
      const dist = Math.hypot(dx, dy) + 0.001;
      const spicePull = dist > 38 ? (dist - 38) * 0.65 : 0;
      s.vx += ((-dy / dist) * (15 + energy * 28) - (dx / dist) * spicePull) * dt * 0.5;
      s.vy += ((dx / dist) * (12 + energy * 24) - (dy / dist) * spicePull - 2 * dt) * dt * 0.5;
      s.vx *= 0.90;
      s.vy *= 0.90;

      s.x += s.vx + stormVx * 0.14;
      s.y += s.vy + stormVy * 0.14;

      const rad = s.size * spiceScale * (0.4 + fade * 0.75);
      if (s.x - rad < minX) minX = s.x - rad;
      if (s.y - rad < minY) minY = s.y - rad;
      if (s.x + rad > maxX) maxX = s.x + rad;
      if (s.y + rad > maxY) maxY = s.y + rad;

      (s.isViolet ? spiceViolet : spiceGold).push(s.x, s.y, rad);
    }

    if (spiceGold.length) {
      ctx.fillStyle = `rgb(${COLORS.gold})`;
      ctx.beginPath();
      for (let k = 0; k < spiceGold.length; k += 3) {
        ctx.moveTo(spiceGold[k] + spiceGold[k + 2], spiceGold[k + 1]);
        ctx.arc(spiceGold[k], spiceGold[k + 1], spiceGold[k + 2], 0, Math.PI * 2);
      }
      ctx.fill();
    }
    if (spiceViolet.length) {
      ctx.fillStyle = 'rgba(240, 218, 169, 0.90)';
      ctx.beginPath();
      for (let k = 0; k < spiceViolet.length; k += 3) {
        ctx.moveTo(spiceViolet[k] + spiceViolet[k + 2], spiceViolet[k + 1]);
        ctx.arc(spiceViolet[k], spiceViolet[k + 1], spiceViolet[k + 2], 0, Math.PI * 2);
      }
      ctx.fill();
    }

    const pad = 42;
    dirtyBox = {
      x: Math.max(0, Math.floor(minX - pad)),
      y: Math.max(0, Math.floor(minY - pad)),
      w: Math.ceil(maxX - minX + pad * 2),
      h: Math.ceil(maxY - minY + pad * 2)
    };

    if (!document.hidden) {
      animFrameId = window.requestAnimationFrame(frame);
    } else {
      animFrameId = null;
    }
  }

  resize();
  initPools();
  if (enabled && !document.hidden && !isTouchOrMobile && !isIntroActive()) {
    lastPointerTs = performance.now();
    globalOpacity = 1;
    animFrameId = window.requestAnimationFrame(frame);
  }

  document.addEventListener('arrakis:introDone', function () {
    if (enabled && !document.hidden && !isTouchOrMobile && !animFrameId) {
      lastPointerTs = performance.now();
      lastTs = lastPointerTs;
      animFrameId = window.requestAnimationFrame(frame);
    }
  });

  document.addEventListener('visibilitychange', function () {
    const now = performance.now();
    if (!document.hidden && enabled && !isTouchOrMobile && !isIntroActive() && !animFrameId && (now - lastPointerTs < DESKTOP_IDLE_MS)) {
      lastTs = now;
      animFrameId = window.requestAnimationFrame(frame);
    } else if (document.hidden && animFrameId) {
      window.cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  });

  window.DuneSandstorm = {
    isEnabled: function () {
      return enabled;
    },
    setEnabled: function (val) {
      enabled = Boolean(val);
      if (enabled) {
        if (isTouchOrMobile) {
          wakeTouchStorm(width * 0.5, height * 0.62, 16);
        } else if (!animFrameId && !document.hidden && !isIntroActive()) {
          lastPointerTs = performance.now();
          lastTs = lastPointerTs;
          animFrameId = window.requestAnimationFrame(frame);
        }
      } else {
        if (animFrameId) {
          window.cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
        globalOpacity = 0;
        dirtyBox = null;
        ctx.clearRect(0, 0, width, height);
      }
    }
  };

  // ---------- Full-Screen Stormy Page Transition ----------
  const transOverlay = document.getElementById('storm-transition');
  const transCanvas = document.getElementById('storm-transition-canvas');
  const transCtx = transCanvas ? transCanvas.getContext('2d', { alpha: true }) : null;
  let isTransitioning = false;

  window.DuneStormTransition = {
    sweep: function (onPeak, dir) {
      if (!transOverlay || !transCtx || prefersReducedMotion) {
        if (typeof onPeak === 'function') onPeak();
        return;
      }
      if (isTransitioning) return;
      isTransitioning = true;

      const direction = dir === 'back' ? 1 : -1; // -1 sweeps right->left, 1 sweeps left->right
      const tw = window.innerWidth;
      const th = window.innerHeight;
      const smallViewport = tw < 768;
      const tdpr = Math.min(window.devicePixelRatio || 1, smallViewport ? 1 : 1.15);
      transCanvas.width = Math.floor(tw * tdpr);
      transCanvas.height = Math.floor(th * tdpr);
      transCtx.setTransform(tdpr, 0, 0, tdpr, 0, 0);

      const streaks = [];
      const clouds = [];
      const colorList = [COLORS.gold, COLORS.amber, COLORS.haze, COLORS.rust];
      const streakCount = smallViewport ? 72 : 140;
      const cloudCount = smallViewport ? 8 : 14;

      for (let i = 0; i < streakCount; i++) {
        streaks.push({
          x: direction < 0 ? rand(tw * 0.65, tw * 1.6) : rand(-tw * 0.6, tw * 0.35),
          y: rand(-40, th + 40),
          vx: direction * rand(smallViewport ? 1200 : 1800, smallViewport ? 2200 : 3200),
          vy: rand(-220, 260),
          len: rand(smallViewport ? 32 : 45, smallViewport ? 110 : 165),
          size: rand(1.1, 2.6),
          color: colorList[i % colorList.length],
          alpha: rand(0.35, 0.9)
        });
      }

      for (let i = 0; i < cloudCount; i++) {
        clouds.push({
          x: direction < 0 ? rand(tw * 0.7, tw * 1.45) : rand(-tw * 0.45, tw * 0.3),
          y: rand(-80, th + 80),
          vx: direction * rand(smallViewport ? 850 : 1100, smallViewport ? 1500 : 2100),
          vy: rand(-140, 140),
          size: rand(smallViewport ? 160 : 220, smallViewport ? 300 : 420),
          alpha: rand(0.28, 0.52)
        });
      }

      transOverlay.classList.add('is-active');
      requestAnimationFrame(function () {
        transOverlay.classList.add('is-sweeping');
      });

      let swapped = false;
      const startTime = performance.now();
      let prevTime = startTime;
      const peakMs = 460;
      const totalMs = 1040;

      function tick(now) {
        const elapsed = now - startTime;
        const dt = Math.min((now - prevTime) / 1000, 0.05);
        prevTime = now;

        if (!swapped && elapsed >= peakMs) {
          swapped = true;
          if (typeof onPeak === 'function') onPeak();
          transOverlay.classList.remove('is-sweeping');
        }

        transCtx.clearRect(0, 0, tw, th);

        // Overall storm envelope: swells fast to peak, clears smoothly
        const norm = Math.min(1, elapsed / totalMs);
        const envelope = Math.sin(norm * Math.PI);

        // Sweeping volumetric sandstorm clouds
        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          transCtx.globalAlpha = Math.min(1, envelope * 1.25) * c.alpha;
          transCtx.drawImage(puffCanvas, c.x - c.size * 0.5, c.y - c.size * 0.5, c.size, c.size);
        }

        // Fast wind-whipped sand streaks (batched by palette color for 60fps mobile transitions)
        const tBuckets = [[], [], [], []];
        for (let i = 0; i < streaks.length; i++) {
          const s = streaks[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          tBuckets[i % 4].push(s.x, s.y, s.x - direction * s.len, s.y - (s.vy * 0.04));
        }
        transCtx.lineCap = 'round';
        transCtx.lineWidth = 1.65;
        transCtx.globalAlpha = Math.min(1, envelope * 0.92);
        for (let b = 0; b < 4; b++) {
          const segs = tBuckets[b];
          if (!segs.length) continue;
          transCtx.strokeStyle = `rgb(${colorList[b]})`;
          transCtx.beginPath();
          for (let j = 0; j < segs.length; j += 4) {
            transCtx.moveTo(segs[j], segs[j + 1]);
            transCtx.lineTo(segs[j + 2], segs[j + 3]);
          }
          transCtx.stroke();
        }

        if (elapsed < totalMs) {
          requestAnimationFrame(tick);
        } else {
          transCtx.clearRect(0, 0, tw, th);
          transOverlay.classList.remove('is-active', 'is-sweeping');
          isTransitioning = false;
        }
      }

      requestAnimationFrame(tick);
    }
  };

  // ---------- Registration Modal Sandstorm Entrance Burst ----------
  const modalStormCanvas = document.getElementById('modal-storm-canvas');
  const modalStormCtx = modalStormCanvas
    ? modalStormCanvas.getContext('2d', { alpha: true })
    : null;
  let modalBurstRaf = null;

  window.DuneModalStorm = {
    burst: function () {
      if (!modalStormCanvas || !modalStormCtx || prefersReducedMotion) return;
      if (modalBurstRaf) cancelAnimationFrame(modalBurstRaf);

      const mw = window.innerWidth;
      const mh = window.innerHeight;
      const smallScreen = mw < 768;
      const mdpr = 1;
      modalStormCanvas.width = Math.floor(mw * mdpr);
      modalStormCanvas.height = Math.floor(mh * mdpr);
      modalStormCtx.setTransform(mdpr, 0, 0, mdpr, 0, 0);

      const cx = mw * 0.5;
      const cy = mh * 0.5;
      const colorList = [COLORS.gold, COLORS.amber, COLORS.haze, COLORS.rust];
      const grainTotal = smallScreen ? 42 : 84;
      const cloudTotal = smallScreen ? 6 : 10;
      const swirlGrains = [];
      const swirlClouds = [];

      for (let i = 0; i < grainTotal; i++) {
        const angle = rand(0, Math.PI * 2);
        const radius = rand(18, Math.min(mw, mh) * 0.42);
        swirlGrains.push({
          angle: angle,
          radius: radius,
          angularVel: rand(2.4, 4.8),
          radialVel: rand(90, 260),
          len: rand(14, 42),
          size: rand(1.0, 2.4),
          color: colorList[i % colorList.length],
          alpha: rand(0.35, 0.85)
        });
      }

      for (let i = 0; i < cloudTotal; i++) {
        const angle = rand(0, Math.PI * 2);
        const dist = rand(20, smallScreen ? 180 : 280);
        swirlClouds.push({
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist * 0.72,
          vx: Math.cos(angle - 1.2) * rand(90, 220),
          vy: Math.sin(angle - 1.2) * rand(70, 180),
          size: rand(smallScreen ? 120 : 180, smallScreen ? 230 : 340),
          alpha: rand(0.18, 0.36)
        });
      }

      const start = performance.now();
      let prev = start;
      const duration = 820;

      function step(now) {
        const elapsed = now - start;
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        const p = Math.min(1, elapsed / duration);
        const fade = Math.sin(p * Math.PI);

        modalStormCtx.clearRect(0, 0, mw, mh);

        for (let i = 0; i < swirlClouds.length; i++) {
          const c = swirlClouds[i];
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          modalStormCtx.globalAlpha = fade * c.alpha;
          modalStormCtx.drawImage(puffCanvas, c.x - c.size * 0.5, c.y - c.size * 0.5, c.size, c.size);
        }

        // Batched storm wind swirl grains matching shaky modal arrival
        const mBuckets = [[], [], [], []];
        for (let i = 0; i < swirlGrains.length; i++) {
          const g = swirlGrains[i];
          const oldX = cx + Math.cos(g.angle) * g.radius;
          const oldY = cy + Math.sin(g.angle) * g.radius * 0.82;
          g.angle += g.angularVel * dt;
          g.radius += g.radialVel * dt;
          const newX = cx + Math.cos(g.angle) * g.radius;
          const newY = cy + Math.sin(g.angle) * g.radius * 0.82;
          mBuckets[i % 4].push(oldX, oldY, newX, newY);
        }

        modalStormCtx.lineCap = 'round';
        modalStormCtx.lineWidth = 1.6;
        modalStormCtx.globalAlpha = fade * 0.78;
        for (let b = 0; b < 4; b++) {
          const segs = mBuckets[b];
          if (!segs.length) continue;
          modalStormCtx.strokeStyle = `rgb(${colorList[b]})`;
          modalStormCtx.beginPath();
          for (let j = 0; j < segs.length; j += 4) {
            modalStormCtx.moveTo(segs[j], segs[j + 1]);
            modalStormCtx.lineTo(segs[j + 2], segs[j + 3]);
          }
          modalStormCtx.stroke();
        }

        if (elapsed < duration) {
          modalBurstRaf = requestAnimationFrame(step);
        } else {
          modalStormCtx.clearRect(0, 0, mw, mh);
          modalBurstRaf = null;
        }
      }

      modalBurstRaf = requestAnimationFrame(step);
    }
  };
})();
