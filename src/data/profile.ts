import {
  CredlyBadge,
  ExperienceItem,
  FaqItem,
  FreelanceEngagementModel,
  FreelancePlatform,
  ProcessStage,
  ProfileIdentity,
  ProjectItem,
  ServiceItem,
  SkillItem,
} from '@/types/portfolio';

/**
 * ============================================================================
 * CENTRALIZED PORTFOLIO CONTENT FILE (`src/data/profile.ts`)
 * ----------------------------------------------------------------------------
 * Edit any field in this single file to update the entire portfolio website,
 * contact links, resume download, and interactive modals.
 *
 * Identity Rules:
 * - Primary Professional Name: "Meer Ahmad Khan" (used throughout the site)
 * - Legal Name: "Muhammad Ahmad Khan" (referenced strictly inside About)
 * - Credentials & Role: Verified via Credly (credly.com/users/meerahmadkhan)
 * ============================================================================
 */

const WHATSAPP_PREFILLED_MESSAGE =
  'Hello Meer Ahmad Khan, I visited your portfolio and would like to discuss a project.';

export const PROFILE: ProfileIdentity = {
  fullName: 'Meer Ahmad Khan',
  legalName: 'Muhammad Ahmad Khan',
  handle: 'meerahmadkhan',
  initials: 'MK',
  headline: 'Full-Stack, Mobile & Cloud Software Developer',
  company: 'Nextcollab',
  roleTitle: 'Co-Owner, Nextcollab',
  location: 'Lahore, Pakistan',
  portraitUrl: '/images/profile-portrait.webp',
  credlyAvatarUrl:
    'https://images.credly.com/images/7826cd82-8066-4246-abd6-75539bee0f25/profile_img.jpg',
  availabilityLabel: 'Available for Product Builds & Full-Stack Consulting',
  shortIntro:
    'Software developer and Co-Owner at Nextcollab specializing in full-stack web engineering, iOS & Android mobile applications, and cloud-native DevOps architectures that take products from idea to launch.',
  aboutStory: [
    'My legal name is Muhammad Ahmad Khan, but I professionally go by Meer Ahmad Khan.',
    'I am a software developer specializing in mobile and full-stack engineering, and Co-Owner of Nextcollab—a technology company delivering custom software development, cross-platform mobile apps, and scalable full-stack web platforms.',
    'Beyond client engineering, my focus is turning raw product concepts into launched, reliable digital products—pairing clean user interfaces with resilient backend APIs, automated CI/CD delivery, and containerized cloud infrastructure.',
  ],
  philosophy:
    'Great software balances clarity on the surface with discipline underneath: intuitive UX backed by modular APIs, automated testing, and observable deployments.',
  problemSolvingApproach:
    'Every build starts with Enterprise Design Thinking—mapping user flows and system boundaries before writing code, validating early with Test-Driven Development, and shipping through reproducible containers and CI/CD pipelines.',
  careerGoal:
    'Partnering with founders, startups, and product teams to architect and launch high-craft web, mobile, and AI-enabled applications built for long-term scale.',
  specialties: [
    'Full-Stack Web Engineering',
    'iOS & Android Mobile Apps',
    'Cloud-Native DevOps & K8s',
    'UI/UX Systems & Prototyping',
    'Generative AI Integration',
  ],
  verifiedMetrics: [
    {
      value: '34',
      label: 'Verified Credly Credentials',
      source: 'Credly Public Profile',
    },
    {
      value: '5',
      label: 'IBM & Google Pro Certificates',
      source: 'Credly Verified',
    },
    {
      value: 'Full-Stack',
      label: 'Web, Mobile & Cloud Scope',
      source: 'Nextcollab & Credly Bio',
    },
  ],
  social: {
    linkedin: 'https://www.linkedin.com/in/meerahmadkhan/',
    credly: 'https://www.credly.com/users/meerahmadkhan',
    github: 'https://github.com/meerahmadkhan',
    website: 'https://www.credly.com/users/meerahmadkhan',
    email: 'meerahmadkhanmeer@gmail.com',
    phone: '+923058222405',
    whatsapp: '+923058222405',
    whatsappUrl: `https://wa.me/923058222405?text=${encodeURIComponent(
      WHATSAPP_PREFILLED_MESSAGE
    )}`,
  },
  verificationNotes: {
    linkedInNote:
      'LinkedIn profile (linkedin.com/in/meerahmadkhan) requires authentication to read detailed work history. Customize additional past roles in src/data/profile.ts.',
    credlyNote:
      'Co-Owner role at Nextcollab, bio, skills wallet, and all 34 certifications are verified directly from credly.com/users/meerahmadkhan.',
  },
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'fullstack-web',
    index: '01',
    title: 'Full-Stack Web Development',
    summary:
      'End-to-end web platforms engineered with modern React frontends, Node.js/Express or Django backends, and relational SQL databases designed for speed and maintainability.',
    deliverables: [
      'Component-driven React & TypeScript UIs',
      'RESTful API & database schema architecture',
      'Authentication, validation & SEO-ready delivery',
    ],
    tags: ['React', 'Node.js', 'Django', 'SQL'],
    iconName: 'Layers',
  },
  {
    id: 'mobile-apps',
    index: '02',
    title: 'iOS & Android Mobile Apps',
    summary:
      'Cross-platform and native-ready mobile experiences built with React Native, Flutter, and Apple Xcode workflows—taking concepts from interactive prototypes to app-store launch.',
    deliverables: [
      'Unified React Native & Flutter codebases',
      'Native iOS/Android hardware & API integration',
      'Responsive mobile UX & offline-resilient flows',
    ],
    tags: ['React Native', 'Flutter', 'iOS / Xcode', 'Android'],
    iconName: 'Smartphone',
  },
  {
    id: 'backend-apis',
    index: '03',
    title: 'Backend, Microservices & APIs',
    summary:
      'Modular backend services built with Node.js, Express, Python, and Django—structured around clean REST contracts, microservices, serverless functions, and TDD reliability.',
    deliverables: [
      'RESTful APIs & microservices decomposition',
      'Serverless endpoints & automated test suites (TDD)',
      'Structured error handling & secure env configs',
    ],
    tags: ['Express.js', 'Python', 'Microservices', 'REST APIs'],
    iconName: 'Server',
  },
  {
    id: 'cloud-devops',
    index: '04',
    title: 'Cloud Architecture & DevOps',
    summary:
      'Production deployment pipelines powered by Docker containers, Kubernetes orchestration, Linux scripting, CI/CD automation, security hardening, and observability.',
    deliverables: [
      'Dockerized services & Kubernetes clusters',
      'Automated CI/CD build, test & release workflows',
      'Monitoring, logging & DevSecOps guardrails',
    ],
    tags: ['Docker', 'Kubernetes', 'CI/CD', 'IBM Cloud'],
    iconName: 'CloudCog',
  },
  {
    id: 'ui-ux-design',
    index: '05',
    title: 'UI/UX Design & Prototyping',
    summary:
      'Research-backed product interfaces grounded in Google UX Design principles and IBM Enterprise Design Thinking—moving from wireframes and Figma systems to pixel-accurate code.',
    deliverables: [
      'User flows, wireframes & Figma prototypes',
      'Design tokens & accessible component systems',
      'Interactive motion & micro-interaction polish',
    ],
    tags: ['Figma', 'Google UX', 'Design Thinking', 'Prototyping'],
    iconName: 'Figma',
  },
  {
    id: 'ai-product-launch',
    index: '06',
    title: 'Product Launch & AI Solutions',
    summary:
      'Turning founder ideas into launched products at Nextcollab—integrating Generative AI workflows, supervised ML classification/regression, and pragmatic product strategy.',
    deliverables: [
      '0-to-1 MVP scoping & rapid product launch',
      'Generative AI & Python ML service integration',
      'Agile sprint execution & post-launch iteration',
    ],
    tags: ['Generative AI', 'Python ML', 'Agile', 'Product Launch'],
    iconName: 'Sparkles',
  },
];

export const SKILLS: SkillItem[] = [
  { name: 'JavaScript (ES6+)', category: 'Programming Languages', evidenceCount: 6, evidenceLabel: '6 Credly credentials' },
  { name: 'Python', category: 'Programming Languages', evidenceCount: 6, evidenceLabel: '6 Credly credentials' },
  { name: 'TypeScript', category: 'Programming Languages', evidenceLabel: 'Full-Stack Web Practice' },
  { name: 'HTML5 & Semantic Markup', category: 'Programming Languages', evidenceCount: 4, evidenceLabel: '4 Credly credentials' },
  { name: 'CSS3 & Modern Layout', category: 'Programming Languages', evidenceCount: 4, evidenceLabel: '4 Credly credentials' },
  { name: 'SQL', category: 'Programming Languages', evidenceLabel: 'Django & SQL Certified' },
  { name: 'Shell Scripting (Bash)', category: 'Programming Languages', evidenceLabel: 'Linux & Shell V2' },

  { name: 'React.js', category: 'Frontend', evidenceLabel: 'React V2 Certified' },
  { name: 'Tailwind CSS', category: 'Frontend', evidenceLabel: 'Modern UI Engineering' },
  { name: 'Framer Motion & GSAP', category: 'Frontend', evidenceLabel: 'Interactive Web UI' },
  { name: 'Responsive Web Design', category: 'Frontend', evidenceLabel: 'Full-Stack & UX Certified' },

  { name: 'Node.js', category: 'Backend', evidenceCount: 4, evidenceLabel: '4 Credly credentials' },
  { name: 'Express.js', category: 'Backend', evidenceLabel: 'Node & Express Essentials' },
  { name: 'Django', category: 'Backend', evidenceCount: 3, evidenceLabel: '3 Credly credentials' },
  { name: 'RESTful APIs', category: 'Backend', evidenceCount: 3, evidenceLabel: '3 Credly credentials' },
  { name: 'Microservices & Serverless', category: 'Backend', evidenceLabel: 'IBM Cloud Microservices' },

  { name: 'React Native', category: 'Mobile', evidenceLabel: 'IBM Mobile App Pro Cert' },
  { name: 'Flutter', category: 'Mobile', evidenceLabel: 'IBM Mobile App Pro Cert' },
  { name: 'iOS & Xcode', category: 'Mobile', evidenceLabel: 'IBM iOS & Android Cert' },
  { name: 'Android App Development', category: 'Mobile', evidenceLabel: 'IBM iOS & Android Cert' },

  { name: 'Relational Databases (SQL)', category: 'Databases', evidenceLabel: 'SQL, Databases & Django' },
  { name: 'Data Modeling & ORM', category: 'Databases', evidenceLabel: 'Full-Stack Capstone V2' },

  { name: 'Cloud Computing (IBM Cloud)', category: 'Cloud & DevOps', evidenceCount: 5, evidenceLabel: '5 Credly credentials' },
  { name: 'Docker & Containers', category: 'Cloud & DevOps', evidenceCount: 4, evidenceLabel: '4 Credly credentials' },
  { name: 'Kubernetes', category: 'Cloud & DevOps', evidenceCount: 3, evidenceLabel: '3 Credly credentials' },
  { name: 'CI/CD Pipelines', category: 'Cloud & DevOps', evidenceLabel: 'IBM DevOps Certified' },
  { name: 'Linux Administration', category: 'Cloud & DevOps', evidenceLabel: 'Linux Commands V2' },
  { name: 'Monitoring & Observability', category: 'Cloud & DevOps', evidenceLabel: 'DevOps Observability' },
  { name: 'DevSecOps Security', category: 'Cloud & DevOps', evidenceLabel: 'Security for DevOps' },
  { name: 'Git & GitHub', category: 'Cloud & DevOps', evidenceLabel: 'Git & GitHub Essentials' },

  { name: 'Figma & Prototyping', category: 'UI/UX & Product', evidenceLabel: 'Google UX Design Pro Cert' },
  { name: 'UI/UX Design Systems', category: 'UI/UX & Product', evidenceLabel: 'IBM UI/UX Certified' },
  { name: 'Enterprise Design Thinking', category: 'UI/UX & Product', evidenceLabel: 'IBM Practitioner' },

  { name: 'Generative AI for Developers', category: 'AI & Engineering', evidenceLabel: 'IBM GenAI Certified' },
  { name: 'Supervised Machine Learning', category: 'AI & Engineering', evidenceLabel: 'Classification & Regression' },
  { name: 'Exploratory Data Analysis', category: 'AI & Engineering', evidenceLabel: 'ML EDA Certified' },
  { name: 'Test-Driven Development (TDD)', category: 'AI & Engineering', evidenceCount: 3, evidenceLabel: '3 Credly credentials' },
  { name: 'Agile & Scrum Delivery', category: 'AI & Engineering', evidenceLabel: 'Agile & Scrum Certified' },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'nextcollab-coowner',
    company: 'Nextcollab',
    position: 'Co-Owner & Software Developer',
    duration: 'Present (Update start date in src/data/profile.ts)',
    location: 'Lahore, Pakistan',
    statusTag: 'Verified via Credly',
    summary:
      'Leading software architecture, mobile app creation, and full-stack web delivery at Nextcollab—helping businesses and entrepreneurs turn product concepts into launched, scalable technology.',
    responsibilities: [
      'Architect and ship custom full-stack web platforms and cross-platform iOS/Android applications.',
      'Partner with founders from initial discovery and UX prototyping through production deployment.',
      'Establish engineering workflows across RESTful APIs, containerization, CI/CD pipelines, and testing.',
    ],
    technologies: ['React', 'Node.js', 'Python / Django', 'React Native', 'Flutter', 'Docker', 'Kubernetes', 'Figma'],
    achievements: [
      'Verified Co-Owner role on Credly alongside 34 IBM, Google, and Coursera software & UX credentials.',
      'Delivering end-to-end digital services and 0-to-1 product launches for business clients.',
    ],
    needsReview: false,
  },
  {
    id: 'linkedin-history-placeholder',
    company: '[Editable: Prior Experience / Academic & Client Roles]',
    position: 'Software Engineer / Product Builder (Customize in profile.ts)',
    duration: 'Add verified dates from LinkedIn',
    location: 'Lahore, Pakistan',
    statusTag: 'Editable Template',
    summary:
      'LinkedIn work history requires sign-in, so prior roles and university dates were kept editable rather than fabricated. Update this entry in src/data/profile.ts with your exact career timeline.',
    responsibilities: [
      'Completed intensive IBM Full-Stack, IBM Mobile App, IBM DevOps, and Google UX Design specializations (2024–2026).',
      'Replace these bullet points with your exact LinkedIn employment roles, education degree, and project milestones.',
    ],
    technologies: ['IBM Full Stack V5', 'IBM DevOps', 'Google UX Design', 'Google IT Support'],
    achievements: [
      'Earned 34 verified Credly badges across full-stack, mobile, cloud, AI, and UX disciplines.',
    ],
    needsReview: true,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'cloud-saas-platform',
    title: 'Multi-Tenant Full-Stack SaaS Workspace',
    category: 'Full-Stack Web',
    isEditableSample: true,
    sampleNotice: 'Editable Showcase Concept · Update in src/data/profile.ts',
    shortDescription:
      'Architectural showcase aligned with IBM Full-Stack V5: modular React frontend, Node.js/Express & Django services, SQL persistence, and role-based workflows.',
    fullDescription:
      'This showcase template demonstrates the full-stack architecture pattern used across custom web builds—combining a responsive React + TypeScript interface, RESTful backend endpoints with Zod validation, relational SQL modeling, and automated TDD verification. Replace this entry with a live client or personal repository when ready.',
    image: '/images/projects/project-fullstack-cloud.webp',
    technologies: ['React', 'TypeScript', 'Node.js', 'Express.js', 'PostgreSQL / SQL', 'Tailwind CSS'],
    keyFeatures: [
      'Modular component architecture with accessible design tokens',
      'Validated REST API contracts and clean error handling',
      'Automated test coverage following TDD principles',
    ],
    architectureHighlights: [
      'Decoupled frontend and REST API boundary',
      'Relational schema with indexed query paths',
      'Environment-isolated configuration for staging and production',
    ],
    liveUrl: '',
    githubUrl: '',
  },
  {
    id: 'cross-platform-mobile',
    title: 'Cross-Platform Commerce & Booking App',
    category: 'Mobile Apps',
    isEditableSample: true,
    sampleNotice: 'Editable Showcase Concept · Update in src/data/profile.ts',
    shortDescription:
      'Showcase aligned with IBM iOS & Android Mobile Developer certification: unified React Native / Flutter experience with Figma-prototyped flows.',
    fullDescription:
      'Designed around verified cross-platform mobile capabilities in React Native, Flutter, iOS/Xcode, and Android. Highlights seamless onboarding, real-time API synchronization, and human-centered Google UX flows. Swap in screenshots and store links for your published mobile builds in src/data/profile.ts.',
    image: '/images/projects/project-mobile-platform.webp',
    technologies: ['React Native', 'Flutter', 'iOS / Xcode', 'Android', 'REST APIs', 'Figma'],
    keyFeatures: [
      'Consistent 60fps gestures across iOS and Android viewports',
      'Offline-resilient state caching and optimistic UI updates',
      'Prototyped and validated with UX usability heuristics',
    ],
    architectureHighlights: [
      'Shared business logic with platform-native UI polish',
      'Tokenized mobile theme matching web brand systems',
      'Secure token storage and API request signing',
    ],
    liveUrl: '',
    githubUrl: '',
  },
  {
    id: 'k8s-cicd-control',
    title: 'Containerized CI/CD & Kubernetes Telemetry Hub',
    category: 'Cloud & DevOps',
    isEditableSample: true,
    sampleNotice: 'Editable Showcase Concept · Update in src/data/profile.ts',
    shortDescription:
      'Showcase aligned with IBM DevOps & Cloud Engineering: Dockerized microservices, Kubernetes orchestration, automated CI/CD gates, and observability.',
    fullDescription:
      'Reflects verified expertise in Docker containers, Kubernetes clusters, CI/CD automation, Linux scripting, DevSecOps checks, and service observability. Built as an editable template you can connect to your infrastructure case study or GitHub repository.',
    image: '/images/projects/project-devops-k8s.webp',
    technologies: ['Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Microservices', 'IBM Cloud'],
    keyFeatures: [
      'Automated build, lint, test, and container image pipelines',
      'Health probes, resource quotas, and rolling zero-downtime deploys',
      'Centralized metrics & log observability dashboarding',
    ],
    architectureHighlights: [
      'Multi-stage Docker builds minimizing runtime footprint',
      'Declarative Kubernetes manifests and serverless hooks',
      'Security scanning integrated into every pull request',
    ],
    liveUrl: '',
    githubUrl: '',
  },
  {
    id: 'genai-ux-studio',
    title: 'Generative AI Workflow & Design System',
    category: 'AI & UI/UX',
    isEditableSample: true,
    sampleNotice: 'Editable Showcase Concept · Update in src/data/profile.ts',
    shortDescription:
      'Showcase combining Generative AI Essentials, Python ML pipelines, and Google UX Design—structured prompting with crisp visual guardrails.',
    fullDescription:
      'Demonstrates the intersection of Generative AI, supervised Python ML workflows, and Enterprise Design Thinking. Features structured prompt pipelines, clean human-in-the-loop review states, and a Figma-to-React component library. Ready to customize with your own AI product details.',
    image: '/images/projects/project-ai-design.webp',
    technologies: ['Python', 'Generative AI', 'React', 'Figma', 'Framer Motion', 'Scikit-Learn'],
    keyFeatures: [
      'Structured AI orchestration with predictable JSON schemas',
      'Interactive visual feedback and streaming progress states',
      'Accessible keyboard-first component library',
    ],
    architectureHighlights: [
      'Python ML & classification service layer',
      'Streaming UX states minimizing perceived latency',
      'Strict input sanitization and rate-limited endpoints',
    ],
    liveUrl: '',
    githubUrl: '',
  },
];

export const CREDLY_BADGES: CredlyBadge[] = [
  {
    id: 'badge-1',
    title: 'Enterprise Design Thinking Practitioner',
    issuer: 'IBM SkillsBuild',
    issuedDate: 'Jun 21, 2026',
    badgeUrl: 'https://www.credly.com/badges/a82eb7b4-2e67-4793-84d8-94bc39d19321',
    imageUrl: 'https://images.credly.com/images/520b12b6-dac0-4731-a4f6-e41427201422/BadgeEmblem_EnterpriseDesignThinkingPractitioner.png',
    category: 'Mobile & UI/UX',
    featured: true,
  },
  {
    id: 'badge-5',
    title: 'IBM Full Stack Software Developer Professional Certificate (V5)',
    issuer: 'Coursera',
    issuedDate: 'Jun 12, 2025',
    badgeUrl: 'https://www.credly.com/badges/96d57461-f39a-4cfa-af79-91f69613d002',
    imageUrl: 'https://images.credly.com/images/17add978-0cea-40e8-8832-9492fc7c260b/Coursera_20Full_20Stack_20Software_20Developer_20Prof_20Cert_20V5.png',
    category: 'Professional Certificates',
    featured: true,
  },
  {
    id: 'badge-8',
    title: 'IBM iOS and Android Mobile App Developer Professional Certificate',
    issuer: 'Coursera',
    issuedDate: 'Jun 11, 2025',
    badgeUrl: 'https://www.credly.com/badges/3808d1ba-8af5-4ff8-8594-97c8ded82970',
    imageUrl: 'https://images.credly.com/images/b5fd5ac3-7dfe-44b2-8fa0-2c2de0a553b0/Coursera_20IBM_20iOS_20and_20Android_20Mobile_20App_20Dev_20Prof_20Cert.png',
    category: 'Professional Certificates',
    featured: true,
  },
  {
    id: 'badge-14',
    title: 'IBM DevOps and Software Engineering Professional Certificate',
    issuer: 'Coursera',
    issuedDate: 'Jun 9, 2025',
    badgeUrl: 'https://www.credly.com/badges/c036f263-2af2-4709-9502-3ac41d14e076',
    imageUrl: 'https://images.credly.com/images/d9fe3b97-3f2f-4b1d-a295-16c92ae855bc/image.png',
    category: 'Professional Certificates',
    featured: true,
  },
  {
    id: 'badge-34',
    title: 'Google UX Design Professional Certificate',
    issuer: 'Coursera',
    issuedDate: 'Dec 27, 2024',
    badgeUrl: 'https://www.credly.com/badges/4f80c0e7-b5d2-4081-b59b-65616d8fcf0a',
    imageUrl: 'https://images.credly.com/images/f4b9febb-69f6-46d8-8797-1e504ebfe0f8/GCC_badge_UX_1000x1000.png',
    category: 'Professional Certificates',
    featured: true,
  },
  {
    id: 'badge-33',
    title: 'Google IT Support Professional Certificate (v2)',
    issuer: 'Coursera',
    issuedDate: 'Jan 3, 2025',
    badgeUrl: 'https://www.credly.com/badges/43bf4109-4a9b-4fb3-9f22-4aa45e1ff822',
    imageUrl: 'https://images.credly.com/images/fb97a12f-c0f1-4f37-9b7d-4a830199fe84/GCC_badge_IT_Support_1000x1000.png',
    category: 'Professional Certificates',
    featured: true,
  },
  {
    id: 'badge-2',
    title: 'Developing Applications with SQL, Databases, and Django',
    issuer: 'Coursera',
    issuedDate: 'Jun 12, 2025',
    badgeUrl: 'https://www.credly.com/badges/a312b027-64b8-4147-b8c7-3ab6299b335c',
    imageUrl: 'https://images.credly.com/images/99ac9d76-89ad-42d9-abad-0b3167c4c566/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-3',
    title: 'Full Stack Application Development Capstone Project V2',
    issuer: 'Coursera',
    issuedDate: 'Jun 12, 2025',
    badgeUrl: 'https://www.credly.com/badges/ae0d0fae-5b50-4e65-bdaa-57c6b7096103',
    imageUrl: 'https://images.credly.com/images/0bb5db18-6ae-4993-9701-0c841d4d6e72/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-4',
    title: 'Full Stack Software Developer Assessment V2',
    issuer: 'Coursera',
    issuedDate: 'Jun 12, 2025',
    badgeUrl: 'https://www.credly.com/badges/9a4d4e9e-e7cc-45ab-97d2-5b07f9c3f8c2',
    imageUrl: 'https://images.credly.com/images/aaf2d039-1b58-47f4-9d8c-dc94f686ca2f/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-6',
    title: 'Node and Express Essentials',
    issuer: 'Coursera',
    issuedDate: 'Jun 12, 2025',
    badgeUrl: 'https://www.credly.com/badges/72c2876c-5ee2-4e72-99f8-5d7c89951d91',
    imageUrl: 'https://images.credly.com/images/43eabfbc-06d4-4633-9be0-0f56cfbdb607/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-7',
    title: 'Software Developer Career Guide and Interview Preparation',
    issuer: 'Coursera',
    issuedDate: 'Jun 12, 2025',
    badgeUrl: 'https://www.credly.com/badges/62ba18c3-714e-4a8e-86d2-b5b4c4a407a2',
    imageUrl: 'https://images.credly.com/images/8647d8b6-2e29-4a88-bfb8-d5ba41ab5716/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-9',
    title: 'Designing User Interfaces and Experiences (UI/UX)',
    issuer: 'Coursera',
    issuedDate: 'Jun 10, 2025',
    badgeUrl: 'https://www.credly.com/badges/e3a88479-c78a-4bf2-b41c-01390a8be2f0',
    imageUrl: 'https://images.credly.com/images/e3d5731b-dfc8-4ba9-aea5-6036e6e60454/image.png',
    category: 'Mobile & UI/UX',
  },
  {
    id: 'badge-10',
    title: 'Front-end Development with React V2',
    issuer: 'Coursera',
    issuedDate: 'Jun 10, 2025',
    badgeUrl: 'https://www.credly.com/badges/6e927392-1c21-4d77-bd9d-92224924f6cb',
    imageUrl: 'https://images.credly.com/images/e747147a-9300-4795-8b38-704a133bed88/Coursera_20Front_20end_20Development_20with_20React_20V2.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-11',
    title: 'Generative AI Essentials for Software Developers',
    issuer: 'Coursera',
    issuedDate: 'Jun 10, 2025',
    badgeUrl: 'https://www.credly.com/badges/34f7f206-a8ab-4687-bcd3-388d9451310d',
    imageUrl: 'https://images.credly.com/images/afaacd18-d4a9-48af-b54c-846615756ec7/image.png',
    category: 'AI, Python & Data',
  },
  {
    id: 'badge-12',
    title: 'Introduction to HTML, CSS, & JavaScript',
    issuer: 'Coursera',
    issuedDate: 'Jun 10, 2025',
    badgeUrl: 'https://www.credly.com/badges/457f13b2-f669-4260-953a-c97a2b5697e1',
    imageUrl: 'https://images.credly.com/images/09490195-093b-4c9f-9f31-bdc434e66a23/Coursera_20Introduction_20to_20HTML_20CSS_20and_20JavaScript.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-13',
    title: 'DevOps Capstone',
    issuer: 'Coursera',
    issuedDate: 'Jun 9, 2025',
    badgeUrl: 'https://www.credly.com/badges/edd0d8cf-b8ca-4767-b1cc-e7a5e37d25ab',
    imageUrl: 'https://images.credly.com/images/a856d3ba-1aa7-4e93-8c15-8d65cec6368d/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-15',
    title: 'Application Development using Microservices and Serverless',
    issuer: 'Coursera',
    issuedDate: 'Jun 8, 2025',
    badgeUrl: 'https://www.credly.com/badges/3264ba25-87ce-41e9-a51e-3764a94674ef',
    imageUrl: 'https://images.credly.com/images/eaaf4a45-b93e-41d1-91d3-d331c6210314/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-16',
    title: 'Continuous Integration & Continuous Delivery (CI/CD)',
    issuer: 'Coursera',
    issuedDate: 'Jun 8, 2025',
    badgeUrl: 'https://www.credly.com/badges/034a6e24-94a5-43cb-bcac-aa21766f5d58',
    imageUrl: 'https://images.credly.com/images/04d68dfe-1cdb-4083-8216-969f078f816a/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-17',
    title: 'Introduction to Test Driven Development',
    issuer: 'Coursera',
    issuedDate: 'Jun 8, 2025',
    badgeUrl: 'https://www.credly.com/badges/2b7b0b45-7e3e-4cd2-8ba6-a7c7a7c0e0fa',
    imageUrl: 'https://images.credly.com/images/63ed678c-4f4d-435d-b3af-e8d0c94627a2/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-18',
    title: 'Supervised Machine Learning: Classification',
    issuer: 'Coursera',
    issuedDate: 'Jun 8, 2025',
    badgeUrl: 'https://www.credly.com/badges/f3642ca0-5a3f-40fd-9f7b-e820ae5c03c5',
    imageUrl: 'https://images.credly.com/images/19878499-c3d3-4e67-8b97-8ec273187ccd/image.png',
    category: 'AI, Python & Data',
  },
  {
    id: 'badge-19',
    title: 'Containers & Kubernetes Essentials',
    issuer: 'Coursera',
    issuedDate: 'Jun 7, 2025',
    badgeUrl: 'https://www.credly.com/badges/65095501-cc6b-48b8-9d22-e5550658823e',
    imageUrl: 'https://images.credly.com/images/fadae326-142d-4855-a42f-f0b07e65eac1/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-20',
    title: 'Monitoring and Observability for Development and DevOps',
    issuer: 'Coursera',
    issuedDate: 'Jun 2, 2025',
    badgeUrl: 'https://www.credly.com/badges/78a02916-a32d-45d4-9fe7-c0b616030080',
    imageUrl: 'https://images.credly.com/images/d1ab3335-73d9-484a-9e81-e526cf94c068/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-21',
    title: 'Security for Professionals and DevOps Professionals',
    issuer: 'Coursera',
    issuedDate: 'Jun 2, 2025',
    badgeUrl: 'https://www.credly.com/badges/2dab2628-52c1-4c2f-9f5f-0fca1e6d0359',
    imageUrl: 'https://images.credly.com/images/0dae210d-2ce8-4f32-8b64-8ee72ec5bfd2/blob',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-22',
    title: 'Python Project for AI and Application Development',
    issuer: 'Coursera',
    issuedDate: 'May 17, 2025',
    badgeUrl: 'https://www.credly.com/badges/b862f065-eb26-4be8-b261-5ee597398bdf',
    imageUrl: 'https://images.credly.com/images/33ed2910-9750-4613-aa2a-590e845c6edb/image.png',
    category: 'AI, Python & Data',
  },
  {
    id: 'badge-23',
    title: 'Linux Commands & Shell Scripting Essentials V2',
    issuer: 'Coursera',
    issuedDate: 'Apr 19, 2025',
    badgeUrl: 'https://www.credly.com/badges/d6282a28-1add-4c6e-a89d-050c3cb5a5cf',
    imageUrl: 'https://images.credly.com/images/56774818-e5ff-4dd0-89db-a2a571b0c459/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-24',
    title: 'Python for Data Science and AI',
    issuer: 'Coursera',
    issuedDate: 'Apr 19, 2025',
    badgeUrl: 'https://www.credly.com/badges/93e2ddf3-6c7b-4b55-925b-a8e64bc1e554',
    imageUrl: 'https://images.credly.com/images/40bee502-a5b3-4365-90e7-57eed5067594/image.png',
    category: 'AI, Python & Data',
  },
  {
    id: 'badge-25',
    title: 'Git and GitHub Essentials',
    issuer: 'Coursera',
    issuedDate: 'Apr 18, 2025',
    badgeUrl: 'https://www.credly.com/badges/341da543-7195-4101-b377-6192886e856a',
    imageUrl: 'https://images.credly.com/images/9a0255eb-a47d-4f3a-9611-243bfe3eb9e4/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-26',
    title: 'Introduction to Agile Development and Scrum',
    issuer: 'Coursera',
    issuedDate: 'Apr 18, 2025',
    badgeUrl: 'https://www.credly.com/badges/40388eaa-5ee9-4c46-bc8f-d9ea92a04b8b',
    imageUrl: 'https://images.credly.com/images/61733424-430b-4496-bd3c-cb0c7b9dcd67/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-27',
    title: 'Software Engineering Essentials',
    issuer: 'Coursera',
    issuedDate: 'Apr 17, 2025',
    badgeUrl: 'https://www.credly.com/badges/0798ee73-2d5d-4c85-aadd-d8b0c05f1160',
    imageUrl: 'https://images.credly.com/images/1b67aaf9-670d-4c92-8d51-7ac1190f0a42/image.png',
    category: 'Full-Stack & Web',
  },
  {
    id: 'badge-28',
    title: 'Introduction to Cloud Computing',
    issuer: 'Coursera',
    issuedDate: 'Apr 16, 2025',
    badgeUrl: 'https://www.credly.com/badges/2ba0a8c4-21b6-44e9-b187-efd834626bec',
    imageUrl: 'https://images.credly.com/images/a9d0fe89-a11c-4266-8940-9eca7762b294/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-29',
    title: 'Introduction to Mobile App Development',
    issuer: 'Coursera',
    issuedDate: 'Apr 15, 2025',
    badgeUrl: 'https://www.credly.com/badges/301da540-0874-4b6e-9dfb-fea27dd5bfc9',
    imageUrl: 'https://images.credly.com/images/dc4d546e-e28c-4d6d-9e47-0445d2da073c/Coursera_20Intro_20to_20Mobile_20App_20Development.png',
    category: 'Mobile & UI/UX',
  },
  {
    id: 'badge-30',
    title: 'DevOps Essentials',
    issuer: 'Coursera',
    issuedDate: 'Apr 6, 2025',
    badgeUrl: 'https://www.credly.com/badges/e913f1d9-d55d-4175-97b5-7685447085c6',
    imageUrl: 'https://images.credly.com/images/48847c2a-7b9a-4044-b13d-bb175649904b/image.png',
    category: 'Cloud & DevOps',
  },
  {
    id: 'badge-31',
    title: 'Exploratory Data Analysis for Machine Learning',
    issuer: 'Coursera',
    issuedDate: 'Apr 5, 2025',
    badgeUrl: 'https://www.credly.com/badges/9539bd0e-c533-48ff-bb86-427b2b96c104',
    imageUrl: 'https://images.credly.com/images/34bc57a9-659c-4500-ac30-48d50b942478/image.png',
    category: 'AI, Python & Data',
  },
  {
    id: 'badge-32',
    title: 'Supervised Machine Learning: Regression',
    issuer: 'Coursera',
    issuedDate: 'Apr 5, 2025',
    badgeUrl: 'https://www.credly.com/badges/00bc7f56-66ad-4cfb-938d-9d64aeaf9b15',
    imageUrl: 'https://images.credly.com/images/5ce4d440-596a-4598-a106-358e64c05e5e/image.png',
    category: 'AI, Python & Data',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: '01',
    title: 'Discovery',
    description:
      'Align on business goals, target users, constraints, and measurable success criteria before writing a line of code.',
    deliverable: 'Product Brief & Technical Scope',
    outputs: ['Product Brief', 'Tech Scope', 'KPI Targets'],
  },
  {
    step: '02',
    title: 'Architecture & Planning',
    description:
      'Design data models, REST/microservice boundaries, cloud topology, and Agile sprint milestones.',
    deliverable: 'System Blueprint & Sprint Roadmap',
    outputs: ['Data Models', 'Sprint Plan', 'API Blueprint'],
  },
  {
    step: '03',
    title: 'UI/UX Design',
    description:
      'Craft wireframes, interactive Figma prototypes, and design tokens grounded in Google UX & Enterprise Design Thinking.',
    deliverable: 'Interactive Prototype & Design System',
    outputs: ['Figma Flows', 'UI Prototype', 'Design Tokens'],
  },
  {
    step: '04',
    title: 'Full-Stack Development',
    description:
      'Build responsive React/mobile interfaces alongside Express/Django APIs with modular, maintainable TypeScript and Python.',
    deliverable: 'Production Frontend & Backend Code',
    outputs: ['React & Native', 'TypeScript', 'Node & Django'],
  },
  {
    step: '05',
    title: 'Testing & QA',
    description:
      'Validate edge cases, responsive viewports, API security, and Test-Driven Development assertions.',
    deliverable: 'Automated Test Suite & QA Sign-Off',
    outputs: ['TDD Suites', 'API Security', 'QA Sign-Off'],
  },
  {
    step: '06',
    title: 'Cloud Deployment',
    description:
      'Package services with Docker, configure CI/CD automation, and deploy to resilient cloud or Kubernetes infrastructure.',
    deliverable: 'Containerized CI/CD Release',
    outputs: ['Docker Builds', 'CI/CD Flow', 'Kubernetes'],
  },
  {
    step: '07',
    title: 'Observability & Growth',
    description:
      'Monitor logs, telemetry, SEO health, and user feedback to iterate quickly after launch.',
    deliverable: 'Monitoring & Continuous Iteration',
    outputs: ['Live Telemetry', 'SEO Health', 'Fast Iteration'],
  },
];

export const TECH_ECOSYSTEM_GROUPS = [
  {
    id: 'frontend',
    index: '01',
    title: 'Frontend & Motion',
    tools: ['React.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'GSAP', 'Three.js'],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend & APIs',
    tools: ['Node.js', 'Express.js', 'Python', 'Django', 'RESTful APIs', 'Microservices'],
  },
  {
    id: 'mobile',
    index: '03',
    title: 'Mobile Engineering',
    tools: ['React Native', 'Flutter', 'iOS / Xcode', 'Android SDK', 'Mobile UX', 'API Sync'],
  },
  {
    id: 'cloud',
    index: '04',
    title: 'Cloud & DevOps',
    tools: ['Docker', 'Kubernetes', 'CI/CD', 'Linux & Bash', 'IBM Cloud', 'Observability'],
  },
  {
    id: 'design',
    index: '05',
    title: 'UX & Product Craft',
    tools: ['Figma', 'Prototyping', 'Design Thinking', 'Design Systems', 'Accessibility', 'SEO'],
  },
  {
    id: 'ai',
    index: '06',
    title: 'AI, Data & Quality',
    tools: ['Generative AI', 'Supervised ML', 'SQL Databases', 'TDD', 'Git & GitHub', 'Agile Scrum'],
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'What types of products do you build at Nextcollab and independently?',
    answer:
      'I build end-to-end digital products: full-stack web applications (React, Node.js, Express, Django), cross-platform iOS and Android mobile apps (React Native, Flutter), and containerized cloud/DevOps systems designed to take ideas from concept to launch.',
  },
  {
    question: 'How do you take an idea from concept to a launched product?',
    answer:
      'I follow a structured 7-stage lifecycle: Discovery, System Architecture, UI/UX Prototyping in Figma, Full-Stack/Mobile Development, Test-Driven QA, Containerized CI/CD Deployment, and post-launch Observability & Iteration.',
  },
  {
    question: 'Do you handle both UI/UX design and backend infrastructure?',
    answer:
      'Yes. Backed by the Google UX Design Professional Certificate, IBM Enterprise Design Thinking, and IBM Full-Stack & DevOps Professional Certificates, I bridge user-centered interface craft with resilient backend APIs, SQL databases, Docker, and Kubernetes.',
  },
  {
    question: 'Can you integrate Generative AI or machine learning features into existing apps?',
    answer:
      'Yes. I build practical AI integrations—including structured LLM workflows, Python-based data pipelines, and supervised ML classification or regression endpoints—wrapped in clean APIs and responsive user interfaces.',
  },
  {
    question: 'How are your credentials verified?',
    answer:
      'All 34 certifications shown on this portfolio link directly to official verification records hosted on Credly (credly.com/users/meerahmadkhan), including issue dates, issuing organizations, and skill tags.',
  },
  {
    question: 'How can we start a conversation about a project or engineering role?',
    answer:
      'Use the contact form below, message me directly on WhatsApp (+923058222405), call +923058222405, or email meerahmadkhanmeer@gmail.com to share your timeline, project type, and goals.',
  },
];

/**
 * Editable Freelance Marketplaces & Collaboration Channels.
 * Replace empty `profileUrl` values with your public Fiverr, Upwork, Freelancer, Slack,
 * or Discord links whenever ready; until customized, platform cards route cleanly to verified direct inquiries.
 */
export const FREELANCE_PLATFORMS: FreelancePlatform[] = [
  {
    id: 'fiverr',
    name: 'Fiverr',
    engagementType: 'Fixed-Scope Gigs & MVPs',
    roleFocus: 'Full-Stack Web, UI/UX & AI Workflows',
    description:
      'Structured milestone packages for SaaS landing pages, custom React dashboards, REST API backends, and AI automation pipelines.',
    highlights: ['Clear Sprint Milestones', 'Fast Turnaround MVPs', 'API & Bot Integrations'],
    accentTextClass: 'text-emerald-400',
    accentDotClass: 'bg-emerald-400',
    ctaLabel: 'Request Fiverr Custom Order',
    profileUrl: '',
    needsReviewNote: 'Set your verified Fiverr profile/gig URL in src/data/profile.ts',
    prefilledSubject: 'Fiverr Fixed-Scope Project Inquiry',
  },
  {
    id: 'upwork',
    name: 'Upwork',
    engagementType: 'Hourly & Milestone Contracts',
    roleFocus: 'Full-Stack, React Native & DevOps',
    description:
      'Long-term product engineering contracts covering React, TypeScript, Node.js, Django, Flutter mobile builds, and containerized deployments.',
    highlights: ['Contract & Retainer Ready', 'Clean Architecture Audits', 'CI/CD & Cloud Delivery'],
    accentTextClass: 'text-green-400',
    accentDotClass: 'bg-green-400',
    ctaLabel: 'Start Upwork Contract Discussion',
    profileUrl: '',
    needsReviewNote: 'Set your verified Upwork profile URL in src/data/profile.ts',
    prefilledSubject: 'Upwork Contract / Retainer Opportunity',
  },
  {
    id: 'freelancer',
    name: 'Freelancer',
    engagementType: 'Scoped Builds & Milestones',
    roleFocus: 'Custom Software & Automation Systems',
    description:
      'End-to-end delivery for database-backed web portals, cross-platform mobile apps, third-party API integrations, and performance tuning.',
    highlights: ['Milestone Escrow Friendly', 'Cross-Platform Apps', 'Database & Backend APIs'],
    accentTextClass: 'text-sky-400',
    accentDotClass: 'bg-sky-400',
    ctaLabel: 'Inquire for Scoped Milestone',
    profileUrl: '',
    needsReviewNote: 'Set your verified Freelancer profile URL in src/data/profile.ts',
    prefilledSubject: 'Freelancer Milestone Project Scope',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    engagementType: 'Direct Consulting & Roles',
    roleFocus: 'Founder Partner · Full-Stack Leadership',
    description:
      'Connect directly on my verified LinkedIn profile for technical leadership partnerships, full-time roles, or product advisory with Nextcollab.',
    highlights: ['Verified Public Profile', 'Direct Messaging & Hiring', 'Nextcollab Partnerships'],
    accentTextClass: 'text-yellow-400',
    accentDotClass: 'bg-yellow-400',
    ctaLabel: 'Connect on LinkedIn',
    profileUrl: 'https://www.linkedin.com/in/meerahmadkhan/',
    isVerifiedUrl: true,
    prefilledSubject: 'LinkedIn Technical Collaboration Inquiry',
  },
  {
    id: 'slack',
    name: 'Slack',
    engagementType: 'Client Channels & Async Syncs',
    roleFocus: 'Dedicated Team Workspace Integration',
    description:
      'Seamless onboarding into your engineering team’s Slack workspace for daily async updates, PR reviews, CI alerts, and release coordination.',
    highlights: ['Daily Async Visibility', 'GitHub & CI Webhooks', 'Direct Engineering Threading'],
    accentTextClass: 'text-amber-300',
    accentDotClass: 'bg-amber-400',
    ctaLabel: 'Request Slack Workspace Join',
    profileUrl: '',
    needsReviewNote: 'Share workspace invite email via WhatsApp or the inquiry form',
    prefilledSubject: 'Slack Channel Collaboration Invite',
  },
  {
    id: 'discord',
    name: 'Discord',
    engagementType: 'Voice Huddles & Live Pairing',
    roleFocus: 'Real-Time Debugging & Demos',
    description:
      'Rapid screen-sharing sessions, live prototype walkthroughs, architecture reviews, and developer community collaboration on Discord.',
    highlights: ['Screen-Share Demos', 'Live Architecture Reviews', 'Rapid Iteration Calls'],
    accentTextClass: 'text-indigo-300',
    accentDotClass: 'bg-indigo-400',
    ctaLabel: 'Request Discord Handle / Invite',
    profileUrl: '',
    needsReviewNote: 'Request Discord handle or server invite via contact/WhatsApp',
    prefilledSubject: 'Discord Live Sync & Collaboration',
  },
];

export const FREELANCE_ENGAGEMENT_MODELS: FreelanceEngagementModel[] = [
  {
    id: 'mvp-sprint',
    label: 'Fixed-Price MVP',
    cadence: 'Milestone-Based Delivery',
    summary:
      'Best for founders launching a scoped v1 web application, cross-platform mobile build, or automated AI workflow from scratch.',
    deliverables: [
      'Figma architecture wireframes & milestone roadmap',
      'Full-stack React / Node.js or React Native / Flutter codebase',
      'Dockerized staging preview, tests & Vercel/cloud deployment',
    ],
  },
  {
    id: 'hourly-retainer',
    label: 'Ongoing Retainer',
    cadence: 'Weekly Engineering Velocity',
    summary:
      'Embedded full-stack & mobile engineering capacity alongside your product team inside Slack, Discord, GitHub, or Upwork contracts.',
    deliverables: [
      'Dedicated Slack/Discord workspace communication & async updates',
      'Clean pull requests, TypeScript rigor & API performance tuning',
      'Continuous CI/CD releases and production observability',
    ],
  },
  {
    id: 'ai-automation',
    label: 'AI & Workflow Build',
    cadence: 'Targeted Technical Integration',
    summary:
      'Practical integration of LLM workflows, automated lead/operations pipelines, webhooks, and custom Python or Node.js automation services.',
    deliverables: [
      'Custom REST webhook orchestration & schema validation',
      'Reliable prompt/pipeline orchestration with error handling',
      'Interactive dashboard controls & clean documentation',
    ],
  },
  {
    id: 'ux-overhaul',
    label: 'UI/UX & Frontend Craft',
    cadence: 'Rapid Experience Upgrade',
    summary:
      'Transform existing products with responsive mobile ergonomics, fluid Framer Motion/GSAP interactions, accessibility, and Core Web Vitals optimization.',
    deliverables: [
      'Design system tokens, dark/glass surfaces & mobile-first grids',
      'Smooth GPU-composited motion & Three.js visual accents',
      'Production accessibility & responsive QA across viewports',
    ],
  },
];
