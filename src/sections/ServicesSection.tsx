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
                <h2 className="mt-3.5 font-display text-[1.75rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Six disciplines.{' '}
                  <span className="text-gray-400">One focus:</span>{' '}
                  <span className="text-gradient-brand">shippable software.</span>
                </h2>
                <p className="mt-5 text-base leading-relaxed text-gray-300">
                  Every capability below reflects verified engineering, mobile,
                  cloud, and UX credentials—built for founders and teams who need
                  reliable execution from prototype to production.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="btn-primary-pill text-sm"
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
                  <article
                    className={`card-premium rounded-2xl p-5 sm:rounded-3xl sm:p-7 ${
                      isExpanded ? 'border-yellow-400/32 border-t-yellow-300/42' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap sm:gap-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#09090b] text-yellow-400 shadow-soft sm:h-12 sm:w-12">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold text-yellow-400">
                            {service.index} / 06
                          </span>
                          <h3 className="font-display text-lg font-bold text-white sm:text-xl">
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
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-gray-200 transition-colors hover:border-yellow-400/50 hover:text-white sm:px-3.5"
                      >
                        <span>{isExpanded ? 'Hide Scope' : 'Learn More'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-300 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-gray-300 sm:text-[15px]">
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
                          <div className="mt-5 rounded-2xl border border-white/[0.1] bg-[#040407]/70 p-4 backdrop-blur-md">
                            <p className="mb-2.5 font-mono text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                              Key Deliverables
                            </p>
                            <ul className="space-y-2">
                              {service.deliverables.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-sm text-gray-200"
                                >
                                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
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
