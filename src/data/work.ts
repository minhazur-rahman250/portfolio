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
  /** Left out when a project has no screen of its own. */
  image?: string;
  alt?: string;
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
    id: 'nexifystore',
    dots: 'bag',
    title: 'NexifyStore',
    lede: 'A shop where every product says what it is made of and what to do with it after use. It started as a university project by a team of four. I came back to close its security holes and finish it.',
    points: [
      'Buyers, sellers, suppliers and an administrator, each with their own area',
      'Two people cannot buy the same last piece, even in the same second',
      'The tests try real attacks: forged sign-ins, changed prices, other people’s orders',
    ],
    stack: 'Next.js, NestJS, PostgreSQL, Docker',
    code: `${gh}/NexifyStore-APWB-Frontend`,
    image: 'nexifystore',
    alt: 'NexifyStore shop page with drawn products on coloured tiles',
  },
  {
    id: 'learning',
    dots: 'book',
    title: 'Learning platform',
    lede: 'Teachers write courses, students take them, and two systems in two languages do the work together.',
    points: [
      'NestJS keeps the accounts, courses and progress of each student',
      'A separate Go service makes PDF certificates and answers course search',
      'If the Go service stops, students can still sign in and enrol',
    ],
    stack: 'NestJS, Go, PostgreSQL',
    code: `${gh}/nextjs_-_golang-merge`,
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
  ['TypeScript', ['Leaf Atlas', 'Client briefs', 'Learning platform', 'NexifyStore']],
  ['PostgreSQL', ['Client briefs', 'Learning platform', 'NexifyStore', 'Notification service']],
  ['NestJS', ['Client briefs', 'Learning platform', 'NexifyStore']],
  ['React and Next.js', ['Client briefs', 'NexifyStore']],
  ['Astro', ['Leaf Atlas']],
  ['Go', ['Notification service']],
  ['Docker', ['NexifyStore', 'Client briefs']],
  ['Playwright', ['Leaf Atlas', 'NexifyStore', 'Client briefs']],
];
export const more = [
  {
    name: 'NexifyStore API',
    what: 'The server behind the shop, with a table of what was unsafe and how it was fixed',
    url: `${gh}/NexifyStore-APWB-Backend`,
  },
  {
    name: 'Notification service',
    what: 'The Go half of the learning platform',
    url: `${gh}/notification-service`,
  },
];
