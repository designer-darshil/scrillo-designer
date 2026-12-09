import React, { useEffect, useRef } from 'react';
import { gsap } from '../../animations/gsapConfig';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { useWebsiteData } from '../../hooks/useWebsiteData';
import { AboutContent } from '../../types';

interface StatementProps {
  content?: AboutContent;
}

export const Statement: React.FC<StatementProps> = ({ content: propContent }) => {
  const { data } = useWebsiteData();
  const content = propContent || data.about;

  if (content.visible === false) return null;

  const profile = data.profile || {
    name: 'Darshil S. Bhuva',
    title: 'UI/UX Designer / Web Designer',
    primaryDescription:
      'As a UI/UX and Web Designer, I transform your ideas into dynamic digital experiences. Consider me your all-in-one expert for diverse business solutions.',
    objective:
      'Improve user experience through the utility, ease of use, and pleasure provided in the design and interaction with a product.',
    profileImage: '/images/darshil-profile.jpg',
  };

  const containerRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Reveal Section Label
      if (labelRef.current) {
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
      }

      // 2. Profile Intro block entrance
      if (profileRef.current) {
        gsap.fromTo(
          profileRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: profileRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const sectionNumber = content.number || '02';
  const sectionLabel = 'ABOUT ME';

  return (
    <section
      ref={containerRef}
      id="about"
      className="relative py-24 sm:py-36 bg-background text-foreground border-t border-border select-none overflow-hidden"
    >
      {/* Top Header Label */}
      <div className="page-container mb-16 sm:mb-24">
        <div ref={labelRef}>
          <SectionLabel number={sectionNumber} title={sectionLabel} />
          <h2 className="sr-only">About Me — Darshil S. Bhuva UI/UX Designer & Web Designer</h2>
        </div>
      </div>

      <div className="page-container">
        {/* ================================================== */}
        {/* ABOUT ME PROFILE STORY                             */}
        {/* ================================================== */}
        <div
          ref={profileRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start"
        >
          {/* Profile Image Column */}
          <div className="lg:col-span-4 xl:col-span-4">
            <div className="relative group overflow-hidden border border-border bg-surface aspect-[4/5] max-w-sm sm:max-w-md mx-auto lg:mx-0 shadow-lg">
              <img
                src={profile.profileImage || '/images/darshil-profile.jpg'}
                alt={profile.name || 'Darshil S. Bhuva'}
                className="w-full h-full object-cover filter grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-60 pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[11px] text-foreground/90 uppercase tracking-widest bg-background/90 px-3 py-1.5 border border-border/40">
                <span>[PORTFOLIO SPECIMEN]</span>
                <span>2026</span>
              </div>
            </div>
          </div>

          {/* Profile Story & Typography Column */}
          <div className="lg:col-span-8 xl:col-span-8 space-y-6 sm:space-y-8 flex flex-col justify-center">
            <div className="space-y-2">
              <span className="font-mono text-xs uppercase tracking-widest text-muted block">
                {profile.title || 'UI/UX DESIGNER / WEB DESIGNER'}
              </span>
              <h3 className="font-sans text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-foreground leading-[1.05]">
                {profile.name || 'DARSHIL S. BHUVA'}
              </h3>
            </div>

            {/* Intro Paragraph */}
            <p className="text-body-editorial text-base sm:text-xl text-foreground/90 font-light leading-relaxed max-w-3xl">
              {profile.primaryDescription ||
                'As a UI/UX and Web Designer, I transform your ideas into dynamic digital experiences. Consider me your all-in-one expert for diverse business solutions.'}
            </p>

            {/* Objective / Design Philosophy Quote */}
            {profile.objective && (
              <div className="pt-4 border-t border-border/40 max-w-3xl">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted block mb-2">
                  [DESIGN OBJECTIVE]
                </span>
                <blockquote className="font-serif italic text-base sm:text-lg text-muted leading-relaxed">
                  “{profile.objective}”
                </blockquote>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Statement;
