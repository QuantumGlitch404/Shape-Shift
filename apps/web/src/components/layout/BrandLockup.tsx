import Link from "next/link";

export function BrandLockup({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/#home"
      scroll
      aria-label="Shape Shift home"
      className={`brand-lockup group inline-flex items-center gap-2 ${className}`}
    >
      <svg
        aria-hidden="true"
        className="brand-lockup__mark"
        viewBox="0 0 64 64"
        fill="none"
      >
        <rect x="3" y="3" width="58" height="58" rx="17" fill="#101411" stroke="#344039" />
        <path
          d="M15 23h32l-7-7m7 7-7 7M49 41H17l7 7m-7-7 7-7"
          stroke="#52D6A4"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="brand-lockup__wordmark">
        <span>SHAPE</span>
        <span className="brand-lockup__shift">SHIFT</span>
      </span>
    </Link>
  );
}
