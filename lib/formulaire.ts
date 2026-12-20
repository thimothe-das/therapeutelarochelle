// Le formulaire de rendez-vous et Contact Form 7, qui le reçoit dans le WordPress.

/** L'adresse où le site poste une demande (formulaire Contact Form 7 n° 128). */
export const CF7_FEEDBACK_URL =
  "https://administration.therapeutelarochelle.fr/wp-json/contact-form-7/v1/contact-forms/128/feedback";

/**
 * Le schéma de validation que Contact Form 7 applique à chaque envoi, public.
 * Le site y lit les longueurs maximales pour les montrer au visiteur avant
 * l'envoi : un dépassement fait refuser toute la demande (P496).
 */
export const CF7_SCHEMA_URL = `${CF7_FEEDBACK_URL}/schema`;

/** Les champs du site, sous les noms du formulaire React. */
export type ChampDuSite = "firstName" | "lastName" | "email" | "phone" | "message" | "availability";

// Les noms que poste le site (voir `handleSubmit`) et ceux que Contact Form 7 attend.
const CHAMP_DU_SITE: Record<string, ChampDuSite> = {
  first_name: "firstName",
  last_name: "lastName",
  email: "email",
  phone: "phone",
  message: "message",
  availability: "availability",
};

export type Limites = Partial<Record<ChampDuSite, number>>;
export type Erreurs = Partial<Record<ChampDuSite, string>>;

/**
 * Les longueurs maximales du schéma, par champ du site.
 *
 * Depuis Contact Form 7 6.x, un champ texte d'une ligne (`[text …]`) est
 * limité à 400 caractères sans rien déclarer, une zone de texte à 2000 : le
 * champ `message` du formulaire n° 128 étant un champ d'une ligne, tout
 * message plus long est refusé depuis la mise à jour du 03/10/2026. Un schéma
 * absent ou illisible ne limite rien : le serveur reste juge (`erreursDuServeur`).
 */
export function limitesDeLongueur(schema: unknown): Limites {
  const regles = (schema as { rules?: unknown } | null | undefined)?.rules;
  if (!Array.isArray(regles)) return {};

  const limites: Limites = {};
  for (const regle of regles) {
    if (regle?.rule !== "maxlength") continue;
    const champ = CHAMP_DU_SITE[regle.field];
    const seuil = Number(regle.threshold);
    if (champ && Number.isInteger(seuil) && seuil > 0) limites[champ] = seuil;
  }
  return limites;
}

/**
 * Le nombre de caractères d'une saisie, compté comme Contact Form 7
 * (`mb_strlen`) et non en unités UTF-16 : un emoji compte pour un.
 */
export function longueurSaisie(texte: string): number {
  return Array.from(texte).length;
}

function caracteres(n: number): string {
  return n > 1 ? `${n} caractères` : `${n} caractère`;
}

/** Les champs dont la saisie dépasse la limite du schéma, avec ce qu'il faut retirer. */
export function depassements(valeurs: Partial<Record<ChampDuSite, string>>, limites: Limites): Erreurs {
  const erreurs: Erreurs = {};
  for (const [champ, valeur] of Object.entries(valeurs) as [ChampDuSite, string | undefined][]) {
    const limite = limites[champ];
    if (valeur === undefined || limite === undefined) continue;
    const n = longueurSaisie(valeur);
    if (n <= limite) continue;
    const sujet = champ === "message" ? "Votre message fait" : "Ce champ fait";
    erreurs[champ] = `${sujet} ${caracteres(n)}, la limite est de ${limite} : raccourcissez-le de ${caracteres(n - limite)}.`;
  }
  return erreurs;
}

/**
 * Les champs que Contact Form 7 a refusés (`validation_failed`), sous les noms
 * du site, avec son texte d'erreur ; `null` si la réponse n'en nomme aucun que
 * le site connaisse : c'est alors un autre échec (mail non parti, spam…).
 */
export function erreursDuServeur(reponse: unknown): Erreurs | null {
  const r = reponse as { status?: unknown; invalid_fields?: unknown } | null | undefined;
  if (r?.status !== "validation_failed" || !Array.isArray(r.invalid_fields)) return null;

  const erreurs: Erreurs = {};
  for (const refus of r.invalid_fields) {
    const champ = CHAMP_DU_SITE[refus?.field];
    if (!champ) continue;
    const texte = typeof refus.message === "string" && refus.message.trim();
    erreurs[champ] = texte || "Ce champ n'a pas été accepté : vérifiez-le.";
  }
  return Object.keys(erreurs).length > 0 ? erreurs : null;
}
