import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../hooks/useTheme';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

export interface ConstellationNode {
  name: string;
  category: string;
  index: string;
}

interface SkillsConstellationProps {
  nodes: ConstellationNode[];
}

/**
 * Interactive Three.js 3D Fibonacci-sphere constellation of skills.
 * Supports pointer drag rotation, smooth inertia, and node hover inspection.
 */
export const SkillsConstellation: React.FC<SkillsConstellationProps> = ({ nodes }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [activeNode, setActiveNode] = useState<ConstellationNode | null>(nodes[0] || null);
  const [projectedLabels, setProjectedLabels] = useState<
    Array<{ x: number; y: number; opacity: number; scale: number; node: ConstellationNode; isFront: boolean }>
  >([]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || nodes.length === 0) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    const isDark = theme === 'dark';
    const baseColor = isDark ? 0xffffff : 0x0a0a0a;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Subtle wireframe reference globe
    const globeGeo = new THREE.SphereGeometry(2.15, 18, 12);
    const globeEdges = new THREE.EdgesGeometry(globeGeo);
    const globeMat = new THREE.LineBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: isDark ? 0.08 : 0.07,
    });
    const globeMesh = new THREE.LineSegments(globeEdges, globeMat);
    group.add(globeMesh);

    // Distribute nodes on a Fibonacci sphere
    const radius = 2.15;
    const nodePositions: THREE.Vector3[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: isDark ? 0.85 : 0.8,
    });

    const total = nodes.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    nodes.forEach((_, i) => {
      const y = 1 - (i / Math.max(total - 1, 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const pos = new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius);
      nodePositions.push(pos);

      const dot = new THREE.Mesh(nodeGeo, nodeMat);
      dot.position.copy(pos);
      group.add(dot);
    });

    // Connect nearby nodes with subtle architectural lines
    const linePoints: THREE.Vector3[] = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 1.85) {
          linePoints.push(nodePositions[i], nodePositions[j]);
        }
      }
    }
    const connectGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const connectMat = new THREE.LineBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: isDark ? 0.14 : 0.12,
    });
    const connectLines = new THREE.LineSegments(connectGeo, connectMat);
    group.add(connectLines);

    // Drag rotation state
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0.0025;
    let velY = 0.001;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velX = dx * 0.005;
      velY = dy * 0.005;
      group.rotation.y += velX;
      group.rotation.x += velY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const tempVec = new THREE.Vector3();

    const updateLabels = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      group.updateMatrixWorld();

      const nextLabels = nodePositions.map((pos, idx) => {
        tempVec.copy(pos).applyMatrix4(group.matrixWorld);
        const zDepth = tempVec.z; // -2.15 to +2.15
        tempVec.project(camera);

        const x = (tempVec.x * 0.5 + 0.5) * w;
        const y = (-tempVec.y * 0.5 + 0.5) * h;
        const normDepth = (zDepth + radius) / (radius * 2); // 0 (back) -> 1 (front)

        return {
          x,
          y,
          opacity: 0.25 + normDepth * 0.75,
          scale: 0.78 + normDepth * 0.3,
          isFront: normDepth > 0.55,
          node: nodes[idx],
        };
      });
      setProjectedLabels(nextLabels);
    };

    if (prefersReducedMotion) {
      group.rotation.set(0.2, 0.4, 0);
      renderer.render(scene, camera);
      updateLabels();
    } else {
      const tick = () => {
        if (!isDragging) {
          group.rotation.y += velX;
          group.rotation.x += velY;
          // Damping toward gentle idle spin
          velX += (0.0022 - velX) * 0.03;
          velY += (0.0006 - velY) * 0.03;
        }
        renderer.render(scene, camera);
        updateLabels();
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      globeGeo.dispose();
      globeEdges.dispose();
      globeMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      connectGeo.dispose();
      connectMat.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [nodes, theme, prefersReducedMotion]);

  return (
    <div className="relative w-full border border-border bg-surface/20 overflow-hidden">
      {/* Top Status Bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-border font-mono text-[11px] uppercase tracking-widest text-muted">
        <span>[3D SKILL CONSTELLATION // DRAG TO ROTATE]</span>
        {activeNode && (
          <span className="text-foreground font-semibold truncate max-w-[55%]">
            [{activeNode.index}] {activeNode.name} — {activeNode.category}
          </span>
        )}
      </div>

      {/* Interactive WebGL Canvas + Projected Labels */}
      <div
        ref={mountRef}
        className="relative w-full h-[420px] sm:h-[480px] cursor-grab active:cursor-grabbing select-none"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {projectedLabels.map((item) => (
            <button
              key={`${item.node.category}-${item.node.name}`}
              type="button"
              onMouseEnter={() => setActiveNode(item.node)}
              onClick={() => setActiveNode(item.node)}
              style={{
                transform: `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -50%) scale(${item.scale})`,
                opacity: item.opacity,
              }}
              className={`pointer-events-auto absolute top-0 left-0 px-2 py-0.5 font-mono text-[10px] sm:text-xs uppercase tracking-wider border transition-colors whitespace-nowrap ${
                activeNode?.name === item.node.name
                  ? 'bg-foreground text-background border-foreground z-20 font-bold'
                  : item.isFront
                  ? 'bg-background/90 text-foreground border-border hover:border-foreground z-10'
                  : 'bg-background/60 text-muted border-border/50 z-0'
              }`}
            >
              {item.node.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SkillsConstellation;
