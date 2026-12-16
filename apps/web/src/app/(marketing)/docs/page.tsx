import Link from "next/link";
import {
  AlertTriangle,
  Blocks,
  CheckCircle2,
  Lightbulb,
  Link as LinkIcon,
  ScanLine,
  SlidersHorizontal,
} from "lucide-react";

export default function DocsPage() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-black pb-24 md:pb-32">
      <section className="w-full max-w-5xl border-b border-surface-border px-4 py-16 md:px-8 md:py-24">
        <p className="mb-5 font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">
          Getting started
        </p>
        <h1 className="font-display max-w-3xl text-4xl font-bold tracking-tight text-text-primary md:text-5xl">
          Set up Shape Shift, then make one small change.
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-text-secondary">
          Connect the browser extension to your account, choose an element on a
          page, and save a rule. You can pause or remove it whenever you like.
        </p>
      </section>

      <div className="flex w-full max-w-5xl flex-col gap-14 px-4 py-12 md:px-8 lg:flex-row lg:gap-16">
        <div className="flex min-w-0 flex-1 flex-col gap-16">
          <section id="overview">
            <h2 className="mb-5 flex items-center gap-3 font-display text-2xl font-bold text-text-primary">
              <Blocks aria-hidden="true" className="h-6 w-6 text-emerald-400" />
              How the pieces fit together
            </h2>
            <div className="space-y-4 leading-relaxed text-text-secondary">
              <p>
                The dashboard is where you start a scan and manage your saved
                rules. The browser extension helps you select page elements and
                applies the rules you’ve saved for that site.
              </p>
              <p>
                The extension keeps a local copy of your rules so it can use
                them when you return to a matching site. Changes are yours to
                review—you’re never asked to accept a preset for every site.
              </p>
            </div>
          </section>

          <section id="connect">
            <h2 className="mb-5 flex items-center gap-3 font-display text-2xl font-bold text-text-primary">
              <LinkIcon aria-hidden="true" className="h-6 w-6 text-emerald-400" />
              Connect the extension
            </h2>
            <ol className="list-decimal space-y-3 pl-5 text-sm leading-7 text-text-secondary marker:text-emerald-400">
              <li>In the dashboard, open <strong className="text-text-primary">Settings</strong>.</li>
              <li>Choose <strong className="text-text-primary">Generate New Token</strong>, then copy the token while it’s visible.</li>
              <li>Open the Shape Shift extension from your browser toolbar.</li>
              <li>Paste the token into <strong className="text-text-primary">Connection token</strong>, then select <strong className="text-text-primary">Connect extension</strong>.</li>
            </ol>
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm leading-relaxed text-text-secondary">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <p>
                The token is shown once. If you close the dashboard before
                copying it, generate another one and use that instead.
              </p>
            </div>
          </section>

          <section id="make-a-rule">
            <h2 className="mb-5 flex items-center gap-3 font-display text-2xl font-bold text-text-primary">
              <ScanLine aria-hidden="true" className="h-6 w-6 text-emerald-400" />
              Scan a page and save a rule
            </h2>
            <div className="space-y-4 leading-relaxed text-text-secondary">
              <p>
                Start a scan from the dashboard and enter a page address. In
                the new tab, point to an element you want to change and select
                it. Select any other elements you want to include, then confirm
                your choices.
              </p>
              <p>
                Back in the dashboard, review the suggestions for each
                selection. Save only the changes you want. The extension applies
                them on that site; open its popup to pause the rules or switch
                them back on.
              </p>
            </div>
            <div className="mt-6 rounded-lg border border-surface-border bg-surface p-5">
              <h3 className="flex items-center gap-2 font-medium text-text-primary">
                <SlidersHorizontal aria-hidden="true" className="h-4 w-4 text-emerald-400" />
                A note on suggestions
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Suggestions are starting points, not instructions. Check what
                each rule changes before saving it. You can edit or remove a
                saved rule from the dashboard.
              </p>
            </div>
          </section>

          <section id="troubleshooting">
            <h2 className="mb-5 flex items-center gap-3 font-display text-2xl font-bold text-text-primary">
              <Lightbulb aria-hidden="true" className="h-6 w-6 text-emerald-400" />
              If something isn’t working
            </h2>
            <div className="space-y-3">
              <details className="group rounded-lg border border-surface-border bg-surface">
                <summary className="flex cursor-pointer items-center justify-between p-4 font-medium text-text-primary">
                  The extension can’t connect
                  <span className="text-text-tertiary transition-transform group-open:rotate-180">⌄</span>
                </summary>
                <p className="border-t border-surface-border px-4 py-3 text-sm leading-relaxed text-text-secondary">
                  Make sure you copied the latest token from dashboard Settings,
                  then paste it again in the extension. You can generate a new
                  token if the old one is no longer available.
                </p>
              </details>
              <details className="group rounded-lg border border-surface-border bg-surface">
                <summary className="flex cursor-pointer items-center justify-between p-4 font-medium text-text-primary">
                  I can’t select anything on the page
                  <span className="text-text-tertiary transition-transform group-open:rotate-180">⌄</span>
                </summary>
                <p className="border-t border-surface-border px-4 py-3 text-sm leading-relaxed text-text-secondary">
                  Check that the extension is enabled and has permission to run
                  on that site. Browser settings pages and some protected sites
                  don’t allow extensions to read or change their pages.
                </p>
              </details>
              <details className="group rounded-lg border border-surface-border bg-surface">
                <summary className="flex cursor-pointer items-center justify-between p-4 font-medium text-text-primary">
                  My saved change isn’t showing up
                  <span className="text-text-tertiary transition-transform group-open:rotate-180">⌄</span>
                </summary>
                <p className="border-t border-surface-border px-4 py-3 text-sm leading-relaxed text-text-secondary">
                  Check that the rule is enabled and that you’re on the same
                  website domain where you created it. Some sites rebuild their
                  page as you scroll, which can make a selected element change
                  or disappear.
                </p>
              </details>
            </div>
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 text-sm leading-relaxed text-text-secondary">
              <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <p>
                Only scan pages you’re allowed to use, and avoid selecting
                private information. See the{" "}
                <Link href="/privacy" className="text-emerald-400 hover:text-emerald-300">
                  privacy policy
                </Link>{" "}
                for details about what the preview stores.
              </p>
            </div>
          </section>
        </div>

        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-24 rounded-lg border border-surface-border bg-surface p-5">
            <h2 className="mb-4 font-mono text-xs font-bold uppercase tracking-wider text-text-secondary">
              On this page
            </h2>
            <nav aria-label="Documentation sections" className="flex flex-col gap-3 text-sm">
              <a href="#overview" className="text-text-secondary transition-colors hover:text-emerald-400">How it works</a>
              <a href="#connect" className="text-text-secondary transition-colors hover:text-emerald-400">Connect the extension</a>
              <a href="#make-a-rule" className="text-text-secondary transition-colors hover:text-emerald-400">Make a rule</a>
              <a href="#troubleshooting" className="text-text-secondary transition-colors hover:text-emerald-400">Troubleshooting</a>
            </nav>
            <div className="mt-7 border-t border-surface-border pt-5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-text-secondary">
                Still stuck?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-tertiary">
                Send a short note and tell us what you expected to happen.
              </p>
              <Link href="/contact" className="mt-3 inline-flex text-sm text-emerald-400 hover:text-emerald-300">
                Get in touch
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
