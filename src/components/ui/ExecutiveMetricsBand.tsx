import { Award, Briefcase, CalendarCheck, FileBadge2 } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const METRICS = [
  {
    value: '34',
    label: 'Verified Credly Badges',
    detail: 'IBM · Google · Coursera',
    icon: Award,
  },
  {
    value: '12',
    label: 'Additional CV Certificates',
    detail: 'Atlassian · Microsoft · GitHub',
    icon: FileBadge2,
  },
  {
    value: '2',
    label: 'Co-Founded Ventures',
    detail: 'Nexvora (2027) · Nextcollab',
    icon: Briefcase,
  },
  {
    value: '2021',
    label: 'Building & Shipping Since',
    detail: 'Freelance → Executive Leadership',
    icon: CalendarCheck,
  },
];

/**
 * Higlax-inspired 4-column hairline-divided executive metrics band
 * featuring strictly verified credentials & career milestones.
 */
export function ExecutiveMetricsBand() {
  return (
    <section
      aria-label="Verified career highlights"
      className="relative z-10 py-8 sm:py-10"
    >
      <div className="container-studio">
        <Reveal>
          <div className="glass-panel grid grid-cols-2 divide-y divide-white/[0.08] overflow-hidden rounded-3xl lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {METRICS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`group relative flex flex-col justify-between p-5 transition-colors duration-300 hover:bg-white/[0.025] sm:p-7 ${
                    idx % 2 === 1 ? 'border-l border-white/[0.08] lg:border-l-0' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-yellow-400/90 uppercase">
                      0{idx + 1}
                    </span>
                    <Icon
                      className="h-4 w-4 text-gray-500 transition-colors duration-300 group-hover:text-yellow-400"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4">
                    <p
                      className="font-display font-bold leading-none tracking-[-0.04em] text-white"
                      style={{ fontSize: 'clamp(2.1rem, 3.2vw, 3.15rem)' }}
                    >
                      {item.value}
                      <span className="text-[#f5ed00]">.</span>
                    </p>
                    <p className="mt-2 font-display text-sm font-semibold text-gray-100">
                      {item.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] text-gray-400">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
