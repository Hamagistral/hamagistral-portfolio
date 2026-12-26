"use client";

import { useState, type MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Download } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { FOLDERS, OPEN_FOLDER_EVENT } from "./os/config";
import { RESUME_URL } from "@/lib/data";

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#blog", label: "Blog" },
  { href: "#contact", label: "Contact" },
];

// Folder links open inside the computer; the rest scroll as usual.
function openFolder(e: MouseEvent, href: string) {
  const id = href.slice(1);
  if (!FOLDERS.some((f) => f.id === id)) return;
  e.preventDefault();
  window.dispatchEvent(new CustomEvent(OPEN_FOLDER_EVENT, { detail: id }));
}

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4">
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="max-w-4xl mx-auto flex items-center justify-between gap-6 px-5 py-2.5 rounded-md bg-surface/95"
      >
        <a href="#" className="font-display font-bold tracking-tight text-lg shrink-0">
          hamza<span className="text-accent">.</span>
        </a>

        <div className="hidden md:flex items-center gap-5 lg:gap-6 text-[15px] font-medium text-muted">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => openFolder(e, l.href)} className="relative group hover:text-foreground transition-colors">
              {l.label}
              <span className="absolute left-0 -bottom-1 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <a href={RESUME_URL} download className="hud-button max-md:hidden!">
            <span>Resume</span>
            <Download aria-hidden="true" />
          </a>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="md:hidden w-9 h-9 rounded bg-foreground/7 flex items-center justify-center"
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </motion.button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="md:hidden max-w-4xl mx-auto mt-2 rounded-md bg-surface px-6 py-5 flex flex-col gap-4 font-medium text-muted"
          >
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={(e) => { setOpen(false); openFolder(e, l.href); }} className="hover:text-foreground">
                {l.label}
              </a>
            ))}
            <a href={RESUME_URL} download onClick={() => setOpen(false)} className="hud-button hud-button-lg mt-1 self-start">
              <span>Resume</span>
              <Download aria-hidden="true" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
