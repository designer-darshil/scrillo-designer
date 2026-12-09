import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SkillCategory, SkillItem } from '../../types';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { SkillsConstellation, ConstellationNode } from '../../components/SkillsConstellation/SkillsConstellation';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from '../../animations/gsapConfig';
import { useWebsiteData } from '../../hooks/useWebsiteData';

interface SkillsProps {
  categories?: SkillCategory[];
}

export const Skills: React.FC<SkillsProps> = ({ categories: propCategories }) => {
  const { data } = useWebsiteData();
  const rawCategories = propCategories || data.skills;
  const categories = [...rawCategories]
    .filter((c) => c.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const containerRef = useRef<HTMLElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);

  const [, setHoveredSkill] = useState<SkillItem | null>(null);
  const [viewMode, setViewMode] = useState<'matrix' | '3d'>('matrix');
  const isHoveringSkillRef = useRef(false);
  const lastPointerRef = useRef({ x: -300, y: -300 });

  const constellationNodes = useMemo<ConstellationNode[]>(() => {
    const nodes: ConstellationNode[] = [];
    categories.forEach((cat) => {
      const rawItems = cat.items || cat.skills || [];
      rawItems
        .filter((s: any) => s.visible !== false)
        .forEach((s: any, i: number) => {
          const name = typeof s === 'string' ? s : s.name || s.title || '';
          const index = typeof s === 'string' ? String(i + 1).padStart(2, '0') : s.index || String(i + 1).padStart(2, '0');
          if (name) {
            nodes.push({ name, category: cat.title, index });
          }
        });
    });
    return nodes;
  }, [categories]);

  // GSAP ScrollTrigger reveals and staggered entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Reveal Section Label
      gsap.fromTo(
        labelRef.current,
        { opacity: 0, y: 15 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // 2. Animate each category column and its children
      const columns = categoriesRef.current?.querySelectorAll('.skill-column');
      if (columns && columns.length > 0) {
        columns.forEach((col, idx) => {
          // Staggered column appearance
          gsap.fromTo(
            col,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              delay: idx * 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: col,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
              },
            }
          );

          // Stagger rows within column
          const rows = col.querySelectorAll('.skill-row-item');
          if (rows.length > 0) {
            gsap.fromTo(
              rows,
              { opacity: 0, x: -10 },
              {
                opacity: 1,
                x: 0,
                duration: 0.6,
                stagger: 0.05,
                delay: 0.2 + idx * 0.1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: col,
                  start: 'top 80%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          }

          // Subtle column parallax on desktop
          if (window.innerWidth >= 1024) {
            const yOffset = (idx - 1) * -30; // slight differential parallax
            gsap.to(col, {
              y: yOffset,
              ease: 'none',
              scrollTrigger: {
                trigger: containerRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            });
          }
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Desktop Mouse-Following Skill Image Preview
  useEffect(() => {
    const isTouch =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const previewEl = previewRef.current;
    if (!previewEl) return;

    const setX = gsap.quickSetter(previewEl, 'x', 'px');
    const setY = gsap.quickSetter(previewEl, 'y', 'px');

    let targetX = -300;
    let targetY = -300;
    let currentX = -300;
    let currentY = -300;

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      if (isHoveringSkillRef.current && categoriesRef.current) {
        const rect = categoriesRef.current.getBoundingClientRect();
        if (
          e.clientY < rect.top ||
          e.clientY > rect.bottom ||
          e.clientX < rect.left ||
          e.clientX > rect.right
        ) {
          handleSkillHoverEnd();
        }
      }
    };

    const onScroll = () => {
      if (!isHoveringSkillRef.current || !categoriesRef.current) return;
      const rect = categoriesRef.current.getBoundingClientRect();
      const { x, y } = lastPointerRef.current;
      if (
        rect.bottom <= 0 ||
        rect.top >= window.innerHeight ||
        y < rect.top ||
        y > rect.bottom ||
        x < rect.left ||
        x > rect.right
      ) {
        handleSkillHoverEnd();
      }
    };

    const onTick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      setX(currentX);
      setY(currentY);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', handleSkillHoverEnd);
    gsap.ticker.add(onTick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', handleSkillHoverEnd);
      gsap.ticker.remove(onTick);
    };
  }, []);

  const handleSkillHoverStart = (skill: SkillItem) => {
    isHoveringSkillRef.current = true;
    setHoveredSkill(skill);
    const previewEl = previewRef.current;
    const imgEl = previewImgRef.current;

    if (previewEl && imgEl && skill.image) {
      imgEl.src = skill.image;
      gsap.killTweensOf(previewEl);
      gsap.fromTo(
        previewEl,
        { scale: 0.85, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.3, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  };

  const handleSkillHoverEnd = () => {
    if (!isHoveringSkillRef.current) return;
    isHoveringSkillRef.current = false;
    const previewEl = previewRef.current;
    if (previewEl) {
      gsap.killTweensOf(previewEl);
      gsap.to(previewEl, {
        scale: 0.85,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.inOut',
        overwrite: 'auto',
        onComplete: () => {
          if (!isHoveringSkillRef.current) {
            setHoveredSkill(null);
          }
        },
      });
    } else {
      setHoveredSkill(null);
    }
  };

  const initialPreview =
    categories[0]?.items?.[0]?.image ||
    categories[0]?.skills?.[0]?.image ||
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80';

  return (
    <section
      ref={containerRef}
      id="skills"
      onMouseLeave={handleSkillHoverEnd}
      className="relative py-28 sm:py-36 bg-background text-foreground border-t border-border overflow-hidden select-none"
    >
      {/* Floating Skill Visual Preview (Desktop Only) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 hidden md:block opacity-0 -ml-[140px] -mt-[100px] will-change-transform"
      >
        <div className="w-[260px] aspect-[4/3] overflow-hidden border border-border bg-surface shadow-2xl">
          <img
            ref={previewImgRef}
            src={initialPreview}
            alt="Skill Visual"
            className="w-full h-full object-cover filter grayscale contrast-125"
          />
        </div>
      </div>

      {/* Top Section Label + View Mode Switch */}
      <div className="page-container mb-16 sm:mb-24 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div ref={labelRef}>
          <SectionLabel number="03" title="DISCIPLINE & CAPABILITIES" />
          <h2 className="sr-only">Discipline and Technical Capabilities</h2>
        </div>

        <div className="inline-flex items-center border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              handleSkillHoverEnd();
              setViewMode('matrix');
            }}
            data-cursor="link"
            className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors ${
              viewMode === 'matrix'
                ? 'bg-foreground text-background font-semibold'
                : 'text-muted hover:text-foreground'
            }`}
          >
            [MATRIX VIEW]
          </button>
          <button
            type="button"
            onClick={() => {
              handleSkillHoverEnd();
              setViewMode('3d');
            }}
            data-cursor="link"
            className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest border-l border-border transition-colors ${
              viewMode === '3d'
                ? 'bg-foreground text-background font-semibold'
                : 'text-muted hover:text-foreground'
            }`}
          >
            [3D CONSTELLATION]
          </button>
        </div>
      </div>

      {/* Main Content: Editorial Matrix OR Three.js 3D Constellation */}
      <div className="page-container">
        {viewMode === '3d' ? (
          <SkillsConstellation nodes={constellationNodes} />
        ) : (
        <div
          ref={categoriesRef}
          onMouseLeave={handleSkillHoverEnd}
          className="grid grid-cols-1 lg:grid-cols-3 gap-16 lg:gap-12 xl:gap-16 items-start"
        >
          {categories.map((cat, idx) => {
            const rawItems = cat.items || cat.skills || [];
            const skillList = [...rawItems]
              .filter((s: any) => s.visible !== false)
              .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
              .map((s, i) => {
                if (typeof s === 'string') {
                  return { index: String(i + 1).padStart(2, '0'), name: s, image: undefined };
                }
                return {
                  ...s,
                  index: s.index || String(i + 1).padStart(2, '0'),
                  name: s.name || s.title || '',
                };
              });
            const catNumber = cat.number || String(idx + 1).padStart(2, '0');
            const countLabel = cat.count || String(skillList.length).padStart(2, '0');

            return (
              <div key={cat.id} className="skill-column flex flex-col will-change-transform">
                {/* Category Header Bar */}
                <div className="flex items-baseline justify-between font-mono text-xs text-muted mb-3">
                  <span className="text-foreground/80 font-semibold">[{catNumber}]</span>
                  <span>[{countLabel} DISCIPLINES]</span>
                </div>

                {/* Giant Category Title */}
                <h3 className="text-3xl sm:text-4xl md:text-5xl font-sans font-bold uppercase tracking-tighter text-foreground mb-4">
                  {cat.title}
                </h3>

                {/* Thin Divider */}
                <div className="w-full h-px bg-border mb-6" />

                {/* Numbered Skill Rows */}
                <ul className="space-y-0">
                  {skillList.map((skill) => (
                    <li
                      key={skill.name}
                      data-cursor="link"
                      onMouseEnter={() => handleSkillHoverStart(skill)}
                      onMouseLeave={handleSkillHoverEnd}
                      className="skill-row-item group relative py-3.5 border-b border-border/70 flex items-center justify-between cursor-pointer transition-all duration-300"
                    >
                      <div className="flex items-center gap-4 group-hover:translate-x-2 transition-transform duration-300 ease-out">
                        <span className="font-mono text-xs text-muted group-hover:text-foreground transition-colors shrink-0">
                          {skill.index}
                        </span>
                        <span className="font-sans text-base sm:text-lg text-foreground/90 group-hover:text-foreground font-medium tracking-tight">
                          {skill.name}
                        </span>
                      </div>

                      {/* Animated Arrow Icon */}
                      <div className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-foreground">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>

                      {/* Expanding Bottom Underline Accent */}
                      <span className="absolute left-0 bottom-0 w-full h-px bg-foreground scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-out pointer-events-none" />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        )}
      </div>

      {/* Bottom Section Metadata */}
      <div className="page-container mt-20 sm:mt-28 border-t border-border pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-meta text-muted">
        <span>[DISCIPLINE MATRIX // 2026 EDITION]</span>
        <span>FULL-STACK DESIGN & CREATIVE COMPUTING</span>
        <span>STATUS: VERIFIED</span>
      </div>
    </section>
  );
};

export default Skills;

