"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  EyeOff,
  Pause,
  Play,
  Type,
  WandSparkles,
} from "lucide-react";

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
  const prefersReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  useEffect(() => setHasMounted(true), []);
  const reduceMotion = hasMounted && !!prefersReducedMotion;
  const animate = !reduceMotion && isPlaying;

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
          <button
            type="button"
            onClick={() => setIsPlaying((playing) => !playing)}
            aria-label={
              reduceMotion
                ? "Motion disabled by system preference"
                : isPlaying
                  ? "Pause gallery motion"
                  : "Play gallery motion"
            }
            title={
              reduceMotion
                ? "Motion disabled by system preference"
                : isPlaying
                  ? "Pause gallery motion"
                  : "Play gallery motion"
            }
            disabled={!!reduceMotion}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            {isPlaying && !reduceMotion ? (
              <Pause aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Play aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {studies.map((study, index) => {
            const Icon = study.icon;
            return (
              <motion.article
                key={study.name}
                initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.32, delay: index * 0.04 }}
                whileHover={reduceMotion ? undefined : { y: -6, scale: 1.01 }}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-surface-border bg-surface"
              >
                <div
                  className={`relative flex min-h-[19rem] flex-col overflow-hidden bg-gradient-to-br ${study.tint} p-5`}
                >
                  <motion.div
                    aria-hidden="true"
                    className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10 blur-3xl"
                    animate={
                      animate
                        ? { x: [0, -20, 0], y: [0, 16, 0], scale: [1, 1.16, 1] }
                        : { x: 0, y: 0, scale: 1 }
                    }
                    transition={{
                      duration: 12,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <motion.div
                    aria-hidden="true"
                    className="absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-emerald-300/[0.08] blur-3xl"
                    animate={
                      animate
                        ? { x: [0, 18, 0], y: [0, -15, 0], scale: [1, 0.86, 1] }
                        : { x: 0, y: 0, scale: 1 }
                    }
                    transition={{
                      duration: 15,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <motion.div
                    aria-hidden="true"
                    className="absolute right-8 top-16 h-24 w-24 rounded-full border border-emerald-200/20"
                    animate={animate ? { rotate: 360, scale: [0.9, 1.08, 0.9] } : { rotate: 0, scale: 1 }}
                    transition={{
                      rotate: { duration: 28, repeat: Infinity, ease: "linear" },
                      scale: { duration: 8, repeat: Infinity, ease: "easeInOut" },
                    }}
                  />
                  <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:32px_32px]" />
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
                          <motion.div
                            key={sender}
                            animate={animate ? { x: [0, itemIndex === 0 ? 8 : -8, 0] } : { x: 0 }}
                            transition={{ duration: 6 + itemIndex, repeat: Infinity, ease: "easeInOut" }}
                            className="flex items-center gap-2 rounded-md bg-white/[0.04] p-1.5"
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
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {study.category === "Reading" && (
                      <div className="mt-3 rounded-md bg-[#eee8dc] px-3 py-2 text-[#29271f]">
                        <div className="flex items-center justify-between text-[7px] uppercase tracking-[0.16em] text-[#777263]">
                          <span>Chapter 03</span>
                          <span>8 min read</span>
                        </div>
                        <motion.p
                          className="mt-1 font-display text-base leading-snug"
                          animate={animate ? { y: [0, -5, 0] } : { y: 0 }}
                          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                        >
                          A slower Sunday
                        </motion.p>
                        <motion.p
                          className="mt-1 text-[10px] leading-5 text-[#625e53]"
                          animate={animate ? { y: [0, 3, 0], opacity: [0.78, 1, 0.78] } : { y: 0, opacity: 1 }}
                          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                        >
                          The morning arrived quietly, with light across the
                          kitchen table.
                        </motion.p>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-black/10">
                          <motion.div
                            className="h-full w-2/3 rounded-full bg-[#66836e]"
                            initial={reduceMotion ? false : { scaleX: 0 }}
                            whileInView={
                              reduceMotion ? undefined : { scaleX: 1 }
                            }
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.15 }}
                            style={{ transformOrigin: "left" }}
                          />
                        </div>
                      </div>
                    )}

                    {study.category === "Shopping" && (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {[
                          ["from-[#c7a77e] to-[#795b43]", "Canvas"],
                          ["from-[#aeb9a6] to-[#596451]", "Weekend"],
                          ["from-[#b9ada0] to-[#76685e]", "Stone"],
                        ].map(([shade, name], itemIndex) => (
                          <motion.div
                            key={name}
                            className="min-w-0"
                            animate={
                              animate
                                ? { y: [0, itemIndex === 1 ? -8 : 6, 0] }
                                : { y: 0 }
                            }
                            transition={{
                              duration: 7 + itemIndex,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          >
                            <motion.div
                              className={`h-12 rounded bg-gradient-to-br ${shade}`}
                              animate={animate ? { scale: [1, 1.06, 1], rotate: [0, itemIndex === 1 ? -1.5 : 1.5, 0] } : { scale: 1, rotate: 0 }}
                              transition={{ duration: 8 + itemIndex, repeat: Infinity, ease: "easeInOut" }}
                            />
                            <p className="mt-1 truncate text-[8px] text-white/70">
                              {name}
                            </p>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  <motion.p
                    className="relative z-10 mx-auto mt-4 flex w-full max-w-[19rem] items-center gap-2 font-display text-sm text-emerald-100"
                    animate={
                      animate
                        ? { x: [0, 6, 0, -4, 0], y: [0, -6, 0], opacity: [0.76, 1, 0.76] }
                        : { x: 0, y: 0, opacity: 1 }
                    }
                    transition={{
                      duration: 6 + index,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Icon
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-emerald-300"
                    />
                    <span className="leading-snug">{study.detail}</span>
                  </motion.p>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <motion.h2
                    className="text-lg font-medium text-text-primary"
                    animate={animate ? { y: [0, -3, 0] } : { y: 0}}
                    transition={{ duration: 7 + index, repeat: Infinity, ease: "easeInOut" }}
                  >
                    {study.name}
                  </motion.h2>
                  <motion.p
                    className="mt-2 text-sm leading-relaxed text-text-secondary"
                    animate={animate ? { y: [0, 2, 0], opacity: [0.82, 1, 0.82] } : { y: 0, opacity: 1 }}
                    transition={{ duration: 8 + index, repeat: Infinity, ease: "easeInOut" }}
                  >
                    {study.description}
                  </motion.p>
                </div>
              </motion.article>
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
