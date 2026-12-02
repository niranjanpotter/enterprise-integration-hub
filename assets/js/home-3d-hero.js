/* Option A: Futuristic 3D Holographic Emerald Matrix + GSAP Polish
 * Scoped strictly to D:\enterprise-integration-hub\index.html.
 * Guardrails: lazy-loaded post-FCP, IntersectionObserver pause, DPR <= 1.75,
 * static 3D frame on prefers-reduced-motion, lightweight fallback on mobile (<768px).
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
        y: 14,
        opacity: 0,
        duration: 0.62,
        stagger: 0.055,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      const toolCards = document.querySelectorAll(".quick-tool-cards a");
      if (toolCards.length) {
        gsap.from(toolCards, {
          y: 18,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          delay: 0.2,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    } catch (_) {
      // Static HTML renders cleanly
    }
  }

  async function initThreeHero() {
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
      camera.position.set(0, 1.8, 9.2);
      camera.lookAt(0, 0.1, 0);

      // 1. Subtle Holographic Emerald Perspective Wave Grid
      const gridGeo = new THREE.PlaneGeometry(20, 10, 32, 16);
      gridGeo.rotateX(-Math.PI * 0.44);
      const baseY = new Float32Array(gridGeo.attributes.position.count);
      for (let i = 0; i < gridGeo.attributes.position.count; i++) {
        baseY[i] = gridGeo.attributes.position.getY(i);
      }
      const gridMesh = new THREE.Mesh(
        gridGeo,
        new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          wireframe: true,
          transparent: true,
          opacity: 0.13,
        })
      );
      gridMesh.position.set(0, -1.85, -1.6);
      scene.add(gridMesh);

      // 2. Right-side Floating Security & Integration Crystal Cluster (JWT / DW / MCP / Radar)
      const cluster = new THREE.Group();
      cluster.position.set(3.55, 0.72, 0.1);
      scene.add(cluster);

      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.38, 1),
        new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          wireframe: true,
          transparent: true,
          opacity: 0.36,
        })
      );
      cluster.add(crystal);

      const innerShield = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.76, 0),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          wireframe: true,
          transparent: true,
          opacity: 0.42,
        })
      );
      cluster.add(innerShield);

      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.2, 0.015, 12, 96),
        new THREE.MeshBasicMaterial({
          color: 0x4ade80,
          transparent: true,
          opacity: 0.3,
        })
      );
      orbitRing.rotation.set(Math.PI * 0.38, Math.PI * 0.18, 0);
      cluster.add(orbitRing);

      const orbitRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.85, 0.011, 12, 100),
        new THREE.MeshBasicMaterial({
          color: 0xa855f7,
          transparent: true,
          opacity: 0.22,
        })
      );
      orbitRing2.rotation.set(-Math.PI * 0.28, Math.PI * 0.4, 0);
      cluster.add(orbitRing2);

      const nodeColors = [0x22c55e, 0x38bdf8, 0xa855f7];
      const satGeo = new THREE.SphereGeometry(0.075, 12, 12);
      const sats = [];
      for (let i = 0; i < 12; i++) {
        const radius = 1.85 + (i % 3) * 0.55;
        const angle = (i / 12) * Math.PI * 2;
        const yOff = ((i % 4) - 1.5) * 0.45;
        const m = new THREE.Mesh(
          satGeo,
          new THREE.MeshBasicMaterial({
            color: nodeColors[i % nodeColors.length],
            transparent: true,
            opacity: 0.9,
          })
        );
        m.position.set(Math.cos(angle) * radius, yOff, Math.sin(angle) * radius * 0.7);
        cluster.add(m);
        sats.push({ m, radius, angle, yOff, speed: 0.0035 + (i % 3) * 0.0014 });
      }

      function resize() {
        const w = hero.clientWidth || window.innerWidth;
        const h = hero.clientHeight || 540;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        cluster.position.x = w < 1080 ? 2.4 : 3.55;
      }
      resize();
      if (window.ResizeObserver) {
        new ResizeObserver(resize).observe(hero);
      } else {
        window.addEventListener("resize", resize, { passive: true });
      }

      let tx = 0;
      let ty = 0;
      hero.addEventListener(
        "pointermove",
        (e) => {
          const r = hero.getBoundingClientRect();
          tx = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
          ty = ((e.clientY - r.top) / r.height - 0.5) * 0.38;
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

      let t = 0;
      function updateWave(time) {
        const pos = gridGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          const wave = Math.sin(x * 0.45 + time) * 0.18 + Math.cos(z * 0.55 + time * 0.8) * 0.14;
          pos.setY(i, baseY[i] + wave);
        }
        pos.needsUpdate = true;
      }

      function loop() {
        if (!visible) {
          rafId = 0;
          return;
        }
        rafId = requestAnimationFrame(loop);
        t += 0.015;
        updateWave(t);

        crystal.rotation.y += 0.0032;
        crystal.rotation.x += 0.0014;
        innerShield.rotation.y -= 0.005;
        orbitRing.rotation.z += 0.0022;
        orbitRing2.rotation.z -= 0.0016;

        for (let i = 0; i < sats.length; i++) {
          const s = sats[i];
          s.angle += s.speed;
          s.m.position.x = Math.cos(s.angle) * s.radius;
          s.m.position.z = Math.sin(s.angle) * s.radius * 0.7;
        }

        cluster.rotation.y += (tx * 0.55 - cluster.rotation.y) * 0.045;
        cluster.rotation.x += (ty * 0.35 - cluster.rotation.x) * 0.045;
        renderer.render(scene, camera);
      }

      updateWave(0.6);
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
    setTimeout(initThreeHero, 80);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
