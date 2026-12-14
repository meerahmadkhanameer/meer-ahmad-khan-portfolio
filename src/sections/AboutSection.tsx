import { CheckCircle2, Compass, Lightbulb, Target } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';

export function AboutSection() {
  return (
    <section
      id="about"
      className="section-energy-seam relative bg-[#08090c]/32 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait & Verified Identity Column */}
          <Reveal className="lg:col-span-5">
            <TiltCard maxTilt={5}>
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101114] p-3 shadow-elevated">
                <div className="relative aspect-[4/4.6] overflow-hidden rounded-2xl bg-gray-950">
                  <img
                    src={PROFILE.portraitUrl}
                    alt={`${PROFILE.fullName} — ${PROFILE.roleTitle}`}
                    width={460}
                    height={529}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060709]/92 via-transparent to-transparent" />

                  <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/12 bg-[#090a0d]/94 p-4 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-bold text-white">
                          {PROFILE.fullName}
                        </p>
                        <p className="text-xs text-gray-300">
                          {PROFILE.roleTitle} · {PROFILE.location}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-yellow-400/25 bg-yellow-400/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-yellow-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Credly Verified
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* Editorial Story Column */}
          <div className="lg:col-span-7">
            <Reveal>
              <span className="font-mono text-xs font-semibold tracking-[0.18em] text-yellow-400 uppercase">
                01 · About Me
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                Bridging thoughtful UI/UX with{' '}
                <span className="text-gradient-brand">production-grade engineering</span>.
              </h2>
            </Reveal>

            <Reveal delay={0.08} className="mt-6 space-y-4 text-base leading-relaxed text-gray-300">
              {PROFILE.aboutStory.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </Reveal>

            {/* Philosophy / Approach / Goal Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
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

              <Reveal delay={0.24}>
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

            {/* Verified Credentials Metrics Strip */}
            <Reveal delay={0.28}>
              <div className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#101114]/85 p-5 sm:grid-cols-3">
                {PROFILE.verifiedMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="sm:border-r sm:border-white/10 sm:pr-4 last:border-r-0"
                  >
                    <p className="font-display text-2xl font-extrabold text-gradient-brand">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-white">
                      {metric.label}
                    </p>
                    <p className="font-mono text-[10px] text-gray-400">
                      Source: {metric.source}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
