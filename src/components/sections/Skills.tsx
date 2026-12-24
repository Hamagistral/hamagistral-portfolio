"use client";

import { BadgeCheck } from "lucide-react";
import { Reveal } from "../Reveal";
import { SkillIcon } from "../SkillIcon";
import { SKILLS, CERTIFICATIONS } from "@/lib/data";
import { SKILL_ICONS, CERT_ICONS } from "@/lib/skillIcons";

export function SkillsContent() {
  return (
    <>
      <div className="grid sm:grid-cols-2 gap-2 mb-14">
        {SKILLS.map((group, i) => (
          <Reveal key={group.category} delay={(i % 2) * 0.08}>
            <div className="hud-card h-full p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-4 mb-8">
                <h3 className="font-display font-medium text-2xl">{group.category}</h3>
                <span className="font-mono text-xs text-muted">{String(group.items.length).padStart(2, "0")}</span>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {group.items.map((item) => {
                  const icon = SKILL_ICONS[item];
                  return (
                    <li key={item} className="hud-chip">
                      {icon && <SkillIcon icon={icon} size={15} />}
                      {item}
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.15}>
        <p className="hud-label mb-5">Certifications</p>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {CERTIFICATIONS.map((c) => {
            const icon = CERT_ICONS[c.issuer];
            return (
              <li key={c.name} className="hud-card flex items-start gap-4 p-5">
                <span className="mt-0.5 shrink-0">
                  {icon ? <SkillIcon icon={icon} size={22} /> : <BadgeCheck size={22} className="text-accent" />}
                </span>
                <div>
                  <p className="font-medium leading-snug">{c.name}</p>
                  <p className="font-mono text-xs text-muted mt-2">
                    {c.issuer} / {c.year}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </>
  );
}
