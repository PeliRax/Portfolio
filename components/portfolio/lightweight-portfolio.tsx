import type { Ref } from "react";
import { profile, projects, sections, type Section } from "../desk/content";
import { CONTACT_FORM_ENABLED, ContactForm } from "./contact-form";
import { VantaBirds } from "./vanta-birds";
import styles from "./portfolio.module.css";

function DuckMark() {
  return (
    <svg viewBox="0 0 144 132" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="portfolio-duck-body" x1="47" y1="24" x2="90" y2="123" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset=".55" stopColor="#f2eef9" />
          <stop offset="1" stopColor="#c9bada" />
        </linearGradient>
        <linearGradient id="portfolio-duck-wing" x1="48" y1="74" x2="57" y2="102" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#ddd3eb" />
        </linearGradient>
      </defs>
      <path d="M27 68C20 63 16 53 18 48C26 55 37 56 48 57C53 57 55 53 53 49C49 44 48 37 50 31C53 18 65 11 79 12C94 13 104 24 104 39C104 49 99 56 93 61C92 65 95 68 100 72C110 80 113 87 111 95C108 112 89 121 65 121C37 121 17 108 17 89C17 80 22 72 27 68Z" fill="url(#portfolio-duck-body)" />
      <path d="M36 78C47 71 64 74 77 85C69 102 46 105 35 92C31 87 31 82 36 78Z" fill="url(#portfolio-duck-wing)" stroke="#c7bad8" strokeWidth="1.5" />
      <path d="M59 30C62 22 70 18 78 19" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
      <path d="M99 43C106 41 112 44 119 45C126 46 131 48 131 52C131 57 114 61 102 56C98 54 97 47 99 43Z" fill="#e79539" />
      <path d="M99 42C107 40 114 44 122 45C128 46 132 48 131 51C130 55 110 55 101 52C98 51 97 45 99 42Z" fill="#ffc16c" />
      <circle cx="90" cy="35" r="4" fill="#21182d" />
      <circle cx="91" cy="33.8" r="1.25" fill="#ffffff" />
    </svg>
  );
}

const isPlaceholder = (text?: string) => !!text && text.includes("[");
/** "365 lb" → ["365", "lb"] */
const FIGURE = /^(\d[\d,.]*)\s*(\S*)$/;

function AboutRow({ section }: { section: Section }) {
  const facts = (section.entries ?? []).filter((entry) => !isPlaceholder(entry.heading));
  const figures = facts.length > 0 && facts.every((entry) => !entry.text && FIGURE.test(entry.meta ?? ""));
  return (
    <article className={styles.aboutRow}>
      <h3>{section.title}</h3>
      <div>
        <p>{section.intro}</p>
        {figures ? (
          <dl className={styles.figures}>
            {facts.map((entry) => {
              const [, value, unit] = entry.meta!.match(FIGURE)!;
              return (
                <div key={entry.heading}>
                  <dt>{entry.heading}</dt>
                  <dd>{value}{unit && <span>{unit}</span>}</dd>
                </div>
              );
            })}
          </dl>
        ) : (
          facts.length > 0 && (
            <dl className={styles.facts}>
              {facts.map((entry) => (
                <div key={entry.heading}>
                  <dt>{entry.heading}</dt>
                  <dd>{[entry.meta, entry.text].filter((text) => text && !isPlaceholder(text)).join(". ")}</dd>
                </div>
              ))}
            </dl>
          )
        )}
      </div>
    </article>
  );
}

export function LightweightPortfolio({ onExplore, exploreRef, notice }: {
  onExplore: () => void;
  exploreRef: Ref<HTMLButtonElement>;
  notice: string;
}) {
  const github = profile.links[0];
  return (
    <div className={styles.page}>
      <VantaBirds className={styles.birds} />
      <a className={styles.skip} href="#portfolio-content">Skip to content</a>
      <header className={styles.header}>
        <a href="#top" className={styles.wordmark} aria-label="Peli Rax, top of page">pr<span>.</span></a>
        <nav aria-label="Portfolio sections">
          <a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="portfolio-content" className={styles.main}>
        <section id="top" className={styles.hero} aria-labelledby="intro-title">
          <p className={styles.status}><span className={styles.statusDot} /> Based in Texas, open to full-time roles</p>
          <h1 id="intro-title">Peli Rax<span>Software engineer.</span></h1>
          <p className={styles.intro}>I build for the web,<br />and tinker with games on the side.</p>
          <p className={styles.description}>Four years building production web and mobile apps in React, TypeScript, C#/.NET and SQL, from intern to lead developer. Here&apos;s a little of what I do, and who I am outside the editor.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#work">Take a look around</a>
            <a className={styles.textLink} href={`mailto:${profile.email}`}>Say hello</a>
          </div>
        </section>

        <aside className={styles.roomBand} aria-labelledby="room-title">
          <div className={styles.duck}><DuckMark /></div>
          <div>
            <h2 id="room-title">Pull up a chair.</h2>
            <p>Look around my desk, play the keyboard, and find all ten ducks. It&apos;s an optional 3D version of this page.</p>
          </div>
          <button ref={exploreRef} className={styles.roomButton} onClick={onExplore}>Explore the 3D room</button>
        </aside>
        {notice && <p role="status" className={styles.notice}>{notice}</p>}

        <section id="work" className={styles.section} aria-labelledby="work-title">
          <h2 id="work-title" className={styles.sectionTitle}>At the keyboard.</h2>
          <div className={styles.experience}>
            <h3>Experience</h3>
            {sections.experience.entries?.filter((entry) => !isPlaceholder(entry.heading)).map((entry) => (
              <article key={entry.heading} className={styles.job}>
                <header>
                  <h4>{entry.heading}</h4>
                  {entry.meta && <span>{entry.meta}</span>}
                </header>
                {entry.text && <p>{entry.text}</p>}
                {entry.points && <ul className={styles.highlights}>{entry.points.map((point) => <li key={point}>{point}</li>)}</ul>}
              </article>
            ))}
          </div>
          <h3 className={styles.projectsTitle}>Projects</h3>
          <div className={styles.projects}>
            {projects.map((project) => (
              <article key={project.slug} className={styles.project} aria-labelledby={`project-${project.slug}`}>
                <header className={styles.projectHeader}>
                  <div>
                    <h3 id={`project-${project.slug}`}>{project.name}</h3>
                    <p className={styles.tagline}>{project.tagline}</p>
                  </div>
                  {project.live && (
                    <a className={styles.textLink} href={project.live.href} target="_blank" rel="noopener noreferrer">
                      {project.live.label} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </header>
                {project.image && (
                  <figure className={styles.projectShot}>
                    <img src={project.image.src} width={project.image.width} height={project.image.height} loading="lazy" decoding="async" alt={project.image.alt} />
                  </figure>
                )}
                <div className={styles.projectBody}>
                  <div>
                    <p className={styles.projectSummary}>{project.summary}</p>
                    <h4>What I did</h4>
                    <ul className={styles.highlights}>{project.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
                  </div>
                  <dl className={styles.projectFacts}>
                    <div><dt>Role</dt><dd>{project.role}</dd></div>
                    <div><dt>Timeline</dt><dd>{project.timeline}</dd></div>
                    <div><dt>Stack</dt><dd><ul className={styles.tags}>{project.stack.map((tech) => <li key={tech}>{tech}</li>)}</ul></dd></div>
                    {project.builtWith && <div><dt>Built with</dt><dd>{project.builtWith}</dd></div>}
                  </dl>
                </div>
              </article>
            ))}
          </div>
          <div className={styles.workNote}>
            <p>More of my code is on GitHub.</p>
            <a className={styles.textLink} href={github.href} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          </div>
          <div className={styles.toolkit}>
            <h3>Toolkit</h3>
            <ul className={styles.tags}>{sections.skills.tags?.filter((tag) => !isPlaceholder(tag)).map((tag) => <li key={tag}>{tag}</li>)}</ul>
          </div>
        </section>

        <section id="about" className={styles.section} aria-labelledby="about-title">
          <h2 id="about-title" className={styles.sectionTitle}>Away from the screen.</h2>
          <p className={styles.aboutIntro}>{sections.about.intro}</p>
          <div className={styles.aboutList}>{[sections.music, sections.gym, sections.interests].map((section) => <AboutRow key={section.id} section={section} />)}</div>
        </section>

        <section id="contact" className={`${styles.section} ${styles.contact}`} aria-labelledby="contact-title">
          <h2 id="contact-title" className={styles.sectionTitle}>Talk to the duck.<span>I&apos;ll get the message.</span></h2>
          <p>Have a role in mind, a project to talk through, or just want to say hi?</p>
          <a className={styles.email} href={`mailto:${profile.email}`}>{profile.email}</a>
          {CONTACT_FORM_ENABLED && <ContactForm />}
          <div className={styles.socials}>{profile.links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span></a>)}</div>
        </section>
      </main>
      <footer className={styles.footer}><span>© {new Date().getFullYear()} {profile.name}</span><span>Have a good day <span aria-hidden="true">✳</span></span></footer>
    </div>
  );
}
