// Mesure d'audience : l'Umami auto-hébergé de Thimothé, sans cookie, donc sans bandeau.
// L'identifiant et l'adresse sont publics (ils figurent dans la page) : pas besoin d'un secret.
export const UMAMI_SCRIPT_URL = "https://analytics.thimothe-das.fr/script.js";
export const UMAMI_WEBSITE_ID = "037aeef6-ef0d-4940-8288-1ab3da5f5a22";
// Seul le site en ligne est compté : ni le poste de développement, ni la CI.
// `www.therapeutelarochelle.fr` redirige vers ce domaine (homelab-infra, route.yaml).
export const UMAMI_DOMAINS = "therapeutelarochelle.fr";

// Les mêmes noms que sur le site d'Anne (psyenligneetdomicile.com) : le résumé
// hebdomadaire des applis les compte tels quels.
export type AnalyticsEvent =
  | "Clic Doctolib"
  | "Clic téléphone"
  | "Clic email"
  | "Formulaire envoyé";

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string>) => void };
  }
}

export function trackEvent(
  event: AnalyticsEvent,
  data?: Record<string, string>
): void {
  try {
    window.umami?.track(event, data);
  } catch {
    // La mesure ne doit jamais gêner un visiteur.
  }
}

export function eventForHref(href: string): AnalyticsEvent | null {
  const trimmed = href.trim();
  if (/^tel:/i.test(trimmed)) return "Clic téléphone";
  if (/^mailto:/i.test(trimmed)) return "Clic email";

  try {
    const { hostname } = new URL(trimmed, "https://therapeutelarochelle.fr");
    if (hostname === "doctolib.fr" || hostname.endsWith(".doctolib.fr"))
      return "Clic Doctolib";
  } catch {
    // Adresse illisible : rien à compter.
  }
  return null;
}

// Le lien d'appel d'un numéro tel que le back-office l'écrit (« 07 49 10 82 83 »).
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[\s.]/g, "")}`;
}
