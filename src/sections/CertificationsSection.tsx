import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Calendar, ChevronDown, ExternalLink, FileCheck2, ShieldCheck, X } from 'lucide-react';
import { CREDLY_BADGES, CV_CERTIFICATES, PROFILE } from '@/data/profile';
import { BadgeCategory, CredlyBadge } from '@/types/portfolio';
import { Reveal } from '@/components/ui/Reveal';

const BADGE_CATEGORIES: BadgeCategory[] = [
  'All',
  'Professional Certificates',
  'Full-Stack & Web',
  'Cloud & DevOps',
  'Mobile & UI/UX',
  'AI, Python & Data',
];

const INITIAL_CV_CERT_COUNT = 8;

export function CertificationsSection() {
  const [category, setCategory] = useState<BadgeCategory>('All');
  const [showAll, setShowAll] = useState(false);
  const [showAllCvCerts, setShowAllCvCerts] = useState(false);
  const [activeBadge, setActiveBadge] = useState<CredlyBadge | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  useEffect(() => {
    if (!activeBadge) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveBadge(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeBadge]);

  const filtered = useMemo(() => {
    if (category === 'All') return CREDLY_BADGES;
    return CREDLY_BADGES.filter((b) => b.category === category);
  }, [category]);

  const visibleBadges = useMemo(() => {
    if (showAll || category !== 'All') return filtered;
    return filtered.slice(0, 12);
  }, [filtered, showAll, category]);

  const visibleCvCertificates = showAllCvCerts
    ? CV_CERTIFICATES
    : CV_CERTIFICATES.slice(0, INITIAL_CV_CERT_COUNT);
  const remainingCvCerts = CV_CERTIFICATES.length - INITIAL_CV_CERT_COUNT;

  return (
    <section
      id="certifications"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div className="max-w-2xl">
              <span className="section-eyebrow">
                06 · Verified Certifications &amp; Credly Badges
              </span>
              <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] lg:text-[2.25rem]">
                <span className="text-gradient-brand">34 verified credentials</span>{' '}
                from IBM, Google &amp; Coursera.
              </h2>
              <p className="mt-3 text-[14px] text-gray-300 sm:text-[14.5px]">
                Every certificate and digital badge below is verified on Credly
                with its official issuer, issue date, and live verification link.
              </p>
            </div>

            <a
              href={PROFILE.social.credly}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-pill self-start text-xs sm:text-sm"
            >
              <Award className="h-4 w-4 text-yellow-400" />
              <span>View Full Credly Profile</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </Reveal>

        {/* Category Filter Tabs — Horizontal Scroll Rail on Mobile */}
        <div
          role="tablist"
          aria-label="Filter certifications by domain"
          className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 sm:mt-9 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
        >
          {BADGE_CATEGORIES.map((cat) => {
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
                    layoutId="badge-filter-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-yellow-400 shadow-soft"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Badge Grid */}
        <div className="mt-7 grid gap-4 min-[480px]:grid-cols-2 sm:mt-8 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {visibleBadges.map((badge, idx) => (
            <Reveal
              key={badge.id}
              delay={Math.min(idx * 0.02, 0.16)}
              className="h-full"
            >
              <article className="card-premium group flex h-full flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/95 p-1.5">
                      {failedImages[badge.id] ? (
                        <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10 bg-[#050508]/75 text-yellow-400">
                          <Award className="h-6 w-6" />
                        </div>
                      ) : (
                        <img
                          src={badge.thumbnailUrl || badge.imageUrl}
                          alt={badge.title}
                          width={64}
                          height={64}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(badge.id)}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                    {badge.featured && (
                      <span className="rounded-full border border-yellow-400/25 bg-yellow-400/10 px-2.5 py-1 font-mono text-[10px] font-bold text-yellow-300">
                        FLAGSHIP
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-sm font-bold leading-snug text-white">
                    {badge.title}
                  </h3>
                  <p className="mt-1.5 text-xs font-medium text-gray-400">
                    Issuer: <span className="text-gray-200">{badge.issuer}</span>
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-gray-400">
                    <Calendar className="h-3 w-3 text-yellow-400" />
                    Issued {badge.issuedDate}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveBadge(badge)}
                    className="text-xs font-bold text-white transition-colors hover:text-yellow-300"
                  >
                    Inspect Badge
                  </button>
                  <a
                    href={badge.badgeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-yellow-400 hover:underline"
                  >
                    Verify
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* See More / See Less Credly Badges */}
        {category === 'All' && filtered.length > 12 && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              aria-expanded={showAll}
              className="btn-see-more"
            >
              <span>
                {showAll
                  ? 'See Less Badges'
                  : `See More Badges (+${filtered.length - 12})`}
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400 text-[#0a0a0a]">
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${
                    showAll ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        )}

        {/* Additional Authentic CV Credentials (2024–2026) */}
        <div className="mt-14 border-t border-white/[0.08] pt-12">
          <Reveal>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-yellow-400 uppercase">
                  Additional CV Credentials · 2024 – 2026
                </span>
                <h3 className="mt-1.5 font-display text-xl font-bold text-white sm:text-2xl">
                  12 Professional Certificates from Atlassian, Microsoft, GitHub &amp; More
                </h3>
              </div>
              <a
                href={PROFILE.resumePdfUrl}
                download="Meer-Ahmad-Khan-CV.pdf"
                className="btn-outline-pill self-start text-xs"
              >
                <FileCheck2 className="h-3.5 w-3.5 text-yellow-400" />
                <span>Verify on Full CV PDF</span>
              </a>
            </div>
          </Reveal>

          <div className="mt-6 grid gap-3.5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleCvCertificates.map((cert, idx) => (
              <Reveal key={cert.id} delay={Math.min(idx * 0.02, 0.14)}>
                <article className="card-premium flex h-full flex-col justify-between rounded-2xl p-4 sm:p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] font-medium text-gray-300">
                        {cert.domain}
                      </span>
                      <span className="font-mono text-[10px] text-yellow-300">
                        {cert.issuedDate}
                      </span>
                    </div>
                    <h4 className="mt-3 font-display text-sm font-bold leading-snug text-white">
                      {cert.title}
                    </h4>
                  </div>
                  <p className="mt-3 border-t border-white/[0.08] pt-2.5 text-xs text-gray-400">
                    Issuer: <span className="font-medium text-gray-200">{cert.issuer}</span>
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          {remainingCvCerts > 0 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllCvCerts((prev) => !prev)}
                aria-expanded={showAllCvCerts}
                className="btn-see-more"
              >
                <span>
                  {showAllCvCerts
                    ? 'See Less Certificates'
                    : `See More Certificates (+${remainingCvCerts})`}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400 text-[#0a0a0a]">
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${
                      showAllCvCerts ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Badge Modal Portaled to Body */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeBadge && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveBadge(null)}
                className="fixed inset-0 z-[80] flex items-center justify-center bg-[#040507]/90 p-4"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="badge-modal-title"
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 16 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-lg rounded-3xl border border-white/12 bg-[#0c0d10] p-6 text-white shadow-elevated sm:p-8"
                >
                  <button
                    type="button"
                    onClick={() => setActiveBadge(null)}
                    aria-label="Close badge details"
                    className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121318] text-gray-300 hover:bg-white hover:text-gray-950"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-36 w-36 items-center justify-center rounded-3xl border border-white/15 bg-white/95 p-3 shadow-soft">
                      {failedImages[activeBadge.id] ? (
                        <div className="flex h-full w-full items-center justify-center rounded-2xl bg-gray-900 text-yellow-400">
                          <Award className="h-14 w-14" />
                        </div>
                      ) : (
                        <img
                          src={activeBadge.imageUrl}
                          alt={activeBadge.title}
                          width={144}
                          height={144}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(activeBadge.id)}
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>

                    <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-yellow-400/25 bg-yellow-400/10 px-3 py-1 font-mono text-xs font-semibold text-yellow-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Credly Credential
                    </span>

                    <h3
                      id="badge-modal-title"
                      className="mt-3 font-display text-xl font-extrabold text-white sm:text-2xl"
                    >
                      {activeBadge.title}
                    </h3>

                    <div className="mt-4 w-full space-y-2 rounded-2xl border border-white/10 bg-[#121318] p-4 text-left text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-400">Issuing Organization</span>
                        <span className="font-semibold text-white">
                          {activeBadge.issuer}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-400">Issue Date</span>
                        <span className="font-mono text-gray-200">
                          {activeBadge.issuedDate}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-400">Expiration</span>
                        <span className="font-mono text-gray-300">
                          {activeBadge.expirationDate || 'Does not expire'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-400">Category</span>
                        <span className="font-semibold text-yellow-400">
                          {activeBadge.category}
                        </span>
                      </div>
                    </div>

                    <a
                      href={activeBadge.badgeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary-pill mt-6 w-full justify-center text-sm"
                    >
                      <span>Verify Authenticity on Credly</span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-white">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </span>
                    </a>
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
