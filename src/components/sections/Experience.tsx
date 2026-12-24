import { Reveal } from "../Reveal";
import { EXPERIENCE } from "@/lib/data";

export function ExperienceContent() {
  return (
    <div className="flex flex-col gap-2">
      {EXPERIENCE.map((exp, i) => (
        <Reveal key={exp.company + exp.period} delay={i * 0.08}>
          <article className="hud-card grid gap-x-10 gap-y-6 p-6 sm:p-7 md:grid-cols-[13rem_1fr]">
            <div>
              <p className="hud-label">{exp.period}</p>
              <p className="mt-4 text-lg font-medium">{exp.company}</p>
              <p className="text-sm text-muted">{exp.location}</p>
            </div>
            <div>
              <h3 className="font-display font-medium text-2xl">{exp.role}</h3>
              {exp.bullets.length > 0 && (
                <ul className="mt-5 space-y-2.5">
                  {exp.bullets.map((b) => (
                    <li key={b} className="flex gap-3 leading-relaxed text-muted">
                      <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {exp.tags.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-1.5">
                  {exp.tags.map((t) => (
                    <li key={t} className="hud-chip">{t}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
