const gh = 'https://github.com/minhazur-rahman250';
export interface Scene {
  id: string;
  dots: string;
  title: string;
  lede: string;
  points: string[];
  stack: string;
  live?: string;
  code: string;
  image: string;
  alt: string;
}
export const scenes: Scene[] = [
  {
    id: 'leaf-atlas',
    dots: 'leaf',
    title: 'Leaf Atlas',
    lede: 'A grower sees a sick leaf but does not know the name of the disease. So the site starts from what they can see.',
    points: [
      '62 leaf problems with look-alikes, first steps and prevention',
      'Records from 235 countries and territories, with the source for each',
      'Works without JavaScript, because fields have weak signal',
    ],
    stack: 'Astro, TypeScript, GBIF open data',
    live: 'https://minhazur-rahman250.github.io/leaf-atlas/',
    code: `${gh}/leaf-atlas`,
    image: 'leaf-atlas',
    alt: 'Leaf Atlas home page with sixteen drawn leaves to choose from',
  },
  {
    id: 'shumari',
    dots: 'bangladesh',
    title: 'Shumari',
    lede: 'The Bangladesh census in one application: official 2022 results for 64 districts, and tools for counting households offline.',
    points: [
      'The district figures add up to the official count: 165,158,616 people',
      'PostgreSQL itself hides one district’s homes from another',
      'English and Bangla, with a map, rankings and CSV export',
    ],
    stack: 'NestJS, React, PostgreSQL, Docker',
    live: 'https://minhazur-rahman250.github.io/shumari-census/',
    code: `${gh}/shumari-census`,
    image: 'shumari',
    alt: 'Shumari map of Bangladesh shaded by literacy rate',
  },
  {
    id: 'shakkhi',
    dots: 'finger',
    title: 'Shakkhi',
    lede: 'Voters in Bangladesh get ink on a finger. If someone was stopped from voting, this app turns their proof into a checked public report and a case file.',
    points: [
      'Nothing is published until two reviewers agree, and the database enforces it',
      'Statements and evidence are encrypted and cannot be swapped unnoticed',
      'Not online on purpose: real accusations need a responsible organisation first',
    ],
    stack: 'SvelteKit, PostgreSQL, AES-256-GCM',
    code: `${gh}/voter-witness`,
    image: 'shakkhi',
    alt: 'Shakkhi home page asking: No ink on your finger?',
  },
];
export const briefs = [
  {
    client: 'Acme Textiles',
    problem: 'Paper leave slips for 120 factory workers',
    built: 'Leave requests with live balances, one-step approval and a PDF letter in Bangla or English',
    url: `${gh}/fde-project-bs23/tree/hr-project`,
  },
  {
    client: 'Acme Blooms',
    problem: 'Wedding enquiries lost between phone calls',
    built: 'One lead for each phone number, and the money expected at each step',
    url: `${gh}/fde-project-bs23/tree/crm-project/module-1-leads-and-pipeline`,
  },
  {
    client: 'Acme Tees',
    problem: 'Salespeople forgot promised calls',
    built: 'What is overdue, due today and next, with handover between people',
    url: `${gh}/fde-project-bs23/tree/crm-project/module-2-sales-follow-ups`,
  },
  {
    client: 'Acme Furniture',
    problem: 'Prices changed after customers saw them',
    built: 'Quotation versions that lock when sent, and approval above ৳1,00,000',
    url: `${gh}/fde-project-bs23/tree/crm-project/module-3-quotations`,
  },
];
/** Which tool was used where. Only things that can be checked in the linked code. */
export const used: [string, string[]][] = [
  ['TypeScript', ['Leaf Atlas', 'Shumari', 'Shakkhi', 'Client briefs', 'Learning platform', 'NexifyStore']],
  ['PostgreSQL', ['Shumari', 'Shakkhi', 'Client briefs', 'Learning platform', 'NexifyStore']],
  ['NestJS', ['Shumari', 'Client briefs', 'Learning platform', 'NexifyStore']],
  ['React and Next.js', ['Shumari', 'Client briefs', 'NexifyStore']],
  ['Svelte and Astro', ['Shakkhi', 'Leaf Atlas']],
  ['Go', ['Notification service']],
  ['Docker', ['Shumari', 'Shakkhi', 'Client briefs']],
  ['Playwright', ['Leaf Atlas', 'Shumari', 'Shakkhi', 'Client briefs']],
];
export const more = [
  {
    name: 'NexifyStore',
    what: 'A shop for buyers, sellers, suppliers and admins, built by a team of four',
    url: `${gh}/NexifyStore-APWB-Backend`,
  },
  {
    name: 'Learning platform',
    what: 'Courses and teaching tools on NestJS and PostgreSQL',
    url: `${gh}/nextjs_-_golang-merge`,
  },
  {
    name: 'Notification service',
    what: 'A small Go service that other systems call',
    url: `${gh}/notification-service`,
  },
];
