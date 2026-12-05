"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "Intelligence core": an interactive three.js sculpture. A faceted AI core sits inside
 * a shell of connected data nodes, with packets travelling on orbit rings, floating
 * above a holographic base in a starfield. Drag to spin, hover to tilt, click to pulse.
 * three.js is loaded lazily so it never blocks first paint.
 */
export function HeroScene({ className }: { className?: string }) {
  const mount = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let disposed = false;
    let teardown = () => {};

    const start = async () => {
      const THREE = await import("three");
      if (disposed) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.appendChild(renderer.domElement);
      renderer.domElement.style.touchAction = "pan-y";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0.1, 9.6);

      const css = () => {
        const s = getComputedStyle(document.documentElement);
        const get = (n: string, f: string) => s.getPropertyValue(n).trim() || f;
        return {
          accent: new THREE.Color(get("--accent", "#a5a8ff")),
          accent2: new THREE.Color(get("--accent-2", "#67e8f9")),
          accent3: new THREE.Color(get("--accent-3", "#c4b5fd")),
          warm: new THREE.Color(get("--warm", "#fdba74")),
          star: new THREE.Color(get("--fg", "#eef0ff")),
          base: new THREE.Color(get("--surface", "#121a42")),
          dark: document.documentElement.dataset.theme !== "light",
          matrix: document.documentElement.dataset.matrix === "on",
        };
      };
      let c = css();

      // Lights
      scene.add(new THREE.AmbientLight(0xffffff, 0.35));
      const key = new THREE.PointLight(c.accent, 30, 20);
      key.position.set(3, 3, 4);
      const rim = new THREE.PointLight(c.accent2, 22, 20);
      rim.position.set(-4, -1, 2);
      const warmL = new THREE.PointLight(c.warm, 14, 12);
      warmL.position.set(0, -2.5, 2.5);
      scene.add(key, rim, warmL);

      const world = new THREE.Group();
      scene.add(world);
      const rig = new THREE.Group(); // floats + rotates
      rig.position.y = 0.35;
      world.add(rig);

      // Core: faceted gem + wireframe shell
      const coreMat = new THREE.MeshStandardMaterial({
        color: c.accent3,
        emissive: c.accent,
        emissiveIntensity: 0.35,
        metalness: 0.55,
        roughness: 0.25,
        flatShading: true,
      });
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 0), coreMat);
      rig.add(core);
      const wireMat = new THREE.LineBasicMaterial({ color: c.accent, transparent: true, opacity: 0.45 });
      const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.15, 1)), wireMat);
      rig.add(wire);

      // Constellation shell (Fibonacci sphere) with neighbour links
      const N = 90;
      const R = 1.95;
      const pts: InstanceType<typeof THREE.Vector3>[] = [];
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const th = Math.PI * (3 - Math.sqrt(5)) * i;
        pts.push(new THREE.Vector3(Math.cos(th) * r * R, y * R, Math.sin(th) * r * R));
      }
      const nodeGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const nodeMat = new THREE.PointsMaterial({ color: c.accent2, size: 0.055, transparent: true, opacity: 0.95 });
      const shell = new THREE.Group();
      shell.add(new THREE.Points(nodeGeo, nodeMat));
      const linkPos: number[] = [];
      for (let i = 0; i < N; i++)
        for (let j = i + 1; j < N; j++)
          if (pts[i].distanceTo(pts[j]) < 0.62) linkPos.push(...pts[i].toArray(), ...pts[j].toArray());
      const linkGeo = new THREE.BufferGeometry();
      linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(linkPos, 3));
      const linkMat = new THREE.LineBasicMaterial({ color: c.accent, transparent: true, opacity: 0.16 });
      shell.add(new THREE.LineSegments(linkGeo, linkMat));
      rig.add(shell);

      // Orbit rings with travelling packets
      const rings: Array<{ ring: InstanceType<typeof THREE.Group>; packets: InstanceType<typeof THREE.Mesh>[]; r: number; speed: number }> = [];
      const ringDefs = [
        { r: 1.45, tilt: [1.2, 0.2, 0], speed: 0.6, color: c.warm },
        { r: 1.7, tilt: [0.4, 0.9, 0.3], speed: -0.45, color: c.accent2 },
        { r: 2.35, tilt: [1.45, -0.35, 0.2], speed: 0.3, color: c.accent },
      ];
      const ringMats: InstanceType<typeof THREE.MeshBasicMaterial>[] = [];
      for (const d of ringDefs) {
        const g = new THREE.Group();
        g.rotation.set(d.tilt[0], d.tilt[1], d.tilt[2]);
        const m = new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.35 });
        ringMats.push(m);
        g.add(new THREE.Mesh(new THREE.TorusGeometry(d.r, 0.006, 6, 160), m));
        const packets: InstanceType<typeof THREE.Mesh>[] = [];
        for (let k = 0; k < 3; k++) {
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: d.color }));
          g.add(p);
          packets.push(p);
        }
        rig.add(g);
        rings.push({ ring: g, packets, r: d.r, speed: d.speed });
      }

      // Holographic base
      const base = new THREE.Group();
      base.position.y = -2.35;
      const discMat = new THREE.MeshStandardMaterial({ color: c.base, metalness: c.dark ? 0.6 : 0.05, roughness: c.dark ? 0.35 : 0.7, transparent: true, opacity: c.dark ? 1 : 0.28, depthWrite: c.dark });
      if (c.matrix) {
        discMat.opacity = 0.35;
        discMat.depthWrite = false;
      }
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.16, 96), discMat);
      const edgeMat = new THREE.MeshBasicMaterial({ color: c.accent, transparent: true, opacity: c.matrix ? 0.35 : 1 });
      const edge = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.035, 12, 128), edgeMat);
      edge.rotation.x = Math.PI / 2;
      edge.position.y = 0.08;
      const innerMat = new THREE.MeshBasicMaterial({ color: c.warm, transparent: true, opacity: 0.7 });
      const inner = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.008, 6, 128), innerMat);
      inner.rotation.x = Math.PI / 2;
      inner.position.y = 0.09;
      const beamMat = new THREE.MeshBasicMaterial({ color: c.accent, transparent: true, opacity: c.dark ? 0.035 : 0.02, side: THREE.DoubleSide, depthWrite: false });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.9, 2.2, 64, 1, true), beamMat);
      beam.position.y = 1.15;
      base.add(disc, edge, inner, beam);
      world.add(base);

      // Starfield
      const starPos: number[] = [];
      for (let i = 0; i < 700; i++) {
        const v = new THREE.Vector3().randomDirection().multiplyScalar(9 + Math.random() * 18);
        starPos.push(v.x, v.y, v.z - 6);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
      const dot = document.createElement("canvas");
      dot.width = dot.height = 32;
      const dctx = dot.getContext("2d")!;
      const grad = dctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.4, "rgba(255,255,255,0.8)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      dctx.fillStyle = grad;
      dctx.fillRect(0, 0, 32, 32);
      const dotTex = new THREE.CanvasTexture(dot);
      nodeMat.map = dotTex;
      nodeMat.size = 0.09;
      nodeMat.depthWrite = false;
      const starMat = new THREE.PointsMaterial({ color: c.star, size: 0.07, map: dotTex, transparent: true, opacity: c.dark ? 0.8 : 0.3, depthWrite: false });
      const stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

      const applyTheme = () => {
        c = css();
        key.color = c.accent;
        rim.color = c.accent2;
        warmL.color = c.warm;
        coreMat.color = c.accent3;
        coreMat.emissive = c.accent;
        wireMat.color = c.accent;
        nodeMat.color = c.accent2;
        linkMat.color = c.accent;
        ringMats[0].color = c.warm;
        ringMats[1].color = c.accent2;
        ringMats[2].color = c.accent;
        rings.forEach((r, i) => r.packets.forEach((p) => ((p.material as InstanceType<typeof THREE.MeshBasicMaterial>).color = ringMats[i].color)));
        discMat.color = c.base;
        discMat.metalness = c.dark ? 0.6 : 0.05;
        discMat.roughness = c.dark ? 0.35 : 0.7;
        discMat.opacity = c.dark ? 1 : 0.28;
        discMat.depthWrite = c.dark;
        beamMat.opacity = c.dark ? 0.035 : 0.02;
        edgeMat.color = c.accent;
        edgeMat.opacity = c.matrix ? 0.35 : 1;
        if (c.matrix) {
          discMat.opacity = 0.35;
          discMat.depthWrite = false;
          beamMat.opacity = 0.022;
        }
        innerMat.color = c.warm;
        beamMat.color = c.accent;
        starMat.color = c.star;
        starMat.opacity = c.dark ? 0.8 : 0.3;
        if (reduce) render(0);
      };
      const mo = new MutationObserver(applyTheme);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-matrix"] });

      // Interaction
      const state = { tx: 0, ty: 0, rx: 0, ry: 0, spin: 0.12, drag: false, lastX: 0, pulse: 0 };
      const el = renderer.domElement;
      const onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        state.tx = ny * 0.35;
        state.ty = nx * 0.6;
        if (state.drag) {
          state.spin += (e.clientX - state.lastX) * 0.0009;
          state.lastX = e.clientX;
        }
      };
      const onDown = (e: PointerEvent) => {
        state.drag = true;
        state.lastX = e.clientX;
        state.pulse = 1;
        el.style.cursor = "grabbing";
      };
      const onUp = () => {
        state.drag = false;
        el.style.cursor = "grab";
      };
      el.style.cursor = "grab";
      window.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);

      const resize = () => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        camera.aspect = w / h;
        camera.position.z = w / h < 0.9 ? 11 : 9.6;
        // On portrait screens the scene sits behind the hero copy, so drop the base.
        base.visible = w / h >= 0.9;
        camera.updateProjectionMatrix();
        if (reduce) render(0);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const clock = new THREE.Clock();
      let angle = 0;
      const render = (t: number) => {
        const dt = Math.min(clock.getDelta(), 0.05);
        state.rx += (state.tx - state.rx) * 0.05;
        state.ry += (state.ty - state.ry) * 0.05;
        if (!state.drag) state.spin += (0.12 - state.spin) * 0.02;
        angle += state.spin * dt * 2;
        world.rotation.x = state.rx;
        world.rotation.y = state.ry;
        rig.rotation.y = angle;
        rig.position.y = 0.35 + Math.sin(t * 0.9) * 0.08;
        core.rotation.x = t * 0.35;
        core.rotation.z = t * 0.2;
        wire.rotation.y = -t * 0.15;
        shell.rotation.x = t * 0.04;
        state.pulse *= 0.94;
        const s = 1 + state.pulse * 0.25;
        core.scale.setScalar(s);
        coreMat.emissiveIntensity = 0.35 + state.pulse * 1.2;
        rings.forEach(({ packets, r, speed }) =>
          packets.forEach((p, k) => {
            const a = t * speed + (k * Math.PI * 2) / packets.length;
            p.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
          }),
        );
        inner.rotation.z = t * 0.3;
        stars.rotation.y = t * 0.006;
        renderer.render(scene, camera);
      };

      let raf = 0;
      let running = false;
      const loop = () => {
        render(clock.elapsedTime);
        raf = requestAnimationFrame(loop);
      };
      resize();
      if (reduce) {
        render(0);
      } else {
        const io = new IntersectionObserver(([e]) => {
          if (e.isIntersecting && !running) {
            running = true;
            clock.getDelta();
            raf = requestAnimationFrame(loop);
          } else if (!e.isIntersecting && running) {
            running = false;
            cancelAnimationFrame(raf);
          }
        });
        io.observe(host);
        teardownExtra = () => io.disconnect();
      }
      setReady(true);

      teardown = () => {
        cancelAnimationFrame(raf);
        teardownExtra();
        ro.disconnect();
        mo.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointerdown", onDown);
        scene.traverse((o) => {
          const m = o as InstanceType<typeof THREE.Mesh>;
          m.geometry?.dispose?.();
          const mat = m.material as { dispose?: () => void } | undefined;
          mat?.dispose?.();
        });
        renderer.dispose();
        el.remove();
      };
    };
    let teardownExtra = () => {};

    // Defer until the browser is idle so the hero text paints first.
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => void start(), { timeout: 1200 }) : window.setTimeout(() => void start(), 300);
    return () => {
      disposed = true;
      if (!w.requestIdleCallback) clearTimeout(id);
      teardown();
    };
  }, []);

  return (
    <div
      ref={mount}
      className={className}
      style={{ opacity: ready ? 1 : 0, transition: "opacity 1.2s var(--ease-spring)" }}
      aria-hidden="true"
    />
  );
}
