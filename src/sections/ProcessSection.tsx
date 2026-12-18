import { useState } from 'react';
import { motion } from 'framer-motion';
import { PROCESS_STAGES } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';

export function ProcessSection() {
  const [activeStage, setActiveStage] = useState(0);

  return (
    <section
      id="process"
      className="section-energy-seam relative overflow-hidden bg-transparent py-14 text-white sm:py-20 lg:py-28"
    >
      {/* Subtle Horizon Glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[620px] -translate-x-1/2 rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, hsla(48, 96%, 53%, 0.12) 0%, hsla(0, 0%, 100%, 0.04) 42%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div className="max-w-2xl">
              <span className="section-eyebrow">
                08 · Engineering Process
              </span>
              <h2 className="mt-3.5 font-display text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">
                From raw concept to{' '}
                <span className="text-gradient-brand">observable production</span>.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-gray-300">
              A seven-stage lifecycle balancing human-centered UX discovery with
              automated CI/CD and post-launch reliability.
            </p>
          </div>
        </Reveal>

        {/* Desktop Horizontal Interactive Timeline */}
        <div className="mt-12 hidden lg:block">
          <div className="relative">
            <div className="absolute left-0 right-0 top-6 h-0.5 bg-gray-800" />
            <motion.div
              className="absolute left-0 top-6 h-0.5 bg-yellow-400"
              animate={{
                width: `${((activeStage + 1) / PROCESS_STAGES.length) * 100}%`,
              }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />

            <div className="grid grid-cols-7 gap-4">
              {PROCESS_STAGES.map((stage, idx) => {
                const isSelected = idx === activeStage;
                const isCompleted = idx <= activeStage;

                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    onMouseEnter={() => setActiveStage(idx)}
                    className="group relative flex flex-col items-start text-left focus:outline-none"
                  >
                    <div
                      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border font-mono text-xs font-bold transition-all duration-300 ${
                        isSelected
                          ? 'scale-110 border-yellow-300 bg-yellow-400 text-gray-950 shadow-accent-glow'
                          : isCompleted
                          ? 'border-yellow-400/40 bg-[#111216] text-yellow-400'
                          : 'border-white/10 bg-[#111216] text-gray-400 group-hover:border-white/25'
                      }`}
                    >
                      {stage.step}
                    </div>
                    <h3
                      className={`mt-4 font-display text-sm font-bold transition-colors ${
                        isSelected ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'
                      }`}
                    >
                      {stage.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-gray-400">
                      {stage.description}
                    </p>
                    <span className="mt-3 inline-block rounded-full border border-white/10 bg-[#101114] px-2.5 py-1 font-mono text-[10px] text-yellow-300">
                      {stage.deliverable}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Connected Vertical Timeline */}
        <div className="relative mt-9 space-y-4 pl-7 sm:mt-10 lg:hidden">
          <div className="absolute bottom-4 left-3.5 top-4 w-px bg-gradient-to-b from-yellow-400/60 via-white/15 to-transparent" />
          {PROCESS_STAGES.map((stage, idx) => (
            <Reveal key={stage.step} delay={idx * 0.04}>
              <div className="card-premium relative rounded-2xl p-4 sm:p-5">
                <span className="absolute -left-[22px] top-5 flex h-7 w-7 items-center justify-center rounded-xl border border-yellow-300/60 bg-yellow-400 font-mono text-[11px] font-bold text-gray-950 shadow-soft">
                  {stage.step}
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-white sm:text-lg">
                    {stage.title}
                  </h3>
                  <span className="rounded-full border border-white/10 bg-[#09090b] px-2.5 py-0.5 font-mono text-[10px] text-yellow-300">
                    {stage.deliverable}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-300 sm:text-sm">
                  {stage.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
