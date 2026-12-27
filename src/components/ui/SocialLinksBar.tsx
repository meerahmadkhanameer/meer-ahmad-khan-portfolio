import { Award, ExternalLink, Github, Globe, Linkedin, MessageCircle } from 'lucide-react';
import { PROFILE } from '@/data/profile';

interface SocialLinkEntry {
  key: string;
  label: string;
  href: string;
  icon: 'linkedin' | 'credly' | 'github' | 'whatsapp' | 'nexvora' | 'facebook' | 'tiktok' | 'youtube';
}

function PlatformIcon({ name }: { name: SocialLinkEntry['icon'] }) {
  switch (name) {
    case 'linkedin':
      return <Linkedin className="h-4 w-4" aria-hidden="true" />;
    case 'credly':
      return <Award className="h-4 w-4" aria-hidden="true" />;
    case 'github':
      return <Github className="h-4 w-4" aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className="h-4 w-4" aria-hidden="true" />;
    case 'nexvora':
      return <Globe className="h-4 w-4" aria-hidden="true" />;
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.5-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3H10v8h3.5z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M19.6 8.2a5.2 5.2 0 0 1-3.3-1.2v6.6a5.4 5.4 0 1 1-4.7-5.3v2.8a2.7 2.7 0 1 0 1.9 2.5V3h2.8a5.2 5.2 0 0 0 3.3 2.5v2.7z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 9 2 12 2 12s0 3 .4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9C22 15 22 12 22 12s0-3-.4-4.8zM10 15.2V8.8L15.4 12 10 15.2z" />
        </svg>
      );
  }
}

interface SocialLinksBarProps {
  compact?: boolean;
  className?: string;
}

/**
 * Renders only verified, populated social & platform links.
 * Add Facebook, TikTok, or YouTube URLs in src/data/profile.ts and they appear automatically.
 */
export function SocialLinksBar({ compact = false, className = '' }: SocialLinksBarProps) {
  const candidates: SocialLinkEntry[] = [
    { key: 'linkedin', label: 'LinkedIn', href: PROFILE.social.linkedin, icon: 'linkedin' },
    { key: 'credly', label: 'Credly (34)', href: PROFILE.social.credly, icon: 'credly' },
    { key: 'github', label: 'GitHub', href: PROFILE.social.github, icon: 'github' },
    { key: 'whatsapp', label: 'WhatsApp', href: PROFILE.social.whatsappUrl, icon: 'whatsapp' },
    { key: 'nexvora', label: 'Nexvora', href: PROFILE.social.nexvora, icon: 'nexvora' },
    ...(PROFILE.social.facebook
      ? [{ key: 'facebook', label: 'Facebook', href: PROFILE.social.facebook, icon: 'facebook' as const }]
      : []),
    ...(PROFILE.social.tiktok
      ? [{ key: 'tiktok', label: 'TikTok', href: PROFILE.social.tiktok, icon: 'tiktok' as const }]
      : []),
    ...(PROFILE.social.youtube
      ? [{ key: 'youtube', label: 'YouTube', href: PROFILE.social.youtube, icon: 'youtube' as const }]
      : []),
  ];

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {candidates.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.label} (opens in a new tab)`}
          className={`group inline-flex items-center gap-1.5 rounded-full border border-white/[0.11] bg-[#0a0a0e]/95 font-medium text-gray-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-yellow-400/60 hover:bg-[#14141b] hover:text-yellow-300 active:translate-y-0 active:scale-[0.96] ${
            compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
          }`}
        >
          <span className="text-yellow-400 transition-transform duration-200 group-hover:scale-110">
            <PlatformIcon name={item.icon} />
          </span>
          <span>{item.label}</span>
          {!compact && (
            <ExternalLink className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
          )}
        </a>
      ))}
    </div>
  );
}
