/* ============================================================
   Yeshwanth Reddy — 3D Portfolio
   ============================================================ */

(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  /* ----------------------------------------------------------
     1. 3D particle "neural network" background (Three.js)
     ---------------------------------------------------------- */
  function initBackground() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || prefersReduced || typeof THREE === "undefined") return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 58;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const group = new THREE.Group();
    scene.add(group);

    const COUNT = 132;
    const RADIUS = 34;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);

    const colorA = new THREE.Color("#22d3ee");
    const colorB = new THREE.Color("#a855f7");
    const tmp = new THREE.Color();

    for (let i = 0; i < COUNT; i++) {
      // spherical distribution
      const r = RADIUS * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      tmp.copy(colorA).lerp(colorB, Math.random());
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    const pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pointGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const pointMat = new THREE.PointsMaterial({
      size: 0.85,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(pointGeo, pointMat);
    group.add(points);

    // connect nearby nodes
    const lineVerts = [];
    const MAX_DIST = 13;
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = positions[i * 3] - positions[j * 3];
        const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
        const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < MAX_DIST * MAX_DIST) {
          lineVerts.push(
            positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
            positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
          );
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(lineVerts, 3)
    );

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x5b4bb8,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const lines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lines);

    // pointer parallax (smoothed)
    let targetX = 0, targetY = 0;
    let curX = 0, curY = 0;

    if (canHover) {
      window.addEventListener("mousemove", (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
        targetY = (e.clientY / window.innerHeight - 0.5) * 0.6;
      });
    }

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const t = clock.getElapsedTime();

      // ease pointer rotation
      curX += (targetX - curX) * 0.04;
      curY += (targetY - curY) * 0.04;

      group.rotation.y = t * 0.06 + curX;
      group.rotation.x = Math.sin(t * 0.18) * 0.12 + curY;
      group.rotation.z = Math.sin(t * 0.1) * 0.04;

      // gentle breathing
      const s = 1 + Math.sin(t * 0.5) * 0.015;
      group.scale.set(s, s, s);

      renderer.render(scene, camera);
    }

    animate();
  }

  /* ----------------------------------------------------------
     2. Scroll reveal
     ---------------------------------------------------------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ----------------------------------------------------------
     3. 3D tilt cards
     ---------------------------------------------------------- */
  function initTilt() {
    if (!canHover || prefersReduced) return;
    const cards = document.querySelectorAll("[data-tilt]");
    const MAX_TILT = 8;

    cards.forEach((card) => {
      card.style.transition = "transform .18s ease-out, border-color .3s ease, box-shadow .3s ease";

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;

        const rx = (-py * MAX_TILT).toFixed(2);
        const ry = (px * MAX_TILT).toFixed(2);

        card.style.transform =
          `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform =
          "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";
      });
    });
  }

  /* ----------------------------------------------------------
     4. Count-up stats
     ---------------------------------------------------------- */
  function initCounters() {
    const nums = document.querySelectorAll("[data-target]");
    if (!nums.length || prefersReduced) {
      nums.forEach((n) => (n.textContent = n.dataset.target));
      return;
    }

    const animate = (el) => {
      const target = parseInt(el.dataset.target, 10) || 0;
      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );

    nums.forEach((n) => io.observe(n));
  }

  /* ----------------------------------------------------------
     5. Navigation
     ---------------------------------------------------------- */
  function initNav() {
    const nav = document.getElementById("nav");
    const toggle = document.getElementById("navToggle");
    const links = document.getElementById("navLinks");

    // scrolled state
    const onScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // mobile toggle
    if (toggle && links) {
      toggle.addEventListener("click", () => {
        const open = links.classList.toggle("open");
        toggle.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
      });

      links.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          links.classList.remove("open");
          toggle.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    // active section highlight (scroll based, one active at a time)
    const sections = Array.from(
      document.querySelectorAll("main section[id]")
    );
    const anchors = Array.from(
      links.querySelectorAll('a:not(.nav-cta)')
    );

    const setActive = () => {
      const pos = window.scrollY + 150;
      let current = "";
      sections.forEach((s) => {
        if (s.offsetTop <= pos) current = s.id;
      });
      // near the very bottom, highlight the last section
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
        current = sections[sections.length - 1].id;
      }
      anchors.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === "#" + current);
      });
    };

    setActive();
    window.addEventListener("scroll", setActive, { passive: true });
    window.addEventListener("resize", setActive);
  }

  /* ----------------------------------------------------------
     6. Scroll progress bar
     ---------------------------------------------------------- */
  function initScrollProgress() {
    const bar = document.getElementById("scrollBar");
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = p + "%";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ----------------------------------------------------------
     7. Cursor glow
     ---------------------------------------------------------- */
  function initCursorGlow() {
    const glow = document.querySelector(".cursor-glow");
    if (!glow || !canHover) {
      if (glow) glow.style.display = "none";
      return;
    }

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx, cy = ty;

    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      glow.style.opacity = "1";
    });

    (function loop() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ----------------------------------------------------------
     8. Footer year
     ---------------------------------------------------------- */
  function initYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ----------------------------------------------------------
     Boot
     ---------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initBackground();
    initReveal();
    initTilt();
    initCounters();
    initNav();
    initScrollProgress();
    initCursorGlow();
    initYear();
  });
})();
