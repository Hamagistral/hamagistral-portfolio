"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowDown, ArrowDownRight, Download } from "lucide-react";
import KeyboardHero from "../KeyboardHero";
import { Typewriter } from "../Typewriter";
import { RESUME_URL } from "@/lib/data";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] as const } },
};

export function Hero() {
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-28 pb-20 md:pt-16 md:pb-0">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 *:min-w-0 md:grid-cols-2 gap-10 items-center">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.p variants={item} className="hud-label mb-6">
            Data &amp; AI Engineer
          </motion.p>
          <motion.h1
            variants={item}
            className="font-display font-medium tracking-tight whitespace-nowrap text-[clamp(1.9rem,10vw,2.75rem)] md:text-[2.5rem] lg:text-[3.4rem] xl:text-6xl leading-[1.05] min-h-[1.2em]"
          >
            {/* Stable text for crawlers and screen readers; the typed text is decorative. */}
            <span className="sr-only">Hi, I&apos;m Hamza El Belghiti</span>
            <span aria-hidden="true">
              <Typewriter phrases={["Hi, I'm Hamza", "I build AI systems"]} />
            </span>
          </motion.h1>
          <motion.p variants={item} className="mt-6 text-lg text-muted max-w-xl leading-relaxed">
            I turn raw data into pipelines, models,{" "}
            <br className="max-[360px]:hidden" />
            and products people use.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-3">
            <a href={RESUME_URL} download className="hud-button hud-button-lg">
              <span>Resume</span>
              <Download aria-hidden="true" />
            </a>
            <a href="#contact" className="hud-button hud-button-lg hud-button-plain">
              <span>Contact me</span>
              <ArrowDownRight aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="relative"
        >
          <KeyboardHero className="h-[300px] sm:h-[420px] md:h-[540px] w-full" />
        </motion.div>
      </div>

      <motion.a
        href="#about"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground transition-colors"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
      >
        Scroll
        <ArrowDown size={14} aria-hidden="true" />
      </motion.a>
    </section>
  );
}
