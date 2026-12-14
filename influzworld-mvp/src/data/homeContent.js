/**
 * Influzworld Home — single source of truth.
 * All homepage text, images, links and animation settings live here.
 * Every `to` value must match an existing route:
 *   /  /campaigns  /creators  /assignments  /dashboard  /login  /profile  /signup
 * Section anchors (#vault, #how-it-works, #mood-strip, #talent, #journal, #join, #footer)
 * are same-page links and do not need a route file.
 */
const homeContent = {
  animation: {
    revealDistance: 24,
    duration: 800,
    stagger: 120,
    textLoadMode: 'words',
  },

  hero: {
    eyebrow: 'WHERE CREATORS',
    headlineLine1: 'MEET',
    accentPhrases: ['CRAFT.', 'CLARITY.', 'SPEED.'],
    subtext:
      "India's marketplace connecting creators, vetted editors and brands — clarity and trust at every step.",
    cta: { label: 'Discover briefs', to: '/campaigns' },
    video: null, // no hero video file; poster renders as a still background
    poster: '/home/hero-poster.webp',
  },

  intro: {
    eyebrow: 'Introducing',
    title: 'The Creator Vault.',
    accent:
      'Raw footage, briefs and review loops — stored secure, delivered fast.',
    points: [
      'Secure cloud vault for raw footage and briefs.',
      '48-hour edit turnaround on every project.',
      'Timestamped review loops with frame-accurate notes.',
    ],
    cta: { label: 'Discover more', to: '/campaigns' },
    images: [
      { src: '/home/creator-on-set.webp', alt: 'Creator on set' },
      { src: '/home/edit-suite.webp', alt: 'Edit suite close-up' },
    ],
    timeline: [
      {
        name: 'Delhi Fashion Shoot · दिल्ली फैशन शूट',
        client: 'FabIndia',
        time: '14:32',
        status: 'reviewed',
      },
      {
        name: 'Mumbai Brief · मुंबई ब्रीफ',
        client: 'Tanishq',
        time: '09:18',
        status: 'pending',
      },
      {
        name: 'Jaipur Campaign · जयपुर अभियान',
        client: 'FabIndia',
        time: 'Yesterday',
        status: 'approved',
      },
    ],
  },

  perspectives: {
    title: 'New perspectives.',
    accent: '— An editorial note, set in italic serif.',
    quote:
      "We believe the best work happens in quiet rooms, not loud marketplaces. Influzworld is built for creators and brands who value restraint over noise. Every connection here is intentional — no algorithms, no spotlight-chasing — just work worth doing.",
    pillars: [
      {
        icon: 'brief',
        title: 'Intentional briefs',
        text: 'Every commission matched by hand, not by algorithm.',
      },
      {
        icon: 'vault',
        title: 'Secure vault',
        text: 'Raw footage and briefs stay in encrypted cloud storage.',
      },
      {
        icon: 'review',
        title: 'Frame-accurate review',
        text: 'Timestamped notes on every cut, every time.',
      },
    ],
  },

  process: {
    steps: [
      {
        num: '01',
        title: 'Upload',
        text: 'Raw footage and briefs land in your secure cloud vault.',
      },
      {
        num: '02',
        title: 'Edit',
        text: 'Vetted editors cut within 48 hours with timestamped review loops.',
      },
      {
        num: '03',
        title: 'Approve',
        text: 'Frame-accurate notes, then final delivery.',
      },
    ],
    trust: [
      '48-HOUR TURNAROUND',
      'VETTED EDITORS',
      'TIMESTAMPED REVIEWS',
      'SECURE VAULT',
    ],
  },

  commissions: {
    title: 'Open commissions.',
    accent: '— Current briefs, waiting for the right voice.',
    viewAll: { label: 'View all briefs', to: '/campaigns' },
    items: [
      {
        id: 'c1',
        title: 'Delhi Fashion Shoot · दिल्ली फैशन शूट',
        category: 'Editorial portrait',
        budget: '₹45,000 – ₹60,000',
        due: 'Due in 14 days',
        image: '/home/commission-1.webp',
        to: '/campaigns',
      },
      {
        id: 'c2',
        title: 'Mumbai Brand Film · मुंबई ब्रांड फिल्म',
        category: 'Brand campaign film',
        budget: '₹1,20,000 – ₹1,80,000',
        due: 'Due in 21 days',
        image: '/home/commission-2.webp',
        to: '/campaigns',
      },
      {
        id: 'c3',
        title: 'Bengaluru Identity Suite · बेंगलुरु पहचान',
        category: 'Brand identity & packaging',
        budget: '₹60,000 – ₹90,000',
        due: 'Due in 10 days',
        image: '/home/commission-1.webp',
        to: '/campaigns',
      },
    ],
  },

  divider: {
    line: 'Great work starts with a clear brief.',
  },

  talent: {
    title: 'Craft by discipline.',
    accent: '— Portraits from cities we work in.',
    items: [
      {
        id: 't1',
        name: 'Aarav Desai',
        city: 'Ahmedabad',
        specialty: '2D character animation for regional brands',
        category: 'Animators',
        image: '/home/talent-1.webp',
        to: '/signup',
      },
      {
        id: 't2',
        name: 'Ishaan Rao',
        city: 'Bengaluru',
        specialty: 'Brand identity & packaging for FMCG',
        category: 'Graphic Designers',
        image: '/home/talent-2.webp',
        to: '/signup',
      },
      {
        id: 't3',
        name: 'Zoya Khan',
        city: 'Mumbai',
        specialty: 'Mobile-first fintech interfaces',
        category: 'UI/UX Designers',
        image: '/home/talent-3.webp',
        to: '/signup',
      },
      {
        id: 't4',
        name: 'Kabir Singh',
        city: 'Delhi',
        specialty: 'Short-form editorial & reel storytelling',
        category: 'Video Editors',
        image: '/home/talent-4.webp',
        to: '/signup',
      },
      {
        id: 't5',
        name: 'Meera Nair',
        city: 'Kochi',
        specialty: 'Travel & food storytelling in Malayalam',
        category: 'Creators',
        image: '/home/talent-5.webp',
        to: '/signup',
      },
    ],
  },

  journal: {
    title: 'From the journal.',
    accent: '— Editorial notes, in no particular order.',
    items: [
      {
        id: 'j1',
        date: '12 Nov 2026',
        title: 'On restraint in creator work',
        excerpt: 'Quiet rooms beat loud marketplaces. Why restraint wins.',
        image: '/home/journal-1.webp',
        to: '#journal',
      },
      {
        id: 'j2',
        date: '05 Nov 2026',
        title: 'Why briefs need a voice',
        excerpt: 'Hindi–English project names travel further than you think.',
        image: '/home/journal-2.webp',
        to: '#journal',
      },
      {
        id: 'j3',
        date: '29 Oct 2026',
        title: 'The case for 48-hour edits',
        excerpt: 'Timestamps, notes and frame-accurate review.',
        image: '/home/journal-3.webp',
        to: '#journal',
      },
    ],
  },

  moodStrip: [
    { src: '/home/mood-1.webp', alt: 'Creator on set' },
    { src: '/home/mood-2.webp', alt: 'Edit suite close-up' },
    { src: '/home/mood-3.webp', alt: 'Design workspace' },
    { src: '/home/mood-4.webp', alt: 'Film crew briefing' },
    { src: '/home/mood-5.webp', alt: 'Color grading monitor' },
    { src: '/home/mood-6.webp', alt: 'Storyboard sketches' },
    { src: '/home/mood-7.webp', alt: 'Lighting setup' },
    { src: '/home/mood-8.webp', alt: 'Post-production' },
  ],

  cta: {
    title: 'Begin your story.',
    accent: '— Join creators, editors and brands on Influzworld.',
    button: { label: 'Join Influzworld', to: '/signup' },
    bg: '/home/design-workspace.webp',
  },

  footer: {
    tagline: 'New briefs every week. Subscribe for editorial notes.',
    copyright: '© 2026 Influzworld. All rights reserved.',
    columns: [
      {
        heading: 'Platform',
        links: [
          { label: 'Browse', to: '/' },
          { label: 'Create', to: '/signup' },
          { label: 'Briefs', to: '/campaigns' },
          { label: 'Talents', to: '/campaigns' },
        ],
      },
      {
        heading: 'Company',
        links: [
          { label: 'About', to: '/' },
          { label: 'Journal', to: '#journal' },
          { label: 'Careers', to: '/' },
          { label: 'Press', to: '/' },
        ],
      },
      {
        heading: 'Support',
        links: [
          { label: 'Help center', to: '/' },
          { label: 'Contact us', to: '/' },
          { label: 'Terms of service', to: '/' },
          { label: 'Privacy policy', to: '/' },
        ],
      },
      {
        heading: 'Legal',
        links: [
          { label: 'Copyright', to: '/' },
          { label: 'Licensing', to: '/' },
          { label: 'Community guidelines', to: '/' },
          { label: 'Status', to: '/' },
        ],
      },
    ],
  },
};

export default homeContent;