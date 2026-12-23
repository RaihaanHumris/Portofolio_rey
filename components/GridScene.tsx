"use client";

import { useEffect, useRef } from "react";

/**
 * Latar belakang kotak-kotak perspektif 3D + kubus grid CSS murni.
 * Tidak memakai WebGL/Three.js sehingga sangat ringan di HP maupun laptop.
 */
export default function GridScene() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !finePointer) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const animate = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      el.style.setProperty("--rx", `${currentY.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${currentX.toFixed(2)}deg`);

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        raf = requestAnimationFrame(animate);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 18;
      targetY = -(e.clientY / window.innerHeight - 0.5) * 14;
      if (!raf) raf = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={stageRef} className="grid-stage" aria-hidden="true">
      {/* Lantai kotak-kotak perspektif 3D */}
      <div className="grid-floor-wrap">
        <div className="grid-floor">
          <div className="grid-floor-tiles" />
        </div>
      </div>

      {/* Bayangan lembut di bawah kubus */}
      <div className="cube-shadow" />

      {/* Kubus wireframe kotak-kotak 3D + inti aksen lake */}
      <div className="cube-anchor">
        <div className="cube-tilt">
          <div className="cube-spin">
            <div className="cube-face cube-face-front" />
            <div className="cube-face cube-face-back" />
            <div className="cube-face cube-face-right" />
            <div className="cube-face cube-face-left" />
            <div className="cube-face cube-face-top" />
            <div className="cube-face cube-face-bottom" />

            <div className="cube-core">
              <div className="cube-core-face cube-core-front" />
              <div className="cube-core-face cube-core-back" />
              <div className="cube-core-face cube-core-right" />
              <div className="cube-core-face cube-core-left" />
              <div className="cube-core-face cube-core-top" />
              <div className="cube-core-face cube-core-bottom" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
