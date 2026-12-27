import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';
import { SocialLinksBar } from '@/components/ui/SocialLinksBar';

const PROJECT_TYPES = [
  'Full-Stack Web App',
  'Mobile App (iOS / Android)',
  'Cloud & DevOps Architecture',
  'UI/UX Design & Prototype',
  'AI & Automation Solution',
  'General / Hiring Inquiry',
] as const;

interface FormState {
  name: string;
  email: string;
  subject: string;
  projectType: string;
  message: string;
  website: string; // Honeypot
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  subject: '',
  projectType: PROJECT_TYPES[0],
  message: '',
  website: '',
};

export function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.social.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  useEffect(() => {
    const win = window as Window & {
      __pendingContactPrefill?: { subject?: string; projectType?: string };
    };
    const applyPrefill = (detail?: { subject?: string; projectType?: string }) => {
      if (!detail) return;
      setForm((prev) => ({
        ...prev,
        subject: detail.subject ?? prev.subject,
        projectType: detail.projectType ?? prev.projectType,
      }));
    };

    if (win.__pendingContactPrefill) {
      applyPrefill(win.__pendingContactPrefill);
      delete win.__pendingContactPrefill;
    }

    const onPrefill = (event: Event) => {
      applyPrefill((event as CustomEvent<{ subject?: string; projectType?: string }>).detail);
      delete win.__pendingContactPrefill;
    };
    window.addEventListener('portfolio:prefill-contact', onPrefill);
    return () => window.removeEventListener('portfolio:prefill-contact', onPrefill);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setStatus(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setStatus({
          type: 'error',
          message:
            data.error ||
            'Please verify your inputs and try submitting again.',
        });
      } else {
        setStatus({
          type: 'success',
          message: data.message,
        });
        setForm(INITIAL_FORM);
      }
    } catch {
      setStatus({
        type: 'error',
        message:
          'Unable to submit the form right now. Please message me on WhatsApp or email meerahmadkhanameer@gmail.com directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="section-energy-seam relative bg-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-studio">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Info Column */}
          <div className="min-w-0 lg:col-span-5">
            <Reveal>
              <span className="section-eyebrow">
                10 · Contact &amp; Inquiries
              </span>
              <h2 className="mt-3 font-display text-[1.6rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-[2rem] lg:text-[2.35rem]">
                Have a product in mind?{' '}
                <span className="text-gradient-brand">Let&apos;s build it.</span>
              </h2>
              <p className="mt-4 text-[14px] leading-relaxed text-gray-300 sm:text-[14.5px]">
                Whether you&apos;re launching a new product with Nexvora Solutions
                or Nextcollab, modernizing an existing architecture, or discussing
                a B2B partnership, reach out directly below.
              </p>

              <div className="mt-7 space-y-3">
                {/* Clickable Email Card with One-Click Copy Button */}
                <div className="card-premium flex items-center justify-between gap-2.5 rounded-2xl p-4">
                  <a
                    href={`mailto:${PROFILE.social.email}`}
                    className="group flex min-w-0 flex-1 items-center gap-3.5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-yellow-400/20 bg-yellow-400/10 text-yellow-400 transition-transform duration-200 group-hover:scale-105">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10.5px] text-gray-400 uppercase">
                        Direct Email
                      </p>
                      <p className="truncate font-display text-[13.5px] font-bold text-white transition-colors group-hover:text-yellow-200">
                        {PROFILE.social.email}
                      </p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={emailCopied ? 'Email copied to clipboard' : 'Copy email address'}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[10.5px] font-semibold transition-all duration-200 ${
                      emailCopied
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/12 bg-white/[0.04] text-gray-200 hover:border-yellow-400/55 hover:text-yellow-300'
                    }`}
                  >
                    {emailCopied ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Clickable Phone Card */}
                <a
                  href={`tel:${PROFILE.social.phone}`}
                  className="card-premium flex items-center justify-between gap-4 rounded-2xl p-4"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#09090b] text-yellow-400">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-gray-400 uppercase">
                        Mobile Phone
                      </p>
                      <p className="truncate font-display text-sm font-bold text-white">
                        {PROFILE.social.phone}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-gray-400" />
                </a>

                {/* Prominent WhatsApp Contact Button */}
                <a
                  href={PROFILE.social.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-premium group flex items-center justify-between gap-4 rounded-2xl border-yellow-400/25 p-4"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-400 text-gray-950 transition-transform duration-300 group-hover:scale-105">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-yellow-400 uppercase">
                        WhatsApp Direct Chat
                      </p>
                      <p className="truncate font-display text-sm font-bold text-white">
                        Message {PROFILE.social.whatsapp} on WhatsApp
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-yellow-400" />
                </a>

                {/* Location */}
                <div className="card-premium flex items-center gap-4 rounded-2xl p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#09090b] text-yellow-400">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-gray-400 uppercase">
                      Base Location
                    </p>
                    <p className="font-display text-sm font-bold text-white">
                      {PROFILE.location} · Remote Worldwide
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <SocialLinksBar />
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Form Card */}
          <div className="min-w-0 lg:col-span-7">
            <Reveal delay={0.08}>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="card-premium rounded-2xl p-5 sm:rounded-3xl sm:p-8"
              >
                {/* Honeypot Spam Trap */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Company Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-xs font-semibold text-gray-200"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-[#09090b]/90 px-4 py-3 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-yellow-400 focus:bg-[#09090b] focus:outline-none"
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs text-yellow-300">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-xs font-semibold text-gray-200"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-[#09090b]/90 px-4 py-3 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-yellow-400 focus:bg-[#09090b] focus:outline-none"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-yellow-300">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-1.5 block text-xs font-semibold text-gray-200"
                    >
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      placeholder="New SaaS / Mobile MVP Build"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-[#09090b]/90 px-4 py-3 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-yellow-400 focus:bg-[#09090b] focus:outline-none"
                    />
                    {fieldErrors.subject && (
                      <p className="mt-1 text-xs text-yellow-300">
                        {fieldErrors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-type"
                      className="mb-1.5 block text-xs font-semibold text-gray-200"
                    >
                      Project Type *
                    </label>
                    <select
                      id="contact-type"
                      value={form.projectType}
                      onChange={(e) =>
                        setForm({ ...form, projectType: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#09090b]/90 px-4 py-3 text-sm text-white transition-colors focus:border-yellow-400 focus:bg-[#09090b] focus:outline-none"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type} className="bg-[#101114] text-white">
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Project Details or Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    placeholder="Tell me about your product goals, target platforms, or engineering needs..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#09090b]/90 px-4 py-3 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-yellow-400 focus:bg-[#09090b] focus:outline-none"
                  />
                  {fieldErrors.message && (
                    <p className="mt-1 text-xs text-yellow-300">{fieldErrors.message}</p>
                  )}
                </div>

                {status && (
                  <div
                    role="status"
                    className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 text-sm ${
                      status.type === 'success'
                        ? 'border-yellow-400/30 bg-yellow-400/10 text-yellow-100'
                        : 'border-white/20 bg-white/5 text-gray-100'
                    }`}
                  >
                    {status.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-300" />
                    )}
                    <p>{status.message}</p>
                  </div>
                )}

                <div className="mt-6 flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                  <p className="font-mono text-[11px] text-gray-400">
                    Validated via Node.js + Zod · Rate-limited &amp; spam-protected
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary-pill w-full justify-center text-sm disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:justify-start"
                  >
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-950 text-white">
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
