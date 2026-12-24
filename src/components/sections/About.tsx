import { Reveal } from "../Reveal";
import { AvatarPortrait } from "../AvatarPortrait";

export function About() {
  return (
    <section id="about" className="py-28">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal>
          <h2 className="hud-label mb-8">01 / About</h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div className="flex flex-col gap-2">
            <Reveal delay={0.1} className="flex-1">
              <div className="hud-card h-full p-6 sm:p-8">
                <h3 className="hud-label mb-6">What I do</h3>
                <p className="font-display text-2xl leading-snug">
                  I&apos;m a Data &amp; AI Engineer building LLM-based systems, RAG pipelines, and end-to-end ML and
                  data pipelines.
                </p>
                <p className="mt-5 text-muted leading-relaxed">
                  GCP Professional Cloud Architect &amp; Data Engineer certified.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="hud-card p-6 sm:p-8">
                <h3 className="hud-label mb-5">Focus</h3>
                <p className="text-muted leading-relaxed">
                  I work at the intersection of data engineering and AI, from data pipelines to fine-tuned LLMs to
                  GenAI products, all in service of one thing: making data useful.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="hud-card p-6 sm:p-8">
                <h3 className="hud-label mb-5">Outside of work</h3>
                <p className="text-muted leading-relaxed">
                  I build AI-powered edtech apps, like{" "}
                  <a
                    href="https://craftcourse.app"
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-foreground underline decoration-transparent underline-offset-4 hover:text-accent hover:decoration-accent transition-colors"
                  >
                    CraftCourse
                  </a>
                  , my latest AI-powered learning platform with 500+ users.
                </p>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.2} className="h-full min-w-0">
            <div className="flex h-full items-center justify-center">
              <AvatarPortrait />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
