import { projectsData } from '../src/data/projects.js';
import { skillsData } from '../src/data/skills.js';

export const DEFAULT_PROJECTS = projectsData;
export const DEFAULT_SKILLS = skillsData;

export const DEFAULT_PROFILE = {
  fullName: 'Jhon Christopher Paragas',
  shortName: 'Jhon Christopher',
  handle: '@pengzzz',
  role: 'Full-Stack Developer & System Builder',
  availabilityText: 'Available for projects • La Paz, Abra, PH',
  location: 'Poblacion, La Paz, Abra, Philippines',
  email: 'topelparagas@gmail.com',
  phone: '09668579216',
  website: 'pengzzzz.site',
  heroHeadlinePrefix: 'Building digital experiences that',
  heroHeadlineHighlight: 'solve real problems.',
  heroDescription:
    "I'm Jhon Christopher Paragas, a full-stack developer building modern web applications, integrated tourism platforms (ABRAVENTURE), and practical digital solutions.",
  coreStack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS', 'Vercel'],
};

export const DEFAULT_ABOUT = {
  sectionHeadlinePrefix: 'Turning complex requirements into',
  sectionHeadlineHighlight: 'functional software.',
  sectionSubtitle:
    'Full-stack developer focused on building reliable, scalable web applications and practical management systems.',
  leadParagraph:
    "I'm Jhon Christopher Paragas, a Filipino student full-stack developer with a passion for engineering integrated web applications, custom management systems, and practical digital solutions.",
  paragraph2:
    'My craft sits at the intersection of robust software architecture and intuitive frontend design. Rather than creating static landing pages, I focus on full-stack application development—connecting responsive React interfaces with Node.js/Express REST APIs, authentication pipelines, and optimized PostgreSQL/MySQL relational databases.',
  paragraph3:
    'My development journey spans a continuous progression: from mastering programming fundamentals and web applications in 2024, to engineering complex management systems with automated logic in 2025, and focusing on full-stack architecture, cloud databases, deployment, and capstone platforms like ABRAVENTURE in 2026.',
  quote:
    'I enjoy turning ideas into functional systems. From tourism platforms like ABRAVENTURE to management systems, I focus on building applications that are useful, scalable, and easy to use.',
  stats: [
    { label: 'Projects & Systems', value: 10, suffix: '+', subtext: 'Web & Integrated Platforms' },
    { label: 'Technologies', value: 15, suffix: '+', subtext: 'React, Node, DBs & Tooling' },
    { label: 'Years Coding', value: 3, suffix: '+', subtext: 'Engineering Journey (2024–2026)' },
    { label: 'Systems Architected', value: 5, suffix: '+', subtext: 'Databases & Logic Engines' },
  ],
};

export const DEFAULT_CERTIFICATES = [
  {
    id: 'cert-ecs',
    title: 'Amazon ECS Fundamentals',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Container orchestration, task definitions, clusters, and scalable service deployment on Amazon ECS.',
  },
  {
    id: 'cert-s3-start',
    title: 'Amazon S3 Getting Started',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Object storage fundamentals, bucket security policies, lifecycle management, and static asset hosting.',
  },
  {
    id: 'cert-ec2',
    title: 'Introduction to Amazon EC2',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Elastic cloud compute instances, security groups, key pairs, and virtual server provisioning.',
  },
  {
    id: 'cert-s3-intro',
    title: 'Introduction to Amazon Simple Storage Service (S3)',
    issuer: 'Amazon Web Services (AWS)',
    date: '2025',
    credentialUrl: '',
    description: 'Core cloud storage architecture, durability, versioning, and programmatic access patterns.',
  },
];

export const DEFAULT_AWARDS = [
  {
    id: 'award-abraventure',
    title: 'Capstone System Recognition — ABRAVENTURE',
    organization: 'University of Abra — BSIT Department',
    date: '2026',
    description: 'Engineered an integrated province-wide tourism discovery and homestay management platform for the Province of Abra.',
  },
];
