"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Mail, MapPin, Send } from "lucide-react";
import { Reveal } from "../Reveal";
import { GithubIcon, LinkedinIcon, YoutubeIcon, MediumIcon } from "../icons/BrandIcons";
import { SOCIALS } from "@/lib/data";

const ELSEWHERE = [
  { href: `mailto:${SOCIALS.email}`, label: SOCIALS.email, Icon: Mail },
  { href: SOCIALS.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
  { href: SOCIALS.github, label: "GitHub", Icon: GithubIcon },
  { href: SOCIALS.medium, label: "Medium", Icon: MediumIcon },
  { href: SOCIALS.youtube, label: "YouTube", Icon: YoutubeIcon },
];

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  // No backend needed — compose the email in the visitor's mail client.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`${message}\n\nSent by ${name} (${email})`);
    window.location.href = `mailto:${SOCIALS.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="py-28">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal>
          <p className="hud-label mb-5">03 / Contact</p>
          <h2 className="font-display font-medium tracking-tight text-4xl sm:text-6xl mb-12">
            Let&apos;s work together
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-2">
          <Reveal delay={0.1}>
            <form onSubmit={submit} className="hud-card flex h-full flex-col gap-5 p-6 sm:p-7">
              <div className="grid sm:grid-cols-2 gap-5 sm:gap-2">
                <label className="hud-field">
                  <span className="hud-label">Name</span>
                  <input
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="hud-input"
                  />
                </label>
                <label className="hud-field">
                  <span className="hud-label">Email</span>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="hud-input"
                  />
                </label>
              </div>
              <label className="hud-field flex-1">
                <span className="hud-label">Message</span>
                <textarea
                  required
                  rows={7}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project…"
                  className="hud-input flex-1 resize-y"
                />
              </label>
              <button type="submit" className="hud-button hud-button-lg self-start">
                <span>Send message</span>
                <Send aria-hidden="true" />
              </button>
            </form>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="flex h-full flex-col gap-2">
              {ELSEWHERE.map(({ href, label, Icon }) => {
                const external = !href.startsWith("mailto:");
                return (
                  <li key={label} className="flex-1">
                    <a
                      href={href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noreferrer" : undefined}
                      className="hud-card group flex h-full items-center gap-4 px-6 py-4 font-medium"
                    >
                      <Icon size={18} />
                      <span className="min-w-0 flex-1 truncate">{label}</span>
                      <ArrowUpRight
                        size={18}
                        aria-hidden="true"
                        className="shrink-0 text-muted group-hover:text-accent transition-colors"
                      />
                    </a>
                  </li>
                );
              })}
              <li className="flex-1">
                <p className="hud-card flex h-full items-center gap-4 px-6 py-4 font-medium">
                  <MapPin size={18} />
                  Toulouse, France
                </p>
              </li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
