/* Clean Stripe/Supabase-grade WebGL GLSL Fluid Emerald Aurora + GSAP Polish
 * Scoped strictly to D:\enterprise-integration-hub\index.html.
 * Zero retro wireframe clutter — silky dark-emerald & cyan organic light waves
 * reacting softly to cursor movement + cursor-spotlight glass tool cards.
 */
(function () {
  "use strict";

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initCursorSpotlights() {
    if (window.innerWidth < 768) return;
    const cards = document.querySelectorAll(
      ".quick-tool-cards a, .trust-badge"
    );
    cards.forEach((card) => {
      card.addEventListener(
        "pointermove",
        (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
        },
        { passive: true }
      );
    });
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function initGSAP() {
    if (prefersReduced) return;
    try {
      await loadScript(
        "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"
      );
      if (!window.gsap) return;
      const gsap = window.gsap;

      const heroItems = [
        ".hero .hero-badge",
        ".hero h1",
        ".hero .hero-lead",
        ".hero .hero-subline",
        ".hero .hero-actions",
        ".hero .hero-ecosystem-strip",
      ].filter((sel) => document.querySelector(sel));

      gsap.from(heroItems, {
        y: 12,
        opacity: 0,
        duration: 0.55,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      const toolCards = document.querySelectorAll(".quick-tool-cards a");
      if (toolCards.length) {
        gsap.from(toolCards, {
          y: 14,
          opacity: 0,
          duration: 0.55,
          stagger: 0.07,
          delay: 0.16,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    } catch (_) {
      // Static HTML renders cleanly
    }
  }

  async function initShaderHero() {
    if (window.innerWidth < 768) return;
    const hero = document.querySelector(".hero");
    const canvas = document.getElementById("hero-webgl-canvas");
    if (!hero || !canvas) return;

    try {
      const THREE = await import(
        "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"
      );

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const uniforms = {
        uTime: { value: 1.2 },
        uMouse: { value: new THREE.Vector2(0.75, 0.3) },
        uRes: { value: new THREE.Vector2(1440, 560) },
      };

      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          precision mediump float;
          varying vec2 vUv;
          uniform float uTime;
          uniform vec2 uMouse;
          uniform vec2 uRes;

          void main() {
            vec2 uv = vUv;
            float aspect = uRes.x / max(uRes.y, 1.0);
            vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
            vec2 m = vec2((uMouse.x - 0.5) * aspect, (1.0 - uMouse.y) - 0.5);

            // Silky Supabase/Stripe-style dark-emerald & cyan fluid light field
            float flow = sin(p.x * 1.8 + uTime * 0.45) * 0.15 + cos(p.y * 2.4 - uTime * 0.35) * 0.1;

            float dEmerald = length(p - vec2(0.68 + flow, 0.16));
            float gEmerald = exp(-dEmerald * dEmerald * 1.9) * 0.32;

            float dTeal = length(p - vec2(-0.55, 0.36 - flow * 0.5));
            float gTeal = exp(-dTeal * dTeal * 2.2) * 0.20;

            float dViolet = length(p - vec2(0.95, -0.22 + flow * 0.6));
            float gViolet = exp(-dViolet * dViolet * 2.6) * 0.16;

            float dMouse = length(p - m);
            float gMouse = exp(-dMouse * dMouse * 4.2) * 0.15;

            // Ultra-subtle architectural dot grid in the lit region only
            vec2 grid = fract(uv * vec2(aspect * 22.0, 22.0)) - 0.5;
            float dotMask = smoothstep(0.11, 0.04, length(grid)) * (gEmerald + gTeal + gMouse) * 0.55;

            vec3 col = vec3(0.13, 0.77, 0.37) * (gEmerald + gMouse)
                     + vec3(0.22, 0.74, 0.97) * gTeal
                     + vec3(0.66, 0.33, 0.97) * gViolet
                     + vec3(0.55, 0.95, 0.72) * dotMask;

            float alpha = clamp(gEmerald + gTeal + gViolet + gMouse + dotMask, 0.0, 0.52);
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });

      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      scene.add(quad);

      function resize() {
        const w = hero.clientWidth || window.innerWidth;
        const h = hero.clientHeight || 540;
        renderer.setSize(w, h, false);
        uniforms.uRes.value.set(w, h);
      }
      resize();
      if (window.ResizeObserver) {
        new ResizeObserver(resize).observe(hero);
      } else {
        window.addEventListener("resize", resize, { passive: true });
      }

      const targetMouse = new THREE.Vector2(0.75, 0.3);
      hero.addEventListener(
        "pointermove",
        (e) => {
          const r = hero.getBoundingClientRect();
          targetMouse.set(
            (e.clientX - r.left) / Math.max(r.width, 1),
            (e.clientY - r.top) / Math.max(r.height, 1)
          );
        },
        { passive: true }
      );

      let visible = true;
      let rafId = 0;
      if (window.IntersectionObserver) {
        const io = new IntersectionObserver(
          (entries) => {
            visible = entries[0].isIntersecting;
            if (visible && !rafId && !prefersReduced) loop();
          },
          { threshold: 0.02 }
        );
        io.observe(hero);
      }

      function loop() {
        if (!visible) {
          rafId = 0;
          return;
        }
        rafId = requestAnimationFrame(loop);
        uniforms.uTime.value += 0.012;
        uniforms.uMouse.value.lerp(targetMouse, 0.06);
        renderer.render(scene, camera);
      }

      renderer.render(scene, camera);
      canvas.style.opacity = "1";
      if (!prefersReduced) {
        loop();
      }
    } catch (_) {
      // Static CSS fallback
    }
  }

  function boot() {
    initCursorSpotlights();
    initGSAP();
    setTimeout(initShaderHero, 80);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
