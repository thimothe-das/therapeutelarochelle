// Le contenu du site vient du WordPress d'administration, par son API REST.

/**
 * L'adresse d'une page du WordPress, champs ACF compris (`acf`).
 *
 * `acf_format=standard` : l'API REST native d'ACF (Secure Custom Fields) rend
 * par défaut une image par son seul identifiant ; au format standard, elle rend
 * l'objet complet, dont `url` et `alt`, que le site lit. Ce format est aussi
 * celui que servait ACF to REST API, retirée de wordpress.org pour faille, qui
 * ignore ce paramètre (homelab-infra#147).
 */
export function pageUrl(slug: string): string {
  return `${process.env.NEXT_PUBLIC_API_URL}/pages?slug=${encodeURIComponent(slug)}&acf_format=standard`;
}
