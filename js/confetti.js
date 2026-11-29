// js/confetti.js — confetti shot in from the left and right edges of the screen.
// Call launchConfetti() to fire it. No libraries needed.

(function () {
  // ===== SETTINGS you can change =====
  const COLORS = ["#ff8fb1", "#ffc2d6", "#ffd966", "#9ad7ff", "#b8e6b8", "#d4b8ff"];
  const PIECES_PER_SIDE = 90;   // how many pieces come from each side
  const MIN_SPEED = 14;         // how hard the pieces are shot (higher = they travel further)
  const MAX_SPEED = 28;
  const GRAVITY = 0.3;          // how fast they fall
  const DURATION = 5000;        // total time in milliseconds before everything is removed
  const START_HEIGHT = 0.7;     // where on the side they start (0 = top, 1 = bottom)
  // ===================================

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  window.launchConfetti = function () {
    // Skip for people who asked their computer to reduce motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Make a see-through canvas that covers the whole window
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:fixed; inset:0; width:100%; height:100%; z-index:200; pointer-events:none;";
    document.body.appendChild(canvas);

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    // Create all the pieces
    const pieces = [];
    for (let side = 0; side < 2; side++) {
      const fromLeft = side === 0;
      for (let i = 0; i < PIECES_PER_SIDE; i++) {
        // angle in degrees: 0 = straight inwards, 90 = straight up
        const angle = random(25, 75) * Math.PI / 180;
        const speed = random(MIN_SPEED, MAX_SPEED);
        pieces.push({
          x: fromLeft ? -10 : width + 10,
          y: height * START_HEIGHT + random(-40, 40),
          vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
          vy: -Math.sin(angle) * speed,
          size: random(12, 22),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rotation: random(0, Math.PI * 2),
          spin: random(-0.25, 0.25),
          tilt: random(0, Math.PI * 2),     // makes the piece look like it flips
          tiltSpeed: random(0.1, 0.35),
          delay: random(0, 350),            // so they don't all leave at the exact same moment
        });
      }
    }

    const startTime = performance.now();
    let lastTime = startTime;

    function frame(now) {
      const elapsed = now - startTime;
      const dt = Math.min((now - lastTime) / 16.67, 3); // 1 = one frame at 60fps
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const p of pieces) {
        if (elapsed < p.delay) continue;

        // move
        p.vx *= Math.pow(0.985, dt);      // air slows them down sideways
        p.vy *= Math.pow(0.985, dt);
        p.vy += GRAVITY * dt;             // gravity pulls them down
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;
        p.tilt += p.tiltSpeed * dt;

        // fade out near the end
        const timeLeft = DURATION - elapsed;
        ctx.globalAlpha = Math.max(0, Math.min(1, timeLeft / 800));

        // draw one rectangle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.tilt));   // squash to fake a 3D flip
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }

      if (elapsed < DURATION) {
        requestAnimationFrame(frame);
      } else {
        canvas.remove(); // clean up
      }
    }

    requestAnimationFrame(frame);
  };
})();
