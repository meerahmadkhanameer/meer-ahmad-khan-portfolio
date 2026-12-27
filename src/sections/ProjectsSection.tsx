import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Info,
  Layers,
  X,
} from 'lucide-react';
import { PROJECTS } from '@/data/profile';
import { ProjectCategory, ProjectItem } from '@/types/portfolio';
import { Reveal } from '@/components/ui/Reveal';

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Full-Stack Web',
  'Mobile Apps',
  'Cloud & DevOps',
  'AI & UI/UX',
];

export function ProjectsSection() {
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const filteredProjects = useMemo(() => {
    if (category === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === category);
  }, [category]);

  return (
    <section
      id="projects"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div className="max-w-2xl">
              <span className="section-eyebrow">
                05 · Featured Architecture &amp; Portfolio
              </span>
              <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] lg:text-[2.35rem]">
                Product blueprints engineered for{' '}
                <span className="text-gradient-brand">real-world scale</span>.
              </h2>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.11] bg-[#09090d]/96 px-4 py-3 text-xs text-gray-300 lg:max-w-sm">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
              <p>
                These showcase templates demonstrate verified capabilities and are
                clearly marked for you to swap in live client URLs in{' '}
                <code className="font-mono font-semibold text-white">src/data/profile.ts</code>.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Category Tabs + Compact Project Count Indicator */}
        <div className="mt-7 flex flex-col gap-3 sm:mt-8 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
          >
            {PROJECT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors sm:text-[13px] ${
                    active
                      ? 'text-gray-950'
                      : 'border border-white/10 bg-[#0d0e12]/90 text-gray-300 hover:border-yellow-400/40 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-yellow-400 shadow-soft"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
          <p className="shrink-0 font-mono text-[11px] text-gray-400">
            Showing <span className="font-semibold text-white">{filteredProjects.length}</span> of{' '}
            {PROJECTS.length} blueprints
          </p>
        </div>

        {/* Asymmetrical Editorial Grid */}
        <motion.div
          layout
          className="mt-10 grid gap-7 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.article
                layout
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`card-premium group flex flex-col overflow-hidden rounded-3xl ${
                  idx === 0 && filteredProjects.length >= 3
                    ? 'md:col-span-2 lg:grid lg:grid-cols-12'
                    : ''
                }`}
              >
                {/* Visual Frame */}
                <div
                  className={`relative overflow-hidden bg-gray-950 ${
                    idx === 0 && filteredProjects.length >= 3
                      ? 'aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]'
                      : 'aspect-[16/10]'
                  }`}
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    width={1200}
                    height={750}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover brightness-90 contrast-105 saturate-[0.72] transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060709]/90 via-[#060709]/25 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />

                  {/* Top Badges */}
                  <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-white/15 bg-[#09090b]/92 px-3 py-1 font-mono text-[11px] font-semibold text-white">
                      {project.category}
                    </span>
                    {project.isEditableSample && (
                      <span className="rounded-full border border-yellow-400/30 bg-[#0c0d10]/94 px-3 py-1 font-mono text-[10px] font-semibold text-yellow-300">
                        Editable Showcase
                      </span>
                    )}
                  </div>

                  {/* Quick Hover CTA */}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`View details for ${project.title}`}
                    className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-950 shadow-elevated transition-all duration-300 group-hover:scale-110 group-hover:bg-yellow-400 group-hover:text-gray-950"
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </button>
                </div>

                {/* Editorial Body */}
                <div
                  className={`flex flex-1 flex-col justify-between p-5 sm:p-7 ${
                    idx === 0 && filteredProjects.length >= 3 ? 'lg:col-span-5' : ''
                  }`}
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-white sm:text-[1.25rem]">
                      {project.title}
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-gray-300">
                      {project.shortDescription}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-gray-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="group/btn inline-flex items-center gap-1.5 text-[13px] font-bold text-white transition-colors hover:text-yellow-300"
                    >
                      <span>View Architecture Details</span>
                      <ArrowUpRight className="h-4 w-4 text-yellow-400 transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                    </button>

                    <div className="flex items-center gap-2">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-gray-200 hover:border-yellow-400"
                        >
                          <FolderGit2 className="h-3.5 w-3.5" />
                          Code
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1 text-xs font-semibold text-gray-950 hover:bg-yellow-300"
                        >
                          Live
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Project Detail Modal Portaled to Body */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedProject(null)}
                className="fixed inset-0 z-[80] flex items-center justify-center bg-[#040507]/90 p-4"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="project-modal-title"
                  initial={{ opacity: 0, scale: 0.94, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 20 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/14 bg-[#07070a] text-white shadow-elevated"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-950">
                    <img
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      width={1200}
                      height={675}
                      decoding="async"
                      className="h-full w-full object-cover brightness-90 contrast-105 saturate-[0.72]"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      aria-label="Close project details"
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#09090b] text-white transition-all duration-200 hover:scale-105 hover:bg-yellow-400 hover:text-gray-950 active:scale-95"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-yellow-400/25 bg-yellow-400/10 px-3 py-1 font-mono text-xs font-semibold text-yellow-300">
                        {selectedProject.category}
                      </span>
                      {selectedProject.isEditableSample && (
                        <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 font-mono text-xs font-semibold text-gray-300">
                          {selectedProject.sampleNotice}
                        </span>
                      )}
                    </div>

                    <h3
                      id="project-modal-title"
                      className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl"
                    >
                      {selectedProject.title}
                    </h3>

                    <p className="mt-4 text-sm leading-relaxed text-gray-300 sm:text-base">
                      {selectedProject.fullDescription}
                    </p>

                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-[#121318] p-5">
                        <h4 className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-gray-200 uppercase">
                          <CheckCircle2 className="h-4 w-4 text-yellow-400" />
                          Key Functionality
                        </h4>
                        <ul className="mt-3 space-y-2 text-sm text-gray-300">
                          {selectedProject.keyFeatures.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-400" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-[#121318] p-5">
                        <h4 className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-gray-200 uppercase">
                          <Layers className="h-4 w-4 text-gray-200" />
                          Architecture Notes
                        </h4>
                        <ul className="mt-3 space-y-2 text-sm text-gray-300">
                          {selectedProject.architectureHighlights.map((arch) => (
                            <li key={arch} className="flex items-start gap-2">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/60" />
                              <span>{arch}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {selectedProject.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs font-medium text-gray-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
