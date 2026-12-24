"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "../Reveal";

type Post = {
  title: string;
  link: string;
  date: string;
  excerpt: string;
  image?: string;
  tags: string[];
};

// Static fallback — shown immediately and kept if the Medium RSS fetch fails.
const FALLBACK_POSTS: Post[] = [
  {
    title: "Data-Driven Decisions Using the Modern Data Stack",
    link: "https://medium.com/@hamza.lbelghiti/data-driven-decisions-using-the-modern-data-stack-999f901da0f5",
    date: "Jan 15, 2024",
    excerpt: "Discover the Modern Data Stack tools for data-driven success, from ingestion to visualization.",
    tags: ["Modern Data Stack", "Data Engineering", "Cloud"],
  },
  {
    title: "Extracting Information From YouTube Videos Using Whisper & Langchain",
    link: "https://medium.com/@hamza.lbelghiti/how-openai-whisper-and-langchain-can-answer-any-question-you-have-from-a-youtube-video-278d04cc3460",
    date: "Nov 8, 2023",
    excerpt: "Build a YouTube Q&A app using OpenAI Whisper, Langchain, and Streamlit.",
    tags: ["OpenAI", "Whisper", "Langchain"],
  },
  {
    title: "5 Ways to Gain Real-World Project Experience as Data Students",
    link: "https://medium.com/@hamza.lbelghiti/5-ways-to-gain-real-world-project-experience-as-data-students-02260745837e",
    date: "Sep 3, 2023",
    excerpt: "Practical strategies to build a strong data portfolio and gain hands-on experience before your first job.",
    tags: ["Data Science", "Career", "Students"],
  },
];

function extractImage(html: string): string | undefined {
  const match = html.match(/<img[^>]+src="([^">]+)"/);
  return match?.[1];
}

function stripHtml(html: string): string {
  // Parsing also decodes entities such as &amp;
  const text = new DOMParser().parseFromString(html.replace(/<[^>]*>/g, " "), "text/html").body.textContent ?? "";
  return text.replace(/\s+/g, " ").trim();
}

export function BlogContent() {
  const [posts, setPosts] = useState<Post[]>(FALLBACK_POSTS);

  useEffect(() => {
    const rssUrl = encodeURIComponent("https://medium.com/feed/@hamza.lbelghiti");
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=3`;

    fetch(apiUrl)
      .then((res) => res.json())
      .then((data) => {
        if (data.status !== "ok" || !Array.isArray(data.items) || data.items.length === 0) return;
        const fetched: Post[] = data.items.slice(0, 3).map((item: Record<string, string>) => ({
          title: item.title,
          link: item.link,
          date: new Date(item.pubDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          excerpt: stripHtml(item.description).slice(0, 140) + "…",
          image: item.thumbnail || extractImage(item.description || item.content || ""),
          tags: (item.categories || []).slice(0, 3),
        }));
        setPosts(fetched);
      })
      .catch(() => {
        // Keep the static fallback on failure.
      });
  }, []);

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
      {posts.map((post, i) => (
        <Reveal key={post.link} delay={(i % 3) * 0.08}>
          <a href={post.link} target="_blank" rel="noreferrer" className="hud-card group flex h-full flex-col overflow-hidden">
            {post.image && (
              <div className="relative aspect-video overflow-hidden bg-line/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
              </div>
            )}
            <div className="flex flex-1 flex-col p-6">
              <p className="hud-label mb-4">{post.date}</p>
              <h3 className="font-display font-medium text-xl mb-3 leading-snug">{post.title}</h3>
              <p className="text-sm text-muted leading-relaxed mb-6 flex-1">{post.excerpt}</p>
              <span className="hud-button self-start">
                <span>Read</span>
                <ArrowUpRight aria-hidden="true" />
              </span>
            </div>
          </a>
        </Reveal>
      ))}
    </div>
  );
}
