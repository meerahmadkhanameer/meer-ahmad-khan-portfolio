import { motion } from 'framer-motion';
import {
  Cloud,
  Code2,
  Cpu,
  Figma,
  Server,
  Smartphone,
} from 'lucide-react';
import { TECH_ECOSYSTEM_GROUPS } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';

const GROUP_ICONS = [Code2, Server, Smartphone, Cloud, Figma, Cpu];

export function TechShowcaseSection() {
  return (
    <section
      id="ecosystem"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div className="max-w-2xl">
              <span className="section-eyebrow">
                09 · Technology Ecosystem
              </span>
              <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] lg:text-[2.25rem]">
                Modern stack.{' '}
                <span className="text-gradient-brand">Zero unnecessary bloat.</span>
              </h2>
            </div>
            <p className="max-w-md text-[13.5px] leading-relaxed text-gray-300">
              A balanced six-pillar engineering ecosystem covering browser UI,
              server APIs, mobile runtimes, containers, UX tooling, and AI.
            </p>
          </div>
        </Reveal>

        {/* Balanced 6-Card 3x2 Bento Grid */}
        <div className="mt-8 grid gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TECH_ECOSYSTEM_GROUPS.map((group, idx) => {
            const Icon = GROUP_ICONS[idx % GROUP_ICONS.length];
            return (
              <Reveal key={group.id} delay={idx * 0.05}>
                <div className="card-premium group flex h-full flex-col justify-between rounded-2xl p-5 sm:rounded-3xl sm:p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-yellow-400">
                        {group.index}
                      </span>
                      <motion.div
                        whileHover={{ rotate: 8, scale: 1.08 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-[#09090b] text-yellow-400 shadow-soft"
                      >
                        <Icon className="h-4 w-4" />
                      </motion.div>
                    </div>

                    <h3 className="mt-3.5 font-display text-[18px] font-bold text-white">
                      {group.title}
                    </h3>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {group.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs font-medium text-gray-200 transition-colors group-hover:border-yellow-400/35 group-hover:bg-yellow-400/[0.06]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
