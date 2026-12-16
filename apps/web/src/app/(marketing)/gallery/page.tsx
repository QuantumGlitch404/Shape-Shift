"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, EyeOff, Type, WandSparkles } from "lucide-react";

const studies = [
  {
    name: "A quieter inbox",
    category: "Focus",
    description: "Keep the messages you want to read. Let the rest fade into the background.",
    icon: EyeOff,
    tint: "from-[#24352d] to-[#101712]",
    detail: "Less noise, same inbox.",
  },
  {
    name: "Room to read",
    category: "Reading",
    description: "Give long articles a more comfortable size and line length.",
    icon: Type,
    tint: "from-[#38352b] to-[#171611]",
    detail: "Comfortable type, your way.",
  },
  {
    name: "A softer storefront",
    category: "Shopping",
    description: "Clear away extra tiles and leave the useful product details in view.",
    icon: WandSparkles,
    tint: "from-[#2b3430] to-[#121714]",
    detail: "A little less clutter.",
  },
];

export default function GalleryPage() {
  const [activePreviews, setActivePreviews] = useState<string[]>([]);

  function togglePreview(category: string) {
    setActivePreviews((active) =>
      active.includes(category)
        ? active.filter((item) => item !== category)
        : [...active, category],
    );
  }

  return (
    <div className="flex flex-col items-center">
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 pt-20 pb-14 md:pt-28 md:pb-20">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 mb-5">
          A few ways to make the web feel more like yours
        </p>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-3xl">
            <h1 className="font-display text-5xl md:text-6xl text-text-primary leading-tight">
              Little changes, a better fit.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-secondary">
              A quieter inbox, easier reading, a less crowded shop. These are
              just examples—try the ideas that make sense for your own pages.
            </p>
          </div>
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 shrink-0"
          >
            Make your own <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-24 md:pb-32">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-text-tertiary">
            Three starting points
          </p>
          <span className="text-sm text-text-secondary">
            Choose a card to try the change
          </span>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {studies.map((study) => {
            const Icon = study.icon;
            const isPreviewActive = activePreviews.includes(study.category);
            return (
              <article
                key={study.name}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-surface-border bg-surface"
              >
                <div
                  className={`relative flex min-h-[19rem] flex-col overflow-hidden bg-gradient-to-br ${study.tint} p-5`}
                >
                  <span className="absolute right-4 top-4 z-10 rounded-full border border-white/10 bg-black/35 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/75 backdrop-blur-sm">
                    {study.category}
                  </span>
                  <div className="relative mx-auto mt-8 w-full max-w-[19rem] rounded-lg border border-white/10 bg-[#0d110f]/90 p-3 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="font-display text-sm text-[#e9eee8]">
                        {study.category === "Focus"
                          ? "Inbox / priority"
                          : study.category === "Reading"
                            ? "Field notes"
                            : "Studio / collection"}
                      </span>
                      <span className="flex gap-1" aria-hidden="true">
                        <i className="h-1.5 w-1.5 rounded-full bg-white/25" />
                        <i className="h-1.5 w-1.5 rounded-full bg-white/25" />
                        <i className="h-1.5 w-1.5 rounded-full bg-white/25" />
                      </span>
                    </div>

                    {study.category === "Focus" && (
                      <div className="mt-3 space-y-2">
                        {[
                          [
                            "#9a735e",
                            "Monday reading",
                            "A short note for your week",
                          ],
                          ["#758772", "Mina Park", "The photos from yesterday"],
                        ].map(([color, sender, subject], itemIndex) => (
                          <div
                            key={sender}
                            className={`flex items-center gap-2 rounded-md bg-white/[0.04] p-1.5 ${
                              isPreviewActive && itemIndex === 1
                                ? "opacity-30"
                                : ""
                            }`}
                          >
                            <span
                              className="h-5 w-5 shrink-0 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[9px] font-medium text-white/85">
                                {sender}
                              </p>
                              <p className="truncate text-[8px] text-white/55">
                                {subject}
                              </p>
                            </div>
                            <span className="h-1 w-5 shrink-0 rounded-full bg-emerald-300/60" />
                          </div>
                        ))}
                      </div>
                    )}

                    {study.category === "Reading" && (
                      <div className="mt-3 rounded-md bg-[#eee8dc] px-3 py-2 text-[#29271f]">
                        <div className="flex items-center justify-between text-[7px] uppercase tracking-[0.16em] text-[#777263]">
                          <span>Chapter 03</span>
                          <span>8 min read</span>
                        </div>
                        <p
                          className={`mt-1 font-display leading-snug ${
                            isPreviewActive ? "text-lg" : "text-base"
                          }`}
                        >
                          A slower Sunday
                        </p>
                        <p
                          className={`mt-1 leading-5 text-[#625e53] ${
                            isPreviewActive ? "text-xs" : "text-[10px]"
                          }`}
                        >
                          The morning arrived quietly, with light across the
                          kitchen table.
                        </p>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-black/10">
                          <div className="h-full w-2/3 rounded-full bg-[#66836e]" />
                        </div>
                      </div>
                    )}

                    {study.category === "Shopping" && (
                      <div
                        className={`mt-3 grid gap-2 ${
                          isPreviewActive ? "grid-cols-2" : "grid-cols-3"
                        }`}
                      >
                        {[
                          ["from-[#c7a77e] to-[#795b43]", "Canvas"],
                          ["from-[#aeb9a6] to-[#596451]", "Weekend"],
                          ["from-[#b9ada0] to-[#76685e]", "Stone"],
                        ]
                          .slice(0, isPreviewActive ? 2 : 3)
                          .map(([shade, name]) => (
                            <div key={name} className="min-w-0">
                              <div
                                className={`h-12 rounded bg-gradient-to-br ${shade}`}
                              />
                              <p className="mt-1 truncate text-[8px] text-white/70">
                                {name}
                              </p>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  <p className="relative z-10 mx-auto mt-4 flex w-full max-w-[19rem] items-center gap-2 font-display text-sm text-emerald-100">
                    <Icon
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-emerald-300"
                    />
                    <span className="leading-snug">{study.detail}</span>
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-medium text-text-primary">
                    {study.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {study.description}
                  </p>
                  <button
                    type="button"
                    aria-pressed={isPreviewActive}
                    onClick={() => togglePreview(study.category)}
                    className="mt-5 self-start rounded-md border border-emerald-300/30 px-3 py-2 text-sm text-emerald-300 hover:border-emerald-300/60 hover:bg-emerald-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    {isPreviewActive ? "Reset preview" : "Try this change"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-xs text-text-tertiary">
          These are illustrations, not preset rules. Nothing is added to your
          account unless you choose and save it.
        </p>
      </section>
    </div>
  );
}
