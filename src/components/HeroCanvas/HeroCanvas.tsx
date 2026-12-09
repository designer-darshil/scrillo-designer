import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../hooks/useTheme';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface HeroCanvasProps {
  disabled?: boolean;
}

/**
 * Architectural 3D WebGL backdrop for the Hero section.
 * Renders a subtle wireframe sculpture + ambient particle field that reacts
 * to pointer movement and scroll, adapting automatically to light/dark themes.
 */
export const HeroCanvas: React.FC<HeroCanvasProps> = ({ disabled = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const materialsRef = useRef<{
    wire?: THREE.LineBasicMaterial;
    innerWire?: THREE.LineBasicMaterial;
    ring?: THREE.MeshBasicMaterial;
    points?: THREE.PointsMaterial;
  }>({});

  // Sync Three.js material colors whenever theme changes
  useEffect(() => {
    const isDark = theme === 'dark';
    const baseColor = isDark ? 0xffffff : 0x0a0a0a;

    if (materialsRef.current.wire) {
      materialsRef.current.wire.color.setHex(baseColor);
      materialsRef.current.wire.opacity = isDark ? 0.14 : 0.12;
    }
    if (materialsRef.current.innerWire) {
      materialsRef.current.innerWire.color.setHex(baseColor);
      materialsRef.current.innerWire.opacity = isDark ? 0.08 : 0.07;
    }
    if (materialsRef.current.ring) {
      materialsRef.current.ring.color.setHex(baseColor);
      materialsRef.current.ring.opacity = isDark ? 0.16 : 0.14;
    }
    if (materialsRef.current.points) {
      materialsRef.current.points.color.setHex(baseColor);
      materialsRef.current.points.opacity = isDark ? 0.32 : 0.25;
    }
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || disabled) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isDark = document.documentElement.classList.contains('dark');
    const baseColor = isDark ? 0xffffff : 0x0a0a0a;

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    // Renderer (transparent over CSS background)
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // Gracefully skip if WebGL context cannot be created
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Sculptural group positioned to complement asymmetrical hero layout
    const sculptureGroup = new THREE.Group();
    const updateSculptureOffset = (w: number) => {
      sculptureGroup.position.x = w >= 1024 ? 1.85 : w >= 640 ? 0.9 : 0;
      sculptureGroup.position.y = w >= 1024 ? 0.1 : -0.2;
      const scale = w >= 1024 ? 1 : w >= 640 ? 0.85 : 0.72;
      sculptureGroup.scale.setScalar(scale);
    };
    updateSculptureOffset(width);
    scene.add(sculptureGroup);

    // Outer faceted wireframe icosahedron
    const icoGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const edgesGeo = new THREE.EdgesGeometry(icoGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: isDark ? 0.14 : 0.12,
    });
    const outerWire = new THREE.LineSegments(edgesGeo, wireMat);
    sculptureGroup.add(outerWire);

    // Inner counter-rotating octahedron core
    const innerGeo = new THREE.OctahedronGeometry(1.1, 1);
    const innerEdgesGeo = new THREE.EdgesGeometry(innerGeo);
    const innerWireMat = new THREE.LineBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: isDark ? 0.08 : 0.07,
    });
    const innerWire = new THREE.LineSegments(innerEdgesGeo, innerWireMat);
    sculptureGroup.add(innerWire);

    // Architectural orbital ring
    const ringGeo = new THREE.TorusGeometry(2.75, 0.008, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: isDark ? 0.16 : 0.14,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.38;
    ringMesh.rotation.y = Math.PI * 0.12;
    sculptureGroup.add(ringMesh);

    // Ambient depth particle field
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: baseColor,
      size: 0.032,
      transparent: true,
      opacity: isDark ? 0.32 : 0.25,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pointsGeo, pointsMat);
    scene.add(particles);

    materialsRef.current = {
      wire: wireMat,
      innerWire: innerWireMat,
      ring: ringMat,
      points: pointsMat,
    };

    // Pointer & Scroll state
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let scrollFactor = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetPointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(window.innerHeight, 1);
      scrollFactor = Math.min(window.scrollY / maxScroll, 1.5);
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateSculptureOffset(w);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    // Render static frame when reduced motion is requested
    if (prefersReducedMotion) {
      outerWire.rotation.set(0.35, 0.5, 0);
      renderer.render(scene, camera);
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
        icoGeo.dispose();
        edgesGeo.dispose();
        wireMat.dispose();
        innerGeo.dispose();
        innerEdgesGeo.dispose();
        innerWireMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        pointsGeo.dispose();
        pointsMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    let rafId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      const elapsed = clock.getElapsedTime();

      // Smooth pointer interpolation
      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.045;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.045;

      // Sculptural rotations
      outerWire.rotation.y = elapsed * 0.12 + currentPointer.x * 0.35 + scrollFactor * 0.6;
      outerWire.rotation.x = elapsed * 0.07 - currentPointer.y * 0.25;

      innerWire.rotation.y = -elapsed * 0.18 + currentPointer.x * 0.2;
      innerWire.rotation.z = elapsed * 0.1;

      ringMesh.rotation.z = elapsed * 0.08 + scrollFactor * 0.4;
      ringMesh.rotation.x = Math.PI * 0.38 - currentPointer.y * 0.15;

      // Subtle particle drift
      particles.rotation.y = elapsed * 0.02 + currentPointer.x * 0.06;
      particles.rotation.x = -currentPointer.y * 0.04;

      // Subtle camera depth response to scroll
      camera.position.z = 7.5 + scrollFactor * 1.2;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      icoGeo.dispose();
      edgesGeo.dispose();
      wireMat.dispose();
      innerGeo.dispose();
      innerEdgesGeo.dispose();
      innerWireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [disabled, prefersReducedMotion]);

  if (disabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    />
  );
};

export default HeroCanvas;
