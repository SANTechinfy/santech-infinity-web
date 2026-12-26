import {
  Cpu, CloudCog, ShoppingCart, TrendingUp, Sparkles, Rocket, Gift, Sprout,
  Factory, Store, Lightbulb, Briefcase, GraduationCap, Truck,
  ShieldCheck, Target, Leaf, Award,
} from 'lucide-react';

/*
 * ─────────────────────────────────────────────────────────────
 *  SITE SETTINGS — edit these values to update the whole site.
 *  Items marked PLACEHOLDER should be replaced before launch.
 * ─────────────────────────────────────────────────────────────
 */
export const SITE = {
  name: 'SANTech Infinity',
  tagline: 'Many Businesses. One Vision. Infinite Possibilities.',
  positioning:
    'A diversified business ecosystem connecting AI, cloud, commerce, print-pack, consulting, and venture solutions to create real-world impact.',
  heroCopy:
    'A unified technology and business ecosystem connecting AI, cloud, commerce, enterprise solutions, and ventures to drive measurable real-world impact.',
  domain: 'santechinfy.com',
  url: 'https://www.santechinfy.com',
  email: 'hello@santechinfy.com', // PLACEHOLDER — create this mailbox once the domain is registered
  phone: '+91 XXXXX XXXXX', // PLACEHOLDER
  location: 'Telangana, India', // PLACEHOLDER — confirm city / full address
  hours: 'Mon – Fri · 9:30 AM – 6:30 PM IST', // PLACEHOLDER
  // Optional: a Formspree / form-backend URL. When empty, forms open the visitor's email app instead.
  formEndpoint: '',
  // Social profile URLs. Leave empty until the profile exists — the card shows "Coming soon".
  social: {
    linkedin: '',
    youtube: '',
    instagram: '',
    x: '',
    github: '',
  },
  handle: '@santechinfy', // PLACEHOLDER — claim matching social handles
};

/** Four core pillars shown on the hero orbital visual. */
export const PILLARS = [
  { id: 'ai', title: 'AI & Technology', text: 'Build practical AI systems', icon: Cpu, to: '/verticals/ai-labs' },
  { id: 'cloud', title: 'Cloud & Platforms', text: 'Scale resilient infrastructure', icon: CloudCog, to: '/verticals/cloud' },
  {
    id: 'commerce',
    title: 'Commerce & PrintPack',
    text: 'Deliver curated products & packaging',
    icon: ShoppingCart,
    to: '/verticals/commerce',
  },
  { id: 'advisory', title: 'Advisory & Ventures', text: 'Accelerate enterprise growth', icon: TrendingUp, to: '/verticals/consulting' },
];

/** Cross-vertical, integrated solutions (Solutions page). */
export const SOLUTIONS = [
  {
    id: 'ai-transformation',
    title: 'AI-First Transformation',
    icon: Sparkles,
    summary: 'Identify, build and scale high-value AI use-cases — with governance from day one.',
    includes: ['AI readiness assessment', 'Custom agents and copilots', 'Integration with core systems', 'Change enablement'],
    verticals: ['consulting', 'ai-labs', 'solutions'],
  },
  {
    id: 'cloud-modernization',
    title: 'Cloud Modernization Journey',
    icon: CloudCog,
    summary: 'Move from legacy to cloud-native with predictable cost and minimal disruption.',
    includes: ['Migration roadmap', 'Landing zone and security', 'Application re-platforming', 'FinOps guardrails'],
    verticals: ['cloud', 'solutions', 'consulting'],
  },
  {
    id: 'brand-launch',
    title: 'Brand Launch Kit',
    icon: Rocket,
    summary: 'Go from idea to shelf-ready brand — packaging, merchandise and a D2C storefront.',
    includes: ['Packaging design and printing', 'Launch merchandise', 'D2C storefront setup', 'Go-to-market advisory'],
    verticals: ['printpack', 'commerce', 'consulting'],
  },
  {
    id: 'corporate-gifting',
    title: 'Corporate Gifting at Scale',
    icon: Gift,
    summary: 'Curated, co-branded gifting programs for onboarding, festivals and milestones.',
    includes: ['Curated catalogues', 'Custom branding and packaging', 'Personalised notes', 'Multi-location dispatch'],
    verticals: ['commerce', 'printpack'],
  },
  {
    id: 'ecommerce-growth',
    title: 'E-Commerce Growth Engine',
    icon: TrendingUp,
    summary: 'Launch and grow on marketplaces with enablement, packaging and AI-assisted listings.',
    includes: ['Seller enablement program', 'Listing and profile optimisation', 'Shipping labels and packaging', 'AI-assisted catalogue content'],
    verticals: ['commerce', 'printpack', 'ai-labs'],
  },
  {
    id: 'startup-launchpad',
    title: 'Startup Launchpad',
    icon: Sprout,
    summary: 'From registration to first revenue — advisory, product, cloud and capital readiness.',
    includes: ['Registration and compliance guidance', 'MVP engineering', 'Cloud foundations', 'Investor readiness'],
    verticals: ['ventures', 'consulting', 'solutions', 'cloud'],
  },
];

export const INDUSTRIES = [
  { title: 'Manufacturing', icon: Factory },
  { title: 'Retail & D2C', icon: Store },
  { title: 'Startups & MSMEs', icon: Lightbulb },
  { title: 'Professional Services', icon: Briefcase },
  { title: 'Education & EdTech', icon: GraduationCap },
  { title: 'Logistics', icon: Truck },
];

export const ENGAGEMENT_MODELS = [
  { title: 'Discovery Sprint', text: 'A short, fixed-scope engagement to frame the problem, validate options and build the business case.' },
  { title: 'Project Delivery', text: 'Outcome-based delivery with a dedicated cross-vertical team, clear milestones and governance.' },
  { title: 'Managed Services', text: 'Ongoing run, support and continuous improvement under agreed service levels.' },
  { title: 'Strategic Partnership', text: 'A long-term partnership spanning multiple verticals, with shared roadmaps and joint value goals.' },
];

export const INSIGHT_TOPICS = ['All', 'AI', 'Cloud', 'Commerce', 'Leadership', 'Ventures'];

export const INSIGHTS = [
  {
    id: 'first-ai-agent',
    title: 'Building your first AI agent: a practical playbook',
    topic: 'AI',
    read: '7 min read',
    excerpt: 'Start narrow, wire in the right tools and keep a human in the loop — a step-by-step approach to shipping an agent that actually helps.',
    takeaways: [
      'Pick one repetitive, well-documented task with a clear definition of “done”.',
      'Give the agent a small set of reliable tools before adding autonomy.',
      'Log every action and add approval steps for anything irreversible.',
    ],
  },
  {
    id: 'ai-for-pms',
    title: 'AI for project managers: five workflows to automate this quarter',
    topic: 'AI',
    read: '6 min read',
    excerpt: 'Status reports, RAID logs, meeting notes, risk scans and stakeholder updates — where AI saves PMs hours every week.',
    takeaways: [
      'Automate the status-report draft, not the judgement behind it.',
      'Use AI to summarise meetings into decisions, actions and owners.',
      'Scan plans and RAID logs weekly for slipping dependencies.',
    ],
  },
  {
    id: 'cloud-cost-product',
    title: 'Cloud cost is a product decision, not an IT line item',
    topic: 'Cloud',
    read: '5 min read',
    excerpt: 'Why FinOps works best when product teams own unit economics — and how to make cost visible where decisions are made.',
    takeaways: [
      'Tag everything and allocate cost to products, not just accounts.',
      'Track cost per customer or per transaction as a product KPI.',
      'Automate budget alerts and anomaly detection from day one.',
    ],
  },
  {
    id: 'd2c-flywheel',
    title: 'From marketplace listing to repeat customer: the D2C flywheel',
    topic: 'Commerce',
    read: '6 min read',
    excerpt: 'Marketplaces bring discovery; your D2C store builds loyalty. Here is how to make both work together.',
    takeaways: [
      'Use marketplaces for reach and reviews; use D2C for margin and data.',
      'Packaging inserts are your cheapest retention channel.',
      'Track contribution margin per order, not just revenue.',
    ],
  },
  {
    id: 'packaging-touchpoint',
    title: 'Packaging is your first brand touchpoint',
    topic: 'Commerce',
    read: '4 min read',
    excerpt: 'The unboxing moment shapes perception before the product is even used. Design for it deliberately.',
    takeaways: [
      'Right-size packaging to cut cost, damage and waste together.',
      'Prototype and drop-test before committing to volume.',
      'Sustainable materials are now an expectation, not a bonus.',
    ],
  },
  {
    id: 'leading-ai-change',
    title: 'Leading tech teams through AI-driven change',
    topic: 'Leadership',
    read: '6 min read',
    excerpt: 'Adoption is a leadership challenge before it is a technology one. A practical framework for leaders.',
    takeaways: [
      'Be explicit about what AI will and will not change in each role.',
      'Create safe sandboxes for experimentation with clear guardrails.',
      'Celebrate time saved and reinvest it visibly in higher-value work.',
    ],
  },
  {
    id: 'boring-workflows',
    title: 'Process digitalization: start with the boring workflows',
    topic: 'Leadership',
    read: '5 min read',
    excerpt: 'The highest-ROI automation is rarely glamorous. Approvals, hand-offs and data re-entry are where value hides.',
    takeaways: [
      'Map the process as it really runs, not as the SOP says.',
      'Score opportunities by volume, error rate and cycle time.',
      'Digitise and simplify before you automate.',
    ],
  },
  {
    id: 'first-100-days',
    title: 'What founders get wrong in their first 100 days',
    topic: 'Ventures',
    read: '6 min read',
    excerpt: 'Registration, compliance, product and sales all compete for attention. How to sequence the first 100 days.',
    takeaways: [
      'Get the legal and tax basics right early — they are hard to fix later.',
      'Talk to twenty customers before writing serious code.',
      'Choose a small number of metrics and review them weekly.',
    ],
  },
];

export const VIDEO_SERIES = [
  { title: 'AI for Project Managers', text: 'Short, practical demos of AI workflows for planning, reporting and risk.' },
  { title: 'Build an AI Agent', text: 'From idea to a working agent — tools, prompts, guardrails and evaluation.' },
  { title: 'Productivity with AI Tools', text: 'Everyday tools and templates to reclaim hours every week.' },
];

export const VALUES = [
  { title: 'Integrity First', text: 'We do what we say, and we say what we do.', icon: ShieldCheck },
  { title: 'Practical Innovation', text: 'Technology is only valuable when it solves a real problem.', icon: Lightbulb },
  { title: 'Customer Obsession', text: 'We measure success by the outcomes our customers achieve.', icon: Target },
  { title: 'Continuous Learning', text: 'We learn, apply and share — and we grow together.', icon: GraduationCap },
  { title: 'Ownership', text: 'Every team member acts like an owner of the whole ecosystem.', icon: Award },
  { title: 'Sustainable Growth', text: 'We build for the long term — for people, partners and the planet.', icon: Leaf },
];

export const ROADMAP = [
  { phase: '01', title: 'Foundation', text: 'Brand identity, group structure, core team and governance standards.' },
  { phase: '02', title: 'Launch', text: 'AI Labs, Solutions and Consulting begin serving clients and partners.' },
  { phase: '03', title: 'Expand', text: 'Commerce and PrintPack scale curated products, packaging and fulfilment.' },
  { phase: '04', title: 'Scale', text: 'Managed cloud services and a growing Ventures portfolio across the ecosystem.' },
];

export const BRAND_COLORS = [
  { name: 'Obsidian Navy', hex: '#070B14', role: 'Primary dark · surfaces' },
  { name: 'Infinity Blue', hex: '#0084FF', role: 'Primary interactive · CTA' },
  { name: 'Growth Teal', hex: '#14B8A6', role: 'Ecosystem accent' },
  { name: 'Platinum Silver', hex: '#C7D2D9', role: 'Borders · secondary UI' },
  { name: 'Cloud White', hex: '#F8FAFC', role: 'Light page background' },
];
