"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT_FORM_ENABLED, ContactForm } from "../portfolio/contact-form";
import * as Tabs from "@radix-ui/react-tabs";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import {
  getSectionGroup,
  profile,
  projects,
  sectionGroups,
  sections,
  type Entry,
  type Link,
  type Project,
  type Section,
  type SectionId,
} from "./content";

export type DuckProgress = { found: number; total: number };

// Text in [brackets] in content.ts is placeholder copy. Public views never
// show it: partial placeholders are dropped, and a section with nothing real
// left gets a short "coming soon" note instead.
const PLACEHOLDER = /\[[^\]]*\]/;
const real = (text?: string) => (text && !PLACEHOLDER.test(text) ? text : undefined);

function realEntries(entries: Entry[] = []) {
  return entries
    .filter((entry) => real(entry.heading))
    .map((entry) => ({
      heading: entry.heading,
      meta: real(entry.meta),
      text: real(entry.text),
      points: entry.points?.filter((point) => real(point)),
      links: entry.links,
    }))
    .filter((entry) => entry.meta || entry.text);
}

const COMING_SOON: Partial<Record<SectionId, string>> = {
  experience: "Role details are coming soon. In the meantime, my code is on GitHub.",
  projects: "Project write-ups are coming soon. In the meantime, my code is on GitHub.",
};

/** "365 lb" → ["365", "lb"]: entries that are only a number read better as figures. */
const FIGURE = /^(\d[\d,.]*)\s*(\S*)$/;

// Links open in a new tab, so leaving to read something never loses your place in the room.
function Links({ links, className = "mt-6" }: { links: Link[]; className?: string }) {
  return (
    <ul className={`${className} flex flex-wrap gap-x-6`}>
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-violet-200 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            {link.label}
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** One project laid out like the portfolio page: header, screenshot, overview, what I did, details. */
function ProjectDetails({ project, Name }: { project: Project; Name: "h3" | "h4" }) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <Name className="text-xl font-semibold tracking-tight">{project.name}</Name>
        {project.live && (
          <a
            href={project.live.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-violet-200 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            {project.live.label}
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
      <p className="text-[15px] leading-6 text-violet-100/90">{project.tagline}</p>
      {project.image && (
        <img
          src={project.image.src}
          width={project.image.width}
          height={project.image.height}
          alt={project.image.alt}
          loading="lazy"
          decoding="async"
          className="mt-4 h-auto w-full rounded-lg ring-1 ring-white/10"
        />
      )}
      <p className="mt-4 text-sm leading-6 text-white/70">{project.summary}</p>

      <p className="mt-6 text-[13px] font-medium text-white/55">What I did</p>
      <ul className="mt-2 space-y-2">
        {project.highlights.map((point) => (
          <li
            key={point}
            className="relative pl-4 text-sm leading-6 text-white/75 before:absolute before:left-0 before:top-[0.6rem] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#a855f7]/70"
          >
            {point}
          </li>
        ))}
      </ul>

      <dl className="mt-6 grid gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
        <div>
          <dt className="text-[12px] text-white/50">Role</dt>
          <dd className="mt-0.5 text-white/85">{project.role}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-white/50">Timeline</dt>
          <dd className="mt-0.5 text-white/85">{project.timeline}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-white/50">Stack</dt>
          <dd className="mt-1.5">
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <li key={tech} className="rounded-md bg-violet-300/[0.09] px-2 py-0.5 text-[13px] text-violet-100/85">
                  {tech}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        {project.builtWith && (
          <div>
            <dt className="text-[12px] text-white/50">Built with</dt>
            <dd className="mt-0.5 text-white/85">{project.builtWith}</dd>
          </div>
        )}
      </dl>
    </>
  );
}

/** The plain view keeps every project on one page. */
function ProjectList() {
  return (
    <div className="mt-6">
      {projects.map((project) => (
        <article key={project.slug} className="border-t border-white/10 py-7 first:pt-6">
          <ProjectDetails project={project} Name="h4" />
        </article>
      ))}
    </div>
  );
}

/**
 * The room's panel shows one project at a time. The switcher stays pinned to
 * the top while you read, and each project ends with a link to the next, so
 * moving between them never means scrolling past the one before.
 */
function ProjectTabs() {
  const [active, setActive] = useState(projects[0].slug);
  const [pinned, setPinned] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const next = projects[(projects.findIndex((project) => project.slug === active) + 1) % projects.length];

  // The switcher only gets a backdrop once it's pinned and text scrolls beneath it.
  useEffect(() => {
    const scroller = marker.current?.closest("[data-panel-scroll]");
    if (!marker.current || !scroller) return;
    const observer = new IntersectionObserver(
      ([entry]) => setPinned(!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0)),
      { root: scroller },
    );
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, []);

  const show = (slug: string) => {
    setActive(slug);
    // If the reader is partway down a project, start the new one at its top.
    const scroller = root.current?.closest("[data-panel-scroll]");
    if (!root.current || !scroller) return;
    const offset = root.current.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    if (offset < 0) scroller.scrollTop += offset;
  };

  return (
    <Tabs.Root ref={root} value={active} onValueChange={show} className="mt-3">
      <div ref={marker} className="h-px" aria-hidden="true" />
      <Tabs.List
        aria-label="Projects"
        data-pinned={pinned}
        className="sticky top-0 z-10 -mx-6 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2 border-b border-transparent px-6 py-3 transition-colors md:-mx-8 md:px-8 data-[pinned=true]:border-white/10 data-[pinned=true]:bg-[#0d0c12]/95 data-[pinned=true]:backdrop-blur"
      >
        {projects.map((project) => (
          <Tabs.Trigger
            key={project.slug}
            value={project.slug}
            className="group min-h-11 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-left transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 data-[state=active]:border-[#a855f7]/70 data-[state=active]:bg-[#a855f7]/[0.08] data-[state=active]:shadow-[0_0_14px_-4px_rgba(168,85,247,0.6)]"
          >
            <span className="block truncate text-sm font-semibold text-white/70 group-data-[state=active]:text-white">{project.name}</span>
            <span className="block truncate text-xs text-white/45">{project.live?.label ?? project.role}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {projects.map((project) => (
        <Tabs.Content
          key={project.slug}
          value={project.slug}
          className="rounded-sm pt-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300"
        >
          <ProjectDetails project={project} Name="h3" />
          {projects.length > 1 && (
            <button
              onClick={() => show(next.slug)}
              className="mt-6 flex min-h-14 w-full items-center justify-between gap-4 rounded-xl border border-white/10 px-4 py-3 text-left transition-colors hover:border-white/25 hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              <span>
                <span className="block text-[12px] text-white/50">Next project</span>
                <span className="block text-[15px] font-semibold">{next.name}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-violet-200" aria-hidden="true" />
            </button>
          )}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

function Key({ children }: { children: string }) {
  return (
    <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-md border border-white/15 bg-white/[0.04] px-1.5 font-mono text-[11px] text-white/80 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]">
      {children}
    </kbd>
  );
}

function SectionBody({
  section,
  ducks,
  soundOn,
  inPanel,
}: {
  section: Section;
  ducks: DuckProgress;
  soundOn: boolean;
  inPanel: boolean;
}) {
  const entries = realEntries(section.entries);
  const tags = section.tags?.filter((tag) => real(tag));
  const figures = entries.length > 0 && entries.every((entry) => !entry.text && FIGURE.test(entry.meta ?? ""));
  const comingSoon = (section.entries?.length ?? 0) > 0 && entries.length === 0 ? COMING_SOON[section.id] : undefined;
  const links = section.links ?? (comingSoon ? [profile.links[0]] : undefined);
  const intro = real(section.intro);

  return (
    <>
      {intro && <p className="text-[15px] leading-7 text-white/75">{intro}</p>}

      {inPanel && section.id === "music" && (
        <p className="mt-5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] leading-6 text-white/55">
          {soundOn ? "Click the keys, or play" : "Sound is off. Play a key to turn it on, or use"} <Key>A</Key>
          to <Key>;</Key> on your keyboard.
        </p>
      )}

      {section.id === "ducks" && (
        <div className="mt-7">
          <p className="text-[28px] font-semibold tabular-nums tracking-tight">
            {ducks.found}
            <span className="text-base font-normal tracking-normal text-white/50"> of {ducks.total} found</span>
          </p>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#a855f7] shadow-[0_0_10px_#a855f7] transition-[width] duration-300"
              style={{ width: `${(ducks.found / ducks.total) * 100}%` }}
            />
          </div>
          {(ducks.found === 0 || ducks.found === ducks.total) && (
            <p className="mt-3 text-sm leading-6 text-white/60">
              {ducks.found === ducks.total
                ? "You found every duck. That's some serious debugging."
                : "Look on shelves, beside the equipment, and around the desks."}
            </p>
          )}
        </div>
      )}

      {tags && tags.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="rounded-md bg-violet-300/[0.09] px-2.5 py-1 text-[13px] text-violet-100/85">
              {tag}
            </li>
          ))}
        </ul>
      )}

      {figures ? (
        <dl className="mt-7 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10">
          {entries.map((entry) => {
            const [, value, unit] = entry.meta!.match(FIGURE)!;
            return (
              <div key={entry.heading} className="flex flex-col-reverse px-4 py-4 first:pl-0">
                <dt className="mt-1 text-[13px] text-white/55">{entry.heading}</dt>
                <dd className="text-[28px] font-semibold tabular-nums tracking-tight">
                  {value}
                  {unit && <span className="ml-1 text-sm font-normal tracking-normal text-white/50">{unit}</span>}
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        entries.length > 0 && (
          <dl className="mt-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {entries.map((entry) => (
              <div key={entry.heading} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-4">
                <dt className="text-[15px] font-medium">{entry.heading}</dt>
                {entry.meta && <dd className="self-baseline text-[13px] tabular-nums text-white/50">{entry.meta}</dd>}
                {entry.text && <dd className="col-span-2 mt-1.5 text-sm leading-6 text-white/65">{entry.text}</dd>}
                {entry.points && entry.points.length > 0 && (
                  <dd className="col-span-2 mt-3">
                    <ul className="space-y-2">
                      {entry.points.map((point) => (
                        <li key={point} className="relative pl-4 text-sm leading-6 text-white/70 before:absolute before:left-0 before:top-[0.6rem] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#a855f7]/70">
                          {point}
                        </li>
                      ))}
                    </ul>
                  </dd>
                )}
                {entry.links && entry.links.length > 0 && (
                  <dd className="col-span-2">
                    <Links links={entry.links} className="mt-1" />
                  </dd>
                )}
              </div>
            ))}
          </dl>
        )
      )}

      {section.id === "projects" && (inPanel ? <ProjectTabs /> : <ProjectList />)}

      {comingSoon && <p className="mt-6 text-sm leading-6 text-white/60">{comingSoon}</p>}

      {section.id === "contact" && !CONTACT_FORM_ENABLED && (
        <a
          href={`mailto:${profile.email}`}
          className="mt-6 inline-flex min-h-11 items-center text-xl font-medium text-violet-100 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
        >
          {profile.email}
        </a>
      )}

      {links && <Links links={links} />}

      {section.id === "contact" && CONTACT_FORM_ENABLED && <ContactForm />}
    </>
  );
}

type PanelProps = { ducks: DuckProgress; soundOn: boolean };

// Keep md:w-[420px] in sync with PANEL_WIDTH in layout.ts.
export function InfoPanel({ section, ducks, soundOn, onClose, onSelect }: PanelProps & {
  section: Section;
  onClose: () => void;
  onSelect: (id: SectionId) => void;
}) {
  const group = getSectionGroup(section.id);
  const title = group?.title ?? section.title;
  const scrollArea = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollArea.current) scrollArea.current.scrollTop = 0;
  }, [section.id]);

  return (
    <motion.aside
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      aria-labelledby="panel-title"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[58%] flex-col overflow-hidden rounded-t-2xl bg-[#0d0c12]/[0.96] text-white backdrop-blur-xl md:inset-x-auto md:top-0 md:right-0 md:h-full md:w-[420px] md:rounded-none"
    >
      {/* The panel's lit edge: the same purple LED strip that runs under the room's shelves. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#a855f7] to-transparent shadow-[0_0_14px_1px_rgba(168,85,247,0.55)] md:inset-x-auto md:inset-y-0 md:left-0 md:h-auto md:w-px md:bg-linear-to-b"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.14),transparent_70%)] md:inset-x-auto md:inset-y-0 md:left-0 md:h-auto md:w-40 md:bg-[radial-gradient(ellipse_at_left,rgba(168,85,247,0.12),transparent_70%)]"
      />

      <div className="relative shrink-0 px-6 pt-5 md:px-8 md:pt-7">
        <button
          onClick={onClose}
          className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-[13px] text-white/55 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-violet-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to the room
          <kbd className="rounded border border-white/15 px-1.5 font-mono text-[10px] text-white/40">Esc</kbd>
        </button>
        <h2 id="panel-title" className="mt-3 text-[30px] font-semibold leading-tight tracking-[-0.02em]">
          {title}
        </h2>
      </div>

      {group && group.sections.length > 1 ? (
        <Tabs.Root
          value={section.id}
          onValueChange={(value) => {
            const next = group.sections.find((id) => id === value);
            if (next) onSelect(next);
          }}
          className="relative mt-5 flex min-h-0 flex-1 flex-col"
        >
          <Tabs.List aria-label={`${group.title} sections`} className="mx-6 flex shrink-0 gap-6 border-b border-white/10 md:mx-8">
            {group.sections.map((id) => (
              <Tabs.Trigger
                key={id}
                value={id}
                className="relative -mb-px min-h-11 text-sm font-medium text-white/50 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#a855f7] after:opacity-0 after:shadow-[0_0_10px_#a855f7] after:transition-opacity hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 data-[state=active]:text-white data-[state=active]:after:opacity-100"
              >
                {sections[id].title}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {/* Top padding lives on each tab's content, not here, so sticky headers inside pin flush to the top.
              `relative` keeps absolutely positioned bits (screen-reader labels) clipped by this scroller. */}
          <div ref={scrollArea} data-panel-scroll className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-10 md:px-8">
            {group.sections.map((id) => (
              <Tabs.Content
                key={id}
                value={id}
                className="rounded-sm pt-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300"
              >
                <SectionBody section={sections[id]} ducks={ducks} soundOn={soundOn} inPanel />
              </Tabs.Content>
            ))}
          </div>
        </Tabs.Root>
      ) : (
        <div ref={scrollArea} data-panel-scroll className="relative mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-10 md:px-8">
          {section.title !== title && <h3 className="mb-3 text-lg font-medium text-violet-100">{section.title}</h3>}
          <SectionBody section={section} ducks={ducks} soundOn={soundOn} inPanel />
        </div>
      )}
    </motion.aside>
  );
}

/** Everything on one scrolling page, for recruiters, phones and screen readers. */
export function PlainView({ ducks, soundOn, onClose }: PanelProps & { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 overflow-y-auto bg-[#07070b] text-white"
    >
      <div className="mx-auto max-w-2xl px-4 py-12 md:py-20">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">{profile.name}</h1>
            <p className="mt-2 text-white/60">{profile.summary}</p>
          </div>
          <button
            onClick={onClose}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/70 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" />
            Back to the room
          </button>
        </div>
        <Links links={profile.links} />
        <nav aria-label="Portfolio sections" className="mt-8 flex gap-5 border-b border-white/10 pb-4 text-sm">
          {sectionGroups.map((group) => (
            <a key={group.id} href={`#plain-${group.id}`} className="text-violet-200 hover:text-white">{group.title}</a>
          ))}
        </nav>
        {sectionGroups.map((group) => (
          <section key={group.id} id={`plain-${group.id}`} aria-labelledby={`plain-${group.id}-title`} className="mt-14 scroll-mt-8">
            <h2 id={`plain-${group.id}-title`} className="border-b border-white/10 pb-4 text-3xl font-semibold tracking-tight">{group.title}</h2>
            {group.sections.map((id) => (
              <section key={id} aria-labelledby={`plain-${id}-heading`} className="mt-10">
                <h3 id={`plain-${id}-heading`} className="mb-3 text-xl font-medium text-violet-100">{sections[id].title}</h3>
                <SectionBody section={sections[id]} ducks={ducks} soundOn={soundOn} inPanel={false} />
              </section>
            ))}
          </section>
        ))}
        <details className="mt-14 rounded-2xl border border-white/10 p-5">
          <summary className="cursor-pointer text-sm font-medium text-white/65">
            Duck hunt ({ducks.found} of {ducks.total} found)
          </summary>
          <div className="mt-4">
            <SectionBody section={sections.ducks} ducks={ducks} soundOn={soundOn} inPanel={false} />
          </div>
        </details>
      </div>
    </motion.div>
  );
}
