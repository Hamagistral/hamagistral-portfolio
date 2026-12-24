"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "../Reveal";
import { GithubIcon } from "../icons/BrandIcons";
import { PROJECTS } from "@/lib/data";

// Featured projects lead; the rest sit behind the toggle.
const FEATURED = PROJECTS.filter((p) => p.featured);
const ORDERED = [...FEATURED, ...PROJECTS.filter((p) => !p.featured)];

export function ProjectsContent() {
  const [showAll, setShowAll] = useState(false);

  return (
    <>
      <div id="project-grid" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {ORDERED.map((p, i) => (
          <Reveal key={p.title} delay={(i % 3) * 0.08} className={showAll || p.featured ? undefined : "hidden"}>
            <article className="hud-card group h-full flex flex-col overflow-hidden">
              <div className="relative aspect-video overflow-hidden bg-line/30">
                {p.image ? (
                  <Image
                    src={p.image}
                    alt={p.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent/25 via-surface to-background">
                    <span className="font-display font-medium text-3xl tracking-tight">{p.title}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="hud-label mb-4">{p.category}</p>
                <h3 className="font-display font-medium text-2xl mb-2">{p.title}</h3>
                <p className="text-sm text-muted leading-relaxed mb-5 flex-1">{p.description}</p>
                <ul className="flex flex-wrap gap-1.5 mb-6">
                  {p.tags.map((t) => (
                    <li key={t} className="hud-chip hud-chip-sm">{t}</li>
                  ))}
                </ul>
                <div className="flex items-center gap-5 text-sm">
                  {p.demo && (
                    <a href={p.demo} target="_blank" rel="noreferrer" className="hud-button">
                      <span>Live</span>
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                  {p.github && (
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-foreground transition-colors"
                    >
                      <GithubIcon size={15} />
                      Code
                    </a>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <div className="mt-8">
        <button
          type="button"
          aria-expanded={showAll}
          aria-controls="project-grid"
          onClick={() => setShowAll((v) => !v)}
          className="hud-button hud-button-plain"
        >
          <span>{showAll ? "Show fewer projects" : `Show all ${PROJECTS.length} projects`}</span>
          <ArrowDownRight aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
