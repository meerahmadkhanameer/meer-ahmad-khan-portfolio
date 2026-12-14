import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQS } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="section-energy-seam relative bg-[#050507]/26 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Sticky Left Heading */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <span className="font-mono text-xs font-semibold tracking-[0.18em] text-yellow-400 uppercase">
                  10 · Frequently Asked Questions
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Questions,{' '}
                  <span className="text-gradient-brand">answered.</span>
                </h2>
                <p className="mt-4 text-base leading-relaxed text-gray-300">
                  Clear answers on how I collaborate, verify credentials, and
                  ship web, mobile, and cloud systems.
                </p>
              </Reveal>
            </div>
          </div>

          {/* Right Accordion */}
          <div className="space-y-3.5 lg:col-span-7">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <Reveal key={faq.question} delay={idx * 0.04}>
                  <div
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'border-yellow-400/35 bg-[#101114]/92 shadow-soft'
                        : 'border-white/10 bg-[#0d0e12]/70 hover:border-white/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="font-display text-base font-bold text-white sm:text-lg">
                        {faq.question}
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? 'rotate-45 border-yellow-400 bg-yellow-400 text-gray-950'
                            : 'border-white/15 bg-[#09090b] text-gray-300'
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-5 text-sm leading-relaxed text-gray-300 sm:text-[15px]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
