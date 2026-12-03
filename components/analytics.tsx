"use client";

import Script from "next/script";
import { useEffect } from "react";

import {
  eventForHref,
  trackEvent,
  UMAMI_DOMAINS,
  UMAMI_SCRIPT_URL,
  UMAMI_WEBSITE_ID,
} from "@/lib/analytics";

// Un seul écouteur pour tout le site : il compte aussi les liens `tel:`,
// `mailto:` ou Doctolib saisis dans le back-office WordPress, que les
// composants ne connaissent pas. Le script Umami envoie en `keepalive` :
// un clic qui quitte la page est compté.
export function Analytics() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link) return;
      const name = eventForHref(link.getAttribute("href") ?? "");
      if (name) trackEvent(name, { page: window.location.pathname });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <Script
      src={UMAMI_SCRIPT_URL}
      data-website-id={UMAMI_WEBSITE_ID}
      data-domains={UMAMI_DOMAINS}
      strategy="afterInteractive"
    />
  );
}
