import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from '../../types';
import { ProjectRow } from '../../components/ProjectRow/ProjectRow';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { gsap } from '../../animations/gsapConfig';
import { useWebsiteData } from '../../hooks/useWebsiteData';

interface SelectedWorksProps {
  projects?: Project[];
  sectionNumber?: string;
}

export const SelectedWorks: React.FC<SelectedWorksProps> = ({
  projects: propProjects,
  sectionNumber = '01',
}) => {
  const navigate = useNavigate();
  const { data } = useWebsiteData();
  const rawProjects = propProjects || data.projects;
  const projects = [...rawProjects]
    .filter((p) => p.published !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const rowsContainerRef = useRef<HTMLDivElement>(null);

  // Floating preview image refs
  const floatingPreviewRef = useRef<HTMLDivElement>(null);
  const previewImageRef = useRef<HTMLImageElement>(null);

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [, setActiveProject] = useState<Project | null>(null);
  const isHoveringRef = useRef(false);
  const lastPointerRef = useRef({ x: -500, y: -500 });

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['ALL', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(
    () =>
      activeCategory === 'ALL'
        ? projects
        : projects.filter((p) => p.category === activeCategory),
    [projects, activeCategory]
  );

  // ScrollTrigger reveals for section heading and project rows
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Reveal small label
      gsap.fromTo(
        labelRef.current,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // 2. Reveal section heading lines
      const headingLines = headingRef.current?.querySelectorAll('.heading-line');
      if (headingLines && headingLines.length > 0) {
        gsap.fromTo(
          headingLines,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.12,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: headingRef.current,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 3. Staggered reveal for individual project rows
      const rows = rowsContainerRef.current?.querySelectorAll('article');
      if (rows && rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: rowsContainerRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Desktop Mouse-Following & Dynamic Tilt for Floating Preview Image
  useEffect(() => {
    const isTouch =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const floatingContainer = floatingPreviewRef.current;
    if (!floatingContainer) return;

    const setX = gsap.quickSetter(floatingContainer, 'x', 'px');
    const setY = gsap.quickSetter(floatingContainer, 'y', 'px');
    const setRotation = gsap.quickSetter(floatingContainer, 'rotation', 'deg');
    const setRotateY = gsap.quickSetter(floatingContainer, 'rotateY', 'deg');
    const setRotateX = gsap.quickSetter(floatingContainer, 'rotateX', 'deg');

    gsap.set(floatingContainer, { transformPerspective: 1000 });

    let targetX = -500;
    let targetY = -500;
    let currentX = -500;
    let currentY = -500;
    let currentRotation = 0;
    let currentRotateY = 0;
    let currentRotateX = 0;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetX = Math.max(220, Math.min(window.innerWidth - 220, e.clientX));
      targetY = Math.max(170, Math.min(window.innerHeight - 140, e.clientY));
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      // Safety check: if preview is visible but cursor is outside rows container, hide it
      if (isHoveringRef.current && rowsContainerRef.current) {
        const rect = rowsContainerRef.current.getBoundingClientRect();
        if (
          e.clientY < rect.top ||
          e.clientY > rect.bottom ||
          e.clientX < rect.left ||
          e.clientX > rect.right
        ) {
          handleHoverEnd();
        }
      }
    };

    const onScroll = () => {
      if (!isHoveringRef.current || !rowsContainerRef.current) return;
      const rect = rowsContainerRef.current.getBoundingClientRect();
      const { x, y } = lastPointerRef.current;
      // Hide immediately if section/rows scrolled past the stationary pointer or out of viewport
      if (
        rect.bottom <= 0 ||
        rect.top >= window.innerHeight ||
        y < rect.top ||
        y > rect.bottom ||
        x < rect.left ||
        x > rect.right
      ) {
        handleHoverEnd();
      }
    };

    const onTick = () => {
      if (!isHoveringRef.current) return;
      // Smooth position interpolation
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      // Calculate 3D tilt based on mouse velocity delta
      const deltaX = targetX - prevMouseX;
      const deltaY = targetY - prevMouseY;
      prevMouseX = targetX;
      prevMouseY = targetY;
      const targetRotation = Math.max(-10, Math.min(10, deltaX * 0.3));
      const targetRotateY = Math.max(-18, Math.min(18, deltaX * 0.65));
      const targetRotateX = Math.max(-14, Math.min(14, -deltaY * 0.55));
      currentRotation += (targetRotation - currentRotation) * 0.1;
      currentRotateY += (targetRotateY - currentRotateY) * 0.12;
      currentRotateX += (targetRotateX - currentRotateX) * 0.12;

      setX(currentX);
      setY(currentY);
      setRotation(currentRotation);
      setRotateY(currentRotateY);
      setRotateX(currentRotateX);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', handleHoverEnd);
    gsap.ticker.add(onTick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', handleHoverEnd);
      gsap.ticker.remove(onTick);
    };
  }, []);

  // Handle row hover start on desktop
  const handleHoverStart = (project: Project, e?: React.MouseEvent) => {
    isHoveringRef.current = true;
    if (e) {
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    }
    setActiveProject(project);

    const floatingContainer = floatingPreviewRef.current;
    const img = previewImageRef.current;

    if (floatingContainer && img) {
      img.src = project.coverImage || project.thumbnail || (project as any).image;
      gsap.killTweensOf(floatingContainer);
      gsap.fromTo(
        floatingContainer,
        { scale: 0.88, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.35,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    }
  };

  // Handle row hover end
  const handleHoverEnd = () => {
    if (!isHoveringRef.current) return;
    isHoveringRef.current = false;
    const floatingContainer = floatingPreviewRef.current;
    if (floatingContainer) {
      gsap.killTweensOf(floatingContainer);
      gsap.to(floatingContainer, {
        scale: 0.88,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.inOut',
        overwrite: 'auto',
        onComplete: () => {
          if (!isHoveringRef.current) {
            setActiveProject(null);
          }
        },
      });
    } else {
      setActiveProject(null);
    }
  };

  const initialImage = projects[0]?.coverImage || projects[0]?.thumbnail || (projects[0] as any)?.image;

  return (
    <section
      ref={sectionRef}
      id="works"
      onMouseLeave={handleHoverEnd}
      className="relative py-14 sm:py-20 bg-background text-foreground overflow-hidden"
    >
      {/* Floating Project Image Preview (Desktop Only, Pointer Events None) */}
      <div
        ref={floatingPreviewRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 hidden md:block opacity-0 -ml-[200px] -mt-[140px] will-change-transform"
      >
        <div className="w-[380px] lg:w-[420px] aspect-[16/10] overflow-hidden border border-border/80 bg-surface shadow-2xl">
          <img
            ref={previewImageRef}
            src={initialImage || '/images/fallback-specimen.svg'}
            alt="Project Preview"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith('/images/fallback-specimen.svg')) {
                e.currentTarget.src = '/images/fallback-specimen.svg';
              }
            }}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Section Header */}
      <div className="page-container mb-8 sm:mb-12">
        {/* Small Label */}
        <div ref={labelRef} className="mb-6">
          <SectionLabel number={sectionNumber} title="SELECTED PROJECTS" />
        </div>

        {/* Section Heading + Interactive Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            ref={headingRef}
            className="text-heading-section font-bold uppercase tracking-heading leading-[0.92] text-foreground"
          >
            <span className="block overflow-hidden py-1">
              <span className="heading-line inline-block will-change-transform">
                SELECTED
              </span>
            </span>
            <span className="block overflow-hidden py-1">
              <span className="heading-line inline-block will-change-transform text-muted">
                WORKS
              </span>
            </span>
          </h2>

          {categories.length > 2 && (
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects by discipline">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      handleHoverEnd();
                      setActiveCategory(cat);
                    }}
                    className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest border transition-all duration-200 ${
                      isActive
                        ? 'bg-brand text-white border-brand font-semibold'
                        : 'bg-transparent text-muted border-border hover:border-brand/60 hover:text-foreground'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Project Rows Listing Container */}
      <div
        ref={rowsContainerRef}
        onMouseLeave={handleHoverEnd}
        className="w-full border-b border-border"
      >
        {filteredProjects.map((project, index) => (
          <ProjectRow
            key={project.id}
            project={project}
            index={index}
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
            onSelect={(proj) => {
              handleHoverEnd();
              navigate(`/work/${proj.slug || proj.id}`);
            }}
          />
        ))}
      </div>

      {/* Section Bottom Meta */}
      <div className="page-container pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-meta text-muted">
        <span>{String(filteredProjects.length).padStart(2, '0')} SELECTED CASE STUDIES</span>
        <span>UI/UX &amp; WEB DESIGN ARCHIVE</span>
      </div>
    </section>
  );
};

export default SelectedWorks;

