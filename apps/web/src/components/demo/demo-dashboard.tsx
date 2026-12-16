"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  CircleHelp,
  FileCode2,
  LayoutDashboard,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";

type DemoRule = {
  id: string;
  domain: string;
  css: string;
  enabled: boolean;
  createdAt: string;
};

const storageKey = "shapeshift-demo-rules-v1";

const starterRules: DemoRule[] = [
  {
    id: "sample-reading",
    domain: "news.ycombinator.com",
    css: "body { line-height: 1.65; }",
    enabled: true,
    createdAt: "Example",
  },
  {
    id: "sample-promo",
    domain: "example.com",
    css: ".promo-banner { display: none; }",
    enabled: false,
    createdAt: "Example",
  },
];

const navigation = [
  {
    section: "dashboard",
    label: "Overview",
    href: "/dashboard",
    Icon: LayoutDashboard,
  },
  {
    section: "site-rules",
    label: "My rules",
    href: "/site-rules",
    Icon: FileCode2,
  },
  {
    section: "analytics",
    label: "Activity",
    href: "/analytics",
    Icon: BarChart3,
  },
  {
    section: "settings",
    label: "Settings",
    href: "/settings",
    Icon: CircleHelp,
  },
];

function isDemoRule(value: unknown): value is DemoRule {
  if (!value || typeof value !== "object") return false;
  const rule = value as Partial<DemoRule>;
  return (
    typeof rule.id === "string" &&
    typeof rule.domain === "string" &&
    typeof rule.css === "string" &&
    typeof rule.enabled === "boolean" &&
    typeof rule.createdAt === "string"
  );
}

export function DemoDashboard({ section }: { section: string }) {
  const [rules, setRules] = useState<DemoRule[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [domain, setDomain] = useState("");
  const [css, setCss] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === null) {
        setRules(starterRules);
      } else {
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed) || !parsed.every(isDemoRule)) {
          throw new Error("Saved demo rules have an invalid format.");
        }
        setRules(parsed);
      }
    } catch (error) {
      setRules(starterRules);
      setStorageError(
        error instanceof Error
          ? `Could not read local demo data: ${error.message}`
          : "Could not read local demo data.",
      );
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(rules));
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Could not save local demo data: ${error.message}`
          : "Could not save local demo data.",
      );
    }
  }, [rules, storageReady]);

  const activeSection = section.startsWith("transformations")
    ? "site-rules"
    : navigation.some((item) => item.section === section)
      ? section
      : "dashboard";
  const activeRules = useMemo(
    () => rules.filter((rule) => rule.enabled),
    [rules],
  );
  const uniqueSites = useMemo(
    () => new Set(rules.map((rule) => rule.domain)).size,
    [rules],
  );
  const showEditor = section === "transformations/new";
  const showRules = activeSection === "site-rules" || showEditor;

  function addRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanDomain = domain
      .trim()
      .replace(/^https?:\/\//, "")
      .split("/")[0];
    const cleanCss = css.trim();
    if (!cleanDomain || !cleanCss) return;

    setRules((current) => [
      {
        id: window.crypto.randomUUID(),
        domain: cleanDomain,
        css: cleanCss,
        enabled: true,
        createdAt: new Date().toLocaleDateString(),
      },
      ...current,
    ]);
    setDomain("");
    setCss("");
    setStorageError("");
  }

  function resetDemo() {
    setRules(starterRules);
    setStorageError("");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-text-primary sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-surface-border pb-6">
          <div>
            <Link
              href="/"
              className="font-display text-xl font-semibold text-text-primary"
            >
              Shape Shift
            </Link>
            <p className="mt-1 text-sm text-text-secondary">
              A private, browser-local demo
            </p>
          </div>
          <span className="rounded-full border border-emerald-500/40 px-3 py-1 text-xs text-emerald-300">
            Demo mode · no account or server
          </span>
        </header>

        <section className="mb-8 rounded-xl border border-amber-400/30 bg-amber-300/5 p-4 text-sm leading-6 text-text-secondary">
          Demo data is saved only in this browser. Sign-in, cloud sync,
          extension scans, and server API features are unavailable without a
          database connection.
        </section>

        <div className="grid gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
          <nav
            aria-label="Demo dashboard"
            className="flex flex-row gap-2 overflow-x-auto md:flex-col"
          >
            {navigation.map(({ section: itemSection, label, href, Icon }) => (
              <Link
                key={itemSection}
                href={href}
                aria-current={
                  activeSection === itemSection ? "page" : undefined
                }
                className={`flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors ${
                  activeSection === itemSection
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                }`}
              >
                <Icon aria-hidden="true" size={17} />
                {label}
              </Link>
            ))}
            <Link
              href="/transformations/new"
              className="mt-1 flex shrink-0 items-center gap-3 rounded-lg border border-surface-border px-4 py-3 text-sm text-text-secondary transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
            >
              <Plus aria-hidden="true" size={17} />
              Add a local rule
            </Link>
          </nav>

          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-300">
                  Browser-local workspace
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold">
                  {showEditor
                    ? "Add a rule"
                    : showRules
                      ? "Your site rules"
                      : activeSection === "analytics"
                        ? "Activity"
                        : activeSection === "settings"
                          ? "Demo settings"
                          : "Your overview"}
                </h1>
              </div>
              {activeSection === "settings" && (
                <button
                  type="button"
                  onClick={resetDemo}
                  className="inline-flex items-center gap-2 rounded-lg border border-surface-border px-3 py-2 text-sm text-text-secondary hover:text-text-primary"
                >
                  <RotateCcw aria-hidden="true" size={15} />
                  Reset sample data
                </button>
              )}
            </div>

            {storageError && (
              <p
                role="alert"
                className="mb-5 rounded-lg border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-200"
              >
                {storageError}
              </p>
            )}

            {showEditor && (
              <form
                onSubmit={addRule}
                className="mb-6 grid gap-4 rounded-xl border border-surface-border bg-surface p-5"
              >
                <label className="grid gap-2 text-sm text-text-secondary">
                  Website domain
                  <input
                    required
                    value={domain}
                    onChange={(event) => setDomain(event.target.value)}
                    placeholder="example.com"
                    className="rounded-lg border border-surface-border bg-background px-3 py-2 text-text-primary outline-none focus:border-emerald-400"
                  />
                </label>
                <label className="grid gap-2 text-sm text-text-secondary">
                  CSS rule
                  <textarea
                    required
                    value={css}
                    onChange={(event) => setCss(event.target.value)}
                    placeholder={"body { line-height: 1.6; }"}
                    rows={5}
                    className="rounded-lg border border-surface-border bg-background px-3 py-2 font-mono text-sm text-text-primary outline-none focus:border-emerald-400"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-medium text-black hover:bg-emerald-300"
                >
                  <Check aria-hidden="true" size={16} />
                  Save in this browser
                </button>
              </form>
            )}

            {!showRules && activeSection === "dashboard" && (
              <>
                <div className="mb-6 grid gap-4 sm:grid-cols-3">
                  <Metric label="Saved rules" value={rules.length} />
                  <Metric label="Enabled" value={activeRules.length} />
                  <Metric label="Websites" value={uniqueSites} />
                </div>
                <div className="mb-6 rounded-xl border border-surface-border bg-surface p-5">
                  <h2 className="font-medium">Try the local demo</h2>
                  <p className="mt-2 text-sm leading-6 text-text-secondary">
                    Add CSS rules for a domain and manage them here. They stay
                    in this browser and are not sent to a server.
                  </p>
                  <Link
                    href="/transformations/new"
                    className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-300 hover:text-emerald-200"
                  >
                    <Plus aria-hidden="true" size={16} />
                    Create a rule
                  </Link>
                </div>
              </>
            )}

            {activeSection === "analytics" && (
              <div className="grid gap-4 sm:grid-cols-3">
                <Metric label="Rules created" value={rules.length} />
                <Metric label="Currently enabled" value={activeRules.length} />
                <Metric label="Domains covered" value={uniqueSites} />
              </div>
            )}

            {activeSection === "settings" && (
              <div className="rounded-xl border border-surface-border bg-surface p-5 text-sm leading-6 text-text-secondary">
                <h2 className="font-medium text-text-primary">
                  Storage and connection
                </h2>
                <p className="mt-2">
                  Rules are stored in this browser&apos;s local storage. There
                  is no account, cloud database, or extension connection in demo
                  mode.
                </p>
                <p className="mt-2">
                  Clearing browser data removes these demo rules. Use the reset
                  button to restore the sample set.
                </p>
              </div>
            )}

            {showRules && (
              <div className="grid gap-3">
                {rules.length === 0 && (
                  <p className="rounded-xl border border-dashed border-surface-border p-8 text-center text-sm text-text-secondary">
                    No rules yet. Add one to get started.
                  </p>
                )}
                {rules.map((rule) => (
                  <article
                    key={rule.id}
                    className="rounded-xl border border-surface-border bg-surface p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="break-all font-medium">{rule.domain}</h2>
                        <p className="mt-1 text-xs text-text-tertiary">
                          {rule.createdAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-pressed={rule.enabled}
                          onClick={() =>
                            setRules((current) =>
                              current.map((item) =>
                                item.id === rule.id
                                  ? { ...item, enabled: !item.enabled }
                                  : item,
                              ),
                            )
                          }
                          className={`rounded-full px-3 py-1 text-xs ${rule.enabled ? "bg-emerald-400/15 text-emerald-300" : "bg-surface-hover text-text-secondary"}`}
                        >
                          {rule.enabled ? "Enabled" : "Paused"}
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete rule for ${rule.domain}`}
                          onClick={() =>
                            setRules((current) =>
                              current.filter((item) => item.id !== rule.id),
                            )
                          }
                          className="rounded-md p-2 text-text-tertiary hover:bg-red-400/10 hover:text-red-300"
                        >
                          <Trash2 aria-hidden="true" size={16} />
                        </button>
                      </div>
                    </div>
                    <pre className="mt-3 overflow-x-auto rounded-lg bg-background p-3 text-xs leading-5 text-text-secondary">
                      <code>{rule.css}</code>
                    </pre>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface p-5">
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}
