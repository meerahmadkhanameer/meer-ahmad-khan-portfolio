import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Edit3,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  FREELANCE_ENGAGEMENT_MODELS,
  FREELANCE_PLATFORMS,
  PROFILE,
} from '@/data/profile';
import { FreelancePlatformId } from '@/types/portfolio';
import { Reveal } from '@/components/ui/Reveal';
import { scrollToSection } from '@/hooks/useLenisScroll';

function PlatformEmblem({ id, accentClass }: { id: FreelancePlatformId; accentClass: string }) {
  switch (id) {
    case 'fiverr':
      return (
        <svg viewBox="0 0 24 24" className={`h-5 w-5 ${accentClass}`} fill="none" aria-hidden="true">
          <path
            d="M15.5 6.5h-2.2c-1.8 0-2.8 1-2.8 2.8V11H8v3h2.5v6h3.2v-6h2.6l.5-3h-3.1V9.6c0-.6.3-1 1-1h1.3v-2.1h-.5z"
            fill="currentColor"
          />
          <circle cx="17.8" cy="18.2" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'upwork':
      return (
        <svg viewBox="0 0 24 24" className={`h-5 w-5 ${accentClass}`} fill="none" aria-hidden="true">
          <path
            d="M17.5 8.2a3.3 3.3 0 0 0-3.2 2.4c-.6-1.1-1-2.5-1.2-3.6H10.5v5.6a2.1 2.1 0 1 1-4.2 0V7H3.8v5.6a4.6 4.6 0 0 0 9.1 1l.7 1.3a6.2 6.2 0 0 0 3.9 1.3 4 4 0 0 0 0-8zm0 5.6a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z"
            fill="currentColor"
          />
        </svg>
      );
    case 'freelancer':
      return (
        <svg viewBox="0 0 24 24" className={`h-5 w-5 ${accentClass}`} fill="none" aria-hidden="true">
          <path
            d="M13.6 5.5 21 6.2l-3.7 3.7-3.7-4.4zm-3.2 0L6.8 9.2 3 6.2l7.4-.7zm-.5 5.1 2.9 3.4-4.7 5.5 1.8-8.9zm4.4.4 2.5 2.4-2.5 6.1v-8.5z"
            fill="currentColor"
          />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className={`h-5 w-5 ${accentClass}`} fill="none" aria-hidden="true">
          <path
            d="M6.5 8.5A1.75 1.75 0 1 0 6.5 5a1.75 1.75 0 0 0 0 3.5zM5 10h3v9H5v-9zm5.5 0h2.9v1.3h.1c.5-.9 1.6-1.5 3-1.5 2.9 0 3.5 1.9 3.5 4.4V19h-3v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2V19h-3v-9z"
            fill="currentColor"
          />
        </svg>
      );
    case 'slack':
      return (
        <svg viewBox="0 0 24 24" className={`h-5 w-5 ${accentClass}`} fill="none" aria-hidden="true">
          <path
            d="M8.5 4a1.5 1.5 0 0 0 0 3H10V5.5A1.5 1.5 0 0 0 8.5 4zm0 4.5H4a1.5 1.5 0 0 0 0 3h4.5a1.5 1.5 0 0 0 0-3zm7-4.5a1.5 1.5 0 0 0-1.5 1.5V10h3a1.5 1.5 0 0 0 0-3h-1.5V5.5A1.5 1.5 0 0 0 15.5 4zm4.5 4.5h-4.5a1.5 1.5 0 0 0 0 3H20a1.5 1.5 0 0 0 0-3zM4 14a1.5 1.5 0 0 0 0 3h1.5v1.5a1.5 1.5 0 0 0 3 0V14H4zm11.5 0a1.5 1.5 0 0 0-1.5 1.5V20a1.5 1.5 0 0 0 3 0v-4.5a1.5 1.5 0 0 0-1.5-1.5zm0 0v-1.5h4.5a1.5 1.5 0 0 1 0 3h-4.5zM8.5 14v4.5a1.5 1.5 0 0 0 3 0V14h-3z"
            fill="currentColor"
          />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" className={`h-5 w-5 ${accentClass}`} fill="none" aria-hidden="true">
          <path
            d="M19.3 6.3A15 15 0 0 0 15.5 5l-.2.5c1.3.4 2 .9 2.6 1.5-1.2-.6-2.5-1-3.9-1.2a14 14 0 0 0-4 0C8.6 6 7.3 6.4 6.1 7c.6-.6 1.3-1.1 2.6-1.5L8.5 5A15 15 0 0 0 4.7 6.3C3 9 2.5 11.7 2.8 14.3a15 15 0 0 0 4.6 2.3l.9-1.4c-.5-.2-1-.4-1.5-.7l.4-.3c2.9 1.3 6.1 1.3 9 0l.4.3c-.5.3-1 .5-1.5.7l.9 1.4a15 15 0 0 0 4.6-2.3c.3-3-.4-5.7-1.3-8zM9.2 13.2c-.8 0-1.4-.7-1.4-1.5s.6-1.5 1.4-1.5 1.4.7 1.4 1.5-.6 1.5-1.4 1.5zm5.6 0c-.8 0-1.4-.7-1.4-1.5s.6-1.5 1.4-1.5 1.4.7 1.4 1.5-.6 1.5-1.4 1.5z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

function triggerPrefilledContact(subject: string) {
  (window as Window & { __pendingContactPrefill?: { subject?: string } }).__pendingContactPrefill = {
    subject,
  };
  window.dispatchEvent(
    new CustomEvent('portfolio:prefill-contact', {
      detail: { subject },
    })
  );
  scrollToSection('contact');
}

export function FreelanceSection() {
  const [activeModelIdx, setActiveModelIdx] = useState(0);
  const activeModel = FREELANCE_ENGAGEMENT_MODELS[activeModelIdx];

  return (
    <section
      id="freelance"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        {/* Top Editorial Intro + Engagement Model Bento Panel */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="min-w-0 lg:col-span-6">
            <Reveal>
              <span className="section-eyebrow">
                07 · Freelance &amp; Collaboration Hub
              </span>
              <h2 className="mt-3.5 font-display text-[1.75rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                Hire across trusted platforms &amp;{' '}
                <span className="text-gradient-brand">live dev channels</span>.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
                Available for remote client builds, technical partnerships, and AI automation contracts worldwide—work through leading freelance marketplaces or directly inside Slack, Discord, LinkedIn, and WhatsApp ({PROFILE.social.phone}).
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => triggerPrefilledContact(`${activeModel.label} Project Inquiry`)}
                  className="btn-primary-pill text-xs sm:text-sm"
                >
                  <span>Start a Contract</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
                <a
                  href={PROFILE.social.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-pill text-xs sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4 text-yellow-400" />
                  <span>WhatsApp ({PROFILE.social.whatsapp})</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* Interactive Contract Format Selector Card */}
          <div className="min-w-0 lg:col-span-6">
            <Reveal delay={0.08} className="min-w-0">
              <div className="card-premium min-w-0 max-w-full overflow-hidden rounded-3xl p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-yellow-400 uppercase">
                    Engagement Models
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                    Open for Work
                  </span>
                </div>

                {/* Horizontal Scroll Rail Tabs on Mobile */}
                <div
                  role="tablist"
                  aria-label="Freelance engagement formats"
                  className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible"
                >
                  {FREELANCE_ENGAGEMENT_MODELS.map((model, idx) => {
                    const selected = idx === activeModelIdx;
                    return (
                      <button
                        key={model.id}
                        role="tab"
                        type="button"
                        aria-selected={selected}
                        onClick={() => setActiveModelIdx(idx)}
                        className={`relative isolate shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-yellow-300 text-[#09090b] font-bold'
                            : 'border-white/10 bg-[#0d0e12]/90 text-gray-300 hover:border-yellow-400/40 hover:text-white'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="freelance-model-pill"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 z-0 rounded-full bg-yellow-400 shadow-soft"
                          />
                        )}
                        <span className={`relative z-10 ${selected ? 'text-[#09090b]' : ''}`}>
                          {model.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-2xl border border-white/[0.1] bg-[#040407]/70 p-4 backdrop-blur-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-white">
                      {activeModel.label}
                    </h3>
                    <span className="font-mono text-[11px] font-semibold text-yellow-300">
                      {activeModel.cadence}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-gray-300 sm:text-sm">
                    {activeModel.summary}
                  </p>
                  <ul className="mt-3.5 space-y-2 border-t border-white/[0.07] pt-3">
                    {activeModel.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-gray-300">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-yellow-400/15 text-yellow-400">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* 6-Card Modern Platform Grid (Fiverr, Upwork, Freelancer, LinkedIn, Slack, Discord) */}
        <div className="mt-10 grid gap-4 min-[520px]:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
          {FREELANCE_PLATFORMS.map((platform, idx) => {
            const hasLiveUrl = Boolean(platform.profileUrl && platform.profileUrl.trim().length > 0);
            return (
              <Reveal key={platform.id} delay={idx * 0.04} className="h-full">
                <article className="card-premium group flex h-full flex-col justify-between rounded-2xl p-5 sm:rounded-3xl sm:p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/14 bg-[#060609]/80 shadow-soft backdrop-blur-md transition-transform duration-300 group-hover:scale-105 group-hover:border-yellow-400/55">
                          <PlatformEmblem
                            id={platform.id}
                            accentClass={platform.accentTextClass}
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-white">
                              {platform.name}
                            </h3>
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${platform.accentDotClass}`}
                            />
                          </div>
                          <p className="font-mono text-[10.5px] text-gray-400">
                            {platform.engagementType}
                          </p>
                        </div>
                      </div>

                      {platform.isVerifiedUrl ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-yellow-300">
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] font-medium text-gray-300">
                          <Edit3 className="h-2.5 w-2.5 text-yellow-400" />
                          Direct / Editable
                        </span>
                      )}
                    </div>

                    <p className={`mt-4 font-mono text-[11px] font-semibold ${platform.accentTextClass}`}>
                      {platform.roleFocus}
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-gray-300 sm:text-sm">
                      {platform.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {platform.highlights.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10.5px] text-gray-300"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    {hasLiveUrl ? (
                      <a
                        href={platform.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-between rounded-xl border border-yellow-400/30 bg-yellow-400/10 px-3.5 py-2.5 text-xs font-bold text-yellow-300 transition-all hover:border-yellow-400 hover:bg-yellow-400 hover:text-gray-950"
                      >
                        <span>{platform.ctaLabel}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => triggerPrefilledContact(platform.prefilledSubject)}
                        className="inline-flex w-full items-center justify-between rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white transition-all hover:border-yellow-400/50 hover:bg-yellow-400/12 hover:text-yellow-300"
                      >
                        <span>{platform.ctaLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-yellow-400" />
                      </button>
                    )}

                    {platform.needsReviewNote && (
                      <p className="mt-2 font-mono text-[10px] text-gray-500">
                        {platform.needsReviewNote}
                      </p>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
