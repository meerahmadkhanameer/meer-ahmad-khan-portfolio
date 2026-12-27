import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Briefcase, Calendar, ChevronDown, ExternalLink, MapPin, ShieldCheck } from 'lucide-react';
import { EXPERIENCE } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';
import { subscribeLenisScroll } from '@/hooks/useLenisScroll';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_EXPERIENCE_COUNT = 3;

export function ExperienceSection() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const [showAllRoles, setShowAllRoles] = useState(false);

  const visibleExperience = showAllRoles
    ? EXPERIENCE
    : EXPERIENCE.slice(0, INITIAL_EXPERIENCE_COUNT);
  const remainingRoles = EXPERIENCE.length - INITIAL_EXPERIENCE_COUNT;

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !timelineRef.current || !progressRef.current) return;

    const unsubscribeLenis = subscribeLenisScroll(() => {
      ScrollTrigger.update();
    });

    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: 0.35,
          },
        }
      );
    }, timelineRef);

    return () => {
      unsubscribeLenis();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    // Re-measure GSAP ScrollTrigger rail height smoothly when expanding/collapsing roles
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 220);
    return () => window.clearTimeout(timer);
  }, [showAllRoles]);

  return (
    <section
      id="experience"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <Reveal>
          <div className="max-w-2xl">
            <span className="section-eyebrow">
              04 · Professional Experience
            </span>
            <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] lg:text-[2.25rem]">
              Leadership &amp; engineering{' '}
              <span className="text-gradient-brand">timeline</span>.
            </h2>
            <p className="mt-3.5 text-[14px] leading-relaxed text-gray-300 sm:text-[14.5px]">
              Verified leadership, software delivery, B2B sales, and freelance
              experience sourced from Nexvora Solutions, Credly, and your CV.
            </p>
          </div>
        </Reveal>

        <div ref={timelineRef} className="relative mt-9 pl-6 sm:mt-12 sm:pl-10">
          {/* Background Rail */}
          <div className="absolute bottom-2 left-2 top-2 w-0.5 bg-gray-800 sm:left-3.5" />
          {/* Animated Scroll Progress Rail */}
          <div
            ref={progressRef}
            className="absolute bottom-2 left-2 top-2 w-0.5 origin-top bg-yellow-400 sm:left-3.5"
          />

          <div className="space-y-6 sm:space-y-8">
            {visibleExperience.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08}>
                <article
                  className={`card-premium relative rounded-2xl p-5 sm:rounded-3xl sm:p-8 ${
                    item.needsReview ? 'border-dashed border-white/20' : ''
                  }`}
                >
                  {/* Timeline Node */}
                  <span
                    className={`absolute -left-[22px] top-7 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-[#030305] sm:-left-[33px] sm:top-8 sm:h-4 sm:w-4 ${
                      item.needsReview ? 'bg-gray-400' : 'bg-yellow-400'
                    }`}
                  />

                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {item.companyUrl ? (
                          <a
                            href={item.companyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${item.company} website (opens in a new tab)`}
                            className="inline-flex items-center gap-2 rounded-full border border-yellow-400/35 bg-[#07070a] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-white transition-colors hover:border-yellow-400"
                          >
                            {item.logoUrl ? (
                              <img
                                src={item.logoUrl}
                                alt=""
                                aria-hidden="true"
                                width={75}
                                height={14}
                                className="h-3.5 w-auto object-contain"
                              />
                            ) : (
                              <Briefcase className="h-3 w-3 text-yellow-400" aria-hidden="true" />
                            )}
                            <ExternalLink className="h-3 w-3 text-yellow-400" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07070a] px-3 py-1 font-mono text-[11px] font-semibold text-white">
                            <Briefcase className="h-3 w-3 text-yellow-400" />
                            {item.company}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/28 bg-yellow-400/10 px-3 py-1 font-mono text-[11px] font-semibold text-yellow-300">
                          <ShieldCheck className="h-3 w-3" />
                          {item.statusTag}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-bold text-white sm:text-[1.25rem]">
                        {item.position}
                      </h3>
                    </div>

                    <div className="flex flex-col items-start gap-1 text-xs font-medium text-gray-400 sm:items-end">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-yellow-400" />
                        {item.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-yellow-400" />
                        {item.location}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3.5 text-[13.5px] leading-relaxed text-gray-300 sm:text-[14px]">
                    {item.summary}
                  </p>

                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    <div>
                      <h4 className="font-mono text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                        Key Responsibilities
                      </h4>
                      <ul className="mt-2.5 space-y-2 text-sm text-gray-300">
                        {item.responsibilities.map((resp) => (
                          <li key={resp} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-400" />
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-mono text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                        Verified Highlights
                      </h4>
                      <ul className="mt-2.5 space-y-2 text-sm text-gray-300">
                        {item.achievements.map((ach) => (
                          <li key={ach} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/60" />
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {item.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-gray-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* See More / See Less Experience Timeline Toggle */}
        {remainingRoles > 0 && (
          <div className="mt-9 flex justify-center sm:mt-11">
            <button
              type="button"
              onClick={() => setShowAllRoles((prev) => !prev)}
              aria-expanded={showAllRoles}
              className="btn-see-more"
            >
              <span>
                {showAllRoles
                  ? 'See Less Experience'
                  : `See More Experience (+${remainingRoles} Roles)`}
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400 text-[#0a0a0a]">
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${
                    showAllRoles ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
