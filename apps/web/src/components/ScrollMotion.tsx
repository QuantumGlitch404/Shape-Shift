"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const revealSelector =
  "main > div, main section, main article, main h1, main h2, main h3, main p, main li, main a[href], main button:not(:disabled), main tr, [data-scroll-reveal]";

function resetScrollPosition() {
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document
    .querySelectorAll<HTMLElement>("[data-route-scroll]")
    .forEach((element) => {
      element.scrollTop = 0;
      element.scrollLeft = 0;
    });
  window.requestAnimationFrame(() => {
    root.style.scrollBehavior = previousBehavior;
  });
}

export function ScrollMotion() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-scroll-reveal", "visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.06 },
    );

    const observe = (node: Node) => {
      if (!(node instanceof Element)) return;

      const candidates = [
        ...(node.matches(revealSelector) ? [node] : []),
        ...Array.from(node.querySelectorAll(revealSelector)),
      ];

      candidates.forEach((element) => {
        if (!(element instanceof HTMLElement)) return;
        if (element.getAttribute("data-scroll-reveal") === "visible") return;
        const siblingIndex = Array.from(element.parentElement?.children ?? []).indexOf(element);
        element.style.setProperty("--reveal-delay", `${Math.min(siblingIndex, 5) * 55}ms`);
        element.setAttribute("data-scroll-reveal", "pending");
        observer.observe(element);
      });
    };

    observe(document.body);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observe));
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleInternalNavigation = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download"))
        return;

      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname !== window.location.pathname || destination.hash)
        return;

      resetScrollPosition();
    };

    document.addEventListener("click", handleInternalNavigation, true);
    return () =>
      document.removeEventListener("click", handleInternalNavigation, true);
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    if (window.location.hash) return;
    resetScrollPosition();
  }, [pathname]);

  return null;
}
