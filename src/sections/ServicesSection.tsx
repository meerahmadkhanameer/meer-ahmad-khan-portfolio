import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CloudCog,
  Figma,
  Layers,
  Server,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { SERVICES } from '@/data/profile';
import { ServiceItem } from '@/types/portfolio';
import { Reveal } from '@/components/ui/Reveal';
import { scrollToSection } from '@/hooks/useLenisScroll';

const ICON_MAP: Record<ServiceItem['iconName'], typeof Layers> = {
  Layers,
  Smartphone,
  Server,
  CloudCog,
  Figma,
  Sparkles,
};

function matchProjectType(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('mobile') || lower.includes('ios') || lower.includes('android')) {
    return 'Mobile App (iOS / Android)';
  }
  if (lower.includes('cloud') || lower.includes('devops')) {
    return 'Cloud & DevOps Architecture';
  }
  if (lower.includes('ui') || lower.includes('ux') || lower.includes('design')) {
    return 'UI/UX Design & Prototype';
  }
  if (lower.includes('ai') || lower.includes('automation')) {
    return 'AI & Automation Solution';
  }
  return 'Full-Stack Web App';
}

function triggerServiceInquiry(serviceTitle: string) {
  const detail = {
    subject: `${serviceTitle} Inquiry`,
    projectType: matchProjectType(serviceTitle),
  };
  (
    window as Window & {
      __pendingContactPrefill?: { subject?: string; projectType?: string };
    }
  ).__pendingContactPrefill = detail;
  window.dispatchEvent(new CustomEvent('portfolio:prefill-contact', { detail }));
  scrollToSection('contact');
}

export function ServicesSection() {
  const [expandedId, setExpandedId] = useState<string | null>(SERVICES[0].id);

  return (
    <section
      id="services"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Sticky Left Editorial Intro */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <span className="section-eyebrow">
                  02 · Services &amp; Capabilities
                </span>
                <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-[2rem] lg:text-[2.35rem]">
                  Six disciplines.{' '}
                  <span className="text-gray-400">One focus:</span>{' '}
                  <span className="text-gradient-brand">shippable software.</span>
                </h2>
                <p className="mt-4 text-[14px] leading-relaxed text-gray-300 sm:text-[14.5px]">
                  Every capability below reflects verified engineering, mobile,
                  cloud, and UX credentials—built for founders and teams who need
                  reliable execution from prototype to production.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="btn-primary-pill text-[13px]"
                  >
                    <span>Discuss a Build</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Right Service Cards Stack */}
          <div className="space-y-5 lg:col-span-7">
            {SERVICES.map((service, idx) => {
              const Icon = ICON_MAP[service.iconName];
              const isExpanded = expandedId === service.id;

              return (
                <Reveal key={service.id} delay={idx * 0.05}>
                  <article className="card-premium rounded-2xl p-5 sm:rounded-3xl sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap sm:gap-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#09090b] text-yellow-400 shadow-soft sm:h-12 sm:w-12">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono text-[11px] font-bold text-yellow-400">
                            {service.index} / 06
                          </span>
                          <h3 className="font-display text-[16.5px] font-bold text-white sm:text-[18.5px]">
                            {service.title}
                          </h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : service.id)
                        }
                        aria-expanded={isExpanded}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11.5px] font-semibold text-gray-200 transition-colors hover:border-yellow-400/50 hover:text-white sm:px-3.5"
                      >
                        <span>{isExpanded ? 'Hide Scope' : 'Learn More'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-300 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    <p className="mt-3.5 text-[13.5px] leading-relaxed text-gray-300 sm:text-[14px]">
                      {service.summary}
                    </p>

                    {/* Expandable Deliverables */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 rounded-2xl border border-white/10 bg-[#050508]/95 p-4">
                            <p className="mb-2.5 font-mono text-[10.5px] font-semibold tracking-wider text-gray-400 uppercase">
                              Key Deliverables
                            </p>
                            <ul className="space-y-2">
                              {service.deliverables.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-[13px] text-gray-200"
                                >
                                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-yellow-400" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="mt-4 flex justify-end border-t border-white/[0.08] pt-3">
                              <button
                                type="button"
                                onClick={() => triggerServiceInquiry(service.title)}
                                className="group/cta inline-flex items-center gap-1.5 rounded-full border border-yellow-400/35 bg-yellow-400/10 px-3.5 py-1.5 text-[11.5px] font-bold text-yellow-300 transition-all duration-200 hover:border-yellow-400 hover:bg-yellow-400 hover:text-[#0a0a0a]"
                              >
                                <span>Discuss This Service</span>
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Technology Tags */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {service.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs font-medium text-gray-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
