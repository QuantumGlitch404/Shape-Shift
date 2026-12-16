import Link from "next/link";

const sections = [
  {
    title: "Information the app uses",
    paragraphs: [
      "When you sign in, Clerk handles your authentication. Shape Shift stores your account ID with the site rules you create, including the website domain, CSS selector, and changes you choose to save.",
      "Scans are also tied to your account. They include the page URL and domain, the elements you select, and short text summaries used to identify those elements. Avoid scanning pages that contain information you would not want saved.",
    ],
  },
  {
    title: "Suggestions and outside services",
    paragraphs: [
      "Rule suggestions use built-in options by default. If the site operator has configured an Anthropic API key, a request for suggestions can send the selected element’s type, selector, and available HTML excerpt to Anthropic. This happens only when you request suggestions.",
      "Sign-in is provided by Clerk. The services that host the site and its database depend on how this project is deployed.",
    ],
  },
  {
    title: "The browser extension",
    paragraphs: [
      "The extension keeps your connection hash and cached site rules in Chrome’s local storage so it can apply them on matching sites. The dashboard shows a new connection token once; the extension hashes it before saving it. You can disconnect the extension from its popup and remove saved rules from the dashboard.",
    ],
  },
  {
    title: "Your choices and data requests",
    paragraphs: [
      "You decide which sites to scan and which rules to save. The current prototype does not set an automatic deletion schedule for scan records. To ask about removing account or scan data, email the project and include the account email you used—never send a password or connection token.",
    ],
  },
  {
    title: "A note about this preview",
    paragraphs: [
      "Shape Shift is still being developed. This page describes how the current code handles information; deployment settings and third-party services can affect the final details. The policy should be reviewed before a public launch.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-24 pt-20 md:px-8 md:pb-32 md:pt-28">
      <p className="mb-5 font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">
        Privacy
      </p>
      <h1 className="font-display text-4xl leading-tight text-text-primary md:text-5xl">
        Your sites and your rules should stay yours.
      </h1>
      <p className="mt-5 text-sm text-text-tertiary">
        Last updated: December 16, 2026
      </p>
      <p className="mt-8 text-base leading-relaxed text-text-secondary">
        Here’s what the current Shape Shift preview stores and when information
        leaves your browser. We’ve kept this in plain language; if something
        isn’t clear, please ask.
      </p>
      <div className="mt-10 space-y-9">
        {sections.map(({ title, paragraphs }) => (
          <section key={title}>
            <h2 className="text-lg font-medium text-text-primary">{title}</h2>
            <div className="mt-3 space-y-3 text-sm leading-7 text-text-secondary">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-10 text-sm text-text-secondary">
        Questions or a data request?{" "}
        <Link
          href="/contact"
          className="text-emerald-400 underline decoration-emerald-400/40 underline-offset-4 hover:text-emerald-300"
        >
          Email the project
        </Link>
        .
      </p>
    </article>
  );
}
