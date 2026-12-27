import { useActiveSection } from '@/hooks/useActiveSection';
import { scrollToSection } from '@/hooks/useLenisScroll';

const RAIL_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certificates' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'process', label: 'Process' },
  { id: 'ecosystem', label: 'Tech Stack' },
  { id: 'contact', label: 'Contact' },
  { id: 'faq', label: 'FAQ' },
];

const RAIL_IDS = RAIL_SECTIONS.map((s) => s.id);

/**
 * Minimalist frosted-glass section rail on wide viewports (2xl+)
 * giving quick spatial orientation and silky jump navigation.
 */
export function SectionRail() {
  const activeId = useActiveSection(RAIL_IDS);

  return (
    <aside
      aria-label="Section quick navigation"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-white/[0.11] bg-[#050508]/68 px-1.5 py-2.5 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.92)] backdrop-blur-xl 2xl:flex"
    >
      {RAIL_SECTIONS.map((sec) => {
        const isActive = activeId === sec.id;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => scrollToSection(sec.id)}
            aria-label={`Jump to ${sec.label}`}
            aria-current={isActive ? 'true' : undefined}
            className="group relative flex h-5 w-5 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'h-3.5 w-1.5 bg-[#f5ed00] shadow-[0_0_10px_rgba(245,237,0,0.75)]'
                  : 'h-1.5 w-1.5 bg-white/25 group-hover:scale-125 group-hover:bg-white/80'
              }`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-8 whitespace-nowrap rounded-full border border-white/[0.12] bg-[#06060a]/88 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-gray-100 opacity-0 shadow-soft backdrop-blur-md transition-all duration-200 translate-x-1.5 group-hover:translate-x-0 group-hover:opacity-100 uppercase"
            >
              {sec.label}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
