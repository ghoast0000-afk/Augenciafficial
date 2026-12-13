import original from './services.json'

export const contact = {
  email: 'hello@augencia.com',
  phone: '+44 7746 551669',
  tel: 'tel:+447746551669',
  whatsapp: 'https://wa.me/447746551669',
  address: 'H-18, Phase 1, DHA, Lahore, Pakistan',
  linkedin: 'https://www.linkedin.com/company/augencia',
  instagram: 'https://www.instagram.com/augencia.official',
}

export const exhibits = [
  [
    'ai',
    'AI Automation & AI Agents',
    'Give repetitive tasks to AI agents that work inside your tools, with clear limits and human oversight.',
  ],
  [
    'ai-lead-generation',
    'AI Lead Generation',
    'Find the people who are ready to buy and follow up while their interest is fresh.',
  ],
  [
    'crm-automation',
    'CRM & Workflow Automation',
    'Connect sales, marketing and support so every new enquiry has an owner and a next step.',
  ],
  [
    'web-dev',
    'Web Development',
    'Build immersive, fast websites with a clear path from first impression to enquiry.',
  ],
  [
    'e-commerce',
    'E-commerce Development',
    'Make it easier to discover products, compare options and complete a purchase on any screen.',
  ],
  [
    'seo',
    'SEO',
    'Resolve technical issues and build a library of content around the questions your customers ask.',
  ],
  [
    'geo-optimization',
    'GEO & AEO',
    'Structure reliable, citable answers for AI assistants and search engines.',
  ],
  [
    'performance-marketing',
    'Performance Marketing',
    'Connect acquisition, conversion and reporting to see which channels bring profitable customers.',
  ],
  [
    'branding',
    'Branding & Identity',
    'Translate a clear market position into a visual language that people remember.',
  ],
  [
    'motion-graphics-video-editing',
    'Motion Graphics & 3D',
    'Create product films, motion identities and interactive 3D experiences, from storyboard to final render.',
  ],
  [
    'ads',
    'Paid Advertising',
    'Pair media buying with regular creative tests and measure campaigns against real sales.',
  ],
  [
    'integration-services',
    'API & System Integrations',
    'Keep information moving reliably between the platforms your team already uses.',
  ],
]

export type Service = typeof original.ai

export const services: Record<string, Service> = {
  ...original,
  'e-commerce': {
    title: 'E-commerce Development',
    group: 'Engineering',
    headline: 'A storefront built around how your customers shop.',
    intro:
      'Our web, integration and analytics teams work together on the whole purchase journey, from the first product view to a successful order and follow-up.',
    scope: [
      ['Product discovery', 'Navigation, collections, search and filtering based on what buyers look for.'],
      [
        'Storefront design',
        'Responsive product pages with clear options, fast media and accessible purchasing controls.',
      ],
      ['Commerce integrations', 'Connect inventory, payments and order updates to the systems your team runs.'],
      ['Purchase analytics', 'Measure where buyers leave the funnel and test changes to the experience.'],
    ],
    process: original['web-dev'].process,
    faq: [
      [
        'Can we keep our existing store?',
        'We assess the platform, integrations and catalogue before recommending improvements or a migration.',
      ],
      [
        'What should we include in the brief?',
        'Send a store link, an outline of your product range and the biggest challenge buyers face today.',
      ],
    ],
    related: ['web-dev', 'integration-services', 'analytics'],
  },
  'performance-marketing': {
    title: 'Performance Marketing',
    group: 'Growth',
    headline: 'Follow the spend all the way to revenue.',
    intro:
      'We bring paid media, creative development and analytics together to learn where demand comes from and which campaigns deserve more investment.',
    scope: [
      ['Channel planning', 'Use margins, customer value and acquisition costs to choose channels and budgets.'],
      [
        'Campaign structure',
        'Set up audiences, offers and landing pages for each stage of the buying journey.',
      ],
      ['Creative testing', 'Test new messages, formats and offers against the same commercial goal.'],
      ['Attribution', 'Connect campaign events to lead quality, transactions and repeat sales.'],
    ],
    process: original.ads.process,
    faq: original.ads.faq,
    related: ['ads', 'analytics', 'social-media-marketing'],
  },
}

// Name, quote and change are taken together from the published success stories.
export const outcomes = [
  {
    company: 'Northbridge Capital',
    metric: 'Qualified pipeline',
    change: 312,
    name: 'Daniel Whitmore',
    role: 'Chief Revenue Officer',
    location: 'London, UK',
    quote:
      'Augencia rebuilt our lead engine in six weeks. We went from chasing cold lists to a calendar that fills itself, and finally we can prove which spend produced which deal.',
  },
  {
    company: 'Helio Systems',
    metric: 'Cost per ticket',
    change: -58,
    name: 'Priya Raghunathan',
    role: 'VP Customer Operations',
    location: 'Toronto, CA',
    quote:
      'The AI agent they deployed handles 74% of our support volume with an accuracy score our own team could not sustain at that speed. Support costs dropped, satisfaction went up.',
  },
  {
    company: 'Vantis Labs',
    metric: 'Demo conversion',
    change: 47,
    name: 'Marco Ferreira',
    role: 'Founder',
    location: 'Lisbon, PT',
    quote:
      'We had spent two years on a website that nobody remembered. Augencia delivered a site our competitors now openly copy, and demo requests nearly doubled in the first quarter.',
  },
  {
    company: 'Meridian Health',
    metric: 'AI citations',
    change: 5.1,
    multiplier: true,
    name: 'Sarah Coleman',
    role: 'Head of Growth',
    location: 'Austin, US',
    quote:
      'Their GEO work put us inside AI answers before any competitor in our category noticed the channel existed. A third of our new pipeline now originates from assistant referrals.',
  },
  {
    company: 'Gulf Logistics Group',
    metric: 'Automation spend',
    change: -81,
    name: 'Omar Al-Fahim',
    role: 'Operations Director',
    location: 'Dubai, AE',
    quote:
      'The n8n environment they built replaced four subscriptions and runs 140 workflows for less than we were paying in per-task fees alone. It has not gone down once.',
  },
  {
    company: 'Foundry Retail',
    metric: 'Return on ad spend',
    change: 250,
    name: 'Alicia Grant',
    role: 'Chief Marketing Officer',
    location: 'Manchester, UK',
    quote:
      'Weekly reporting we can hand straight to the board without editing. In eleven years of agency relationships I have never had that before.',
  },
]

export const projects = [
  {
    slug: 'northbridge-capital',
    image: 'north',
    alt: 'A sweep of golden light through a series of steel arches',
    category: 'AI Lead Generation / CRM',
    scope: ['ai-lead-generation', 'hubspot-automation', 'analytics'],
    description: 'A lead generation system connecting outreach, HubSpot automation and revenue attribution.',
    story:
      'Northbridge wanted to replace cold prospect lists with a more predictable flow of meetings. We rebuilt the lead engine in six weeks, bringing AI prospecting, HubSpot automation and analytics together. The team could finally trace which spend led to each deal.',
    result: '\u00a34.2M in net-new pipeline in two quarters.',
  },
  {
    slug: 'helio-systems',
    image: 'helio',
    alt: 'An illuminated sound wave made of aquamarine glass filaments',
    category: 'Conversational AI / Engineering',
    scope: ['ai-chatbot-development', 'backend-development', 'integration-services'],
    description: 'A conversational AI agent integrated with the systems behind customer support.',
    story:
      "Helio needed to handle more customer questions without compromising accuracy. We connected a conversational agent to the company's support systems through backend engineering and integrations. The agent can resolve routine requests autonomously.",
    result: '74% of support volume resolved autonomously.',
  },
  {
    slug: 'vantis-labs',
    image: 'vantis',
    alt: 'A fluid silver ribbon folded into a V against pale violet',
    category: 'Brand Identity / Web / Motion',
    scope: ['branding', 'web-dev', 'motion-graphics-video-editing'],
    description: 'A new brand identity and motion-led website built around the product demo.',
    story:
      'Vantis wanted a site that customers would remember. We brought the brand, web development and motion work into one project, giving people a distinctive introduction to the company and a clearer route to request a demo.',
    result: 'A 47% lift in demo conversion.',
  },
].map((project, index) => ({ ...project, ...outcomes[index] }))

export const stages = [
  [
    'Discover',
    'We talk to your team, trace the path from first visit to sale and find where customers or hours slip away.',
  ],
  [
    'Strategize',
    'We agree on the audience, the offer and what success means, then map the systems needed to get there.',
  ],
  [
    'Engineer',
    'Designers and engineers build side by side. Weekly demos give you a working product to test before launch.',
  ],
  [
    'Optimize',
    'We review conversion, customer feedback and operating costs. Each test starts with a question the data can answer.',
  ],
  [
    'Scale',
    'Once the economics hold, we expand into new markets, channels and workflows, with your team in control.',
  ],
]

export const faqs = [
  [
    'What does Augencia do?',
    'We bring AI engineering, CRM automation, search, paid media, branding, motion graphics and web development into one studio. Our teams design, build and measure the systems that connect these disciplines.',
  ],
  [
    'Which markets do you serve?',
    'From our headquarters in Lahore, we work with teams across the United Kingdom, United States, Canada, Europe, the Middle East and Pakistan. Delivery is in English, with overlap across UK, EU and North American hours.',
  ],
  [
    'What can your motion studio produce?',
    'We produce 3D motion design, product visualizations, brand animation and CGI video for commercial campaigns, from storyboarding through the final render.',
  ],
  [
    'What does an AI automation project cost?',
    'A single production workflow typically starts in the \u00a310,000 to \u00a325,000 range. We scope ongoing support, agent evaluation and larger programmes separately.',
  ],
  [
    'How soon can we get started?',
    'Within 48 working hours of receiving a complete brief, we send a written diagnosis, proposed approach and indicative budget. We confirm the next available build sprint with you.',
  ],
  [
    'Do you work with in-house teams?',
    'Yes. We work alongside marketing, revenue and engineering teams. You keep the code, accounts and data. Augencia Class also offers training on the systems we build.',
  ],
]

export const formatChange = (value: number, multiplier?: boolean) =>
  multiplier ? `${value.toFixed(1)}x` : `${value > 0 ? '+' : ''}${value.toFixed(0)}%`
