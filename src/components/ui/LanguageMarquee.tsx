import { Code2, Cpu, Database, Globe, Layers, ShieldCheck, Smartphone, Terminal } from 'lucide-react';

interface StackBadge {
  name: string;
  tag: string;
  accent: string;
  icon: typeof Code2;
}

const ROW_ONE: StackBadge[] = [
  { name: 'Python', tag: 'AI · Django · Scripting', accent: 'text-yellow-400', icon: Terminal },
  { name: 'JavaScript (ES6+)', tag: 'Web · Full-Stack', accent: 'text-gray-200', icon: Code2 },
  { name: 'TypeScript', tag: 'Type-Safe Architecture', accent: 'text-yellow-400', icon: Code2 },
  { name: 'React.js', tag: 'Component UI', accent: 'text-gray-200', icon: Layers },
  { name: 'Node.js', tag: 'Evented Runtime', accent: 'text-yellow-400', icon: Globe },
  { name: 'Express.js', tag: 'REST APIs', accent: 'text-gray-200', icon: Globe },
  { name: 'Django', tag: 'Python Web Backend', accent: 'text-yellow-400', icon: Database },
  { name: 'HTML5 & CSS3', tag: 'Semantic & Responsive', accent: 'text-gray-200', icon: Code2 },
  { name: 'Tailwind CSS', tag: 'Design System & Motion', accent: 'text-yellow-400', icon: Layers },
  { name: 'SQL Databases', tag: 'Relational Modeling', accent: 'text-gray-200', icon: Database },
];

const ROW_TWO: StackBadge[] = [
  { name: 'React Native', tag: 'Cross-Platform Mobile', accent: 'text-yellow-400', icon: Smartphone },
  { name: 'Flutter', tag: 'iOS & Android UI', accent: 'text-gray-200', icon: Smartphone },
  { name: 'iOS (Xcode) & Android', tag: 'Native Mobile Apps', accent: 'text-yellow-400', icon: Smartphone },
  { name: 'Docker', tag: 'Containerization', accent: 'text-gray-200', icon: Layers },
  { name: 'Kubernetes', tag: 'Cluster Orchestration', accent: 'text-yellow-400', icon: Cpu },
  { name: 'CI/CD Pipelines', tag: 'Automated Delivery', accent: 'text-gray-200', icon: ShieldCheck },
  { name: 'Linux & Bash', tag: 'Shell & Systems', accent: 'text-yellow-400', icon: Terminal },
  { name: 'IBM Cloud & Microservices', tag: 'Serverless Cloud', accent: 'text-gray-200', icon: Globe },
  { name: 'Figma & UX Design', tag: 'Prototyping & Systems', accent: 'text-yellow-400', icon: Layers },
  { name: 'Generative AI & ML', tag: 'LLM & Supervised ML', accent: 'text-gray-200', icon: Cpu },
];

function MarqueeTrack({
  items,
  direction,
}: {
  items: StackBadge[];
  direction: 'left' | 'right';
}) {
  const repeated = [...items, ...items];

  return (
    <div className="group flex overflow-hidden py-1.5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div
        className={`flex shrink-0 gap-3.5 pr-3.5 will-change-transform group-hover:[animation-play-state:paused] ${
          direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'
        }`}
      >
        {repeated.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.name}-${index}`}
              className="group/pill flex shrink-0 items-center gap-2.5 rounded-2xl border border-white/[0.09] border-t-white/[0.15] bg-[#09090d]/96 px-3 py-2 text-white shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:border-yellow-400/50 hover:bg-[#121218] sm:gap-3 sm:px-4 sm:py-2.5"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-xl border border-white/[0.07] bg-[#07080b] sm:h-8 sm:w-8">
                <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${item.accent}`} />
              </div>
              <div>
                <p className="font-display text-xs font-bold tracking-tight text-white sm:text-sm">
                  {item.name}
                </p>
                <p className="font-mono text-[10px] text-gray-400">{item.tag}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LanguageMarquee() {
  return (
    <div
      aria-label="Verified programming languages and technology stack marquee"
      className="section-energy-seam relative z-10 border-b border-white/[0.08] bg-[#030305]/92 py-4 text-white sm:py-5"
    >
      <div className="container-studio mb-3 flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-yellow-400 uppercase">
          All Languages &amp; Engineering Stack
        </span>
        <span className="hidden font-mono text-[11px] text-gray-400 sm:inline">
          Hover any stack pill to pause stream
        </span>
      </div>

      <div className="space-y-2.5">
        <MarqueeTrack items={ROW_ONE} direction="left" />
        <MarqueeTrack items={ROW_TWO} direction="right" />
      </div>
    </div>
  );
}
