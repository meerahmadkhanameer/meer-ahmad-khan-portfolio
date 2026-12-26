export interface SocialLinks {
  linkedin: string;
  credly: string;
  github: string;
  nexvora: string;
  website: string;
  email: string;
  phone: string;
  whatsapp: string;
  whatsappUrl: string;
  /** Optional authentic social links — only rendered once populated with verified URLs. */
  facebook?: string;
  tiktok?: string;
  youtube?: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  duration: string;
  status: string;
}

export interface LanguageItem {
  name: string;
  proficiency: string;
}

export interface CvCertificateItem {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string;
  domain: string;
}

export interface ProfileIdentity {
  fullName: string;
  legalName: string;
  handle: string;
  initials: string;
  headline: string;
  company: string;
  companyUrl: string;
  secondaryCompany: string;
  roleTitle: string;
  roleBadge: string;
  location: string;
  portraitUrl: string;
  avatarUrl: string;
  nexvoraLogoUrl: string;
  credlyAvatarUrl: string;
  resumePdfUrl: string;
  availabilityLabel: string;
  shortIntro: string;
  aboutStory: string[];
  philosophy: string;
  problemSolvingApproach: string;
  careerGoal: string;
  specialties: string[];
  verifiedMetrics: {
    value: string;
    label: string;
    source: string;
  }[];
  education: EducationItem[];
  languages: LanguageItem[];
  social: SocialLinks;
  verificationNotes: {
    linkedInNote: string;
    credlyNote: string;
  };
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
  tags: string[];
  iconName:
    | 'Layers'
    | 'Smartphone'
    | 'Server'
    | 'CloudCog'
    | 'Figma'
    | 'Sparkles';
}

export type SkillCategory =
  | 'All'
  | 'Frontend'
  | 'Backend'
  | 'Mobile'
  | 'Programming Languages'
  | 'Databases'
  | 'Cloud & DevOps'
  | 'UI/UX & Product'
  | 'AI & Engineering'
  | 'Leadership & PM'
  | 'Sales & Growth';

export interface SkillItem {
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  evidenceCount?: number;
  evidenceLabel: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  companyUrl?: string;
  position: string;
  duration: string;
  location: string;
  statusTag: 'Verified via Credly' | 'Verified via CV & Web' | 'Verified via CV' | 'Editable Template';
  summary: string;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  logoUrl?: string;
  needsReview?: boolean;
}

export type ProjectCategory =
  | 'All'
  | 'Full-Stack Web'
  | 'Mobile Apps'
  | 'Cloud & DevOps'
  | 'AI & UI/UX';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  isEditableSample: boolean;
  sampleNotice: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  technologies: string[];
  keyFeatures: string[];
  architectureHighlights: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export type BadgeCategory =
  | 'All'
  | 'Professional Certificates'
  | 'Full-Stack & Web'
  | 'Cloud & DevOps'
  | 'Mobile & UI/UX'
  | 'AI, Python & Data';

export interface CredlyBadge {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string;
  expirationDate?: string;
  badgeUrl: string;
  imageUrl: string;
  thumbnailUrl?: string;
  category: Exclude<BadgeCategory, 'All'>;
  featured?: boolean;
}

export interface ProcessStage {
  step: string;
  title: string;
  description: string;
  deliverable: string;
  outputs: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type FreelancePlatformId =
  | 'fiverr'
  | 'upwork'
  | 'freelancer'
  | 'linkedin'
  | 'slack'
  | 'discord';

export interface FreelancePlatform {
  id: FreelancePlatformId;
  name: string;
  engagementType: string;
  roleFocus: string;
  description: string;
  highlights: string[];
  accentTextClass: string;
  accentDotClass: string;
  ctaLabel: string;
  /** Verified direct profile URL if confirmed publicly; leave empty to route smoothly via invite/contact until customized. */
  profileUrl?: string;
  isVerifiedUrl?: boolean;
  needsReviewNote?: string;
  prefilledSubject: string;
}

export interface FreelanceEngagementModel {
  id: string;
  label: string;
  cadence: string;
  summary: string;
  deliverables: string[];
}
