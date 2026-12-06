// La page « Mon cabinet » : ce qu'elle tire du bloc `my_office` du back-office,
// le même qui nourrit la section « Mon cabinet » de l'accueil.

export type OfficePhoto = {
  url: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
};

type AcfImage = {
  url?: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
};

/**
 * Les photos du cabinet, à partir du répéteur `images` de `my_office` (#22).
 *
 * - Une entrée sans image (champ vidé dans l'administration : ACF rend alors
 *   `false` ou `null`) ne donne aucun cadre : la page n'affiche jamais de cadre
 *   vide.
 * - La photo la plus en largeur passe en tête, parce que la page la montre en
 *   grand cadre 16/9 : une photo en hauteur y serait rognée de moitié. Les
 *   autres gardent l'ordre du back-office.
 */
export function officeGallery(images: unknown): OfficePhoto[] {
  if (!Array.isArray(images)) return [];

  const photos: OfficePhoto[] = [];
  for (const entry of images) {
    const image = (entry as { image?: AcfImage | false | null } | null)?.image;
    if (!image || typeof image.url !== "string" || image.url === "") continue;
    photos.push({
      url: image.url,
      alt: image.alt ?? "",
      caption: image.caption ?? "",
      width: image.width,
      height: image.height,
    });
  }

  let widest = 0;
  photos.forEach((photo, index) => {
    if (ratio(photo) > ratio(photos[widest])) widest = index;
  });
  if (widest > 0) photos.unshift(...photos.splice(widest, 1));

  return photos;
}

// Largeur sur hauteur ; 0 quand une dimension manque, pour ne jamais déplacer
// une photo dont on ignore la forme.
function ratio(photo: OfficePhoto): number {
  if (!photo.width || !photo.height) return 0;
  return photo.width / photo.height;
}

/**
 * Le texte « Informations pratiques » de la page, à partir du « Sous titre » de
 * `my_office` : celui que l'accueil montre dans sa section « Mon cabinet » (#27).
 *
 * C'est une zone de texte du back-office : le thérapeute y passe à la ligne
 * pour séparer ses idées (visio, adresse, accueil sans salle d'attente). Une
 * ligne donne un paragraphe ; une ligne blanche n'en donne aucun.
 */
export function officeParagraphs(sousTitre: unknown): string[] {
  if (typeof sousTitre !== "string") return [];
  return sousTitre
    .split(/\r?\n/)
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne !== "");
}
