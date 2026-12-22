"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { DEPARTMENTS, type DepartmentId } from "@/lib/clinic-data";

interface CareExplorer3DProps {
  activeId: DepartmentId;
  onSelect: (id: DepartmentId) => void;
}

const SAGE = new THREE.Color("#4A6B5D");
const CHAMPAGNE = new THREE.Color("#C5A46D");
const PORCELAIN = new THREE.Color("#FAFBF9");

// Ring tilt per department (radians)
const RING_TILTS: Record<DepartmentId, { x: number; z: number; radius: number; speed: number }> = {
  cosmetic: { x: 1.25, z: 0.15, radius: 1.55, speed: 0.22 },
  ortho: { x: 0.55, z: -0.7, radius: 1.8, speed: -0.16 },
  executive: { x: 1.75, z: 0.9, radius: 2.05, speed: 0.12 },
  derma: { x: 0.95, z: 1.6, radius: 2.3, speed: -0.09 },
};

export default function CareExplorer3D({ activeId, onSelect }: CareExplorer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeRef = useRef<DepartmentId>(activeId);
  const onSelectRef = useRef(onSelect);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.6, 8.3);
    camera.lookAt(0, 0, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "pan-y";

    // Lighting — soft studio, warm champagne key, cool porcelain fill
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(4, 5, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe9e2, 0.9);
    fill.position.set(-5, -2, 3);
    scene.add(fill);
    const rim = new THREE.PointLight(0xc5a46d, 18, 14);
    rim.position.set(-2.5, 2.2, -3);
    scene.add(rim);
    const sageLight = new THREE.PointLight(0x6f9a86, 10, 12);
    sageLight.position.set(3, -2.5, -2);
    scene.add(sageLight);

    const root = new THREE.Group();
    scene.add(root);

    // Core: luminous porcelain sphere with inner champagne glow
    const coreGeo = new THREE.SphereGeometry(0.92, 64, 64);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f1,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      transmission: 0.35,
      thickness: 1.2,
      ior: 1.35,
      attenuationColor: new THREE.Color("#c5a46d"),
      attenuationDistance: 2.4,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    root.add(core);

    const innerGeo = new THREE.SphereGeometry(0.5, 48, 48);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xc5a46d,
      emissive: 0xc5a46d,
      emissiveIntensity: 0.55,
      roughness: 0.35,
      metalness: 0.4,
    });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    root.add(inner);

    // Outer translucent porcelain shell
    const shellGeo = new THREE.SphereGeometry(1.12, 64, 64);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      transmission: 0.92,
      thickness: 0.4,
      transparent: true,
      opacity: 0.35,
      ior: 1.2,
      depthWrite: false,
    });
    root.add(new THREE.Mesh(shellGeo, shellMat));

    // Precision meridian lines on the core (clinical calibration motif)
    const lineMat = new THREE.LineBasicMaterial({ color: 0x4a6b5d, transparent: true, opacity: 0.35 });
    const meridians = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const pts: THREE.Vector3[] = [];
      for (let a = 0; a <= 96; a++) {
        const t = (a / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(t) * 1.135, Math.sin(t) * 1.135, 0));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
      line.rotation.y = (i / 6) * Math.PI;
      meridians.add(line);
    }
    for (let j = -2; j <= 2; j++) {
      const y = j * 0.32;
      const r = Math.sqrt(Math.max(0.01, 1.135 * 1.135 - y * y));
      const pts: THREE.Vector3[] = [];
      for (let a = 0; a <= 96; a++) {
        const t = (a / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
      }
      meridians.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    }
    root.add(meridians);

    // Orbital rings and care nodes
    const rings: Record<string, { group: THREE.Group; ring: THREE.Mesh; node: THREE.Mesh; halo: THREE.Mesh; orbit: THREE.Group }> = {};
    const nodeMeshes: THREE.Mesh[] = [];
    DEPARTMENTS.forEach((d, idx) => {
      const cfg = RING_TILTS[d.id];
      const group = new THREE.Group();
      group.rotation.x = cfg.x;
      group.rotation.z = cfg.z;
      root.add(group);

      const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.009, 12, 220);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x9fb3a8,
        emissive: 0x000000,
        roughness: 0.4,
        metalness: 0.6,
        transparent: true,
        opacity: 0.75,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      group.add(ring);

      const orbit = new THREE.Group();
      orbit.rotation.z = (idx / DEPARTMENTS.length) * Math.PI * 2 + 0.6;
      group.add(orbit);

      const nodeGeo = new THREE.SphereGeometry(0.13, 32, 32);
      const nodeMat = new THREE.MeshPhysicalMaterial({
        color: 0xf7f5ef,
        roughness: 0.18,
        clearcoat: 1,
        metalness: 0.1,
        emissive: 0xc5a46d,
        emissiveIntensity: 0,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(cfg.radius, 0, 0);
      node.userData.dept = d.id;
      orbit.add(node);
      nodeMeshes.push(node);

      const haloGeo = new THREE.RingGeometry(0.19, 0.215, 48);
      const haloMat = new THREE.MeshBasicMaterial({ color: 0xc5a46d, transparent: true, opacity: 0, side: THREE.DoubleSide });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(node.position);
      orbit.add(halo);

      rings[d.id] = { group, ring, node, halo, orbit };
    });

    // Fine dust particles
    const dustCount = 140;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 2.8 + Math.random() * 2.2;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      dustPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      dustPos[i * 3 + 1] = r * Math.cos(ph) * 0.7;
      dustPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xc5a46d, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false })
    );
    scene.add(dust);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep the outermost ring in frame on narrow screens
      const fit = camera.aspect < 1 ? 1 / camera.aspect : 1;
      camera.position.z = 8.3 * Math.max(1, fit * 0.92);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // Pointer parallax + drag rotation
    const pointer = { x: 0, y: 0 };
    let dragging = false;
    let lastX = 0;
    let dragRot = 0;
    let dragVel = 0;
    const el = renderer.domElement;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (dragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        dragRot += dx * 0.008;
        dragVel = dx * 0.008;
      }
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      downPos = { x: e.clientX, y: e.clientY };
    };
    let downPos = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const onUp = (e: PointerEvent) => {
      dragging = false;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moved < 6) {
        const rect = el.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(nodeMeshes, false);
        if (hits.length) {
          const id = hits[0].object.userData.dept as DepartmentId;
          onSelectRef.current(id);
        }
      }
    };
    const onLeave = () => {
      dragging = false;
      pointer.x = 0;
      pointer.y = 0;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(mount);

    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let targetYaw = 0;
    let currentYaw = 0;
    let lastActive: DepartmentId | null = null;
    const tmpColor = new THREE.Color();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      if (!visible) return;

      const active = activeRef.current;
      if (active !== lastActive) {
        // Rotate the sculpture so the selected node swings toward the viewer
        const idx = DEPARTMENTS.findIndex((d) => d.id === active);
        targetYaw = -idx * (Math.PI / 2) * 0.9;
        lastActive = active;
      }

      // Orbit nodes
      DEPARTMENTS.forEach((d) => {
        const r = rings[d.id];
        const cfg = RING_TILTS[d.id];
        r.orbit.rotation.z += cfg.speed * dt;
        const isActive = d.id === active;
        const ringMat = r.ring.material as THREE.MeshStandardMaterial;
        tmpColor.copy(isActive ? CHAMPAGNE : SAGE).lerp(PORCELAIN, isActive ? 0 : 0.35);
        ringMat.color.lerp(tmpColor, 0.08);
        ringMat.emissive.lerp(isActive ? CHAMPAGNE : new THREE.Color(0x000000), 0.08);
        ringMat.emissiveIntensity += ((isActive ? 0.55 : 0) - ringMat.emissiveIntensity) * 0.08;
        (r.ring.scale as THREE.Vector3).lerp(new THREE.Vector3(isActive ? 1.02 : 1, isActive ? 1.02 : 1, 1), 0.08);
        const nodeMat = r.node.material as THREE.MeshPhysicalMaterial;
        nodeMat.emissiveIntensity += ((isActive ? 0.9 : 0.05) - nodeMat.emissiveIntensity) * 0.1;
        const s = isActive ? 1.45 + Math.sin(t * 2.2) * 0.06 : 1;
        r.node.scale.lerp(new THREE.Vector3(s, s, s), 0.12);
        const haloMat = r.halo.material as THREE.MeshBasicMaterial;
        haloMat.opacity += ((isActive ? 0.85 : 0) - haloMat.opacity) * 0.1;
        r.halo.quaternion.copy(camera.quaternion);
        r.halo.rotateZ(t * 0.6);
      });

      if (!dragging) {
        dragRot += dragVel;
        dragVel *= 0.94;
      }
      currentYaw += (targetYaw + dragRot - currentYaw) * 0.05;
      root.rotation.y = currentYaw + t * 0.04 + pointer.x * 0.18;
      root.rotation.x += (pointer.y * 0.12 + 0.08 - root.rotation.x) * 0.05;
      meridians.rotation.y -= dt * 0.08;
      inner.scale.setScalar(1 + Math.sin(t * 1.4) * 0.035);
      dust.rotation.y += dt * 0.02;

      renderer.render(scene, camera);

      // Project node positions for HTML labels
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      type Item = { label: HTMLButtonElement; cx: number; cy: number; w: number; h: number; behind: boolean; active: boolean };
      const items: Item[] = [];
      DEPARTMENTS.forEach((d) => {
        const label = labelRefs.current[d.id];
        if (!label) return;
        rings[d.id].node.getWorldPosition(tmp);
        const dist = tmp.z;
        tmp.project(camera);
        const x = (tmp.x * 0.5 + 0.5) * w;
        const y = (-tmp.y * 0.5 + 0.5) * h;
        const lw = label.offsetWidth || 120;
        const lh = label.offsetHeight || 24;
        const cx = Math.min(Math.max(x, lw / 2 + 6), w - lw / 2 - 6);
        const cy = Math.min(Math.max(y - 26, lh / 2 + 4), h - lh / 2 - 4);
        items.push({ label, cx, cy, w: lw, h: lh, behind: dist < -0.4, active: d.id === active });
      });
      // Relax label rectangles apart (vertical first, then horizontal) so none overlap
      for (let iter = 0; iter < 12; iter++) {
        let moved = false;
        for (let i = 0; i < items.length; i++) {
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i];
            const b = items[j];
            const ox = (a.w + b.w) / 2 + 6 - Math.abs(a.cx - b.cx);
            const oy = (a.h + b.h) / 2 + 5 - Math.abs(a.cy - b.cy);
            if (ox <= 0 || oy <= 0) continue;
            moved = true;
            if (oy <= ox + 40) {
              const dir = b.cy >= a.cy ? 1 : -1;
              a.cy -= (dir * oy) / 2;
              b.cy += (dir * oy) / 2;
            }
          }
        }
        for (const it of items) it.cy = Math.min(Math.max(it.cy, it.h / 2 + 4), h - it.h / 2 - 4);
        if (!moved) break;
      }
      for (const it of items) {
        it.label.style.transform = "translate(-50%, -50%) translate(" + it.cx + "px, " + it.cy + "px)";
        it.label.style.opacity = it.behind && !it.active ? "0.45" : "1";
      }
    };
    animate();

    const onLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    el.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("webglcontextlost", onLost);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = (mesh as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      if (el.parentNode === mount) mount.removeChild(el);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative h-56 w-56 rounded-full border border-[#C5A46D]/70 animate-spin-slow">
            <div className="absolute inset-6 rounded-full border border-[#4A6B5D]/60" />
            <div className="absolute inset-[38%] rounded-full bg-[#C5A46D]/70" />
          </div>
        </div>
      )}
      {!failed &&
        DEPARTMENTS.map((d) => (
          <button
            key={d.id}
            ref={(node) => {
              labelRefs.current[d.id] = node;
            }}
            type="button"
            onClick={() => onSelect(d.id)}
            className={`absolute left-0 top-0 whitespace-nowrap rounded-full border px-2.5 py-1 font-tabular text-[10px] uppercase tracking-[0.14em] backdrop-blur-md transition-colors ${
              d.id === activeId
                ? "border-[#C5A46D] bg-[#C5A46D] text-[#132622]"
                : "border-[#132622]/15 bg-[#FAFBF9]/80 text-[#132622] hover:border-[#C5A46D]"
            }`}
            style={{ transform: "translate(-50%, -50%)", willChange: "transform" }}
          >
            <span className="sm:hidden">{d.index} · {d.id === "cosmetic" ? "Cosmetic" : d.id === "ortho" ? "Aligners" : d.id === "executive" ? "Executive" : "Derma"}</span>
            <span className="hidden sm:inline">{d.index} · {d.short}</span>
          </button>
        ))}
    </div>
  );
}
