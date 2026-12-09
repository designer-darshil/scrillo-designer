import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface HeroScene3DProps {
  className?: string;
}

/**
 * Lightweight, pointer-reactive 3D WebGL architectural sculpture for the Hero.
 * Automatically pauses rendering when scrolled off-screen to preserve 60fps scroll performance.
 */
export const HeroScene3D: React.FC<HeroScene3DProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const getSize = () => ({
      width: Math.max(container.clientWidth, 1),
      height: Math.max(container.clientHeight, 1),
    });

    const { width, height } = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    // Sculpture hierarchy
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const isDark = () => !document.documentElement.classList.contains('light');
    const getPalette = () =>
      isDark()
        ? {
            core: 0xff4d29,
            emissive: 0x3b0c04,
            wire: 0xf6f3ec,
            ring: 0xff6b4a,
            rim: 0xff4d29,
          }
        : {
            core: 0xd9381e,
            emissive: 0x2a0803,
            wire: 0x141413,
            ring: 0xd9381e,
            rim: 0xd9381e,
          };

    const palette = getPalette();

    // 1. Sculpted Vermilion Core (TorusKnot)
    const coreGeom = new THREE.TorusKnotGeometry(1.05, 0.3, 140, 24, 2, 3);
    const coreMat = new THREE.MeshStandardMaterial({
      color: palette.core,
      emissive: palette.emissive,
      roughness: 0.26,
      metalness: 0.72,
    });
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    rootGroup.add(coreMesh);

    // 2. Outer Architectural Wireframe Cage
    const cageGeom = new THREE.IcosahedronGeometry(2.05, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: palette.wire,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const cageMesh = new THREE.Mesh(cageGeom, cageMat);
    rootGroup.add(cageMesh);

    // 3. Two Orbital Precision Rings
    const ringGeom = new THREE.TorusGeometry(2.38, 0.012, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: palette.ring,
      transparent: true,
      opacity: 0.45,
    });
    const ringA = new THREE.Mesh(ringGeom, ringMat);
    ringA.rotation.x = Math.PI / 3;
    ringA.rotation.y = Math.PI / 6;
    rootGroup.add(ringA);

    const ringB = new THREE.Mesh(ringGeom, ringMat);
    ringB.rotation.x = -Math.PI / 4;
    ringB.rotation.z = Math.PI / 5;
    rootGroup.add(ringB);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5ec, 2.4);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(palette.rim, 2.0);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.8);
    fillLight.position.set(0, -5, -4);
    scene.add(fillLight);

    // Sync theme changes dynamically
    const themeObserver = new MutationObserver(() => {
      const next = getPalette();
      coreMat.color.setHex(next.core);
      coreMat.emissive.setHex(next.emissive);
      cageMat.color.setHex(next.wire);
      ringMat.color.setHex(next.ring);
      rimLight.color.setHex(next.rim);
      if (prefersReducedMotion && renderer) {
        renderer.render(scene, camera);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    // Pointer & Scroll State
    let targetPointerX = 0;
    let targetPointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;
    let scrollTilt = 0;
    let spinImpulse = 0;
    let isVisible = true;

    const onMouseMove = (e: MouseEvent) => {
      targetPointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onClick = () => {
      spinImpulse = 0.08;
    };

    const onScroll = () => {
      const progress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
      scrollTilt = progress * 0.9;
    };

    const onResize = () => {
      if (!renderer || !container) return;
      const next = getSize();
      camera.aspect = next.width / next.height;
      camera.updateProjectionMatrix();
      renderer.setSize(next.width, next.height);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const timer = new THREE.Timer();
    timer.connect(document);

    const animateFrame = () => {
      if (!renderer || !isVisible) return;
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);

      // Smooth pointer damping
      currentPointerX += (targetPointerX - currentPointerX) * 0.06;
      currentPointerY += (targetPointerY - currentPointerY) * 0.06;
      spinImpulse *= 0.93;

      // Kinetic idle + interactive rotation
      coreMesh.rotation.y += dt * 0.38 + spinImpulse;
      coreMesh.rotation.x += dt * 0.18;

      cageMesh.rotation.y -= dt * 0.14;
      cageMesh.rotation.z += dt * 0.08;

      ringA.rotation.z += dt * 0.22;
      ringB.rotation.y -= dt * 0.19;

      rootGroup.rotation.y = currentPointerX * 0.45 + scrollTilt * 0.5;
      rootGroup.rotation.x = currentPointerY * 0.35 + scrollTilt * 0.25;

      camera.position.x = currentPointerX * 0.35;
      camera.position.y = -currentPointerY * 0.25;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      rootGroup.rotation.set(0.25, -0.35, 0);
      renderer.render(scene, camera);
    } else {
      renderer.setAnimationLoop(animateFrame);
    }

    // Pause WebGL loop when Hero is off-screen
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (!renderer || prefersReducedMotion) return;
        if (isVisible) {
          renderer.setAnimationLoop(animateFrame);
        } else {
          renderer.setAnimationLoop(null);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    return () => {
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      if (renderer) {
        renderer.setAnimationLoop(null);
        renderer.dispose();
        if (canvas.parentNode === container) {
          container.removeChild(canvas);
        }
      }

      coreGeom.dispose();
      coreMat.dispose();
      cageGeom.dispose();
      cageMat.dispose();
      ringGeom.dispose();
      ringMat.dispose();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};

export default HeroScene3D;
