import { ArrowUpRight, CheckCircle2, Compass, ExternalLink, GraduationCap, Languages, Lightbulb, Target } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';
import { scrollToSection } from '@/hooks/useLenisScroll';

export function AboutSection() {
  return (
    <section
      id="about"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Portrait & Verified Identity Column */}
          <Reveal className="lg:col-span-5">
            <TiltCard maxTilt={5}>
              <div className="relative overflow-hidden rounded-3xl border border-white/[0.12] border-t-white/[0.2] bg-[#08080b] p-2.5 shadow-elevated sm:p-3">
                <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl bg-[#08080b] sm:aspect-[4/4.4]">
                  <img
                    src={PROFILE.portraitUrl}
                    alt={`${PROFILE.fullName} — ${PROFILE.roleTitle}`}
                    width={512}
                    height={512}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030305]/96 via-transparent to-[#030305]/20" />

                  <div className="absolute bottom-3 left-3 right-3 rounded-2xl border border-white/[0.14] border-t-white/[0.22] bg-[#060609]/[0.96] p-3.5 text-white shadow-elevated sm:bottom-4 sm:left-4 sm:right-4 sm:p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-bold text-white">
                          {PROFILE.fullName}
                        </p>
                        <p className="text-xs text-gray-300">
                          {PROFILE.roleBadge} · {PROFILE.location}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-yellow-400/30 bg-yellow-400/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-yellow-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </span>
                    </div>
                  </div>
                </div>

                {/* Nexvora 2027 Co-Founder Spotlight Strip */}
                <a
                  href={PROFILE.social.nexvora}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.09] bg-[#0c0c10] px-4 py-3 transition-colors hover:border-yellow-400/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={PROFILE.nexvoraLogoUrl}
                      alt="Nexvora Solutions"
                      width={86}
                      height={16}
                      className="h-4 w-auto shrink-0 object-contain"
                    />
                    <span className="truncate font-mono text-[11px] text-gray-300">
                      Co-Founder · 2027
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
                </a>
              </div>
            </TiltCard>
          </Reveal>

          {/* Editorial Story Column */}
          <div className="lg:col-span-7">
            <Reveal>
              <span className="section-eyebrow">
                01 · About Me
              </span>
              <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] lg:text-[2.3rem]">
                Bridging thoughtful UI/UX with{' '}
                <span className="text-gradient-brand">production-grade engineering</span>.
              </h2>
            </Reveal>

            <Reveal delay={0.08} className="mt-5 space-y-3.5 text-[14px] leading-relaxed text-gray-300 sm:text-[14.5px]">
              {PROFILE.aboutStory.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </Reveal>

            {/* Philosophy / Approach / Goal Cards */}
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Reveal delay={0.12}>
                <div className="card-premium h-full rounded-2xl p-5">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-400/20 bg-yellow-400/10 text-yellow-400">
                    <Lightbulb className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Philosophy
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-gray-300">
                    {PROFILE.philosophy}
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="card-premium h-full rounded-2xl p-5">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white">
                    <Compass className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Problem Solving
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-gray-300">
                    {PROFILE.problemSolvingApproach}
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.24} className="md:col-span-2 lg:col-span-1">
                <div className="card-premium h-full rounded-2xl p-5">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-400/20 bg-yellow-400/10 text-yellow-400">
                    <Target className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Product Goal
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-gray-300">
                    {PROFILE.careerGoal}
                  </p>
                </div>
              </Reveal>
            </div>

            {/* Verified Credentials Metrics Strip (Interactive Quick-Jump Navigation) */}
            <Reveal delay={0.28}>
              <div className="card-premium mt-7 grid grid-cols-2 gap-3.5 rounded-2xl p-4 sm:mt-8 sm:grid-cols-3 sm:p-5">
                {PROFILE.verifiedMetrics.map((metric, idx) => {
                  const targetSection =
                    metric.label.toLowerCase().includes('badge') ||
                    metric.label.toLowerCase().includes('cert')
                      ? 'certifications'
                      : idx === 1
                        ? 'skills'
                        : 'experience';
                  return (
                    <button
                      key={metric.label}
                      type="button"
                      onClick={() => scrollToSection(targetSection)}
                      className={`group rounded-xl p-1 text-left transition-colors hover:bg-white/[0.03] ${
                        idx === 2
                          ? 'col-span-2 border-t border-white/10 pt-3 sm:col-span-1 sm:border-t-0 sm:pt-1'
                          : ''
                      } sm:border-r sm:border-white/10 sm:pr-4 last:border-r-0`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-xl font-extrabold text-gradient-brand sm:text-[1.4rem]">
                          {metric.value}
                        </p>
                        <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-500 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-yellow-400" />
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-white transition-colors group-hover:text-yellow-200">
                        {metric.label}
                      </p>
                      <p className="font-mono text-[10px] text-gray-400">
                        Source: {metric.source}
                      </p>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            {/* CV Education & Languages Row */}
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Reveal delay={0.32}>
                <div className="card-premium h-full rounded-2xl p-5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-yellow-400/25 bg-yellow-400/10 text-yellow-400">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-sm font-bold text-white">Education</h3>
                  </div>
                  <ul className="mt-3.5 space-y-2.5">
                    {PROFILE.education.map((edu) => (
                      <li key={edu.institution} className="border-l-2 border-yellow-400/40 pl-3">
                        <p className="text-xs font-semibold text-white">{edu.degree}</p>
                        <p className="text-[11.5px] text-gray-300">{edu.institution}</p>
                        <p className="font-mono text-[10px] text-gray-400">{edu.duration}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={0.36}>
                <div className="card-premium h-full rounded-2xl p-5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-white">
                      <Languages className="h-4 w-4 text-yellow-400" />
                    </div>
                    <h3 className="font-display text-sm font-bold text-white">Languages</h3>
                  </div>
                  <ul className="mt-3.5 space-y-2">
                    {PROFILE.languages.map((lang) => (
                      <li
                        key={lang.name}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#08080c] px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-white">{lang.name}</span>
                        <span className="font-mono text-[10.5px] text-gray-400">
                          {lang.proficiency}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
