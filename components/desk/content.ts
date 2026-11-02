// Everything the room shows lives here, so the 3D scene and the plain
// version read from the same source. Text in [brackets] is placeholder copy
// waiting on real info.

export type SectionId =
  | "about"
  | "experience"
  | "projects"
  | "skills"
  | "music"
  | "gym"
  | "interests"
  | "ducks"
  | "contact";

export type Link = { label: string; href: string };

export type Entry = {
  heading: string;
  meta?: string;
  text?: string;
  /** Short bullet points under the text. */
  points?: string[];
  links?: Link[];
};

export type Section = {
  id: SectionId;
  /** The object in the room that opens this section. */
  object: string;
  title: string;
  intro: string;
  entries?: Entry[];
  tags?: string[];
  links?: Link[];
};

export const profile = {
  name: "Peli Rax",
  email: "me@pelirax.com",
  website: "https://pelirax.com",
  title: "Software engineer",
  summary: "Software engineer in Texas · Open to full-time roles",
  links: [
    { label: "GitHub", href: "https://github.com/PeliRax" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/pelirax/" },
  ] satisfies Link[],
};

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  /** What an employer should take away: what was built and the hard parts. */
  highlights: string[];
  role: string;
  stack: string[];
  timeline: string;
  builtWith?: string;
  live?: Link;
  /** A screenshot of the live product. Optional until there is one. */
  image?: { src: string; width: number; height: number; alt: string };
};

/**
 * Featured work, in display order. Used by the portfolio page's Work section and
 * the room's Projects tab (the laptop), which both lay each project out the
 * same way: header, screenshot, overview, "What I did", and details.
 */
export const projects: Project[] = [
  {
    slug: "wisegames",
    name: "Wisegames",
    tagline: "Fourteen daily learning games, live in two weeks.",
    summary:
      "Wisegames gives everyone the same short puzzle each day in fourteen games, and every round ends by teaching the player something real. Parliament adds online party play for up to eight friends, each with an owl of their own. It's free, needs no account and tracks no one.",
    highlights: [
      "Took fourteen daily games and an eighteen-game online party mode from the first daily puzzle to public launch in two weeks.",
      "Built server-authoritative multiplayer on Cloudflare Durable Objects: the server checks every answer, owns the clocks and scoring, and keeps answers private until the round ends.",
      "Turned open data from Wikidata, WordNet, Natural Earth and Wikimedia Commons into 51,780 answers across 378 categories, with checksums and a review of every change.",
      "Tracked down a Workers runtime quirk that made 1,094 date-based answers wrong online, and brought it to zero.",
      "32 test suites, including a 365-day simulation of every game, plus 307 attack-style security checks. No accounts, trackers or third-party scripts.",
    ],
    role: "Solo project: product, design and engineering",
    stack: ["Next.js 16", "React 19", "TypeScript", "Cloudflare Workers", "Durable Objects"],
    timeline: "First daily puzzle 3 Oct 2026, public launch 17 Oct, ongoing",
    live: { label: "wisegames.gg", href: "https://wisegames.gg" },
    image: {
      src: "/images/work/wisegames/home.webp",
      width: 1264,
      height: 790,
      alt: "The Wisegames home page: “A little curiosity. Every day.” beside a ring of game icons.",
    },
  },
  {
    slug: "toybox-studio",
    name: "ToyBox Studio",
    tagline: "A browser music studio for building, sharing and remixing tracks.",
    summary:
      "ToyBox Studio is a browser-based music studio where you build arrangements with animated performers, edit note patterns and share what you make. It comes with 108 synthesized instruments, 324 patterns and 20 editable example arrangements. You can compose without signing in, then sign in to save private drafts, publish tracks or create remixes that credit the original.",
    highlights: [
      "Kept audio scheduling out of React: one shared transport clock drives all eight performers, and sound changes wait for the next beat or bar.",
      "Built sign-in, track storage and sharing with Clerk, Cloudflare Pages Functions and D1: private drafts, public discovery, and remixes that keep credit to the original.",
      "Rejected stale saves and enforced storage limits under concurrent requests with server-side ownership checks, version-checked updates and atomic SQL.",
      "Kept work safe across accounts: an unfinished arrangement survives sign-in, and delayed responses can't carry private state into a different account.",
      "68 unit tests, 192 API checks against isolated databases and test accounts, and an offline audio harness that renders 432 patterns to catch silence, invalid samples and excessive output.",
    ],
    role: "Personal full-stack project",
    stack: ["TypeScript", "React", "Next.js", "Tone.js", "Zustand", "Cloudflare Pages Functions", "D1 (SQLite)", "Clerk"],
    timeline: "Released October 2026",
    live: { label: "thetoybox.studio", href: "https://thetoybox.studio" },
    image: {
      src: "/images/work/toybox-studio/stage.webp",
      width: 1280,
      height: 760,
      alt: "The ToyBox Studio stage: seven animated performers playing the Neon Postcard example beat.",
    },
  },
];

export const sections: Record<SectionId, Section> = {
  about: {
    id: "about",
    object: "Bookshelf",
    title: "Background",
    intro:
      "I'm a software engineer in Texas with a degree in computer science, focused on software engineering.",
    entries: [
      {
        heading: "B.S. Computer Science",
        meta: "West Texas A&M University · 2024",
        text: "Software engineering focus.",
      },
    ],
  },
  experience: {
    id: "experience",
    object: "Monitor",
    title: "Experience",
    intro:
      "Four years building production web and mobile apps in React, TypeScript, C#/.NET and SQL, from intern to lead developer.",
    entries: [
      {
        heading: "Software Engineer · Scaly Bones LLC",
        meta: "Jan 2023 – now",
        text: "Full-stack work on client web apps and the company's mobile apps, in React, TypeScript, C#/ASP.NET Core and SQL Server.",
        points: [
          "Lead developer on two client products, end to end.",
          "Led a legacy ASP.NET app's move to React and TypeScript on an ASP.NET Core API.",
          "Own the company's React Native apps, through App Store and Google Play releases.",
        ],
      },
      {
        heading: "Software Engineering Intern · Scaly Bones LLC",
        meta: "Jan 2022 – Dec 2022",
        text: "Promoted to Software Engineer in January 2023.",
      },
      {
        heading: "End User Support · West Texas A&M University",
        meta: "Jan 2021 – Dec 2023",
        text: "Part-time IT support for faculty while studying.",
      },
    ],
  },
  projects: {
    id: "projects",
    object: "Laptop",
    title: "Projects",
    // The projects themselves come from `projects` above.
    intro: "Things I've built, and the decisions behind them.",
    links: [{ label: "More on GitHub", href: "https://github.com/PeliRax" }],
  },
  skills: {
    id: "skills",
    object: "Sticky notes",
    title: "Skills",
    intro: "What I reach for, and where I've used it.",
    tags: [
      "React",
      "TypeScript",
      "Next.js",
      "React Native",
      "C#",
      "ASP.NET Core",
      "Entity Framework Core",
      "SQL Server",
      "PostgreSQL",
      "Cloudflare Workers",
      "xUnit",
      "Vitest",
      "Godot",
    ],
    entries: [
      {
        heading: "React and TypeScript",
        text: "Client web apps at work, plus Wisegames and ToyBox Studio.",
      },
      {
        heading: "C# and ASP.NET Core",
        text: "Web APIs at work, with EF Core migrations and xUnit tests.",
      },
      {
        heading: "SQL",
        text: "SQL Server at work, and Cloudflare D1 behind ToyBox Studio's saves and sharing.",
      },
    ],
  },
  music: {
    id: "music",
    object: "MIDI keyboard",
    title: "Music",
    intro:
      "I mess around with synth sound design in Serum and FL Studio. Mostly electronic and hip hop, but I'm not picky.",
    entries: [
      { heading: "Sound design", meta: "Serum · FL Studio" },
      { heading: "On repeat", text: "Skrillex, Guardin, 6 Dogs, Diplo, Fred again.., and Mac Miller" },
      { heading: "Coding playlist", text: "Brain Food, one of Spotify's own playlists" },
      {
        heading: "Favorite tracks",
        text: "Dissolve by Liquid Stranger, Everything All at Once by G Jones, Ryat by ATTLAS, and Don't.Be.Afraid by DVLTVN",
      },
    ],
  },
  gym: {
    id: "gym",
    object: "Weights & stretching bands",
    title: "Training",
    intro:
      "Eight years of lifting, and I prefer to lift heavy. I don't compete, and I'm big on stretching. The gym taught me what matters in code too: consistency, and showing up.",
    entries: [
      { heading: "Bench", meta: "365 lb" },
      { heading: "Squat", meta: "455 lb" },
      { heading: "Deadlift", meta: "515 lb" },
    ],
  },
  interests: {
    id: "interests",
    object: "Bookshelf & games",
    title: "Interests",
    intro:
      "When I'm not coding, I'm usually reading: religious texts from all over the world, math, astrophysics, and the occasional novel like The Giver.",
    entries: [
      {
        heading: "Religious studies",
        text: "The bookshelf is mostly religious texts from different traditions.",
      },
      { heading: "Math and astrophysics", text: "The night sky out the window is not an accident." },
      {
        heading: "Games",
        text: "FromSoftware games like Elden Ring, plus Destiny, Minecraft, and Zelda.",
      },
    ],
  },
  ducks: {
    id: "ducks",
    object: "Duck shelf",
    title: "Duck hunt",
    intro:
      "I debug by explaining my code to rubber ducks, and people keep giving me more. Ten different-colored ducks are hiding around this room. Find them and they'll move onto this shelf.",
  },
  contact: {
    id: "contact",
    object: "Rubber duck",
    title: "Talk to the duck",
    intro: "Recruiter, fellow developer, or just want to say hi? Explain your problem to the duck.",
    links: profile.links,
  },
};

/** Shared hierarchy for navigation, object panels, and the plain version. */
export const sectionGroups = [
  { id: "work", title: "Work", sections: ["experience", "projects", "skills"] },
  { id: "about", title: "About me", sections: ["about", "music", "gym", "interests"] },
  { id: "contact", title: "Contact", sections: ["contact"] },
] as const satisfies readonly { id: string; title: string; sections: readonly SectionId[] }[];

export function getSectionGroup(id: SectionId) {
  return sectionGroups.find((group) => group.sections.some((section) => section === id));
}

/** Object hints show where a click lands within the portfolio. */
export function sectionLabel(id: SectionId) {
  const group = getSectionGroup(id);
  return group && group.sections.length > 1
    ? `${group.title} · ${sections[id].title}`
    : group?.title ?? sections[id].title;
}
