import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, ChevronDown } from 'lucide-react';
import { SKILLS } from '@/data/profile';
import { SkillCategory } from '@/types/portfolio';
import { Reveal } from '@/components/ui/Reveal';

const INITIAL_SKILL_COUNT = 12;

const CATEGORIES: SkillCategory[] = [
  'All',
  'Leadership & PM',
  'Sales & Growth',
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
  const [showAllSkills, setShowAllSkills] = useState(false);

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'All') return SKILLS;
    return SKILLS.filter((skill) => skill.category === activeCategory);
  }, [activeCategory]);

  const visibleSkills = useMemo(() => {
    if (showAllSkills || activeCategory !== 'All') return filteredSkills;
    return filteredSkills.slice(0, INITIAL_SKILL_COUNT);
  }, [filteredSkills, showAllSkills, activeCategory]);

  const remainingCount = filteredSkills.length - INITIAL_SKILL_COUNT;

  return (
    <section
      id="skills"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div>
              <span className="section-eyebrow">
                03 · Verified Technical Skills
              </span>
              <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] lg:text-[2.25rem]">
                Tools &amp; technologies backed by{' '}
                <span className="text-gradient-brand">real credentials</span>.
              </h2>
            </div>
            <p className="max-w-md text-[13.5px] leading-relaxed text-gray-300">
              Combining Credly-verified engineering credentials with executive
              project management and B2B growth skills from your attached CV.
            </p>
          </div>
        </Reveal>

        {/* Interactive Category Filter — Horizontal Scroll Rail on Mobile, Wrapped on Tablet/Desktop */}
        <div
          role="tablist"
          aria-label="Filter technical skills by category"
          className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 sm:mt-9 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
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
                className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors sm:text-[13px] ${
                  isSelected
                    ? 'text-gray-950'
                    : 'border border-white/10 bg-[#0d0e12]/90 text-gray-300 hover:border-yellow-400/40 hover:text-white'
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
          className="mt-6 grid gap-3.5 min-[480px]:grid-cols-2 sm:mt-8 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleSkills.map((skill) => (
              <motion.div
                layout
                key={skill.name}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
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

        {/* See More / See Less Controls on 'All' View */}
        {activeCategory === 'All' && remainingCount > 0 && (
          <div className="mt-8 flex justify-center sm:mt-10">
            <button
              type="button"
              onClick={() => setShowAllSkills((prev) => !prev)}
              aria-expanded={showAllSkills}
              className="btn-see-more"
            >
              <span>
                {showAllSkills
                  ? 'See Less Skills'
                  : `See More Skills (+${remainingCount})`}
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400 text-[#0a0a0a]">
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${
                    showAllSkills ? 'rotate-180' : ''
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
