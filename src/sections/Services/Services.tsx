import React, { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { animate, stagger } from 'animejs';
import { ArrowUpRight } from 'lucide-react';
import { Service } from '../../types';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { Tilt3D } from '../../components/Tilt3D/Tilt3D';
import { useWebsiteData } from '../../hooks/useWebsiteData';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface ServicesProps {
  services?: Service[];
  sectionNumber?: string;
}

export const Services: React.FC<ServicesProps> = ({
  services: propServices,
  sectionNumber = '04',
}) => {
  const navigate = useNavigate();
  const { data } = useWebsiteData();
  const prefersReducedMotion = useReducedMotion();
  const rawServices = propServices || data.services;

  const services = useMemo(
    () =>
      [...rawServices]
        .filter((s) => s.visible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((svc, idx) => ({
          ...svc,
          svcNumber: svc.number || String(idx + 1).padStart(2, '0'),
          deliverables: svc.deliverables || [],
        })),
    [rawServices]
  );

  const sectionRef = useRef<HTMLElement>(null);
  const bandsRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  // Lightweight Anime.js entrance once section enters viewport
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !bandsRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          const items = bandsRef.current?.querySelectorAll('.service-ledger-item');
          if (items && items.length > 0) {
            animate(items, {
              opacity: [0, 1],
              translateY: [10, 0],
              duration: 420,
              delay: stagger(25),
              ease: 'outCubic',
            });
          }
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative py-14 sm:py-20 bg-background text-foreground border-t border-border select-none"
    >
      <div className="page-container">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <SectionLabel number={sectionNumber} title="COMMISSION SCOPE" />
            <h2 className="mt-4 font-sans text-3xl sm:text-5xl font-bold uppercase tracking-tighter text-foreground leading-[0.95]">
              Services & Scope
            </h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            {String(services.length).padStart(2, '0')} SERVICES · BESPOKE ENGAGEMENTS
          </p>
        </div>

        {/* Interactive 2x2 Architectural Grid */}
        <div
          ref={bandsRef}
          className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border"
        >
          {services.map((svc) => (
            <Tilt3D key={svc.id || svc.svcNumber} maxTilt={4} scale={1.008} className="flex">
              <div
                role="button"
                tabIndex={0}
                onClick={() => navigate('/contact')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate('/contact');
                  }
                }}
                data-cursor="cta"
                data-cursor-text="INQUIRE"
                className="service-ledger-item group w-full cursor-pointer border-r border-b border-border p-7 sm:p-10 flex flex-col justify-between gap-8 bg-background hover:bg-surface/40 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-default)] focus-visible:outline-offset-[-2px]"
              >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted tracking-widest group-hover:text-brand transition-colors">
                    {svc.svcNumber}
                  </span>
                  <div className="w-8 h-8 border border-border flex items-center justify-center text-muted group-hover:border-brand group-hover:bg-brand group-hover:text-white transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>

                <h3 className="font-sans text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground">
                  {svc.title}
                </h3>

                {svc.description && (
                  <p className="text-sm sm:text-base text-muted font-light leading-relaxed max-w-md">
                    {svc.description}
                  </p>
                )}
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-6 border-t border-border/60">
                {svc.deliverables.map((item, idx) => (
                  <li
                    key={`${svc.id}-${item}`}
                    className="flex items-baseline gap-2.5 text-sm text-foreground/85 group-hover:text-foreground transition-colors"
                  >
                    <span className="font-mono text-[10px] text-muted shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-sans font-medium tracking-tight">{item}</span>
                  </li>
                ))}
              </ul>
              </div>
            </Tilt3D>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
