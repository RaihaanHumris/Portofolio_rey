"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Relief 3D tipis berisi garis kontur, dengan kawah berisi danau (rujukan: Kelimutu).
// Permukaan solid + garis kontur ber-depth supaya garis di balik bukit benar-benar tertutup.

const DISPLACE = /* glsl */ `
  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m; m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  // y = tinggi, w = bagian yang tergenang (0..1)
  vec2 heightAt(vec2 p) {
    float r2 = dot(p, p);
    float mountain = 2.6 * exp(-r2 / 6.0);
    float crater = 1.35 * exp(-r2 / 0.85);
    float ridge = snoise(p * 0.5) * 0.16 + snoise(p * 1.4 + 7.0) * 0.06;
    float h = mountain - crater + ridge * (0.35 + mountain * 0.5);

    // permukaan air pada ketinggian tetap; tergenang kalau dasar kawah lebih rendah
    const float waterLevel = 1.62;
    float submerged = 1.0 - smoothstep(waterLevel - 0.05, waterLevel + 0.05, h);
    float inBasin = smoothstep(0.5, 0.8, crater);
    return vec2(h, clamp(submerged * inBasin, 0.0, 1.0));
  }
`;

const WATER_LEVEL = "1.62";

const fillVert = /* glsl */ `
  varying float vLake;
  varying float vDepth;
  ${DISPLACE}
  void main() {
    vec2 h = heightAt(position.xz);
    // bagian tergenang dibuat datar: permukaan air, bukan lembah
    float y = mix(h.x, ${WATER_LEVEL} + 0.004, h.y);
    vec3 p = vec3(position.x, y, position.z);
    vLake = h.y;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fillFrag = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uInkHi;
  uniform vec3 uLake;
  varying float vLake;
  varying float vDepth;
  void main() {
    float fade = smoothstep(17.0, 5.0, vDepth);
    vec3 base = mix(uInk, uInkHi, clamp((2.6 - vDepth * 0.12) * 0.2, 0.0, 1.0));
    vec3 col = mix(base, uLake, vLake);
    gl_FragColor = vec4(col, fade * 0.9);
  }
`;

const lineVert = /* glsl */ `
  varying float vLake;
  varying float vDepth;
  ${DISPLACE}
  void main() {
    vec2 h = heightAt(position.xz);
    vec3 p = vec3(position.x, h.x + 0.006, position.z);
    vLake = h.y;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const lineFrag = /* glsl */ `
  uniform vec3 uPaper;
  uniform vec3 uLake;
  varying float vLake;
  varying float vDepth;
  void main() {
    if (vLake > 0.35) discard; // tidak ada garis kontur di atas air
    float fade = smoothstep(24.0, 5.5, vDepth);
    gl_FragColor = vec4(uPaper, fade * 0.55);
  }
`;

export default function TerrainScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return; // tanpa WebGL, hero tetap tampil
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);

    // grid permukaan
    const SEG = 150;
    const SIZE = 15;
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);

    const uniforms = {
      uInk: { value: new THREE.Color("#15140f") },
      uInkHi: { value: new THREE.Color("#242219") },
      uPaper: { value: new THREE.Color("#ece6da") },
      uLake: { value: new THREE.Color("#57c4b0") },
    };

    const fillMat = new THREE.ShaderMaterial({
      vertexShader: fillVert,
      fragmentShader: fillFrag,
      uniforms,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    const lineMat = new THREE.ShaderMaterial({
      vertexShader: lineVert,
      fragmentShader: lineFrag,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    // garis kontur mengikuti alur baris grid (setiap 3 baris), jadi tidak pernah silang
    const lines: number[] = [];
    const rowPos = geo.attributes.position;
    const cols = SEG + 1;
    for (let r = 0; r < SEG; r += 3) {
      for (let c = 0; c < SEG; c++) {
        for (const rr of [r, r + 1]) {
          const a = rr * cols + c;
          const b = rr * cols + c + 1;
          lines.push(rowPos.getX(a), 0, rowPos.getZ(a), rowPos.getX(b), 0, rowPos.getZ(b));
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));

    const group = new THREE.Group();
    group.add(new THREE.Mesh(geo, fillMat));
    group.add(new THREE.LineSegments(lineGeo, lineMat));
    group.rotation.x = 0.0;
    group.position.y = -0.5;
    scene.add(group);

    const target = new THREE.Vector3(0, 0.35, 0);
    let px = 0;
    let py = 0;
    let cx = 0;
    let cy = 0;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const narrow = w < 700;
      camera.position.set(0, narrow ? 5.6 : 4.4, narrow ? 8.6 : 7.4);
      camera.updateProjectionMatrix();
    };

    const render = () => {
      camera.position.x = cx * 1.1;
      camera.position.y = (canvas.clientWidth < 700 ? 5.6 : 4.4) + cy * 0.5;
      camera.lookAt(target);
      renderer.render(scene, camera);
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      group.rotation.y += 0.0009;
      cx += (px - cx) * 0.045;
      cy += (py - cy) * 0.045;
      render();
    };

    const onPointer = (e: PointerEvent) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) render();
    });
    ro.observe(canvas);
    window.addEventListener("resize", resize);

    if (reduce) {
      render();
    } else {
      window.addEventListener("pointermove", onPointer);
      loop();
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      geo.dispose();
      lineGeo.dispose();
      fillMat.dispose();
      lineMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
