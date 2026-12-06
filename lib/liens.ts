// Les liens vers les sections de l'accueil, depuis n'importe quelle page.

/**
 * Le lien d'une section de l'accueil, utilisable depuis toute page du site (#29).
 *
 * Une ancre seule (`#contact`) vise la page où l'on est : depuis /mon-cabinet,
 * elle mène à /mon-cabinet#contact, qui n'existe pas, et rien ne bouge. Les
 * sections (À propos, Mon cabinet, Contact…) ne sont que sur l'accueil : on y
 * préfixe donc `/`. Depuis l'accueil, `/#contact` fait la même chose que
 * `#contact`. Les liens du back-office (pied de page) arrivent en ancres
 * seules, d'où cette conversion plutôt que des liens réécrits dans WordPress.
 */
export function homeSection(lien: string): string {
  const net = lien.trim();
  return net.startsWith("#") ? `/${net}` : net;
}
