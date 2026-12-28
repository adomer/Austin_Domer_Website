// Everything the site says lives in this file.
import austin from './assets/austin.webp'
import pugs from './assets/pugs.webp'
import sf6 from './assets/project-sf6.webp'
import bikes from './assets/project-london-bikes.webp'
import pyber from './assets/project-pyber.webp'
import thisSite from './assets/project-site.webp'
import barbell from './art/barbell.svg'

export const name = 'Austin Domer'
export const intro = 'Analytics engineer, powerlifter, and chauffeur to two pugs.'
export const email = 'austin.domer81@gmail.com'
export const github = 'https://github.com/adomer'

// The address of the radio service (see radio-service/). Left empty, the site has no radio.
export const radioUrl = import.meta.env.VITE_RADIO_URL ?? 'https://austin-radio.austindomer.workers.dev'

export const projects = [
  {
    title: 'Pass report',
    text: 'Day-before snow forecast accuracy',
    // Updated every morning by the winter_roads project. A new address here also needs a change to connect-src in firebase.json.
    report: 'https://raw.githubusercontent.com/adomer/winter_roads/report/pass_report.json',
    code: 'https://github.com/adomer/winter_roads',
  },
  {
    title: 'This website',
    text: 'The city, the pass, and the car are drawn in code and driven by React.',
    image: thisSite,
    alt: 'The hairpin road on this site’s career page',
    links: [{ label: 'See the code', href: 'https://github.com/adomer/Austin_Domer_Website' }],
  },
  {
    title: 'Street Fighter 6 analysis',
    text: 'Usage and matchup trends across the Master ranks. Scraped from Capcom’s site with Python, charted in Power BI.',
    image: sf6,
    alt: 'Power BI dashboard of Street Fighter 6 character usage by rank',
    links: [{ label: 'Code and dashboard file', href: 'https://github.com/adomer/sf6AnalysisData' }],
  },
  {
    title: 'London bike sharing',
    text: 'How London rides, charted in Tableau from a Kaggle dataset.',
    image: bikes,
    alt: 'Tableau dashboard of London bike share rides',
    links: [
      {
        label: 'Open the dashboard',
        href: 'https://public.tableau.com/app/profile/austin.domer5220/viz/LondonBikeShares_16953569144440/Dashboard1?publish=yes',
      },
    ],
  },
  {
    title: 'PyBer analysis',
    text: 'Ride fares by type of city, worked out with pandas and Matplotlib. Bigger circles mean more drivers.',
    image: pyber,
    alt: 'Bubble chart of average fare against number of rides per city',
    links: [{ label: 'See the code', href: 'https://github.com/adomer/PyBer_Analysis/tree/main' }],
  },
]

// The neon signs, top to bottom. The first one takes its color from the album artwork on the radio.
// `id` is also the link to that sign, such as #the-pugs.
export const signs = [
  { id: 'start', label: 'Start line', color: 'var(--song)', icon: 'M16 28 C8 19 6 15 6 11 A10 10 0 0 1 26 11 C26 15 24 19 16 28Z M16 9 V13' },
  { id: 'projects', label: 'Projects', color: '#38e8e0', icon: 'M4 22 L12 12 L18 17 L28 5 M4 27 H28', projects: true },
  {
    id: 'the-pugs',
    label: 'The pugs',
    color: '#8df06a',
    icon: 'M10.5 5.5 L4 5 Q1.8 6.5 2.2 10 L4.6 17.5 Q9.4 13 10.5 5.5Z M21.5 5.5 L28 5 Q30.2 6.5 29.8 10 L27.4 17.5 Q22.6 13 21.5 5.5Z M10.5 5.5 H21.5 M6.2 16.5 L6.6 21.8 Q8.2 28 16 28 Q23.8 28 25.4 21.8 L25.8 16.5 M11.7 14.2 V14.8 M20.3 14.2 V14.8',
    // A filled muzzle, with the nose and mouth drawn dark on top.
    iconSolid: 'M16 17.5 Q20.7 17.5 21 21 Q21.2 24.4 16 24.4 Q10.8 24.4 11 21 Q11.3 17.5 16 17.5Z',
    iconDark: 'M14.7 19 H17.3 M16 19 V21 M12.8 22.3 Q14.6 23 16 21 Q17.4 23 19.2 22.3',
    photo: { src: pugs, alt: 'My two pugs, one black and one fawn, tilting their heads at the camera' },
    text: 'The co-pilots.',
  },
  {
    id: 'gym',
    label: 'The gym',
    color: '#ffb23e',
    icon: 'M9 7 V25 M23 7 V25 M4 11 V21 M28 11 V21 M9 16 H23',
    art: [barbell],
    text: 'Former bodybuilding competitor, active powerlifter.',
  },
  {
    id: 'hello',
    label: 'Say hello',
    color: '#f4f0ff',
    icon: 'M4 8 H28 V25 H4Z M4 9 L16 18 L28 9',
    portrait: { src: austin, alt: 'Austin Domer' },
    text: 'Data, dogs, or driving roads: I’m happy to talk about any of them.',
    contact: true,
  },
]

// The hairpins, bottom to top. `at` is how far up the road each stop sits, from 0 to 100.
// `board` is the top left corner of its road sign, in the mountain drawing's units. Keep it on the uphill side, clear of the road.
export const stops = [
  {
    at: 4,
    board: [312, 583],
    sign: 'School',
    title: 'Biology, then data',
    where: 'UC Santa Barbara and UC Berkeley',
    points: [
      'Bachelor of Science in Biology, UC Santa Barbara.',
      'Data Sciences and Data Analytics Bootcamp, UC Berkeley.',
    ],
    skills: [],
  },
  {
    at: 18.5,
    board: [480, 552],
    sign: 'Riviera Partners',
    title: 'Sales operations analyst',
    where: 'Riviera Partners',
    when: 'Nov 2021 to Sep 2023',
    points: [
      'Added processes and audits that raised data integrity in Salesforce by 30%.',
      'Built the weekly report on pipeline, financials, and KPIs for the C-suite and board.',
    ],
    skills: ['Salesforce'],
  },
  {
    at: 45,
    board: [293, 408],
    sign: 'United Site Services',
    title: 'Senior data analyst, sales',
    where: 'United Site Services',
    when: 'Nov 2023 to Sep 2026',
    points: [
      'Cut monthly scorecard work for 240+ employees from about 24 hours to 20 minutes.',
      'Led the cleanup of 240K+ open CRM opportunities, making pipeline reporting 30%+ more accurate.',
      'Built and tested the dbt and Snowflake models behind sales reporting for 250+ stakeholders.',
      'Shrank eight large Power BI models by 57% on average.',
    ],
    skills: ['dbt', 'Snowflake', 'Power BI', 'Power Automate'],
  },
  {
    at: 77,
    board: [575, 160],
    sign: 'Trusted Tech',
    title: 'Analytics engineer',
    where: 'Trusted Tech',
    when: 'present',
    points: [
      'Own the company’s dbt project end to end.',
      'Introduced incremental models, cutting high-profile run times by more than 60%.',
      'Implemented slim CI, giving other developers a dedicated environment to test their changes.',
      'Created the testing standard for new and existing models, to protect production data quality.',
      'dbt Analytics Engineering certified, October 2026.',
    ],
    skills: ['dbt', 'Fabric', 'SQL', 'Prefect', 'n8n'],
  },
  {
    at: 100,
    board: [466, -42],
    sign: 'Next',
    title: 'The road keeps going',
    where: 'What’s in the toolbox',
    points: [],
    skills: ['Claude Code', 'dbt', 'Fabric', 'Git', 'n8n', 'Power Automate', 'Power BI', 'Prefect', 'Python', 'Sigma', 'Snowflake', 'SQL', 'Tableau'],
    contact: true,
  },
]

// The stop the car climbs to on arrival.
export const currentStop = 3
