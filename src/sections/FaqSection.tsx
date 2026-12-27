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
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Sticky Left Heading */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <span className="section-eyebrow">
                  11 · Frequently Asked Questions
                </span>
                <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] lg:text-[2.35rem]">
                  Questions,{' '}
                  <span className="text-gradient-brand">answered.</span>
                </h2>
                <p className="mt-3.5 text-[14px] leading-relaxed text-gray-300 sm:text-[14.5px]">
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
                        ? 'border-yellow-400/38 border-t-yellow-300/48 bg-[#09090d]/[0.97] shadow-soft'
                        : 'border-white/[0.09] border-t-white/[0.14] bg-[#07070a]/[0.94] hover:border-white/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left sm:gap-4 sm:px-6 sm:py-5"
                    >
                      <span className="font-display text-[14px] font-bold text-white sm:text-[16px]">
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
                          <p className="px-4 pb-4 text-sm leading-relaxed text-gray-300 sm:px-6 sm:pb-5 sm:text-[15px]">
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
