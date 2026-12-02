/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONTENT: edit this file to update the whole site.
 * ─────────────────────────────────────────────────────────────
 */
import {
  siOpenjdk, siSpring, siSpringsecurity, siNodedotjs, siTypescript, siPostgresql, siMysql,
  siRedis, siApachekafka, siDocker, siLinux, siGit, siFastapi, siPython, siLangchain,
  siOllama, siGooglegemini, siReact, siSwagger,
} from 'simple-icons';

export const site = {
  name: 'Akbarali Nagalpara',
  shortName: 'Akbarali',
  monogram: 'AN',
  role: 'Backend Engineer · Java & Spring Boot',
  location: 'Gujarat, India',
  email: 'nagalparaakbarali03@gmail.com',
  resume: '/resume.pdf',
  url: 'https://example.com', // ← set your production URL
  socials: {
    github: 'https://github.com/Akbarali-Nagalpara',
    linkedin: 'https://www.linkedin.com/in/akbarali-nagalpara-5498aa262/',
  },
  company: { name: 'Criza Labs', url: 'https://criza.dev', role: 'Co-Founder & Backend Engineer' },
  /** Hero headline, one entry per line. Wrap words in *asterisks* for the serif-italic accent. */
  headline: ['Backends that', 'stay *fast*', 'under *real load.*'],
  roles: ['Backend Engineer', 'API Designer', 'Systems Thinker', 'Spring Boot Dev'],
  timezone: 'Asia/Kolkata',
  intro:
    'Backend-focused software engineer designing clean APIs, solid data models and distributed systems with Java, Spring Boot, Kafka, Redis and PostgreSQL.',
};

export const promises = [
  { title: 'Reliability first', text: 'Idempotent APIs, retries and transactions designed in, not bolted on.' },
  { title: 'Fast by design', text: 'Caching, indexing and async pipelines tuned against real metrics.' },
  { title: 'Clear ownership', text: 'Documented contracts, tests and clean handover from schema to deploy.' },
];

export const stack = [
  { title: 'Java', path: siOpenjdk.path },
  { title: 'Spring Boot', path: siSpring.path },
  { title: 'Spring Security', path: siSpringsecurity.path },
  { title: 'Kafka', path: siApachekafka.path },
  { title: 'Redis', path: siRedis.path },
  { title: 'PostgreSQL', path: siPostgresql.path },
  { title: 'MySQL', path: siMysql.path },
  { title: 'Node.js', path: siNodedotjs.path },
  { title: 'TypeScript', path: siTypescript.path },
  { title: 'Docker', path: siDocker.path },
  { title: 'Linux', path: siLinux.path },
  { title: 'Git', path: siGit.path },
  { title: 'FastAPI', path: siFastapi.path },
  { title: 'Python', path: siPython.path },
  { title: 'LangChain', path: siLangchain.path },
  { title: 'Ollama', path: siOllama.path },
  { title: 'Gemini', path: siGooglegemini.path },
  { title: 'React', path: siReact.path },
  { title: 'OpenAPI', path: siSwagger.path },
];

export const services = [
  { method: 'POST', path: '/v1/apis', status: '201 Created', ms: 38, title: 'API design & development', text: 'REST APIs with OpenAPI-first contracts, versioning, validation and JWT / OAuth2 security.', tags: ['Spring Boot', 'OpenAPI', 'OAuth2'] },
  { method: 'PUT', path: '/v1/systems', status: '200 OK', ms: 41, title: 'System design', text: 'Service boundaries, queues and caches that keep systems decoupled, observable and fast.', tags: ['Microservices', 'Kafka', 'Redis'] },
  { method: 'GET', path: '/v1/schemas', status: '200 OK', ms: 12, title: 'Data modelling', text: 'Relational schemas, migrations, indexing and query tuning for PostgreSQL and MySQL.', tags: ['PostgreSQL', 'MySQL', 'Flyway'] },
  { method: 'POST', path: '/v1/ai/pipelines', status: '202 Accepted', ms: 64, title: 'AI-powered backends', text: 'LLM pipelines with LangChain, Gemini and Ollama, plus vector search on pgvector.', tags: ['LangChain', 'pgvector', 'FastAPI'] },
];

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  highlights: string[];
  tech: string[];
  link: string;
  linkLabel: string;
  image?: string;
  imageAlt?: string;
  /** Accent colour for this project's card */
  accent: 'coral' | 'violet' | 'mint' | 'amber' | 'sky';
};

export const projects: Project[] = [
  {
    slug: 'endpoint-iq',
    accent: 'violet',
    title: 'Endpoint-IQ',
    tagline: 'AI-powered automated API testing platform',
    description:
      'Imports OpenAPI/Swagger specs, authenticates as every role, fires endpoint tests in parallel and lets an LLM hunt for authorization gaps and anomalies before writing a human-readable report.',
    highlights: [
      'Imports OpenAPI / Swagger specs and maps every endpoint automatically',
      'Logs in as each role (JWT, OAuth, session) and runs tests in parallel on BullMQ workers',
      'LLM pass (LangChain + Ollama, pgvector context) finds gaps and anomalies and writes the report',
    ],
    tech: ['TypeScript', 'Node.js', 'PostgreSQL + pgvector', 'Redis + BullMQ', 'LangChain', 'Ollama'],
    link: 'https://github.com/Akbarali-Nagalpara/Endpoint-IQ',
    linkLabel: 'View repository',
    image: '/projects/endpoint-iq.png',
    imageAlt: 'Endpoint-IQ test run dashboard showing parallel endpoint checks per role',
  },
  {
    slug: 'buysmart-ai',
    accent: 'mint',
    title: 'BuySmart AI',
    tagline: 'Intelligent e-commerce product analysis',
    description:
      'Pulls live Amazon product data and uses Google Gemini to score products and return a clear Buy / Not Buy recommendation, split across a Spring Boot core API and a FastAPI AI service.',
    highlights: [
      'Microservices: Spring Boot core API + FastAPI AI service + React frontend',
      'Pulls live Amazon product data and scores it with Google Gemini',
      'Clear Buy / Not Buy verdicts, secured with JWT and shipped with Docker',
    ],
    tech: ['Java 21', 'Spring Boot 3', 'FastAPI', 'Gemini', 'PostgreSQL', 'Docker'],
    link: 'https://github.com/Akbarali-Nagalpara/BuySmart-ai',
    linkLabel: 'View repository',
    image: '/projects/buysmart-ai.png',
    imageAlt: 'BuySmart AI product score card with a Buy recommendation',
  },
  {
    slug: 'inventory-system',
    accent: 'amber',
    title: 'Inventory Management',
    tagline: 'Inventory, invoicing & customer management',
    description:
      'Full-stack inventory, invoicing and customer management with product variants, barcode generation and an admin dashboard.',
    highlights: [
      'Product variants (size / colour) with barcode generation',
      'Invoicing and customer management on a relational MySQL model',
      'Admin dashboard, JWT + Bcrypt auth, Cloudinary media',
    ],
    tech: ['Node.js', 'Express', 'Sequelize', 'MySQL', 'JWT', 'React'],
    link: 'https://github.com/Akbarali-Nagalpara/Inventory-system',
    linkLabel: 'View repository',
    image: '/projects/inventory-system.png',
    imageAlt: 'Inventory admin dashboard with product variants and barcode labels',
  },
  {
    slug: 'crizavoise',
    accent: 'coral',
    title: 'CrizaVoise',
    tagline: 'Open-source offline billing app',
    description:
      'Free, open-source offline billing app built at Criza Labs: GST invoices, thermal receipts, stock and payments. Runs on Windows, Linux and macOS.',
    highlights: [
      'Offline-first: works without a network, data stays on the device',
      'GST invoices, thermal receipt printing, stock and payment tracking',
      'Cross-platform desktop builds for Windows, Linux and macOS',
    ],
    tech: ['Open source', 'Offline-first', 'Desktop'],
    link: 'https://criza.dev',
    linkLabel: 'Visit criza.dev',
  },
];

export const process = [
  { hash: 'a3f9c21', type: 'chore', title: 'Discover', text: 'Pin down the domain, the load profile and the failure modes before writing code.' },
  { hash: '7be04d8', type: 'docs', title: 'Design', text: 'Model the data, define API contracts (OpenAPI first) and draw service boundaries, queues and caches.' },
  { hash: 'e51a6f3', type: 'feat', title: 'Develop', text: 'Clean, layered services with tests, migrations, observability and security built in from day one.' },
  { hash: '0c9d2b7', type: 'ci', title: 'Deliver', text: 'Containerised, reproducible deploys with CI and monitoring, then iterate on real metrics.' },
];

export const about = {
  story: [
    'I’m a backend-focused software engineer who enjoys the parts of a system nobody sees until they break: data models, API contracts, queues, caches and the failure paths between them.',
    'As co-founder of Criza Labs I design and own backend architecture for client and in-house products, and have built AI, pricing and scheduling systems on top of those backends.',
  ],
  stats: [
    { value: 6, suffix: '+', label: 'Projects shipped' },
    { value: 3, suffix: '+', label: 'Years coding' },
    { value: 20, suffix: '+', label: 'Technologies' },
  ],
};

export const faqs = [
  { q: 'What kind of work do you take on?', a: 'Backend and API work: designing new services, scaling or refactoring existing ones, data modelling and integrating AI features into production systems.' },
  { q: 'Which stack do you prefer?', a: 'Java and Spring Boot with PostgreSQL, Redis and Kafka is my home turf. I also ship Node.js / TypeScript and FastAPI services when they fit the problem better.' },
  { q: 'Can you work with an existing codebase?', a: 'Yes. I usually start by mapping the data model and the hot paths, add tests around them, then improve things incrementally without risky rewrites.' },
  { q: 'How do we get started?', a: 'Send an email with a short description of the project. I’ll reply with questions, a rough plan and a time estimate, usually within a day.' },
];

export const nav = [
  { href: '/#services', label: 'Services' },
  { href: '/#projects', label: 'Work' },
  { href: '/#process', label: 'Process' },
  { href: '/#about', label: 'About' },
  { href: '/#faq', label: 'FAQ' },
];
