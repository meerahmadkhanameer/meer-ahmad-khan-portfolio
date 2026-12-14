import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2 } from 'lucide-react';
import { SKILLS } from '@/data/profile';
import { SkillCategory } from '@/types/portfolio';
import { Reveal } from '@/components/ui/Reveal';

const CATEGORIES: SkillCategory[] = [
  'All',
  'Frontend',
  'Backend',
  'Mobile',
  'Programming Languages',
  'Databases',
  'Cloud & DevOps',
  'UI/UX & Product',
  'AI & Engineering',
];

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'All') return SKILLS;
    return SKILLS.filter((skill) => skill.category === activeCategory);
  }, [activeCategory]);

  return (
    <section
      id="skills"
      className="section-energy-seam relative bg-[#08090c]/32 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.18em] text-yellow-400 uppercase">
                03 · Verified Technical Skills
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Tools &amp; technologies backed by{' '}
                <span className="text-gradient-brand">real credentials</span>.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-gray-300">
              Every skill listed here maps directly to your Credly skills wallet
              and earned certifications—without arbitrary percentages.
            </p>
          </div>
        </Reveal>

        {/* Interactive Category Filter */}
        <div
          role="tablist"
          aria-label="Filter technical skills by category"
          className="mt-9 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isSelected
                    ? 'text-gray-950'
                    : 'border border-white/10 bg-[#101114]/85 text-gray-300 hover:border-yellow-400/40 hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="skills-filter-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-yellow-400 shadow-soft"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Skills Grid */}
        <motion.div
          layout
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill) => (
              <motion.div
                layout
                key={skill.name}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="card-premium group flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-gray-300">
                      {skill.category}
                    </span>
                    {skill.evidenceCount ? (
                      <span
                        title={`${skill.evidenceCount} verified Credly credentials`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-yellow-300"
                      >
                        <Award className="h-3.5 w-3.5 text-yellow-400" />
                        {skill.evidenceCount}x
                      </span>
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-gray-500 transition-colors group-hover:text-yellow-400" />
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    {skill.name}
                  </h3>
                </div>
                <p className="mt-3 border-t border-white/10 pt-2.5 font-mono text-[11px] text-gray-400">
                  {skill.evidenceLabel}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
